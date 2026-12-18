// Production-safe additive KV index backfill / verification.
//
// Modes (all are read-only except `apply`):
//   inspect  : namespace identity + key-prefix inventory
//   backup   : private full backup + per-key SHA-256 manifest (read-only)
//   dry-run  : compute additive index plan and report missing/mismatched/orphans
//   apply    : write ONLY missing lookup/v1 and groups/v1 derived keys
//   verify   : re-read and verify index coverage, filtering and determinism
//
// Originals, metadata, expirations, IDs, tombstones, media references and
// system/ concurrency objects are never modified or deleted.
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { join } from "node:path";

const SECTIONS = ["programs", "gallery", "publications", "jyotish-consultation"];
const CANONICAL = /^(programs|gallery|publications|jyotish-consultation)\/([a-z0-9-]{1,100})\.json$/;
const DERIVED = /^(?:lookup|groups)\/v1\//;
const KNOWN_PRODUCTION = "8d2335298be840abbf062a7e1651018f";

function parseArgs(argv) {
  const args = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (!token.startsWith("--")) { args._.push(token); continue; }
    const eq = token.indexOf("=");
    if (eq !== -1) { args[token.slice(2, eq)] = token.slice(eq + 1); continue; }
    const name = token.slice(2);
    const next = argv[i + 1];
    if (next === undefined || next.startsWith("--")) args[name] = true;
    else { args[name] = next; i++; }
  }
  return args;
}

const args = parseArgs(process.argv.slice(2));
const mode = args._[0];
const allowed = new Set(["inspect", "backup", "dry-run", "apply", "verify"]);
if (!allowed.has(mode)) {
  console.error("Usage: node scripts/backfill-index.mjs <inspect|backup|dry-run|apply|verify> --env <production|staging> --account <id> --namespace <id> ...");
  process.exit(2);
}
const envName = args.env;
if (envName !== "production" && envName !== "staging") throw new Error("Specify --env production or --env staging explicitly");
const account = String(args.account ?? process.env.CLOUDFLARE_ACCOUNT_ID ?? "");
const namespace = String(args.namespace ?? process.env.CLOUDFLARE_NAMESPACE_ID ?? "");
if (!/^[a-f0-9]{32}$/.test(account)) throw new Error("Missing/invalid --account (32 hex)");
if (!/^[a-f0-9]{32}$/.test(namespace)) throw new Error("Missing/invalid --namespace (32 hex)");
if (envName !== "production" && namespace === KNOWN_PRODUCTION) {
  throw new Error("Refusing to touch the known production namespace without --env production");
}
const token = process.env.CLOUDFLARE_API_TOKEN;
if (!token) throw new Error("CLOUDFLARE_API_TOKEN is required (never pass tokens on the command line)");
const apiBase = String(process.env.CF_API_BASE ?? "https://api.cloudflare.com/client/v4").replace(/\/$/, "");
const retryBase = Number(args["retry-base-ms"] ?? 500);
const readChunk = Math.min(100, Math.max(10, Number(args["read-chunk"] ?? 100)));
const writeChunk = Math.min(10000, Math.max(1, Number(args["write-chunk"] ?? 1000)));
const verifyRetries = Math.max(1, Number(args["verify-retries"] ?? 8));
const verifyDelay = Math.max(10, Number(args["verify-delay-ms"] ?? 1000));

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
function stable(value) {
  if (value === null || typeof value !== "object") return JSON.stringify(value);
  if (Array.isArray(value)) return "[" + value.map(stable).join(",") + "]";
  return "{" + Object.keys(value).sort().map(k => JSON.stringify(k) + ":" + stable(value[k])).join(",") + "}";
}
const sha = value => createHash("sha256").update(value).digest("hex");

function apiPath(path) { return `${apiBase}/accounts/${account}/storage/kv/namespaces/${namespace}${path}`; }

async function api(method, path, body) {
  let lastError;
  for (let attempt = 0; attempt < 7; attempt++) {
    let response;
    try {
      response = await fetch(apiPath(path), {
        method,
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: body === undefined ? undefined : JSON.stringify(body),
      });
    } catch (error) {
      lastError = error;
      if (attempt === 6) throw error;
      await sleep(Math.min(10000, retryBase * 2 ** attempt) + Math.floor(Math.random() * 250));
      continue;
    }
    const text = await response.text();
    let json;
    try { json = text ? JSON.parse(text) : null; } catch { json = null; }
    if (response.status === 429 || response.status >= 500) {
      lastError = new Error(`HTTP ${response.status} ${method} ${path.split("?")[0]}`);
      if (attempt === 6) throw lastError;
      const retryAfter = Number(response.headers.get("retry-after"));
      const wait = Number.isFinite(retryAfter) && retryAfter > 0
        ? Math.min(30000, retryAfter * 1000)
        : Math.min(10000, retryBase * 2 ** attempt) + Math.floor(Math.random() * 250);
      await sleep(wait);
      continue;
    }
    if (!response.ok || (json && json.success === false)) {
      const detail = json?.errors?.map(e => `${e.code}:${e.message}`).join("; ") || text.slice(0, 300);
      throw new Error(`Cloudflare API ${response.status} ${method} ${path.split("?")[0]} — ${detail}`);
    }
    return json;
  }
  throw lastError ?? new Error("API request failed");
}

async function namespaceInfo() {
  const json = await api("GET", "");
  const info = json.result;
  if (!info || info.id !== namespace) throw new Error("Namespace identity mismatch");
  return { id: info.id, title: info.title ?? "" };
}

function confirmNamespace(info) {
  if (envName === "production") {
    const confirm = String(args["confirm-production"] ?? "");
    const confirmName = String(args["confirm-production-name"] ?? "");
    if (confirm !== info.id || confirmName !== info.title) {
      throw new Error("Production requires matching --confirm-production <namespace-id> and --confirm-production-name <exact title>");
    }
  } else if (String(args["confirm-namespace"] ?? "") !== info.id) {
    throw new Error("Staging requires matching --confirm-namespace <namespace-id>");
  }
}

async function listKeys(prefix) {
  const keys = [];
  const seenCursors = new Set();
  let cursor;
  for (let page = 0; page < 100000; page++) {
    const query = new URLSearchParams({ limit: "1000" });
    if (prefix) query.set("prefix", prefix);
    if (cursor) query.set("cursor", cursor);
    const json = await api("GET", `/keys?${query}`);
    for (const entry of json.result ?? []) keys.push(entry);
    const next = json.result_info?.cursor;
    if (!next || next === cursor) break;
    if (seenCursors.has(next)) throw new Error("KV list pagination cursor loop");
    seenCursors.add(next);
    cursor = next;
  }
  const names = new Set();
  for (const entry of keys) {
    if (names.has(entry.name)) throw new Error(`Duplicate key in KV list: ${entry.name}`);
    names.add(entry.name);
  }
  return keys;
}

async function bulkGet(names) {
  const out = new Map();
  for (let i = 0; i < names.length; i += readChunk) {
    const chunk = names.slice(i, i + readChunk);
    const json = await api("POST", "/bulk/get", { keys: chunk });
    const values = json.result?.values;
    if (!values || typeof values !== "object") throw new Error("Unexpected bulk/get response shape");
    for (const key of chunk) {
      if (!Object.hasOwn(values, key)) throw new Error(`Missing value while reading key ${key}`);
      out.set(key, values[key]);
    }
  }
  return out;
}

async function bulkPut(entries) {
  for (let i = 0; i < entries.length; i += writeChunk) {
    const chunk = entries.slice(i, i + writeChunk).map(({ key, value }) => ({ key, value }));
    await api("PUT", "/bulk", chunk);
  }
}

function canonicalSnapshotHash(entries) {
  const canonical = entries
    .filter(e => CANONICAL.test(e.key))
    .map(e => [e.key, e.value, e.expiration ?? null, e.metadata ?? null])
    .sort((a, b) => a[0].localeCompare(b[0]));
  return sha(stable(canonical));
}

function summarizeKeys(keys) {
  const counts = { canonical: 0, lookup: 0, groups: 0, system: 0, other: 0 };
  for (const { name } of keys) {
    if (CANONICAL.test(name)) counts.canonical++;
    else if (name.startsWith("lookup/v1/")) counts.lookup++;
    else if (name.startsWith("groups/v1/")) counts.groups++;
    else if (name.startsWith("system/")) counts.system++;
    else counts.other++;
  }
  return counts;
}

async function backup(info) {
  const backupDir = String(args["backup-dir"] ?? "");
  if (!backupDir) throw new Error("--backup-dir <private directory> is required");
  if (existsSync(join(backupDir, "backup.json")) || existsSync(join(backupDir, "manifest.json"))) {
    throw new Error("Backup directory already contains backup.json or manifest.json; choose a new empty directory");
  }
  mkdirSync(backupDir, { recursive: true, mode: 0o700 });
  const keys = await listKeys();
  const values = await bulkGet(keys.map(k => k.name));
  const entries = keys.map(k => {
    const value = values.get(k.name);
    return {
      key: k.name,
      value,
      metadata: k.metadata ?? null,
      expiration: k.expiration ?? null,
      sha256: sha(value),
    };
  }).sort((a, b) => a.key.localeCompare(b.key));
  const manifest = {
    schema: 1,
    createdAt: new Date().toISOString(),
    environment: envName,
    account,
    namespace: info,
    keyCount: entries.length,
    prefixes: summarizeKeys(keys),
    canonicalSha256: canonicalSnapshotHash(entries),
    entries: entries.map(({ key, sha256, expiration, metadata }) => ({ key, sha256, expiration, metadata })),
  };
  writeFileSync(join(backupDir, "backup.json"), JSON.stringify({ schema: 1, namespace: info, entries }), { mode: 0o600 });
  writeFileSync(join(backupDir, "manifest.json"), JSON.stringify(manifest, null, 2), { mode: 0o600 });
  // Verify the written backup by reading it back and hashing every value.
  const readBack = JSON.parse(readFileSync(join(backupDir, "backup.json"), "utf8"));
  if (readBack.entries.length !== entries.length) throw new Error("Backup verification count mismatch");
  for (let i = 0; i < entries.length; i++) {
    if (readBack.entries[i].key !== entries[i].key || sha(readBack.entries[i].value) !== entries[i].sha256) {
      throw new Error("Backup verification hash mismatch at index " + i);
    }
  }
  console.log(JSON.stringify({
    mode: "backup", namespace: info, keys: entries.length, prefixes: manifest.prefixes,
    canonicalSha256: manifest.canonicalSha256, backupDir, verified: true,
    note: "Store this directory encrypted/off-repo; manifest contains no values.",
  }));
}

function validateBackup(dir, info, currentCanonicalHash) {
  if (!dir) throw new Error("--backup-dir is required to verify backup before apply");
  const manifest = JSON.parse(readFileSync(join(dir, "manifest.json"), "utf8"));
  const file = JSON.parse(readFileSync(join(dir, "backup.json"), "utf8"));
  if (manifest.namespace?.id !== info.id || file.namespace?.id !== info.id) throw new Error("Backup namespace mismatch");
  if (manifest.keyCount !== manifest.entries?.length || file.entries?.length !== manifest.entries?.length) {
    throw new Error("Backup manifest/file count mismatch");
  }
  for (let i = 0; i < manifest.entries.length; i++) {
    const a = manifest.entries[i], b = file.entries[i];
    if (a.key !== b.key || sha(b.value) !== a.sha256) throw new Error("Backup hash mismatch");
  }
  if (manifest.canonicalSha256 !== currentCanonicalHash) {
    throw new Error("Canonical dataset changed since backup; freeze admin writes and take a fresh backup");
  }
  return manifest;
}

async function loadCanonicalAndDerived() {
  const keys = await listKeys();
  const nameSet = new Set(keys.map(k => k.name));
  const canonicalEntries = keys.filter(k => CANONICAL.test(k.name));
  const canonicalValues = await bulkGet(canonicalEntries.map(k => k.name));
  const canonical = canonicalEntries.map(k => ({
    key: k.name, value: canonicalValues.get(k.name),
    metadata: k.metadata ?? null, expiration: k.expiration ?? null,
  }));
  const canonicalSha256 = canonicalSnapshotHash(canonical);
  return { keys, nameSet, canonical, canonicalSha256 };
}

function computePlan(keys, canonical) {
  const errors = [];
  const expected = new Map();
  const activeBySection = new Map(SECTIONS.map(s => [s, new Map()]));
  const groupsBySection = new Map(SECTIONS.map(s => [s, new Map()]));
  let activeCount = 0, tombstoneCount = 0, jyotishCount = 0;
  for (const entry of canonical) {
    const match = CANONICAL.exec(entry.key);
    const [, section, id] = match;
    let row;
    try { row = JSON.parse(entry.value); } catch { errors.push(`Malformed JSON: ${entry.key}`); continue; }
    if (row && row.__deleted === true) { tombstoneCount++; continue; }
    if (!row || typeof row !== "object" || Array.isArray(row)) {
      errors.push(`Canonical value is not an object: ${entry.key}`); continue;
    }
    activeCount++;
    if (section === "jyotish-consultation") { jyotishCount++; activeBySection.get(section).set(id, row); continue; }
    const group = section === "programs" ? row.status : row.category;
    if (typeof group !== "string" || group.length === 0 || group.length > 2000) {
      errors.push(`Invalid group in ${entry.key}`); continue;
    }
    if (section === "programs" && group !== "live" && group !== "past") {
      errors.push(`Invalid program status in ${entry.key}`); continue;
    }
    const token = sha(group);
    const suffix = `${section}/${token}`;
    if (section !== "programs") expected.set(`groups/v1/${suffix}`, JSON.stringify({ value: group }));
    expected.set(`lookup/v1/${suffix}/${id}.json`, JSON.stringify({ id }));
    activeBySection.get(section).set(id, row);
    if (!groupsBySection.get(section).has(group)) groupsBySection.get(section).set(group, []);
    groupsBySection.get(section).get(group).push(id);
  }
  // Verify malformed canonical-looking keys under known section prefixes.
  for (const { name } of keys) {
    for (const section of SECTIONS) {
      if (name.startsWith(section + "/") && !CANONICAL.test(name)) errors.push(`Malformed canonical key: ${name}`);
    }
  }
  const derivedKeys = keys.map(k => k.name).filter(name => DERIVED.test(name));
  const derivedSet = new Set(derivedKeys);
  const missing = [], presentExpected = [];
  for (const key of expected.keys()) {
    if (derivedSet.has(key)) presentExpected.push(key); else missing.push(key);
  }
  const orphaned = derivedKeys.filter(key => !expected.has(key)).sort();
  return {
    errors, expected, activeBySection, groupsBySection,
    activeCount, tombstoneCount, jyotishCount,
    missing: missing.sort(), presentExpected: presentExpected.sort(), orphaned,
    derivedCount: derivedKeys.length,
  };
}

function validateReaderSimulation(plan, actualKeys, expectedValues) {
  const failures = [];
  const sections = {};
  for (const section of SECTIONS) {
    const active = plan.activeBySection.get(section);
    const allIds = [...active.keys()].sort();
    if (new Set(allIds).size !== allIds.length) failures.push(`${section}: duplicate active IDs`);
    if (section === "jyotish-consultation") {
      // Jyotish has no pointers; every active value is read from canonical
      // keys and checked for unique deterministic ordering.
      sections[section] = { active: allIds.length, pointers: 0, groups: 0, ordering: "canonical-id-lexical-unique" };
      continue;
    }
    const groups = plan.groupsBySection.get(section);
    let pointerCount = 0, groupCount = 0;
    const seenPointerIds = new Set();
    for (const [group, ids] of groups) {
      const sorted = [...ids].sort();
      if (new Set(sorted).size !== sorted.length) failures.push(`${section}/${group}: duplicate pointer IDs`);
      const token = sha(group);
      if (section !== "programs") {
        const key = `groups/v1/${section}/${token}`;
        groupCount++;
        // Missing derived keys are tracked separately as plan.missing and are
        // the additive work performed by apply; only present mismatches fail.
        if (actualKeys.has(key) && expectedValues.get(key) !== JSON.stringify({ value: group })) {
          failures.push(`Bad group catalog ${key}`);
        }
      }
      const listedPointerIds = [];
      for (const id of sorted) {
        const key = `lookup/v1/${section}/${token}/${id}.json`;
        pointerCount++;
        seenPointerIds.add(id);
        if (actualKeys.has(key)) {
          if (expectedValues.get(key) !== JSON.stringify({ id })) failures.push(`Bad pointer ${key}`);
          else listedPointerIds.push(id);
        }
      }
      // Reader lists pointer keys lexically and returns records in pointer key order.
      if (listedPointerIds.join("\u0000") !== [...listedPointerIds].sort().join("\u0000")) {
        failures.push(`${section}/${group}: non-deterministic reader order`);
      }
      // Every returned record's canonical group must equal the requested group.
      for (const id of listedPointerIds) {
        const row = active.get(id);
        const groupOfRow = section === "programs" ? row?.status : row?.category;
        if (groupOfRow !== group) failures.push(`${section}/${group}: pointer ${id} points to mismatched group`);
      }
    }
    const expectedPointerKeys = [...plan.expected.keys()]
      .filter(k => k.startsWith(`lookup/v1/${section}/`));
    if (seenPointerIds.size !== allIds.length ||
        expectedPointerKeys.length !== allIds.length) {
      failures.push(`${section}: pointer coverage ${seenPointerIds.size}/${expectedPointerKeys.length} != active ${allIds.length}`);
    }
    // Global status/category filter keys must be disjoint across groups.
    if (new Set(expectedPointerKeys).size !== expectedPointerKeys.length) {
      failures.push(`${section}: duplicate expected pointer keys across groups`);
    }
    sections[section] = {
      active: allIds.length,
      pointers: pointerCount,
      groups: groupCount,
      ordering: "pointer-id-lexical-unique",
    };
  }
  return { failures, sections };
}

async function analyze(info) {
  const { keys, nameSet, canonical, canonicalSha256 } = await loadCanonicalAndDerived();
  const plan = computePlan(keys, canonical);
  const expectedValues = new Map(plan.expected);
  const toRead = plan.presentExpected;
  const actualKeys = new Set();
  const mismatched = new Set();
  if (toRead.length) {
    const values = await bulkGet(toRead);
    for (const key of toRead) {
      if (values.get(key) !== expectedValues.get(key)) {
        mismatched.add(key);
        plan.errors.push(`Derived key mismatch: ${key}`);
      } else {
        actualKeys.add(key);
      }
    }
  }
  const simulation = validateReaderSimulation(plan, actualKeys, expectedValues);
  const failures = [...new Set([...plan.errors, ...simulation.failures])];
  const report = {
    namespace: info,
    keyCount: keys.length,
    prefixes: summarizeKeys(keys),
    canonicalKeys: canonical.length,
    active: plan.activeCount,
    tombstones: plan.tombstoneCount,
    jyotish: plan.jyotishCount,
    expectedDerived: plan.expected.size,
    existingDerived: plan.derivedCount,
    presentMatching: actualKeys.size,
    missing: plan.missing.length,
    mismatched: mismatched.size,
    orphaned: plan.orphaned.length,
    failures,
    sections: simulation.sections,
    canonicalSha256,
  };
  return { keys, nameSet, canonical, canonicalSha256, plan, expectedValues, actualKeys, report };
}

async function main() {
  const info = await namespaceInfo();
  if (mode === "inspect") {
    confirmNamespace(info);
    const keys = await listKeys();
    console.log(JSON.stringify({ mode, namespace: info, keys: keys.length, prefixes: summarizeKeys(keys) }));
    return;
  }
  if (mode === "backup") {
    confirmNamespace(info);
    await backup(info);
    return;
  }
  if (mode === "dry-run") {
    confirmNamespace(info);
    const analysis = await analyze(info);
    let backupVerified = false;
    if (args["backup-dir"]) {
      validateBackup(String(args["backup-dir"]), info, analysis.canonicalSha256);
      backupVerified = true;
    }
    const { report, plan } = analysis;
    const exitFailure = report.failures.length > 0 ||
      (args.strict && (report.missing > 0 || report.orphaned > 0));
    console.log(JSON.stringify({
      mode, ...report, backupVerified,
      plannedWrites: plan.missing.length,
      orphanSample: plan.orphaned.slice(0, 10),
      failureSample: report.failures.slice(0, 10),
      readOnly: true,
    }));
    if (exitFailure) process.exitCode = 1;
    return;
  }
  if (mode === "verify") {
    confirmNamespace(info);
    const analysis = await analyze(info);
    if (args["backup-dir"]) validateBackup(String(args["backup-dir"]), info, analysis.canonicalSha256);
    const { report, plan } = analysis;
    const ok = report.failures.length === 0 && report.missing === 0 &&
      (!args.strict || report.orphaned === 0);
    console.log(JSON.stringify({
      mode, ...report, verified: ok,
      orphanSample: plan.orphaned.slice(0, 10),
      failureSample: report.failures.slice(0, 10),
    }));
    if (!ok) process.exitCode = 1;
    return;
  }
  if (mode === "apply") {
    confirmNamespace(info);
    if (args["freeze-ack"] !== "admin-writes-frozen") {
      throw new Error("Apply requires --freeze-ack admin-writes-frozen (freeze admin edits; public reads may stay up)");
    }
    const analysis = await analyze(info);
    validateBackup(String(args["backup-dir"] ?? ""), info, analysis.canonicalSha256);
    const { report, plan, expectedValues } = analysis;
    if (report.failures.length > 0) {
      console.log(JSON.stringify({ mode, ...report, applied: false, failureSample: report.failures.slice(0, 10) }));
      process.exitCode = 1;
      return;
    }
    const entries = plan.missing.map(key => ({ key, value: expectedValues.get(key) }));
    if (entries.length > 0) await bulkPut(entries);
    // Fresh verification pass after writes, including canonical immutability.
    // Workers KV is eventually consistent, so allow bounded propagation retry
    // before declaring failure; re-running apply itself is also idempotent.
    let after;
    let verifyAttempts = 0;
    for (let attempt = 0; attempt < verifyRetries; attempt++) {
      verifyAttempts++;
      after = await analyze(info);
      const ok = after.report.failures.length === 0 &&
        after.report.missing === 0 &&
        after.canonicalSha256 === analysis.canonicalSha256;
      if (ok) break;
      if (attempt < verifyRetries - 1) {
        await sleep(Math.min(verifyDelay * 2 ** attempt, 10000));
      }
    }
    const afterOk = after.report.failures.length === 0 &&
      after.report.missing === 0 &&
      after.canonicalSha256 === analysis.canonicalSha256;
    console.log(JSON.stringify({
      mode, ...report, plannedWrites: entries.length,
      written: entries.length, skippedExisting: report.presentMatching,
      verifyAttempts, applied: afterOk, after: {
        missing: after.report.missing,
        mismatched: after.report.mismatched,
        orphaned: after.report.orphaned,
        presentMatching: after.report.presentMatching,
        canonicalUnchanged: after.canonicalSha256 === analysis.canonicalSha256,
        failures: after.report.failures.length,
      },
      failureSample: after.report.failures.slice(0, 10),
    }));
    if (!afterOk) process.exitCode = 1;
  }
}

main().catch(error => {
  console.error(JSON.stringify({ error: error instanceof Error ? error.message : String(error) }));
  process.exitCode = 1;
});
