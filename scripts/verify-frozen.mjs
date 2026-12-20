import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';

export async function verifyFrozen({load, modules, seeds, content, mutate, concurrency}) {
  const baseline = 'c43fbe2eb15dac7385bc29b97db4122ca24942b1';
  function legacyModule(file) {
    return load(file, execFileSync('git', ['show', baseline + ':' + file], {encoding:'utf8'}));
  }
  // Both readers use the same in-memory bindings. Current imports are already resolved.
  modules['./storage'] = legacyModule('lib/server/storage.ts');
  const legacy = legacyModule('lib/server/content.ts');
  let total = 0;
  for (const [section, originals] of Object.entries(seeds)) {
    const base = originals.map((row,i) => ({...row, id:row.id ?? 'seed-' + i}));
    for (const record of base.slice(0,2)) {
      await content.publishCommitted(section, record.id, record);
      const result = await mutate({section, id:record.id, expected:concurrency.LEGACY_REVISION,
        operation:record === base[0] ? 'save' : 'delete', record:{...record,title:'edited'}});
      assert(result.published);
    }
    const field = section === 'programs' ? 'status' : 'category';
    for (let i = 0; i <= 30; i++) {
      const id = i === 30 ? 'fixture-new' : 'fixture-' + String(i).padStart(2,'0');
      const row = {...base[0], id, title:id};
      if (field === 'status') row.status = i % 2 ? 'past' : 'live';
      else if (section !== 'jyotish-consultation') row.category = 'group-' + i % 6;
      for (const key of ['thumbnail','cover','src']) if (key in row) row[key] = '/' + id + '.webp';
      await content.publishCommitted(section,id,row);
    }
    const expected = await legacy.listContent(section);
    assert.equal(expected.length, base.length + 30);
    assert.equal(expected[0].title,'edited');
    assert(!expected.some(row => row.id === base[1].id));
    total += expected.length;
    async function compare(admin, group) {
      const rows = [];
      let cursor;
      do {
        const page = await content.contentPage(section,cursor,admin,group);
        rows.push(...page.rows);
        cursor = page.next;
      } while (cursor);
      const exposed = new Set(['id',...content.fields[section],...modules['@/data/english-fields'].englishFields[section].map(key => key + 'En'),'focus','icon']);
      assert.deepEqual(rows.map(row => {
        const copy = {...row};
        delete copy._rev;
        return copy;
      }), expected.filter(row => !group || row[field] === group)
        .map(row => Object.fromEntries(Object.entries(row).filter(([k]) => exposed.has(k)))));
    }
    await compare(false);
    await compare(true);
    for (const {id} of [...expected,base[1]]) {
      assert.deepEqual(await content.getContentById(section,id), await legacy.getContentById(section,id));
    }
    const groups = new Set(expected.map(row => row[field]).filter(Boolean));
    for (const group of groups) await compare(false,group);
    if (section === 'programs') {
      assert.deepEqual(await content.programSummaries(),
        expected.map(({id,shortTitle,shortTitleEn,thumbnail,status}) => ({id,shortTitle,shortTitleEn,thumbnail,status})));
    } else if (groups.size) {
      assert.deepEqual(new Set((await content.categories(section)).labels),
        new Set([...groups,...base.map(row => row.category)]));
    }
    console.log(section, expected.length, 'rows matched');
  }
  assert.equal(total,144);
}
