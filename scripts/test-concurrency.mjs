// Local regression proof for revision tokens, atomic conditional R2 commits,
// idempotent retries and KV/index publication recovery.
import * as crypto from 'node:crypto';
import { readFileSync } from 'node:fs';
import { strict as assert } from 'node:assert';
import ts from 'typescript';

const data = new Map();
let failKey;
let reads = 0, writes = 0, lists = 0;
let navbarSummaryReads = 0, navbarSummaryLists = 0;
const kv = {
  async get(key) {
    if (Array.isArray(key)) {
      reads += key.length;
      return new Map(key.map(k => [k, data.get(k) ?? null]));
    }
    reads++;
    return data.get(key) ?? null;
  },
  async list({prefix, cursor = '0', limit = 1000}) {
    lists++;
    const keys = [...data.keys()].filter(k => k.startsWith(prefix)).sort();
    const end = Number(cursor) + limit;
    return {keys: keys.slice(Number(cursor), end).map(name => ({name})),
      list_complete: end >= keys.length, cursor: String(end)};
  },
  async put(key, value) {
    writes++;
    if (key === failKey) throw new Error('synthetic interrupted write');
    data.set(key, JSON.parse(value));
  },
};

const states = new Map();
let etag = 0;
let rateLimitOnce = false;
let r2StateReads = 0, r2StateWriteAttempts = 0, r2StateWrites = 0;
const imageBucket = {
  async get(key) {
    r2StateReads++;
    const entry = states.get(key);
    return entry ? {etag: entry.etag, async text() { return entry.body; }} : null;
  },
  async put(key, body, options) {
    r2StateWriteAttempts++;
    if (rateLimitOnce) {
      rateLimitOnce = false;
      throw new Error('429 Too Many Requests');
    }
    const entry = states.get(key);
    const onlyIf = options?.onlyIf;
    if (onlyIf instanceof Headers) {
      const ifNone = onlyIf.get('if-none-match');
      const ifMatch = onlyIf.get('if-match');
      if (ifNone === '*' && entry) return null;
      if (ifMatch && (!entry || entry.etag !== ifMatch)) return null;
    } else if (onlyIf && typeof onlyIf === 'object') {
      if (onlyIf.etagDoesNotMatch === '*' && entry) return null;
      if (onlyIf.etagMatches && (!entry || entry.etag !== onlyIf.etagMatches)) return null;
    }
    states.set(key, {body: String(body), etag: ++etag + ''});
    r2StateWrites++;
    return {etag: String(etag)};
  },
};

const modules = {
  'node:crypto': crypto,
  'server-only': {},
  'next/server': {connection: async () => {}},
  react: {cache: fn => fn},
  '@opennextjs/cloudflare': {
    getCloudflareContext: () => ({env: {ADMIN_CONTENT: kv, ADMIN_IMAGES: imageBucket}}),
  },
};
function load(file, source = readFileSync(file, 'utf8')) {
  const result = {};
  const js = ts.transpile(source, {module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022});
  new Function('exports', 'require', js)(result, name => modules[name]);
  return result;
}
modules['@/data/english-fields'] = load('data/english-fields.ts');
modules['./programs'] = load('data/programs.ts');
modules['@/data/content-seed'] = load('data/content-seed.ts');
modules['./storage'] = load('lib/server/storage.ts');
modules['./concurrency'] = load('lib/server/concurrency.ts');
const content = load('lib/server/content.ts');
const concurrency = modules['./concurrency'];
const seeds = modules['@/data/content-seed'].seeds;
const programs = modules['./programs'].programs;

const hash = value => crypto.createHash('sha256').update(JSON.stringify(value)).digest('hex');
let op = 0;
const nextOp = () => `op-${++op}-0000-0000`;

async function mutate({section, id, operation = 'save', create = false, expected, record, operationId = nextOp(), publish = true}) {
  const payloadHash = operation === 'delete'
    ? hash({operation: 'delete', section, id})
    : hash({operation: 'save', record});
  const commit = await concurrency.commitRevision({
    section, id, operation, create, expectedRevision: expected,
    operationId, payloadHash, record: operation === 'delete' ? null : record,
  });
  if (commit.status !== 'committed' && commit.status !== 'replayed') return {commit, published: false};
  let published = false;
  try {
    if (publish) {
      await content.publishCommitted(section, id, commit.state.deleted ? null : commit.state.record);
      published = true;
    }
  } catch {
    published = false;
  }
  return {commit, published, operationId, payloadHash};
}

if (process.argv.includes('--frozen')) {
  const { verifyFrozen } = await import('./verify-frozen.mjs');
  await verifyFrozen({load, modules, seeds, content, mutate, concurrency});
  process.exit(0);
}

const reports = [];
function pass(name) { reports.push(name); }

// 1. Two tabs / independent requests editing the same legacy seed record.
{
  const seed = programs[0];
  const id = seed.id;
  const base = {id, title: 'base', shortTitle: seed.shortTitle, thumbnail: seed.thumbnail,
    videoUrl: seed.videoUrl, status: seed.status};
  data.set(`programs/${id}.json`, {...seed, ...base});
  const a = {...base, title: 'tab A'};
  const b = {...base, title: 'tab B'};
  const results = await Promise.all([
    mutate({section: 'programs', id, expected: concurrency.LEGACY_REVISION, record: a}),
    mutate({section: 'programs', id, expected: concurrency.LEGACY_REVISION, record: b}),
  ]);
  assert.equal(results.filter(r => r.commit.status === 'committed').length, 1);
  assert.equal(results.filter(r => r.commit.status === 'conflict').length, 1);
  const winner = results.find(r => r.commit.status === 'committed').commit.state.record.title;
  assert.equal((await content.getContentById('programs', id)).title, winner);
  assert.equal((await content.getAdminContentById('programs', id)).revision, 'rev:1');
  pass('two concurrent edits of same legacy record: one commit, one stale conflict');
}

// 2. Independent sessions / sequential stale edit using an older token.
{
  const id = programs[1].id;
  data.set(`programs/${id}.json`, {...programs[1]});
  const base = {...programs[1]};
  const first = await mutate({section: 'programs', id, expected: concurrency.LEGACY_REVISION,
    record: {...base, title: 'first'}});
  assert.equal(first.commit.status, 'committed');
  const stale = await mutate({section: 'programs', id, expected: concurrency.LEGACY_REVISION,
    record: {...base, title: 'stale session'}});
  assert.equal(stale.commit.status, 'conflict');
  assert.equal(stale.commit.state.revision, 1);
  assert.equal((await content.getContentById('programs', id)).title, 'first');
  const fresh = await mutate({section: 'programs', id, expected: 'rev:1',
    record: {...base, title: 'fresh session'}});
  assert.equal(fresh.commit.status, 'committed');
  assert.equal(fresh.commit.state.revision, 2);
  assert.equal((await content.getContentById('programs', id)).title, 'fresh session');
  pass('independent sessions: stale revision rejected, reload token succeeds');
}

// 3. Different records mutate concurrently without loss.
{
  const ids = ['solo-a', 'solo-b', 'solo-c'];
  const results = await Promise.all(ids.map(id => mutate({
    section: 'gallery', id, create: true, expected: concurrency.NEW_REVISION,
    record: {id, title: id, category: 'Cats', src: '/images/about-spiritual.webp',
      summary: id, description: 'test'},
  })));
  assert(results.every(r => r.commit.status === 'committed' && r.published));
  const page = await content.contentPage('gallery', undefined, false, 'Cats');
  assert.deepEqual(page.rows.map(r => r.id), ids);
  pass('different records: concurrent creates all preserved, filtered page deterministic');
}

// 4. Concurrent create + delete and delete-vs-edit; no resurrection.
{
  const id = 'race-record';
  const created = await mutate({section: 'gallery', id, create: true,
    expected: concurrency.NEW_REVISION,
    record: {id, title: 'race', category: 'Race', src: '/images/about-spiritual.webp',
      summary: 's', description: 'd'}});
  assert.equal(created.commit.status, 'committed');
  assert.equal(created.commit.state.revision, 1);
  const deleted = await mutate({section: 'gallery', id, operation: 'delete', expected: 'rev:1'});
  assert.equal(deleted.commit.status, 'committed');
  assert.equal(deleted.commit.state.deleted, true);
  const editAfterDelete = await mutate({section: 'gallery', id, expected: 'rev:1',
    record: {id, title: 'resurrect', category: 'Race', src: '/images/about-spiritual.webp',
      summary: 's', description: 'd'}});
  assert.equal(editAfterDelete.commit.status, 'conflict');
  assert.equal(editAfterDelete.commit.state.deleted, true);
  assert.equal(await content.getContentById('gallery', id), null);
  assert.equal((await content.contentPage('gallery', undefined, false, 'Race')).rows.length, 0);
  const recreate = await mutate({section: 'gallery', id, create: true,
    expected: concurrency.NEW_REVISION,
    record: {id, title: 'recreate', category: 'Race', src: '/images/about-spiritual.webp',
      summary: 's', description: 'd'}});
  assert.equal(recreate.commit.status, 'conflict');
  pass('delete tombstone cannot be edited or resurrected by stale edit/create');

  const id2 = 'race-delete-vs-edit';
  await mutate({section: 'gallery', id: id2, create: true, expected: concurrency.NEW_REVISION,
    record: {id: id2, title: 'v1', category: 'Race', src: '/images/about-spiritual.webp',
      summary: 's', description: 'd'}});
  const [del, edit] = await Promise.all([
    mutate({section: 'gallery', id: id2, operation: 'delete', expected: 'rev:1'}),
    mutate({section: 'gallery', id: id2, expected: 'rev:1',
      record: {id: id2, title: 'v2', category: 'Race', src: '/images/about-spiritual.webp',
        summary: 's', description: 'd'}}),
  ]);
  assert.equal([del, edit].filter(r => r.commit.status === 'committed').length, 1);
  assert.equal([del, edit].filter(r => r.commit.status === 'conflict').length, 1);
  const final = await content.getContentById('gallery', id2);
  if (del.commit.status === 'committed') assert.equal(final, null);
  else assert.equal(final.title, 'v2');
  pass('concurrent delete vs edit: exactly one commits, final state matches winner');
}

// 5. Rapid consecutive mutations and R2 429 rate-limit retry.
{
  const id = 'rapid';
  let expected = concurrency.NEW_REVISION;
  let record = {id, title: '0', category: 'Rapid', src: '/images/about-spiritual.webp',
    summary: 's', description: 'd'};
  for (let i = 0; i < 6; i++) {
    if (i === 3) rateLimitOnce = true;
    const result = await mutate({section: 'gallery', id, create: i === 0,
      expected, record: {...record, title: String(i)}});
    assert.equal(result.commit.status, 'committed');
    assert.equal(result.commit.state.revision, i + 1);
    expected = concurrency.revisionToken(result.commit.state);
  }
  assert.equal((await content.getContentById('gallery', id)).title, '5');
  pass('rapid consecutive mutations survive a simulated R2 429 with CAS preserved');
}

// 6. Failure between R2 commit and index/canonical publication; retry is idempotent.
{
  const id = 'publish-failure';
  const record = {id, title: 'original', category: 'Failure', src: '/images/about-spiritual.webp',
    summary: 's', description: 'd'};
  failKey = `gallery/${id}.json`;
  const first = await mutate({section: 'gallery', id, create: true,
    expected: concurrency.NEW_REVISION, record});
  assert.equal(first.commit.status, 'committed');
  assert.equal(first.published, false);
  assert.equal(data.has(`gallery/${id}.json`), false);
  // Pointer may already exist but is inert until canonical exists.
  assert.equal((await content.contentPage('gallery', undefined, false, 'Failure')).rows.length, 0);
  failKey = undefined;
  const retry = await mutate({section: 'gallery', id, create: true,
    expected: concurrency.NEW_REVISION, record,
    operationId: first.operationId});
  assert.equal(retry.commit.status, 'replayed');
  assert.equal(retry.commit.state.revision, 1);
  assert.equal(retry.published, true);
  const page = await content.contentPage('gallery', undefined, false, 'Failure');
  assert.deepEqual(page.rows.map(r => r.id), [id]);
  assert.equal(page.rows.length, new Set(page.rows.map(r => r.id)).size);
  assert.equal((await content.getContentById('gallery', id)).title, 'original');
  // Same operation id with a different payload must not silently replay.
  const conflicting = await mutate({section: 'gallery', id, create: true,
    expected: concurrency.NEW_REVISION, record: {...record, title: 'changed'},
    operationId: first.operationId});
  assert.equal(conflicting.commit.status, 'invalid');
  pass('failed KV publication after R2 commit: inert index, retry replays and publishes once');
}

// 7. Category change leaves old pointer inert; no duplicate rows; unrelated intact.
{
  const id = 'publish-failure';
  const current = await content.getAdminContentById('gallery', id);
  const moved = await mutate({section: 'gallery', id, expected: current.revision,
    record: {...current.record, title: 'moved', category: 'Moved'}});
  assert.equal(moved.commit.status, 'committed');
  assert.equal((await content.contentPage('gallery', undefined, false, 'Failure')).rows.length, 0);
  const movedPage = await content.contentPage('gallery', undefined, false, 'Moved');
  assert.deepEqual(movedPage.rows.map(r => r.id), [id]);
  const all = await content.contentPage('gallery', undefined, true);
  assert.equal(all.rows.filter(r => r.id === id).length, 1);
  assert.equal(all.rows.find(r => r.id === id).title, 'moved');
  assert.equal(all.rows.find(r => r.id === id)._rev, 'rev:2');
  pass('category edit keeps old pointer inert and updates authoritative admin revision');
}

// 8. Deleted seed can be tombstoned; other seeds remain; legacy edit still works.
{
  const seed = seeds.gallery[0];
  assert(seed);
  const id = 'seed-0';
  const existing = await content.getLegacyContentById('gallery', id);
  assert(existing);
  const edit = await mutate({section: 'gallery', id, expected: concurrency.LEGACY_REVISION,
    record: {id, title: 'edited seed', category: existing.category, src: existing.src,
      summary: existing.summary, description: existing.description}});
  assert.equal(edit.commit.status, 'committed');
  assert.equal((await content.getContentById('gallery', id)).title, 'edited seed');
  const del = await mutate({section: 'gallery', id, operation: 'delete', expected: 'rev:1'});
  assert.equal(del.commit.status, 'committed');
  assert.equal(await content.getContentById('gallery', id), null);
  assert.equal((await content.contentPage('gallery', undefined, false)).rows.some(r => r.id === id), false);
  pass('seed records remain editable/deletable with tombstones preserved');
}

// 9. Admin read overlay returns authoritative R2 record even when KV lags.
{
  const id = 'overlay';
  const record = {id, title: 'first', category: 'Overlay', src: '/images/about-spiritual.webp',
    summary: 's', description: 'd'};
  await mutate({section: 'gallery', id, create: true, expected: concurrency.NEW_REVISION, record});
  const current = await content.getAdminContentById('gallery', id);
  const next = await mutate({section: 'gallery', id, expected: current.revision,
    record: {...record, title: 'second'}, publish: false});
  assert.equal(next.commit.status, 'committed');
  // KV still has the old canonical value, but admin overlay shows R2 revision 2.
  assert.equal(data.get(`gallery/${id}.json`).title, 'first');
  const admin = await content.getAdminContentById('gallery', id);
  assert.equal(admin.record.title, 'second');
  assert.equal(admin.revision, 'rev:2');
  // Retrying the publication by replaying the same operation restores KV.
  const replay = await mutate({section: 'gallery', id, expected: current.revision,
    record: {...record, title: 'second'}, operationId: next.operationId});
  assert.equal(replay.commit.status, 'replayed');
  assert.equal(data.get(`gallery/${id}.json`).title, 'second');
  pass('admin overlay serves latest committed R2 state while KV lags');
}

// 10. Navbar summaries match the legacy seed-first ordering for a frozen Programs fixture.
{
  for (const key of data.keys()) {
    if (key.startsWith('programs/') || key.startsWith('lookup/v1/programs/')) data.delete(key);
  }
  for (const key of states.keys()) {
    if (key.startsWith('system/content-state/v1/programs/')) states.delete(key);
  }

  const expected = new Map(programs.map(program => [program.id, {...program}]));
  const overriddenSeed = {...programs[0], shortTitle: 'updated seed title', status: 'live'};
  await content.publishCommitted('programs', programs[0].id, {...programs[0]});
  await content.publishCommitted('programs', programs[0].id, overriddenSeed);
  expected.set(programs[0].id, overriddenSeed);

  await content.publishCommitted('programs', programs[1].id, {...programs[1]});
  await content.publishCommitted('programs', programs[1].id, null);
  expected.delete(programs[1].id);

  const syntheticRows = Array.from({length: 30}, (_,index) => {
    const id = `fixture-${String(index).padStart(2, '0')}`;
    return {
      id, title: id, shortTitle: id, thumbnail: `/fixture/${id}.webp`,
      videoUrl: `https://example.invalid/${id}`, status: index % 2 ? 'past' : 'live',
    };
  });
  const createdRow = {
    id: 'fixture-new', title: 'fixture-new', shortTitle: 'fixture-new',
    thumbnail: '/fixture/fixture-new.webp', videoUrl: 'https://example.invalid/fixture-new',
    status: 'past',
  };
  for (const row of [...syntheticRows, createdRow].sort((a,b) => a.id < b.id ? -1 : a.id > b.id ? 1 : 0)) {
    await content.publishCommitted('programs', row.id, row);
    expected.set(row.id, row);
  }

  const readsBefore = reads;
  const listsBefore = lists;
  const summary = await content.programSummaries();
  navbarSummaryReads = reads - readsBefore;
  navbarSummaryLists = lists - listsBefore;
  assert.equal(summary.length, 35);
  assert.deepEqual(summary, [...expected.values()].map(({id,shortTitle,shortTitleEn,thumbnail,status}) =>
    ({id,shortTitle,shortTitleEn,thumbnail,status})));
  assert.equal(summary.some(row => row.id === programs[1].id), false);
  assert.equal(new Set(summary.map(row => row.id)).size, 35);
  assert.equal(lists - listsBefore, 2);
  assert(reads - readsBefore <= 100, 'navbar summary must keep batched reads bounded');
  pass('Programs navbar fixture matches all 35 legacy rows, IDs, fields and ordering in two bounded list pages');
}

{
  const category = 'नयाँ समूह';
  const row = {id:'new-group', category, categoryEn:'New group', title:'शीर्षक', titleEn:'Title'};
  await content.publishCommitted('gallery',row.id,row);
  const catalog = await content.categories('gallery',undefined,category);
  assert.equal(new Map(catalog.translations).get(category), 'New group');
  assert(!catalog.labels.includes('New group'));
  assert.equal((await content.contentPage('gallery',undefined,false,category)).rows[0].titleEn,'Title');
  await content.publishCommitted('gallery',row.id,{...row,categoryEn:'Updated group'});
  const translated = await content.categoryRows('gallery',[row],{labels:[],translations:[]},'en');
  assert.equal(translated[0].categoryEn,'Updated group');
  assert.equal(translated[0].category,category);
  assert.equal(row.categoryEn,'New group');
  pass('English catalog labels, canonical grouping and bounded off-page translation');
}

// Exercise actual form validation and publishing against the in-memory bindings.
{
  const paths = [];
  let authenticated = false;
  let origin = 'https://example.invalid';
  Object.assign(modules, {
    '@/lib/server/content': content,
    '@/lib/server/concurrency': concurrency,
    '@/lib/server/admin-session': {validSession: () => authenticated},
    '@/lib/server/publication-cover': {},
    'next/headers': {cookies: async () => new Map(), headers: async () => new Headers({origin,host:'localhost'})},
    'next/cache': {revalidatePath: path => paths.push(path)},
  });
  const {saveContent} = load('app/admin/actions.ts');
  const section = 'jyotish-consultation';
  const id = crypto.randomUUID();
  const form = new FormData();
  form.set('recordId', id);
  form.set('operationId', nextOp());
  form.set('title', 'परामर्श');
  form.set('description', 'विवरण');
  const create = () => saveContent(section, '', form);
  assert.equal((await create()).error, 'unauthorized');
  authenticated = true;
  assert.equal((await create()).error, 'invalid_origin');
  origin = 'http://localhost';
  assert.equal((await create()).error, 'invalid');
  form.set('titleEn', 'Guidance');
  form.set('descriptionEn', 'Details');
  const saved = await create();
  assert(saved.success);
  assert.equal((await create()).revision, saved.revision);
  assert(paths.includes('/'+section) && paths.includes('/en/'+section));
  form.set('operationId', nextOp());
  form.set('baseRevision', saved.revision);
  form.delete('titleEn');
  form.delete('descriptionEn');
  form.set('title', 'ज्योतिष');
  const edited = await saveContent(section, id, form);
  assert(edited.success);
  assert.equal(edited.record.titleEn, 'Guidance');
  assert.equal((await content.getContentById(section,id)).descriptionEn, 'Details');
  form.set('operationId', nextOp());
  form.set('baseRevision', edited.revision);
  form.set('operation','delete');
  form.set('confirm','yes');
  assert((await saveContent(section, id, form)).success);
  assert.equal(await content.getContentById(section,id), null);
  pass('Bilingual action: authorization, origin, required fields, retry, both paths, Nepali-only edit and delete');

  for (const [kind, defaults] of Object.entries(seeds)) {
    const legacyId = 'audit-legacy';
    const original = Object.fromEntries(Object.entries(defaults[0]).filter(([key]) => !key.endsWith('En')));
    original.id = legacyId;
    const key = kind + '/' + legacyId + '.json';
    data.set(key, original);
    const edit = new FormData();
    for (const field of content.fields[kind]) edit.set(field, original[field] ?? '');
    for (const source of ['KV', 'R2']) {
      const current = await content.getAdminContentById(kind, legacyId);
      assert.equal(current.record.titleEn, undefined);
      assert.equal(current.revision === concurrency.LEGACY_REVISION, source === 'KV');
      edit.set('operationId',nextOp());
      edit.set('baseRevision',current.revision);
      edit.set('title',original.title + ' परीक्षण');
      if (source === 'R2') edit.set('titleEn','Reviewed title');
      const result = await saveContent(kind,legacyId,edit);
      assert(result.success,kind + ': ' + source);
      for (const field of ['id','src','cover','thumbnail','videoUrl','icon','focus','status','category'])
        assert.equal(result.record[field],original[field]);
      assert.equal(data.get(key).titleEn, source === 'KV' ? undefined : 'Reviewed title');
      assert.equal((await content.getContentById(kind,legacyId)).titleEn,data.get(key).titleEn);
    }
    pass(kind + ': legacy KV edit, untranslated R2 edit, media and identity preserved');
  }
}

console.log(JSON.stringify({passed: reports.length, reports, kvReads: reads, kvWrites: writes,
  kvLists: lists, navbarSummaryReads, navbarSummaryLists,
  r2StateReads, r2StateWriteAttempts, r2StateWrites}));
