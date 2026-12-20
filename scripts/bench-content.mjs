import * as crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { strict as assert } from 'node:assert';
import ts from 'typescript';

for (const size of [100, 1000, 5000]) {
  for (const baseline of [true, false]) {
    const data = new Map();
    let reads = 0, lists = 0, calls = 0, failKey;
    const stateObjects = new Map(); let stateEtag = 0;
    const imageBucket = {
      async get(key) {
        const entry = stateObjects.get(key);
        return entry ? {etag: entry.etag, async text() { return entry.body; }} : null;
      },
      async put(key, body, options) {
        const entry = stateObjects.get(key);
        const onlyIf = options?.onlyIf;
        if (onlyIf instanceof Headers) {
          const none = onlyIf.get('if-none-match');
          const match = onlyIf.get('if-match');
          if (none === '*' && entry) return null;
          if (match && (!entry || entry.etag !== match)) return null;
        } else if (onlyIf && typeof onlyIf === 'object') {
          if (onlyIf.etagDoesNotMatch === '*' && entry) return null;
          if (onlyIf.etagMatches && (!entry || entry.etag !== onlyIf.etagMatches)) return null;
        }
        stateObjects.set(key, {body: String(body), etag: ++stateEtag + ''});
        return {etag: String(stateEtag)};
      }
    };
    const kv = {
      async get(key) {
        calls++;
        if (Array.isArray(key)) {
          reads += key.length;
          return new Map(key.map(k => [k, data.get(k) ?? null]));
        }
        reads++;
        return data.get(key) ?? null;
      },
      async list({prefix,cursor = '0', limit = 1000}) {
        lists++;
        const keys = [...data.keys()].filter(k=>k.startsWith(prefix)).sort();
        const end = Number(cursor) + limit;
        return {keys: keys.slice(Number(cursor), end).map(name => ({name})),
          list_complete: end >= keys.length, cursor: String(end)};
      },
      async put(key, value) {
        if (key === failKey) throw new Error('synthetic interrupted write');
        data.set(key, JSON.parse(value));
      }
    };
    const modules = {
      'node:crypto':crypto, 'server-only': {}, 'next/server': {connection: async () => {}},
      react: {cache: fn => fn},
      '@opennextjs/cloudflare': {getCloudflareContext: () => ({env: {ADMIN_CONTENT: kv, ADMIN_IMAGES: imageBucket}})}
    };
    function load(file, legacy = baseline) {
      const source = legacy ? execFileSync('git', ['show', 'b6790c6:' + file], {encoding:'utf8'}) : readFileSync(file,'utf8');
      const result = {};
      const js = ts.transpile(source, {module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022});
      new Function('exports','require',js)(result, name => modules[name]);
      return result;
    }
    modules['@/data/english-fields'] = load('data/english-fields.ts', false);
    modules['./programs'] = load('data/programs.ts');
    modules['@/data/content-seed'] = load('data/content-seed.ts');
    modules['./storage'] = load('lib/server/storage.ts');
    modules['./concurrency'] = load('lib/server/concurrency.ts', false);
    const content = load('lib/server/content.ts');
    const [first,second] = modules['./programs'].programs;
    const put = row => data.set('programs/'+row.id+'.json',row);
    put({...first, title:'edited'});
    put({id:second.id,__deleted:true});
    for(let i=2;i<size;i++) put({...first,id:'test-'+i,...(i%11===0?{__deleted:true}:{})});
    const expected = [...data.values()].filter(v=>!v.__deleted).length;
    if (!baseline) {
      for (const row of [...data.values()]) {
        if (row.__deleted) continue;
        if (row.id==='test-98') row.status='live';
        await content.publishCommitted('programs',row.id,row);
      }
      reads = calls = 0;
    }
    const heap = process.memoryUsage().heapUsed;
    const cpu = process.cpuUsage();
    const start = performance.now();
    const rows = baseline ? (await Promise.all([content.listContent('programs'),content.listContent('programs')]))[0] : await content.programSummaries();
    const ms = performance.now()-start;
    const elapsed = process.cpuUsage(cpu);
    console.log(JSON.stringify({size,baseline,reads,lists,calls,ms:ms.toFixed(2),nodeCpuUs:elapsed.user+elapsed.system,
      heapDelta:process.memoryUsage().heapUsed-heap,bytes:Buffer.byteLength(JSON.stringify(rows))}));
    if (!baseline) {
      // The navbar has a separate 50-candidate budget per status. This
      // fixture has only one live pointer, plus five seeds in both batches.
      assert.equal(reads, 55);
      assert.equal(lists, 2);
      assert.equal(calls, 2);
      await content.programSummaries();
      assert.equal(lists,2);
      assert.equal(reads,55);
      const beforePages = {reads, lists};
      await Promise.all(['live','past'].map(status =>
        content.contentPage('programs',undefined,false,status)));
      assert(reads - beforePages.reads <= 24 && lists - beforePages.lists === 2);
      assert(rows.some(r=>r.id==="test-98"));
      const all = [];
      let cursor;
      do {
        const page = await content.contentPage('programs',cursor,true);
        all.push(...page.rows);
        cursor = page.next;
      } while(cursor);
      assert.equal(all[0].title,'edited');
      assert(!all.some(row=>row.id===second.id));
      assert.equal(new Set(all.map(row=>row.id)).size,all.length);
      assert.equal(all.length,modules['./programs'].programs.length-2+expected);
      // Load the actual original reader against the same indexed namespace.
      const storage = modules['./storage'];
      modules['./storage'] = load('lib/server/storage.ts',true);
      const legacy = load('lib/server/content.ts',true);
      modules['./storage'] = storage;
      assert.deepEqual((await legacy.listContent('programs')).map(row=>row.id),all.map(row=>row.id));
      for (const status of ['live','past']) {
        const ids = [];
        let after;
        do {
          const page = await content.contentPage('programs',after,false,status);
          ids.push(...page.rows.map(r=>r.id));
          after = page.next;
        } while(after);
        assert.deepEqual(ids,all.filter(r=>r.status===status).map(r=>r.id));
      }
      // Pointer is written first. Simulate failure of the authoritative write.
      failKey = 'gallery/interrupted.json';
      const entry = {id:'interrupted',title:'synthetic',category:'retry'};
      await assert.rejects(content.publishCommitted('gallery',entry.id,entry),/interrupted write/);
      const filtered = async category => (await content.contentPage('gallery',undefined,false,category)).rows;
      assert.equal((await filtered('retry')).length,0);
      failKey = undefined;
      await content.publishCommitted('gallery',entry.id,entry);
      await content.publishCommitted('gallery',entry.id,entry);
      assert.equal((await filtered('retry')).length,1);
      await Promise.all(['a','b'].map(id=>content.publishCommitted('gallery',id,{...entry,id})));
      assert.deepEqual((await filtered('retry')).map(r=>r.id),['a','b','interrupted']);
      await content.publishCommitted('gallery',entry.id,{...entry,category:'changed'});
      assert.equal((await filtered('retry')).length,2);
      await content.publishCommitted('gallery',entry.id,null);
      assert.equal((await filtered('changed')).length,0);
      await content.publishCommitted('programs', first.id, null);
      assert(!(await content.programSummaries()).some(row=>row.id===first.id));
      assert.equal(await content.getContentById('programs',first.id),null);
    }
  }
}
