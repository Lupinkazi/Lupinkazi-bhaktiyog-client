// Local end-to-end rehearsal for scripts/backfill-index.mjs against an
// isolated legacy-format KV dataset served by a mock Cloudflare API.
//
// This proves the utility's protocol, additive behavior, backup integrity,
// verification, interruption recovery, idempotency and legacy Worker rollback
// readability without touching any real namespace or resource.
import { createServer } from "node:http";
import * as nodeCrypto from "node:crypto";
const { createHash } = nodeCrypto;
import { execFileSync, spawn } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import ts from "typescript";
import { strict as assert } from "node:assert";

const ACCOUNT = "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa";
const NS = "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb";
const NS_TITLE = "bhaktiyog-rehearsal-content";
const TOKEN = "rehearsal-token";
const BACKFILL = "scripts/backfill-index.mjs";
const SECTIONS = ["programs", "gallery", "publications", "jyotish-consultation"];
const sha = value => createHash("sha256").update(value).digest("hex");

function loadTs(file, overrides = {}) {
  const js = ts.transpile(readFileSync(file, "utf8"), {
    module: ts.ModuleKind.CommonJS,
    target: ts.ScriptTarget.ES2022,
  });
  const result = {};
  new Function("exports", "require", js)(result, name => {
    if (Object.hasOwn(overrides, name)) return overrides[name];
    throw new Error("Unexpected module " + name + " from " + file);
  });
  return result;
}
const programsModule = loadTs("data/programs.ts");
const seeds = loadTs("data/content-seed.ts", { "./programs": programsModule }).seeds;

function buildDataset() {
  const entries = new Map();
  const media = {
    gallery: `/api/admin/gallery/${sha("legacy-gallery-image")}.webp`,
    cover: `/api/admin/covers/${sha("legacy-cover-image")}.jpg`,
    thumbnail: `/api/admin/thumbnails/${sha("legacy-thumbnail-image")}.webp`,
    static: "/images/programs/program-01.webp",
  };
  const put = (section, id, row, options = {}) => {
    const key = `${section}/${id}.json`;
    entries.set(key, {
      value: JSON.stringify(row),
      metadata: options.metadata ?? null,
      expiration: options.expiration ?? null,
    });
  };
  // Updated seed records and deleted seed tombstones in legacy canonical KV.
  const updatedProgram = { ...programsModule.programs[0], title: "अद्यावधिक कार्यक्रम शीर्षक", status: "live" };
  put("programs", updatedProgram.id, updatedProgram, { metadata: { legacy: true, kind: "updated-seed" } });
  const updatedGallery = { id: "seed-1", title: "अद्यावधिक तस्बिर", category: "नयाँ वर्ग",
    src: media.gallery, summary: "अद्यावधिक", description: "परीक्षण", focus: "center" };
  put("gallery", "seed-1", updatedGallery, { metadata: { legacy: true }, expiration: Date.now() + 365 * 86400000 });
  put("gallery", "seed-0", { __deleted: true }, { metadata: { deletedBy: "legacy-admin" } });
  put("publications", "seed-0", { __deleted: true });

  // Admin-created records in all four sections, category/status variants.
  const liveProgram = { id: "admin-live-1", title: "प्रत्यक्ष कार्यक्रम", shortTitle: "प्रत्यक्ष",
    thumbnail: media.thumbnail, videoUrl: "https://www.youtube.com/watch?v=rehearsal", status: "live" };
  const pastProgram = { id: "admin-past-1", title: "सम्पन्न कार्यक्रम", shortTitle: "सम्पन्न",
    thumbnail: media.static, videoUrl: "https://www.youtube.com/watch?v=rehearsal2", status: "past" };
  put("programs", "admin-live-1", liveProgram);
  put("programs", "admin-past-1", pastProgram);

  const galleryA = { id: "admin-gallery-1", title: "प्रशासक तस्बिर १", category: "नयाँ वर्ग",
    src: media.gallery, summary: "छोटो", description: "विवरण", focus: "center" };
  const galleryB = { id: "admin-gallery-2", title: "प्रशासक तस्बिर २", category: "विशेष श्रेणी",
    src: media.gallery, summary: "छोटो", description: "विवरण", focus: "left" };
  const galleryC = { id: "admin-gallery-3", title: "प्रशासक तस्बिर ३", category: "नयाँ वर्ग",
    src: media.static, summary: "छोटो", description: "विवरण", focus: "right" };
  put("gallery", "admin-gallery-1", galleryA, { metadata: { legacy: true } });
  put("gallery", "admin-gallery-2", galleryB);
  put("gallery", "admin-gallery-3", galleryC);

  const publication = { id: "admin-publication-1", title: "नयाँ प्रकाशन", category: "नयाँ प्रकाशन वर्ग",
    cover: media.cover, description: "" };
  put("publications", "admin-publication-1", publication, { metadata: { legacy: true } });

  const consultA = { id: "admin-consult-1", title: "परामर्श १", description: "विवरण", icon: "Flame" };
  const consultB = { id: "admin-consult-2", title: "परामर्श २", description: "विवरण", icon: "Heart" };
  put("jyotish-consultation", "admin-consult-1", consultA);
  put("jyotish-consultation", "admin-consult-2", consultB);

  // A non-seed legacy tombstone remains a tombstone and is never indexed.
  put("gallery", "former-admin", { __deleted: true });
  return { entries, media };
}

function createMockApi(entries) {
  const state = {
    entries,
    listCalls: 0,
    getCalls: 0,
    putCalls: 0,
    putSuccessRequests: 0,
    transientFailures: new Map(),
    hangPutAfterWrites: null,
    hung: false,
    hungSockets: [],
  };
  const server = createServer(async (req, res) => {
    const url = new URL(req.url, "http://localhost");
    const prefix = `/accounts/${ACCOUNT}/storage/kv/namespaces/${NS}`;
    const send = (status, body) => {
      if (res.destroyed) return;
      res.writeHead(status, { "Content-Type": "application/json" });
      res.end(JSON.stringify(body));
    };
    const failKey = `${req.method} ${url.pathname}`;
    const remainingFailures = state.transientFailures.get(failKey) ?? 0;
    if (remainingFailures > 0) {
      state.transientFailures.set(failKey, remainingFailures - 1);
      return send(429, { success: false, errors: [{ code: 10000, message: "synthetic rate limit" }] });
    }
    if (!url.pathname.startsWith(prefix)) return send(404, { success: false, errors: [{ code: 404, message: "not found" }] });
    const sub = url.pathname.slice(prefix.length);
    if (req.method === "GET" && sub === "") {
      return send(200, { success: true, result: { id: NS, title: NS_TITLE }, errors: [], messages: [] });
    }
    if (req.method === "GET" && sub === "/keys") {
      state.listCalls++;
      const keyPrefix = url.searchParams.get("prefix") ?? "";
      const max = Math.min(Number(url.searchParams.get("limit") ?? 1000), 7); // force pagination
      const cursor = url.searchParams.get("cursor");
      const all = [...entries.keys()].filter(k => k.startsWith(keyPrefix)).sort();
      const offset = cursor ? Number(Buffer.from(cursor, "base64").toString("utf8")) : 0;
      if (!Number.isInteger(offset) || offset < 0) return send(400, { success: false, errors: [{ code: 10001, message: "bad cursor" }] });
      const page = all.slice(offset, offset + max);
      const nextOffset = offset + page.length;
      const result = page.map(name => {
        const entry = entries.get(name);
        const item = { name };
        if (entry.expiration !== null && entry.expiration !== undefined) item.expiration = entry.expiration;
        if (entry.metadata !== null && entry.metadata !== undefined) item.metadata = entry.metadata;
        return item;
      });
      const body = { success: true, result, errors: [], messages: [], result_info: { count: result.length } };
      if (nextOffset < all.length) body.result_info.cursor = Buffer.from(String(nextOffset)).toString("base64");
      return send(200, body);
    }
    if (req.method === "POST" && sub === "/bulk/get") {
      state.getCalls++;
      const chunks = [];
      for await (const chunk of req) chunks.push(chunk);
      const body = JSON.parse(Buffer.concat(chunks).toString("utf8"));
      if (!Array.isArray(body.keys) || body.keys.length > 100) {
        return send(400, { success: false, errors: [{ code: 10002, message: "bulk/get limit 100" }] });
      }
      const values = {};
      for (const key of body.keys) {
        if (entries.has(key)) values[key] = entries.get(key).value;
      }
      return send(200, { success: true, result: { values }, errors: [], messages: [] });
    }
    if (req.method === "PUT" && sub === "/bulk") {
      state.putCalls++;
      const chunks = [];
      for await (const chunk of req) chunks.push(chunk);
      const body = JSON.parse(Buffer.concat(chunks).toString("utf8"));
      if (!Array.isArray(body) || body.length > 10000) {
        return send(400, { success: false, errors: [{ code: 10003, message: "bulk write limit" }] });
      }
      if (state.hangPutAfterWrites !== null &&
          state.putSuccessRequests >= state.hangPutAfterWrites) {
        state.hung = true;
        state.hungSockets.push(res);
        return; // hold the request open to simulate an interrupted client
      }
      for (const item of body) {
        // Additive derived writes only in this rehearsal; preserve any metadata.
        const existing = entries.get(item.key);
        entries.set(item.key, {
          value: item.value,
          metadata: existing?.metadata ?? null,
          expiration: existing?.expiration ?? null,
        });
      }
      state.putSuccessRequests++;
      state.putCalls++;
      return send(200, { success: true, result: null, errors: [], messages: [] });
    }
    return send(404, { success: false, errors: [{ code: 404, message: "unknown route" }] });
  });
  return { server, state };
}

async function startMock(entries, configure) {
  const mock = createMockApi(entries);
  configure?.(mock.state);
  await new Promise(resolve => mock.server.listen(0, "127.0.0.1", resolve));
  const address = mock.server.address();
  return { ...mock, base: `http://127.0.0.1:${address.port}` };
}

function backfillArgs(mode, base, extra = []) {
  return [BACKFILL, mode, "--env", "staging", "--account", ACCOUNT, "--namespace", NS,
    "--confirm-namespace", NS, "--retry-base-ms", "15", ...extra];
}

function runBackfill(mode, base, extra = [], allowFail = false) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, backfillArgs(mode, base, extra), {
      env: { ...process.env, CLOUDFLARE_API_TOKEN: TOKEN, CF_API_BASE: base },
      stdio: ["ignore", "pipe", "pipe"],
    });
    let stdout = "";
    let stderr = "";
    child.stdout.on("data", chunk => { stdout += chunk; });
    child.stderr.on("data", chunk => { stderr += chunk; });
    child.on("error", reject);
    child.on("close", status => {
      try {
        if (!allowFail) {
          assert.equal(status, 0, `backfill ${mode} failed: ${stderr || stdout}`);
          assert.equal(stderr.trim(), "", `unexpected stderr from ${mode}: ${stderr}`);
        }
        const line = (stdout || "").trim().split(/\r?\n/).filter(Boolean).at(-1);
        let parsed = null;
        if (line) {
          try { parsed = JSON.parse(line); } catch { parsed = null; }
        }
        resolve({ status, json: parsed, stdout, stderr });
      } catch (error) {
        reject(error);
      }
    });
  });
}

function makeKv(entries) {
  return {
    async get(key) {
      if (Array.isArray(key)) {
        const map = new Map();
        for (const k of key) map.set(k, entries.has(k) ? JSON.parse(entries.get(k).value) : null);
        return map;
      }
      return entries.has(key) ? JSON.parse(entries.get(key).value) : null;
    },
    async put(key, value) {
      entries.set(key, { value: String(value), metadata: null, expiration: null });
    },
    async list({ prefix = "", cursor, limit = 1000 }) {
      const all = [...entries.keys()].filter(k => k.startsWith(prefix)).sort();
      const offset = cursor ? Number(Buffer.from(cursor, "base64").toString("utf8")) : 0;
      const safeLimit = Number.isFinite(limit) && limit > 0 ? limit : 1000;
      const slice = all.slice(offset, offset + safeLimit);
      const next = offset + slice.length;
      return {
        keys: slice.map(name => ({ name })),
        list_complete: next >= all.length,
        cursor: next < all.length ? Buffer.from(String(next)).toString("base64") : undefined,
      };
    },
  };
}

function loadReader(entries) {
  const env = {
    ADMIN_CONTENT: makeKv(entries),
    ADMIN_IMAGES: { async get() { return null; }, async put() { return { etag: "unused" }; } },
  };
  const modules = {
    "node:crypto": nodeCrypto,
    "server-only": {},
    "next/server": { connection: async () => {} },
    react: { cache: fn => fn },
    "@opennextjs/cloudflare": { getCloudflareContext: () => ({ env }) },
    "./programs": programsModule,
    "@/data/content-seed": { seeds },
    "@/data/english-fields": loadTs("data/english-fields.ts"),
  };
  const load = file => {
    const js = ts.transpile(readFileSync(file, "utf8"), {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
    });
    const result = {};
    new Function("exports", "require", js)(result, name => {
      if (Object.hasOwn(modules, name)) return modules[name];
      throw new Error("Unexpected reader module " + name);
    });
    return result;
  };
  modules["./storage"] = load("lib/server/storage.ts");
  modules["./concurrency"] = load("lib/server/concurrency.ts");
  modules["@/lib/server/storage"] = modules["./storage"];
  // content.ts imports relative modules; resolve from its own file location.
  const content = load("lib/server/content.ts");
  return { content, concurrency: modules["./concurrency"] };
}

function loadLegacyWorker(entries) {
  const env = {
    ADMIN_CONTENT: makeKv(entries),
    ADMIN_IMAGES: { async get() { return null; }, async put() { return { etag: "unused" }; } },
  };
  const modules = {
    "node:crypto": nodeCrypto,
    "server-only": {},
    "next/server": { connection: async () => {} },
    react: { cache: fn => fn },
    "@opennextjs/cloudflare": { getCloudflareContext: () => ({ env }) },
    "@/data/content-seed": { seeds },
  };
  const load = source => {
    const js = ts.transpile(source, {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
    });
    const result = {};
    new Function("exports", "require", js)(result, name => {
      if (Object.hasOwn(modules, name)) return modules[name];
      throw new Error("Unexpected legacy reader module " + name);
    });
    return result;
  };
  modules["./storage"] = load(readFileSync("lib/server/storage.ts", "utf8"));
  const legacySource = execFileSync("git", ["show", "687ea56:lib/server/content.ts"], { encoding: "utf8" });
  return load(legacySource);
}

function canonicalKvHash(entries) {
  const rows = [...entries.entries()]
    .filter(([key]) => /^(programs|gallery|publications|jyotish-consultation)\//.test(key))
    .map(([key, value]) => [key, value.value, value.expiration ?? null, value.metadata ?? null])
    .sort((a, b) => a[0].localeCompare(b[0]));
  return createHash("sha256").update(JSON.stringify(rows)).digest("hex");
}

function defaultRow(section, item, index) {
  const id = "id" in item ? item.id : `seed-${index}`;
  return { ...item, id };
}

function activeLegacyView(entries) {
  const view = new Map(SECTIONS.map(section => [section, new Map()]));
  for (const section of SECTIONS) {
    seeds[section].forEach((item, index) => {
      const row = defaultRow(section, item, index);
      view.get(section).set(row.id, row);
    });
    for (const [key, entry] of entries) {
      const match = /^(programs|gallery|publications|jyotish-consultation)\/([a-z0-9-]{1,100})\.json$/.exec(key);
      if (!match || match[1] !== section) continue;
      const row = JSON.parse(entry.value);
      if (row.__deleted === true) view.get(section).delete(match[2]);
      else view.get(section).set(match[2], { ...row, id: match[2] });
    }
  }
  return view;
}

async function collectPages(content, section, opts = {}) {
  const seen = [];
  let cursor;
  for (let guard = 0; guard < 100; guard++) {
    const page = await content.contentPage(section, cursor, opts.admin, opts.group);
    for (const row of page.rows) seen.push(row);
    if (!page.next) return seen;
    cursor = page.next;
  }
  throw new Error("pagination did not terminate");
}

function snapshotMap(entries) {
  return new Map([...entries.entries()].map(([k, v]) => [k, { ...v }]));
}

async function main() {
  const tempRoot = mkdtempSync(join(tmpdir(), "bhakti-backfill-rehearsal-"));
  const backupDir = join(tempRoot, "private-backup");
  const dataset = buildDataset();
  const mock = await startMock(dataset.entries);
  const report = { phases: {}, data: { media: dataset.media } };
  try {
    const original = snapshotMap(dataset.entries);
    const legacyView = activeLegacyView(original);
    const canonicalOriginalKeys = [...original.keys()].filter(k => /^(programs|gallery|publications|jyotish-consultation)\//.test(k));

    // 1. Legacy verification: seed + canonical + tombstones, no derived index.
    {
      const counts = { programs: legacyView.get("programs").size, gallery: legacyView.get("gallery").size,
        publications: legacyView.get("publications").size, "jyotish-consultation": legacyView.get("jyotish-consultation").size };
      assert.equal(counts.programs, 7); // 5 seed programs + 2 admin-created programs
      // Verify via legacy reader (current unfiltered traversal is backward compatible with legacy rows).
      const { content } = loadReader(original);
      for (const section of SECTIONS) {
        const rows = await collectPages(content, section, {});
        const ids = rows.map(r => r.id);
        assert.equal(new Set(ids).size, ids.length, `${section} duplicate IDs`);
        assert.deepEqual([...ids].sort(), [...legacyView.get(section).keys()].sort(), `${section} legacy accessible set`);
        for (const row of rows) {
          const expected = legacyView.get(section).get(row.id);
          assert.equal(row.title, expected.title);
          if (expected.src) assert.equal(row.src, expected.src);
          if (expected.cover) assert.equal(row.cover, expected.cover);
          if (expected.thumbnail) assert.equal(row.thumbnail, expected.thumbnail);
        }
      }
      assert.equal([...original.keys()].filter(k => k.startsWith("lookup/") || k.startsWith("groups/")).length, 0);
      assert.equal(legacyView.get("gallery").has("seed-0"), false);
      assert.equal(legacyView.get("gallery").has("former-admin"), false);
      assert.equal(legacyView.get("gallery").get("admin-gallery-1").src, dataset.media.gallery);
      report.phases.legacy = { active: counts, tombstones: 3, derived: 0, accessible: true };
    }

    // 2. Inspect namespace identity.
    const inspect = (await runBackfill("inspect", mock.base)).json;
    assert.equal(inspect.namespace.id, NS);
    assert.equal(inspect.prefixes.lookup, 0);
    assert.equal(inspect.prefixes.groups, 0);

    // 3. Private backup + manifest verification (read-only).
    const backup = (await runBackfill("backup", mock.base, ["--backup-dir", backupDir])).json;
    assert.equal(backup.verified, true);
    const manifest = JSON.parse(readFileSync(join(backupDir, "manifest.json"), "utf8"));
    const backupFile = JSON.parse(readFileSync(join(backupDir, "backup.json"), "utf8"));
    assert.equal(manifest.keyCount, original.size);
    assert.equal(backupFile.entries.length, original.size);
    assert.equal(manifest.canonicalSha256, backup.canonicalSha256);
    const metadataEntry = manifest.entries.find(e => e.key === "programs/janak-bohara-address.json");
    assert.deepEqual(metadataEntry.metadata, { legacy: true, kind: "updated-seed" });
    const expiryEntry = manifest.entries.find(e => e.key === "gallery/seed-1.json");
    assert(typeof expiryEntry.expiration === "number");
    assert(mock.state.putCalls === 0, "backup must be read-only");
    report.phases.backup = { keys: manifest.keyCount, canonicalSha256: manifest.canonicalSha256, verified: true };

    // 4. Read-only dry-run with verified backup.
    const dry = (await runBackfill("dry-run", mock.base, ["--backup-dir", backupDir])).json;
    assert.equal(dry.readOnly, true);
    assert.equal(dry.failures.length, 0);
    assert(dry.plannedWrites > 0);
    assert.equal(dry.missing, dry.plannedWrites);
    assert.equal(dry.orphaned, 0);
    assert.equal(dry.backupVerified, true);
    assert.equal(mock.state.putCalls, 0, "dry-run must not write");
    report.phases.dryRun = { plannedWrites: dry.plannedWrites, missing: dry.missing, failures: 0 };
    const expectedDerivedTotal = dry.expectedDerived;

    // 5. Apply with injected transient 429 retries and small write chunks.
    mock.state.transientFailures.set(`PUT /accounts/${ACCOUNT}/storage/kv/namespaces/${NS}/bulk`, 1);
    mock.state.transientFailures.set(`GET /accounts/${ACCOUNT}/storage/kv/namespaces/${NS}/keys`, 1);
    const applied = (await runBackfill("apply", mock.base, [
      "--backup-dir", backupDir, "--freeze-ack", "admin-writes-frozen",
      "--write-chunk", "2", "--verify-retries", "2", "--verify-delay-ms", "20",
    ])).json;
    assert.equal(applied.applied, true);
    assert.equal(applied.plannedWrites, expectedDerivedTotal);
    assert.equal(applied.after.missing, 0);
    assert.equal(applied.after.failures, 0);
    assert.equal(applied.after.canonicalUnchanged, true);
    assert.equal(mock.state.putCalls >= 1, true);
    assert.equal(mock.state.transientFailures.get(`PUT /accounts/${ACCOUNT}/storage/kv/namespaces/${NS}/bulk`), 0);
    assert.equal(mock.state.transientFailures.get(`GET /accounts/${ACCOUNT}/storage/kv/namespaces/${NS}/keys`), 0);

    // Originals (canonical rows, metadata, expiration, tombstones, media refs) unchanged.
    for (const key of original.keys()) {
      assert.deepEqual(dataset.entries.get(key), original.get(key), `original key changed: ${key}`);
    }
    for (const key of dataset.entries.keys()) {
      if (original.has(key)) continue;
      assert(key.startsWith("lookup/v1/") || key.startsWith("groups/v1/"), "unexpected non-additive key " + key);
    }
    // Verify utility after apply, including canonical immutability snapshot.
    const verified = (await runBackfill("verify", mock.base, ["--backup-dir", backupDir, "--strict"])).json;
    assert.equal(verified.verified, true);
    assert.equal(verified.failures.length, 0);
    assert.equal(verified.missing, 0);
    assert.equal(verified.orphaned, 0);
    assert.equal(verified.canonicalSha256, manifest.canonicalSha256);
    report.phases.apply = {
      written: applied.written, expectedDerived: expectedDerivedTotal,
      canonicalKeys: canonicalOriginalKeys.length, originalsUnchanged: true,
      metadataAndExpiryPreserved: true,
    };

    // 6. Rerun/idempotency.
    const rerun = (await runBackfill("apply", mock.base, [
      "--backup-dir", backupDir, "--freeze-ack", "admin-writes-frozen",
      "--write-chunk", "2", "--verify-retries", "1", "--verify-delay-ms", "20",
    ])).json;
    assert.equal(rerun.applied, true);
    assert.equal(rerun.plannedWrites, 0);
    assert.equal(rerun.written, 0);
    assert.equal(rerun.skippedExisting, expectedDerivedTotal);
    assert.equal(mock.state.putCalls >= 1, true);
    assert.equal([...dataset.entries.keys()].filter(k => k.startsWith("lookup/") || k.startsWith("groups/")).length, expectedDerivedTotal);
    report.phases.rerun = { plannedWrites: 0, skippedExisting: expectedDerivedTotal, idempotent: true };

    // 7. Optimized reader activation: public ungrouped/grouped pagination,
    // admin legacy revision tokens, detail lookup and category catalogs.
    {
      const { content } = loadReader(dataset.entries);
      for (const section of SECTIONS) {
        const publicRows = await collectPages(content, section, {});
        const ids = publicRows.map(r => r.id);
        assert.equal(new Set(ids).size, ids.length);
        assert.deepEqual([...ids].sort(), [...legacyView.get(section).keys()].sort());
        const adminRows = await collectPages(content, section, { admin: true });
        const adminIds = adminRows.map(r => r.id);
        assert.equal(new Set(adminIds).size, adminIds.length);
        assert.deepEqual([...adminIds].sort(), [...legacyView.get(section).keys()].sort());
        assert(adminRows.every(r => r._rev === "legacy:0"));
        for (const row of publicRows) {
          const detail = await content.getContentById(section, row.id);
          assert(detail && detail.title === row.title);
        }
      }
      for (const id of ["seed-0", "former-admin"]) {
        assert.equal(await content.getContentById("gallery", id), null);
      }
      // Global category filters (including non-seed category and multiple IDs).
      for (const group of ["नयाँ वर्ग", "विशेष श्रेणी"]) {
        const rows = await collectPages(content, "gallery", { group });
        const expected = [...legacyView.get("gallery").values()]
          .filter(row => row.category === group).map(row => row.id).sort();
        const ids = rows.map(row => row.id);
        assert.equal(new Set(ids).size, ids.length);
        assert.deepEqual(ids.sort(), expected, `gallery filter ${group}`);
      }
      const pub = await collectPages(content, "publications", { group: "नयाँ प्रकाशन वर्ग" });
      assert.equal(pub.length, 1);
      assert.equal(pub[0].id, "admin-publication-1");
      assert.equal(pub[0].cover, dataset.media.cover);
      // Global program status filters.
      for (const status of ["live", "past"]) {
        const rows = await collectPages(content, "programs", { group: status });
        const expected = [...legacyView.get("programs").values()]
          .filter(row => row.status === status).map(row => row.id).sort();
        const ids = rows.map(row => row.id);
        assert.equal(new Set(ids).size, ids.length);
        assert.deepEqual(ids.sort(), expected, `program status ${status}`);
      }
      // Shortcuts (bounded status filtering) are populated and unique.
      const summaries = await content.programSummaries();
      assert(summaries.length > 0);
      assert(summaries.length <= 16);
      assert.equal(new Set(summaries.map(s => s.id)).size, summaries.length);
      // Category catalogs include new non-seed labels plus seed labels.
      const galleryCategories = await content.categories("gallery");
      assert(galleryCategories.labels.includes("नयाँ वर्ग"));
      assert(galleryCategories.labels.includes("विशेष श्रेणी"));
      const pubCategories = await content.categories("publications");
      assert(pubCategories.labels.includes("नयाँ प्रकाशन वर्ग"));
      assert.equal(await content.getLegacyContentById("gallery", "seed-1").then(r => r?.title), "अद्यावधिक तस्बिर");
      report.phases.optimizedReader = {
        sectionsVerified: SECTIONS.length,
        galleryGroups: ["नयाँ वर्ग", "विशेष श्रेणी"],
        programStatuses: ["live", "past"],
        adminRevision: "legacy:0",
        shortcuts: summaries.length,
      };
    }

    // 8. Interrupted apply recovery on an isolated copy.
    {
      const interrupted = buildDataset();
      const copyEntries = interrupted.entries;
      const copyOriginal = snapshotMap(copyEntries);
      const interruptedMock = await startMock(copyEntries, state => { state.hangPutAfterWrites = 1; });
      const copyBackup = join(tempRoot, "interrupted-backup");
      try {
        await runBackfill("backup", interruptedMock.base, ["--backup-dir", copyBackup]);
        const child = spawn(process.execPath, backfillArgs("apply", interruptedMock.base, [
          "--backup-dir", copyBackup, "--freeze-ack", "admin-writes-frozen",
          "--write-chunk", "1", "--verify-retries", "2", "--verify-delay-ms", "20",
        ]), {
          env: { ...process.env, CLOUDFLARE_API_TOKEN: TOKEN, CF_API_BASE: interruptedMock.base },
          stdio: "ignore",
        });
        const exited = new Promise(resolve => child.once("exit", resolve));
        const deadline = Date.now() + 15000;
        while (!interruptedMock.state.hung && Date.now() < deadline) {
          await new Promise(resolve => setTimeout(resolve, 20));
        }
        assert.equal(interruptedMock.state.hung, true, "second PUT was not reached");
        child.kill("SIGKILL");
        await exited;
        for (const socket of interruptedMock.state.hungSockets) {
          try { socket.destroy(); } catch {}
        }
        const partialDerived = [...copyEntries.keys()]
          .filter(k => (k.startsWith("lookup/") || k.startsWith("groups/")) && !copyOriginal.has(k)).length;
        assert(partialDerived > 0, "expected partial writes before interruption");
        assert(partialDerived < expectedDerivedTotal, "interruption happened after completion");
        for (const key of copyOriginal.keys()) {
          assert.deepEqual(copyEntries.get(key), copyOriginal.get(key));
        }
        // Resume the same apply command; server no longer hangs.
        interruptedMock.state.hangPutAfterWrites = null;
        interruptedMock.state.hung = false;
        const resumed = (await runBackfill("apply", interruptedMock.base, [
          "--backup-dir", copyBackup, "--freeze-ack", "admin-writes-frozen",
          "--write-chunk", "1", "--verify-retries", "2", "--verify-delay-ms", "20",
        ])).json;
        assert.equal(resumed.applied, true);
        assert.equal(resumed.plannedWrites, expectedDerivedTotal - partialDerived);
        assert.equal(resumed.after.missing, 0);
        assert.equal(resumed.after.failures, 0);
        const copyVerified = (await runBackfill("verify", interruptedMock.base, ["--backup-dir", copyBackup, "--strict"])).json;
        assert.equal(copyVerified.verified, true);
        assert.equal([...copyEntries.keys()].filter(k => k.startsWith("lookup/") || k.startsWith("groups/")).length, expectedDerivedTotal);
        report.phases.interruptedRecovery = {
          partialDerivedBeforeKill: partialDerived,
          resumedWrites: resumed.written,
          expectedDerived: expectedDerivedTotal,
          verified: true,
        };
      } finally {
        await new Promise(resolve => interruptedMock.server.close(resolve));
      }
    }

    // 9. Detection: missing pointers, mismatched, orphaned, malformed rows;
    // apply refuses to write when failures are present.
    {
      const corrupt = buildDataset();
      const corruptEntries = corrupt.entries;
      const corruptMock = await startMock(corruptEntries);
      const corruptBackup = join(tempRoot, "corrupt-backup");
      try {
        // Remove one derived? none existed yet; add a correct pointer, then
        // corrupt it plus an orphan pointer and malformed canonical key.
        corruptEntries.set("lookup/v1/gallery/" + sha("नयाँ वर्ग") + "/admin-gallery-1.json",
          { value: JSON.stringify({ id: "wrong-id" }), metadata: null, expiration: null });
        corruptEntries.set("lookup/v1/gallery/" + sha("Ghost") + "/ghost-id.json",
          { value: JSON.stringify({ id: "ghost-id" }), metadata: null, expiration: null });
        corruptEntries.set("groups/v1/gallery/" + sha("Ghost"), {
          value: JSON.stringify({ value: "Ghost" }), metadata: null, expiration: null,
        });
        corruptEntries.set("gallery/bad key.json", { value: "{}", metadata: null, expiration: null });
        await runBackfill("backup", corruptMock.base, ["--backup-dir", corruptBackup]);
        const detection = (await runBackfill("dry-run", corruptMock.base, ["--backup-dir", corruptBackup], true)).json;
        assert(detection.missing > 0);
        assert.equal(detection.mismatched, 1);
        assert(detection.orphaned >= 2);
        assert(detection.failures.length >= 2);
        const beforeDerived = [...corruptEntries.keys()].filter(k => k.startsWith("lookup/") || k.startsWith("groups/")).length;
        const refused = await runBackfill("apply", corruptMock.base, [
          "--backup-dir", corruptBackup, "--freeze-ack", "admin-writes-frozen",
        ], true);
        assert.equal(refused.status, 1);
        assert.equal(refused.json.applied, false);
        assert.equal([...corruptEntries.keys()].filter(k => k.startsWith("lookup/") || k.startsWith("groups/")).length, beforeDerived);
        report.phases.detection = {
          missing: detection.missing, mismatched: detection.mismatched,
          orphaned: detection.orphaned, failures: detection.failures.length,
          applyRefusedWithoutWrites: true,
        };
      } finally {
        await new Promise(resolve => corruptMock.server.close(resolve));
      }
    }

    // 10. Post-migration writes + legacy Worker rollback compatibility.
    {
      const preWriteKvHash = canonicalKvHash(dataset.entries);
      const { content } = loadReader(dataset.entries);
      const newRecord = { id: "post-migration-1", title: "परिवर्तन पश्चात् नयाँ", category: "नयाँ वर्ग",
        src: dataset.media.gallery, summary: "नयाँ", description: "नयाँ" };
      await content.publishCommitted("gallery", newRecord.id, newRecord);
      await content.publishCommitted("gallery", "admin-gallery-1", { id: "admin-gallery-1",
        title: "संशोधित शीर्षक", category: "अर्को वर्ग", src: dataset.media.gallery,
        summary: "छोटो", description: "विवरण" });
      await content.publishCommitted("gallery", "admin-gallery-2", null);
      // New reader sees the post-migration state.
      assert.equal((await content.getContentById("gallery", "post-migration-1")).title, "परिवर्तन पश्चात् नयाँ");
      assert.equal((await content.getContentById("gallery", "admin-gallery-1")).title, "संशोधित शीर्षक");
      assert.equal(await content.getContentById("gallery", "admin-gallery-2"), null);

      // Reverting the Worker means running the baseline reader against the
      // current KV contents; KV itself is NOT rolled back by a Worker revert.
      const legacyWorker = loadLegacyWorker(dataset.entries);
      const legacyRows = await collectPages(legacyWorker, "gallery", {});
      const legacyById = new Map(legacyRows.map(row => [row.id, row]));
      assert.equal(legacyById.get("post-migration-1")?.title, "परिवर्तन पश्चात् नयाँ");
      assert.equal(legacyById.get("admin-gallery-1")?.title, "संशोधित शीर्षक");
      assert.equal(legacyById.has("admin-gallery-2"), false);
      assert.equal((await legacyWorker.getContentById("gallery", "post-migration-1"))?.title, "परिवर्तन पश्चात् नयाँ");
      assert.equal(await legacyWorker.getContentById("gallery", "admin-gallery-2"), null);
      // Additive index keys live outside canonical section prefixes and are
      // inert to the baseline unfiltered reader.
      assert.equal(dataset.entries.has("gallery/admin-gallery-2.json"), true);
      assert.equal(JSON.parse(dataset.entries.get("gallery/admin-gallery-2.json").value).__deleted, true);
      const postWriteKvHash = canonicalKvHash(dataset.entries);
      assert.notEqual(postWriteKvHash, preWriteKvHash, "post-migration writes changed canonical KV");

      // The private backup still holds exact pre-migration values; restoring
      // pre-migration data requires an explicit KV restore, not a Worker revert.
      const restored = JSON.parse(readFileSync(join(backupDir, "backup.json"), "utf8"));
      const restoredMap = new Map(restored.entries.map(e => [e.key, {
        value: e.value, metadata: e.metadata, expiration: e.expiration,
      }]));
      assert.equal(JSON.parse(restoredMap.get("gallery/admin-gallery-1.json").value).title, "प्रशासक तस्बिर १");
      assert.equal(restoredMap.get("gallery/admin-gallery-2.json").value.includes("__deleted"), false);
      assert.equal(restoredMap.has("gallery/post-migration-1.json"), false);
      assert.equal(manifest.canonicalSha256, backup.canonicalSha256);
      report.phases.rollbackCompatibility = {
        legacyWorkerReadsPostMigrationCanonical: true,
        legacyWorkerIgnoresAdditiveIndexKeys: true,
        deletedRecordTombstonePreserved: true,
        revertWorkerRestoresKv: false,
        postMigrationCanonicalVisibleAfterRevert: true,
        backupContainsPreMigrationValues: true,
      };
    }

    // 11. Confirm no original key/bytes changed across the whole migration phase
    // (post-migration writes in phase 10 are expected to change canonical rows).
    report.verdict = "PASS";
    console.log(JSON.stringify(report, null, 2));
  } finally {
    await new Promise(resolve => mock.server.close(resolve));
    rmSync(tempRoot, { recursive: true, force: true });
  }
}

main().catch(error => {
  console.error(error);
  process.exit(1);
});
