# Bhakti Yog Cloudflare Release Validation

**Release preparation: 17 December 2026.** Production credential rotation succeeded. Secure rollback baseline: v35 `ce929849-1d18-4266-8e18-2cf740570f33` (100% traffic). Never restore v34 or earlier. Production Version URLs remain disabled (`preview_urls = false`). This credential-only cutover did not release the optimization.

**Original validation date:** 16 December 2026
**Final decision: HOLD — not approved for production.** The final working-tree candidate passes the complete frozen all-section equivalence check, including the corrected 35-row Programs navbar; local regression checks, dependency audits and the canonical Cloudflare build also pass. The owner-run real staging R2 rehearsal passed isolated object backup/restore, byte/hash/metadata checks and cleanup. It did **not** test application CAS or KV recovery. GitHub Actions Ubuntu validation is pending, the six `Network connection lost.` exceptions remain unattributed, and account-wide usage is unknown against the combined $5/month target.

Earlier validation evidence remains: staging HTTP sweeps, synthetic index-backfill rehearsal, independent-session mutation tests and all-section admin CRUD checks passed. The existing remote retest did not reproduce an application failure or data corruption, but cannot attribute the six exceptions or guarantee that future network failures will not occur. Follow-up read-only browser snapshots showed persistent synthetic staging records; these are not evidence of production impact, but contradict the earlier statement that all test rows had been removed. This final validation updated this report and ran local checks; it did not change application code, deploy, or access or mutate production. The owner independently ran the staging R2 rehearsal and its cleanup.

## Scope and safety

- Candidate staged only on the existing Worker `bhaktiyog-foundation-staging`, version `7a4c6a9a-0278-45f9-8d3c-a73f099fbcd7`, at [the staging site](https://bhaktiyog-foundation-staging.seatechp.workers.dev).
- No production deployment, production KV/R2 access or mutation, DNS change, GitHub push/merge, new Cloudflare resource, or Janasagar work was performed.
- Earlier staging tests used synthetic data. Follow-up read-only snapshots of the shared staging pages showed synthetic/test-labeled records still present, so the earlier claim that test-created records were deleted is not supported by the current evidence. No cleanup or additional mutation was attempted.
- Owner-verified staging target: account `7e201c91780ce3f086fc7571a7d812c5`, Worker `bhaktiyog-foundation-staging` at `https://bhaktiyog-foundation-staging.seatechp.workers.dev`, KV namespace `505e295b71ce4ac09ae1590ff5463ef7`, and R2 bucket `bhaktiyog-staging-images`. The owner reported dashboard verification of the bindings and a complete 77-object R2 listing (`IsTruncated: false`) from the authenticated terminal; those are owner-provided results, not re-observed from this process.
- This process verified AWS CLI 2.44.1 is installed, Wrangler 4.172.1 is usable, `wrangler whoami` succeeds via OAuth, and a remote staging KV listing for `programs/` returned 5,006 keys. The AWS credential environment variables were absent here; this process's read-only R2 list attempt failed with `NoCredentials`. Separately, the owner ran the isolated R2 rehearsal from the authenticated PowerShell session; its sanitized evidence is verified below. No secret values were read or printed.
- Corrected the ignored local-only `wrangler.staging.local.toml` to the verified staging KV namespace ID and R2 bucket name. No production binding was changed. The local backfill script still requires `CLOUDFLARE_API_TOKEN`; Wrangler OAuth is available, but no remote backfill was run.
- The working tree was on `optimization/production-ready` at `3d6a77a7d63b9a1aae78eef46920a6c798e7d508`. The validation report was already modified before this continuation; those edits were preserved.

## Changes and local commits

1. `a0c63fa2d046f7fc2e66a6a204a246a982cdb0ef` — add conflict-safe admin content revisions. Uses conditional R2 ETag writes, revision tokens and tombstones; handles stale edits explicitly in the admin UI; makes publication retries idempotent.
2. `e7965a491ee3a9909d6aef1dcb1ba17403bb9217` — add safe additive content-index backfill and isolated rehearsal. The tool supports inspect, backup, dry-run, apply and verify; apply writes derived index keys only.

Both commits are local on `optimization/production-ready`; neither was pushed.

Files in those commits:

- `app/admin/actions.ts`
- `app/admin/admin-dashboard-client.tsx`
- `app/admin/page.tsx`
- `lib/server/concurrency.ts`
- `lib/server/content.ts`
- `scripts/test-concurrency.mjs`
- `scripts/backfill-index.mjs`
- `scripts/bench-content.mjs`
- `scripts/build-lookups.mjs`
- `scripts/rehearse-backfill.mjs`

The final report is committed separately so the code commit hashes above remain stable.

## Build, static checks and artifact scan

All commands ran in a clean temporary checkout because the active Windows checkout's SWC binary was locked by another process.

| Check | Result |
|---|---|
| Clean `npm ci` | Pass; 665 packages installed |
| `npm audit` and `npm audit --omit=dev` | Pass; 0 vulnerabilities in each |
| `npm run lint` | Pass; 0 errors, 8 existing unused-variable/import warnings |
| `npx tsc --noEmit` | Pass |
| `git diff --check` | Pass |
| `npm run build:cloudflare` | Pass |
| Staging build and explicit staging `wrangler deploy --dry-run` | Pass |
| Built-artifact scan | 3,746 `.open-next`/`.next` files checked against 6 local staging secret values; 0 matches |

The artifact scan only checks the known local staging values; it cannot establish that no unknown or transformed secret exists. OpenNext warns that Windows is not fully supported and recommends WSL; Linux CI validation remains a release gate.

### Final working-tree regression and build checks

The following checks ran against the final local working tree on Windows, with no deploy or remote storage operation:

| Check | Result |
|---|---|
| `npm run lint` | Pass; 0 errors, 8 existing unused-variable/import warnings |
| `npx tsc --noEmit` | Pass |
| `npm audit` and `npm audit --omit=dev` | Pass; 0 vulnerabilities in either audit |
| `node scripts/test-concurrency.mjs` | Pass; 11/11 cases, including 35-row navbar equivalence, 41 batched KV reads and two bounded list calls |
| `node scripts/rehearse-backfill.mjs` | Pass; four sections, 11 additive writes, backup integrity, idempotency, interruption recovery, mismatch/orphan refusal and rollback compatibility |
| Complete frozen all-section equivalence harness | Pass; details below |
| `npm run build:cloudflare` | Pass; Next.js/OpenNext worker bundle generated. OpenNext warned Windows is not fully supported and recommends WSL. |
| `git diff --check` | Pass |

### Historical credential assessment — before rotation

Verified GitHub's four advertised branch heads and PR #1 head against local objects. No advertised tags. The following commits introduced the matching admin password verifier (scrypt), salt and session signing key. The admin email also appeared, but is a public contact identifier. No matching plaintext password was identified. Treat the signing key as compromised and the password as exposed to offline guessing.

| First remote commit | Affected paths |
|---|---|
| a32e413a | SECURITY_VERIFICATION.md |
| 3dfcdf28 | CLOUDFLARE_DEPLOYMENT.md (historical only; removed values in 11e37541) |
| 2b37da3f | DEPLOYMENT_INSTRUCTIONS_FOR_OWNER.md |
| 69776e1c | IMPLEMENTATION_SUMMARY.md |
| d47d3cc7 | QUICK_START_CLOUDFLARE.md |
| 94c767ac | .dev.vars.example, CLOUDFLARE_CLI_DEPLOYMENT.md, CLOUDFLARE_GITHUB_DEPLOY.md |
| 632fbee4 | DEPLOYMENT_CHECKLIST.txt |

All 48 commits in dc5d2c38..b6790c6a contain at least one matching file. The current remote main, cloudflare-workers and targeted-production-repair tips each contain eight. The advertised agent/PR tip has none. All 13 commits in b6790c6a..3d6a77a inherit the eight files locally. No new introduction on this optimization branch. Another 17 local checkpoint snapshots contain matches and are not branch ancestors. This assessment covers reachable snapshots, not deleted refs, forks, caches or third-party copies. Redaction diffs expose the old values as removed lines: never share raw diffs, logs or screenshots.

Before rotation, the ignored local .env.local matched all three values. Production deployment guides used those same values. Live production reuse is unknown; treat as compromised unless independent records prove otherwise. The isolated staging worktree's ignored .private/staging-secrets.json differs on all four fields and matches its own staging-login.json. No live Worker secret comparison was performed. No known local or staging secret bytes were found in the sanitized candidate or existing Worker outputs. Public contact details and resource identifiers are not secret keys. No history rewrite, secret change, deployment or push performed.

Isolated route tests used synthetic credentials: both example configurations rejected login; valid login issued a secure HttpOnly cookie, wrong password failed, session verification succeeded, a new signing key invalidated the old cookie and logout cleared it. These checks do not validate live credentials. CI uses SHA-pinned actions, no package caching, read-only contents, no persisted checkout token, no secrets or deployment step. Full checkout includes sensitive history for the legacy comparison; do not run untrusted changes or dump Git history. Confirm external build integrations separately.

**Rotation runbook (approval required for live changes):**

1. Confirm the account and exact Worker before changing anything. Production is lupinkazi-bhaktiyog-client (wrangler.toml); staging is bhaktiyog-foundation-staging (wrangler.staging.local.toml). Never use one environment's secrets for another. Do not touch storage bindings. Replace the local set independently in ignored .env.local. Do not rely on example values.
2. For each affected environment, generate a fresh unique password in a password manager. Generate ADMIN_SALT and ADMIN_SESSION_KEY independently with Node crypto.randomBytes(32).toString('hex'). Derive ADMIN_HASH with crypto.scryptSync(password, ADMIN_SALT, 64).toString('hex') using the salt text, not decoded bytes. Keep ADMIN_EMAIL as the verified identifier. Never store the password in Worker variables, Git, command arguments or logs.
3. Use a protected, ignored .private directory with owner-only access. Prepare a separate JSON object per environment with only ADMIN_HASH, ADMIN_SALT and ADMIN_SESSION_KEY (and ADMIN_EMAIL only if changing it). Use one bulk operation to avoid mismatched hash/salt. Treat it as a deployment. Only after explicit approval, from this checkout, run the matching command below, never both by default. Do not change staging merely because local credentials leaked.

```powershell
# Production only, after production approval
.\node_modules\.bin\wrangler.cmd secret bulk .private/production-rotation.json --config wrangler.toml --name lupinkazi-bhaktiyog-client
# Staging only, after separate staging approval
.\node_modules\.bin\wrangler.cmd secret bulk .private/staging-rotation.json --config wrangler.staging.local.toml --name bhaktiyog-foundation-staging
```

4. Confirm the new version serves all traffic. Verify a previously valid cookie now fails, new login and logout work, and old login fails. Never roll back to a version with compromised keys. Remove temporary rotation files after verification. Use fresh secrets if recovery is needed. Coordinate historical cleanup separately; do not force-push. Review the other exposed remote tips before reuse.

### GitHub Actions Ubuntu validation — PENDING (not run)

[Bhakti Yog Ubuntu validation](.github/workflows/validate.yml) replaces WSL after VirtualMachinePlatform repeatedly stalled. It uses standard ubuntu-24.04, Node 24, a 30-minute timeout, read-only contents and no stored checkout credentials. No deployment, environment secrets, uploaded artifacts or live storage calls. Backfill uses a loopback mock. The frozen test reads the legacy commit from Git history and uses in-memory KV/R2.

Before any authorized push, verify the Bhakti Yog remote, Actions availability, included minutes or a hard zero-spend limit, and that no external deployment integration watches this branch. The source review found local admin hash, salt and session key values in eight tracked examples/documents. Working copies now use placeholders. History still contains the values. Treat them as exposed: confirm non-use or rotate affected credentials and invalidate sessions before publishing. Review history exposure separately; do not paste secrets or raw redaction diffs into logs.

After approval, push the reviewed commit only to optimization/production-ready. The branch push starts validation without adding a workflow to main. Manual dispatch requires the workflow on the default branch. For retries use Actions > Bhakti Yog Ubuntu validation > select the exact SHA > Re-run all jobs. Record the run URL, SHA, Node/npm versions and successful checks before clearing this gate. A skipped, stale, failed or cancelled run is not evidence.

The job checks source, runs npm ci, lint, local TypeScript --noEmit, both npm audits, concurrency, frozen equivalence (node scripts/test-concurrency.mjs --frozen), isolated rehearsal and npm run build:cloudflare. It scans Worker output and assets for known fingerprints and credential patterns, then checks manifest and lockfile integrity. This cannot rule out arbitrary unknown or transformed secrets. Never inject production secrets for comparison.

## Local regression and backfill rehearsal

- `node scripts/test-concurrency.mjs`: **11/11 pass** on the focused rerun. The added frozen Programs fixture returns all 35 expected summaries in legacy order; its query used 41 batched KV reads and exactly two list calls (one bounded 50-candidate page per status), with no writes during summary retrieval. The prior 10 concurrency cases continue to pass, including the simulated R2 429 and idempotent KV-publication retry.
- `node scripts/rehearse-backfill.mjs`: **pass** against a local mock API only. It verified four sections, legacy values/tombstones/media references, backup integrity, 11 additive writes, interrupted recovery, idempotent rerun, mismatch/orphan refusal, optimized-reader behavior and old-reader compatibility.
- No production or staging backfill was run. The rehearsal is not a real Cloudflare outage or propagation test.

### Index backfill workflow and OAuth boundary

The current-head fixture rehearsal exercised `inspect`, private backup/read-back hash verification, `dry-run`, additive `apply`, and `verify --strict`. It verified 11 missing derived keys were written only under `lookup/v1/` and `groups/v1/`, canonical values/tombstones/media references and metadata/expirations stayed unchanged, the rerun wrote zero keys, interrupted execution resumed, and malformed/mismatched/orphaned inputs blocked writes. This is local mock evidence only.

`scripts/backfill-index.mjs` calls the Cloudflare REST API directly and requires `CLOUDFLARE_API_TOKEN`; that variable was absent here. Wrangler OAuth was verified and Wrangler supports remote KV list/get/bulk-get/put commands, but these CLI primitives do not by themselves provide the script's full backup hash, canonical snapshot guard, strict orphan checks, or recovery protocol. No untested CLI sequence was substituted and no remote KV write/backfill was run.

## Staging runtime evidence

### HTTP sweeps

| Cohort | Requests | HTTP 200 | Client elapsed mean / p50 / p95 / p99 / max |
|---|---:|---:|---:|---|
| Sequential, route-diverse | 100 | 100 | 108.04 / 75.56 / 248.07 / 705.55 / 879.15 ms |
| Route-diverse, concurrency 10 | 100 | 100 | 127.74 / 118.59 / 233.02 / 252.98 / 409.75 ms |
| Home route, concurrency 10 | 100 | 100 | 104.30 / 103.32 / 162.16 / 253.59 / 256.17 ms |

The browser visited all 10 public routes and tested client navigation, including an intentionally interrupted gallery navigation followed by a successful mission navigation. Browser console/page errors and failed requests were empty. The browser's `net::ERR_ABORTED` on the interrupted request does not establish the cause of Worker exceptions.

### Worker tail sample

The captured tail contains **141 invocation records**, not a complete correlation of every HTTP sweep request: 140 outcomes were `ok`, one was `canceled`. Its sampled CPU time was mean / p50 / p95 / p99 / max **26.23 / 18 / 71 / 127 / 140 ms**; Worker wall time was **366.44 / 23 / 2,458 / 3,766 / 3,839 ms**. These mixed-route, mixed-admin sample percentiles are not a production SLO or a pure public-route measurement.

Observed binding-operation counters in those records: 1,120 KV reads, 63 KV lists, 15 KV writes, 577 R2 revision-state reads, 9 R2 revision-state writes, 2 media R2 reads and 3 media R2 writes. This is sampled activity, not a billing total.

The same tail recorded three `Error: Network connection lost.` exceptions. Each associated invocation had outcome `ok` and an event response status of 200, but the log has no exception stack and does not establish why the exception was recorded:

| Exception time (UTC) | Request | Worker log CF Ray value |
|---|---|---|
| 2026-12-16 15:11:48.025 | `POST /admin` | `a6ae9f562ee5d5ab` |
| 2026-12-16 15:12:35.226 | `GET /admin` | `a6aea0771cbc4e29` |
| 2026-12-16 15:12:58.170 | `POST /admin` | `a6aea10c597c4e29` |

Do not classify these as harmless client cancellations solely because the responses were 200. They are distinct from the three earlier historical events (two consultation, one home) at `1797425036124`, `1797425097315` and `1797425199134` ms UTC. The historical telemetry query was denied with 403; the original request IDs, exception names/messages/stacks and per-event response details are still unavailable.

### Focused remote navigation retest

On the same staging version, a real browser completed normal navigation to `/programs` and `/mission` (both 200), then four concurrent public GETs (`/`, `/about-us`, `/campaigns`, `/jyotish-consultation`; all 200). Their Worker invocations were `ok`, with no recorded exceptions. The browser also started `/gallery` and immediately navigated away: browser `net::ERR_ABORTED` correlated to Worker request/Ray `a6aeb2d928304e29`, invocation timestamp `1797434704833` ms UTC, version `7a4c6a9a-0278-45f9-8d3c-a73f099fbcd7`, outcome `canceled`, CPU 42 ms and Worker wall time 366 ms. That invocation recorded 37 KV reads and two KV lists, no R2 operation and no exception; it produced no response. A subsequent `/mission` request returned 200. This is a **confirmed client cancellation in the controlled test**, not evidence about the six exception events.

The controlled retest's normal and concurrent requests did not reproduce `Network connection lost.`; their successful outcomes do not establish the source of the earlier exceptions. For all six exception events, stacks and sufficiently detailed per-request binding traces are missing, so KV, R2, internal service calls, response streaming, client disconnection and other sources cannot be distinguished. No network retry was added without an identified operation and retry-safety proof. The existing bounded retry is limited to R2 rate-limit responses and preserves its conditional ETag precondition; mutation replay remains tied to the same operation ID and payload hash.

**Classification:** one deliberately interrupted request is a confirmed client cancellation; the six historical/candidate exceptions are unresolved connection-failure reports, not confirmed cancellations, transient binding failures or application failures. Runtime exception acceptance remains unresolved and blocks production signoff.

## Admin behavior

- The previous all-sections run was inconclusive; it was followed by a completed real-browser run on the existing staging Worker. Each section used synthetic data and exercised create, edit, reload, delete and reload-after-delete. Successful saves closed their dialogs and updated the dashboard immediately.

| Section | Create/edit/reload/delete | Public edit synchronization | Image upload and retention |
|---|---|---|---|
|Programs|PASS; deleted test row stayed absent after reload|PASS|PASS; uploaded thumbnail remained after edit/reload and loaded at 720 px|
|Publications|PASS; deleted test row stayed absent after reload|PASS; unique category filter showed the edited item|PASS; uploaded cover remained after edit/reload and loaded at 720 px|
|Gallery|PASS; deleted test row stayed absent after reload|PASS; unique category filter showed the edited item|PASS; uploaded image remained after edit/reload and loaded at 720 px|
|Jyotish consultation|PASS; deleted test row stayed absent after reload|PASS; edited title appeared publicly|Not applicable; no image field|

Pagination was exercised rather than inferred: the Programs admin view changed to a distinct next page (17 rows on the first page, 25 on the next); public Gallery changed to a distinct next page (9 headings, then 11).

Read-only seed spot checks found Publications and Jyotish `seed-0` still present, Gallery `seed-0` still absent as expected for its existing tombstone, and Programs using explicit IDs rather than `seed-0`. No seed-backed row was edited by this run. This confirms those sampled states only; a full comparison of every existing seed override and tombstone against its intended value was not performed and remains a limited verification gap.

The edited public Gallery also emitted pre-existing `srcset` parsing warnings for image URLs containing spaces. The tested upload/retention flows passed; this warning was not changed as part of these release checks. Orphaned test-upload objects may remain in staging R2; preserve them pending separately authorized cleanup.

### Seed-state equivalence — COMPLETE FROZEN COMPARISON PASS

The final candidate was compared again with the legacy reader from `c43fbe2eb15dac7385bc29b97db4122ca24942b1` using one frozen local KV/index/R2-state fixture; no mutable staging snapshot was used. The legacy module was loaded from that Git revision and the optimized module from the final working tree. This was an isolated in-memory Node harness, not a browser DOM/screenshot comparison.

The fixture contained all **24 original seeds** (Programs 5, Publications 5, Gallery 6, Jyotish Consultation 8), one overridden seed and one tombstoned seed per section, one newly created row and 30 synthetic rows per section. It compared **144 effective rows** with media references, group/status indexes and matching revision-state overlays for the overridden and deleted seeds.

| Section | Seeds | Effective rows | Filters/groups | Get-by-ID checks, including tombstone | Result |
|---|---:|---:|---:|---:|---|
| Programs | 5 | 35 | 2 statuses | 36 | Identical |
| Publications | 5 | 35 | 9 categories | 36 | Identical |
| Gallery | 6 | 36 | 9 categories | 37 | Identical |
| Jyotish Consultation | 8 | 38 | Not applicable | 39 | Identical |

Across all four sections, complete public and admin page traversal matched legacy record IDs, ordering and exposed fields; media references, category/status filters, category label sets and get-by-ID results also matched. Each override appeared once with its edited value, and none of the four tombstoned seeds reappeared. The four-section effective total is 144 rows.

The initial Navbar comparison did not match: legacy `listContent("programs")` preserved seed insertion order followed by key-sorted dynamic records and passed all 35 effective rows. The optimized summary used a 12-candidate grouped page, reduced to seven lookup candidates by five seed keys, then sliced each status at eight. Stale lookup pointers consumed candidate slots; grouping live before past also changed legacy ordering. The focused correction now uses a navbar-only 50-candidate bound for each status, filters stale/tombstoned candidates through the canonical record, and reconstructs seed-first then ID-sorted order. The regular Programs page retains its existing page size and cursor behavior; its unchanged “all programs” link and pagination keep records beyond the bounded navbar summary discoverable. The same 35-row fixture composition (five seeds, one override, one tombstone, 30 synthetic records and one created record) now returns 35 unique eligible rows with all four navbar fields equal to the legacy order. The local KV mock observed two bounded list calls and 41 batched key reads; it did not make a staging request or measure live Worker CPU.

The corrected Programs navbar summary was compared with the legacy `listContent("programs")` order and eligibility on the same fixture. All 35 rows, IDs and displayed fields matched; the committed focused regression additionally asserts two bounded KV list calls and records 41 batched key reads. These are local mock results, not a live Worker CPU measurement. No data correction or Worker deployment was attempted.

## Distributed mutation concurrency

The authoritative revision is a per-record object in the existing `ADMIN_IMAGES` R2 bucket at `system/content-state/v1/{section}/{id}.json`; it is not a KV revision comparison or isolate-local lock. Creates conditionally write only if no object exists (`etagDoesNotMatch: "*"`) and updates/deletes condition on the server-returned prior R2 ETag (`etagMatches`). A losing conditional write rereads authoritative state and returns a stale-revision conflict. Deletes retain a revisioned tombstone rather than removing the authority object. The state also records the revision and last operation ID/payload hash; replay of the same operation can republish KV, while a different payload under that operation ID is rejected.

After the R2 conditional commit, canonical content and derived KV indexes are published. That boundary is not a multi-store transaction: KV can lag or publication can fail. The same-operation replay path re-publishes after a lost response or failed KV publication, but the local harness does not prove recovery from every hard process loss or prolonged R2/KV divergence. ETag conflicts protect a single record; unrelated records have separate authority objects.

Two independent Playwright browser sessions started from `rev:1` for the same record: one edit committed and the competing stale edit was rejected. The losing form retained unsaved input; loading latest preserved that input, and retry succeeded. A stale edit after delete was rejected and the record remained absent after reload. Concurrent edits to two different records both persisted. A simulated lost client response after a successful 200 was retried with the same operation ID and succeeded; the record was correct after reload. These remote tests support the per-record CAS and replay guarantees above, not transactional guarantees across R2 and KV.

**Recovery guarantee and limit:** if a verified, coordinated recovery point preserves each authoritative `system/content-state/v1/{section}/{id}.json` body—including revision, tombstone and last-operation ID/hash—and the matching canonical KV state, restored writes continue to use R2 conditional writes. The application reads the restore-generated ETag for its next CAS precondition; original ETags and object versions are not required. This preserves stale-revision rejection relative to the restored revision and same-operation replay only when its saved operation ID/hash matches. It does not preserve mutations made after the selected backup point, make R2 and KV transactional, or guarantee safety from an inconsistent/torn backup. The R2 rehearsal below empirically verifies object bytes/metadata only; it does not verify this application-level recovery guarantee or KV restoration. The separate synthetic CAS test remains mock-only.

### Synthetic restored-state CAS harness — PASS (mock only)

The current `lib/server/concurrency.ts` was run against a local mock bucket seeded with a synthetic restored state at revision 7 and a restore-generated ETag. A fresh update committed revision 8 using that ETag; a stale `rev:7` update was rejected; a subsequent fresh `rev:8` update committed revision 9; and a restored revision-3 tombstone rejected resurrection. Original ETags were not expected or compared. This verifies application CAS logic against a restored-shaped fixture only; it does not verify an R2 archive, a real restored object, or Cloudflare's conditional-write behavior.

## Storage, migration and rollback constraints

- KV remains eventually consistent even though R2 is the per-record CAS authority. Do not treat successful R2 mutation as proof that all KV indexes or readers have converged.
- The backfill is additive: it writes only derived `lookup/v1/` and `groups/v1/` keys. Production must be backed up and verified before applying it, and the new reader must not be deployed until the backfill is complete and verified. Do not run the tool without an explicit environment, namespace confirmation, and a verified private backup.
- KV same-key write throttling and eventual consistency remain relevant. No new Durable Object, D1 database, paid rate-limit product, or other Cloudflare infrastructure was provisioned.
- Worker rollback does **not** roll back KV or R2. Preserve subsequent writes and reconcile from the approved backup; never purge/recreate a namespace or bucket as a rollback strategy.

## Cost and production gates

The existing monthly model in [the staging validation report](./BHAKTIYOG_STAGING_VALIDATION_REPORT.md) is illustrative, not an account bill: it uses an 80% public-request mix, estimates 46.74 CPU-ms/request, and its 1M-request row is 5,408,718 KV reads, 419,487 lists, 10,256 writes, 3,077 R2 Class A and 50,000 Class B operations. The corrected navbar fixture measured **41 KV key-reads and 2 list requests per uncached summary query**. The previous 12-candidate bound allows five seed keys plus up to seven lookup candidates for each of two statuses (up to 24 reads and 2 list requests); the modeled delta is therefore **up to +17 reads per uncached navbar query**, with no added list call.

The isolate-local 15-second summary cache makes the number of uncached queries (`M`) unknown. The table shows a conservative upper bound assuming every request in the model's 80% public cohort misses the summary cache. It assumes the previous model includes the prior navbar query; if its operation counts exclude that query, replace (rather than add to) the old per-query operations. KV lists, writes and R2 operations are unchanged by this query correction. Navbar-specific Worker CPU was not measured, so this is not a guaranteed bill or a complete revised CPU forecast.

| Monthly Worker requests | Previous modeled KV reads | Max navbar misses (80% public) | Added reads at max | Revised KV reads at max |
|---:|---:|---:|---:|---:|
| 30,000 | 162,262 | 24,000 | 408,000 | 570,262 |
| 100,000 | 540,872 | 80,000 | 1,360,000 | 1,900,872 |
| 300,000 | 1,622,615 | 240,000 | 4,080,000 | 5,702,615 |
| 1,000,000 | 5,408,718 | 800,000 | 13,600,000 | 19,008,718 |

As of this report, Cloudflare Workers Paid is **$5/account/month**, with account-level allowances of 10M Worker requests and 30M CPU-ms; KV includes 10M reads and 1M each of writes/lists; R2 Standard includes 10 GB-month, 1M Class A and 10M Class B; Paid Observability separately includes 50 GB ingestion and 10 GB-month storage shared across its listed products. These are shared allowances, not per-app allocations: Bhakti Yog, Janasagar and other account workloads consume the same applicable allowance. See [Workers pricing](https://developers.cloudflare.com/workers/platform/pricing/), [KV pricing](https://developers.cloudflare.com/kv/platform/pricing/), [R2 pricing](https://developers.cloudflare.com/r2/pricing/) and [Observability pricing](https://developers.cloudflare.com/observability/pricing/).

At the 1M-request upper bound, KV reads exceed 10M by 9,008,718, or about **$4.50** at $0.50/M; the existing CPU estimate exceeds 30M by 16.74M ms, or about **$0.33** at $0.02/M. That is roughly **$4.84 in modeled overage on top of the $5 subscription** (about $9.84 total), before unmeasured navbar CPU, other shared account usage, log/storage charges or bill-unit rounding. At 300k modeled requests, the worst-case revised KV reads (5.70M) and CPU (14.02M ms) remain within their listed allowances if the account has that headroom. Unknown shared usage could cause overages at lower Bhakti Yog traffic. The combined $5 target is therefore **not confirmed** by this estimate; the owner must check account-wide usage/billing and validate the expected cache-miss/request volume before release. A planning guard of at most 300k modeled monthly requests is only a conservative scenario, not a hard cap or guarantee. Recommend billing alerts at 70%/90% of shared allowances and weekly review; no paid observability or extra service is required.

The six unresolved connection exceptions are a separate operational risk. Do not claim a cause or add retries on this evidence. For an authorized release, retain exception-only structured diagnostics with timestamp, route, CF-Ray/request correlation, response/outcome and sanitized stack/binding-operation stage; sample normal success logs, never record secrets or content. Alert on any recurrence, 5xx/data-integrity symptom, or rising exception rate; review correlated events daily during initial rollout and weekly thereafter. Record explicit owner risk acceptance that the historical causes remain unknown and that monitoring detects recurrence rather than preventing all network failures.

## Production backup, backfill, deployment and rollback — NOT AUTHORIZED TO EXECUTE

The commands below document a future authorized release only; none was run in this task. Resolve the release blockers, obtain owner approval, freeze admin writes, and set variables from the approved secret manager. Never place API tokens in command arguments or commit backup data.

### KV backup and additive index backfill

Use the exact production account, namespace ID and namespace title verified from Cloudflare. `CLOUDFLARE_API_TOKEN` must be available to Node with the required KV permissions. Choose a new, private, encrypted, off-repository backup directory. `backup` captures each listed key's raw string value, metadata and absolute expiration, plus per-value SHA-256 hashes and a manifest, and verifies the saved file by reading it back. The `dry-run`, `apply` and `verify` commands also compare the current canonical snapshot with that backup.

```powershell
# Read-only identity and inventory check; compare the returned ID/title with the approved production namespace.
node scripts/backfill-index.mjs inspect --env production --account $env:CLOUDFLARE_ACCOUNT_ID --namespace $env:PROD_ADMIN_CONTENT_NAMESPACE_ID --confirm-production $env:PROD_ADMIN_CONTENT_NAMESPACE_ID --confirm-production-name "$env:PROD_ADMIN_CONTENT_NAMESPACE_TITLE"

# Run only after writes are frozen; choose a new empty private directory.
node scripts/backfill-index.mjs backup --env production --account $env:CLOUDFLARE_ACCOUNT_ID --namespace $env:PROD_ADMIN_CONTENT_NAMESPACE_ID --confirm-production $env:PROD_ADMIN_CONTENT_NAMESPACE_ID --confirm-production-name "$env:PROD_ADMIN_CONTENT_NAMESPACE_TITLE" --backup-dir "$env:PROD_KV_BACKUP_DIR"

# Read-only plan. Review plannedWrites, mismatches, failures and orphaned pointers; do not proceed on failures or unexpected orphans.
node scripts/backfill-index.mjs dry-run --env production --account $env:CLOUDFLARE_ACCOUNT_ID --namespace $env:PROD_ADMIN_CONTENT_NAMESPACE_ID --confirm-production $env:PROD_ADMIN_CONTENT_NAMESPACE_ID --confirm-production-name "$env:PROD_ADMIN_CONTENT_NAMESPACE_TITLE" --backup-dir "$env:PROD_KV_BACKUP_DIR"

# Mutates only missing lookup/v1/ and groups/v1/ keys. Keep admin writes frozen.
node scripts/backfill-index.mjs apply --env production --account $env:CLOUDFLARE_ACCOUNT_ID --namespace $env:PROD_ADMIN_CONTENT_NAMESPACE_ID --confirm-production $env:PROD_ADMIN_CONTENT_NAMESPACE_ID --confirm-production-name "$env:PROD_ADMIN_CONTENT_NAMESPACE_TITLE" --backup-dir "$env:PROD_KV_BACKUP_DIR" --freeze-ack admin-writes-frozen

# Read-only final verification; --strict also rejects orphaned pointers.
node scripts/backfill-index.mjs verify --env production --account $env:CLOUDFLARE_ACCOUNT_ID --namespace $env:PROD_ADMIN_CONTENT_NAMESPACE_ID --confirm-production $env:PROD_ADMIN_CONTENT_NAMESPACE_ID --confirm-production-name "$env:PROD_ADMIN_CONTENT_NAMESPACE_TITLE" --backup-dir "$env:PROD_KV_BACKUP_DIR" --strict
```

The script writes no canonical values during backfill and does not delete or repair mismatched/orphaned keys. Stop and resolve such findings. Do not treat an expected count of missing indexes as a strict dry-run failure. `apply` performs a bounded post-write propagation check but does not guarantee worldwide KV convergence. Preserve and encrypt both backup files; `backup.json` contains production values.

### R2 backup and restoration rehearsal — OBJECT RESTORE PASS; APPLICATION/KV RECOVERY NOT TESTED

The owner ran [scripts/rehearse-r2-staging.ps1](./scripts/rehearse-r2-staging.ps1) from the authenticated PowerShell session against the existing staging bucket. I read and verified both evidence files in `C:\Users\Lupin\AppData\Local\BhaktiYog\R2-rehearsal-8ce8f73a94f84bff86315d4690dedd7d`:

- Sanitized report: `result=PASS`, bucket `bhaktiyog-staging-images`, rehearsal `8ce8f73a94f84bff86315d4690dedd7d`, two fixtures and two verified restored objects.
- Cleanup verified: `true`; cleanup failures: `0`. Credentials included: `false`.
- Scope is explicitly `R2 synthetic object backup/restore and byte/metadata verification only`; `casRecoveryTested=false` and `kvRecoveryTested=false`.

| Fixture | Bytes | Fixture / backup / restored SHA-256 | HTTP metadata | Custom metadata |
|---|---:|---|---|---|
| Media | 68 | `386eaf8e8c944b28e25c38bf94c090e9cc62dbdc068980e1d282afc4357015dd` | `image/png`; `public, max-age=60` | `fixture=8ce8f73a94f84bff86315d4690dedd7d` |
| Revision-state-shaped JSON | 454 | `71b5d206021e031a8a24c8186863f51a627ab2bd85c1257191243e8a6f32ff39` | `application/json`; `no-store` | `fixture=8ce8f73a94f84bff86315d4690dedd7d` |

For both fixtures the manifest's original, backup and restored hashes match, and HTTP/custom metadata checks passed. The source and restored ETags happened to match in this run; ETags are not the integrity proof and are not assumed to survive restoration. Both isolated inventory commands use `--no-paginate`, avoiding the AWS CLI aggregated response that previously omitted `IsTruncated`. The unique test-prefix objects were cleaned and cleanup was verified. No active staging object or KV value was restored or changed by this process.

**Keep these evidence classes separate:**

1. **Real R2 object restoration — PASS:** verified bytes, hashes, sizes, HTTP/custom metadata and cleanup in the existing staging bucket under `release-rehearsal/8ce8f73a94f84bff86315d4690dedd7d/`.
2. **Remote application concurrency — previously verified, not a recovery test:** prior staging browser tests established same-record conditional conflict handling, stale-edit rejection, independent-record commits and same-operation replay. They did not restore data or test KV/R2 recovery.
3. **Application CAS after restore — mock only:** the synthetic restored-state harness passed against a mock bucket; the real rehearsal explicitly records CAS recovery as untested.
4. **KV and coordinated multi-store recovery — not tested:** no KV restore, coordinated snapshot, or canonical/index reconciliation was performed.

The current staging bucket and KV namespace are shared with active staging content. A rehearsal prefix proves object copying but is not on the application's authority path `system/content-state/v1/{section}/{id}.json`; testing the application against that path would touch shared staging authority and could expose or leave synthetic records. Thus the existing resources safely supported the completed object-level rehearsal, but they do **not** provide a safe isolated application recovery target under current authorization. Do not use active paths, provision resources, or deploy a Worker without explicit owner approval. A real application CAS/KV recovery test would need owner-approved isolated R2 and KV resources plus a Worker bound only to them, or explicit approval for a carefully isolated staging deployment and test plan.

For any future authorized coordinated recovery test, freeze admin writes, capture one consistent KV/R2 recovery point, restore the authority state/media and matching canonical KV state, rebuild/verify only derived indexes, compare all records and metadata, then prove stale-revision rejection and a fresh CAS commit before reopening writes. The object-only rehearsal is not evidence for any of those steps.

The KV script does not back up R2. For a future authorized production backup, use separately scoped R2 read credentials (`AWS_ACCESS_KEY_ID` and `AWS_SECRET_ACCESS_KEY`) and a new encrypted private directory; set `AWS_DEFAULT_REGION` to `auto`. The AWS CLI procedure below targets the existing production bucket, downloads each object's bytes, stores the full `get-object` response (including object metadata) beside each object, and hashes every local object. Stop if pagination is incomplete or any command fails, and compare the final manifest count to the complete inventory.

```powershell
$ErrorActionPreference = 'Stop'
$env:AWS_DEFAULT_REGION = 'auto'
$account = $env:CLOUDFLARE_ACCOUNT_ID
$bucket = 'bhaktiyog-admin-images'
$endpoint = "https://$account.r2.cloudflarestorage.com"
$root = $env:PROD_R2_BACKUP_DIR
if (-not $account -or -not $root -or (Test-Path -LiteralPath $root)) { throw 'Set account and a new private R2 backup directory' }
$objectsDir = Join-Path $root 'objects'
$metadataDir = Join-Path $root 'metadata'
New-Item -ItemType Directory -Path $objectsDir, $metadataDir -Force | Out-Null
$inventoryText = aws s3api list-objects-v2 --bucket $bucket --endpoint-url $endpoint --output json
if ($LASTEXITCODE -ne 0) { throw 'R2 inventory failed' }
$inventoryText | Set-Content -LiteralPath (Join-Path $root 'inventory.json') -Encoding utf8
$inventory = $inventoryText | ConvertFrom-Json
if ($inventory.IsTruncated) { throw 'R2 inventory is incomplete; do not continue' }
$listed = @($inventory.Contents | Where-Object { $null -ne $_ })
$manifest = [System.Collections.Generic.List[object]]::new()
foreach ($entry in $listed) {
  $key = [string]$entry.Key
  $slug = [Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes($key)).TrimEnd('=').Replace('+', '-').Replace('/', '_')
  $objectPath = Join-Path $objectsDir "$slug.bin"
  $metadataPath = Join-Path $metadataDir "$slug.json"
  $responseText = aws s3api get-object --bucket $bucket --key $key --endpoint-url $endpoint $objectPath | Out-String
  if ($LASTEXITCODE -ne 0) { throw "R2 download failed for key $key" }
  $response = $responseText | ConvertFrom-Json
  $objectBytes = (Get-Item -LiteralPath $objectPath).Length
  if ($response.ContentLength -ne $objectBytes) { throw "R2 size mismatch for key $key" }
  $response | ConvertTo-Json -Depth 100 | Set-Content -LiteralPath $metadataPath -Encoding utf8
  $manifest.Add([pscustomobject]@{
    key = $key
    object = "objects/$slug.bin"
    bytes = $objectBytes
    sha256 = (Get-FileHash -LiteralPath $objectPath -Algorithm SHA256).Hash.ToLowerInvariant()
    metadata = "metadata/$slug.json"
  })
}
if ($manifest.Count -ne $listed.Count) { throw 'R2 archive count does not match inventory' }
$manifest | ConvertTo-Json -Depth 10 | Set-Content -LiteralPath (Join-Path $root 'manifest.json') -Encoding utf8
```

This sequence is documented but was not run or rehearsed here. Do not treat ETags as content hashes or overwrite the production bucket during a restore.

### Coordinated R2 and KV recovery order

1. Freeze admin mutations and wait for any in-flight save/delete and its KV publication to finish. Select a single approved recovery point and preserve both the R2 archive (all content media and `system/content-state/v1/` authority objects) and the KV archive (canonical records, tombstones, metadata/expirations and derived indexes). A backup taken across active writes is not a consistent recovery point.
2. Restore the selected R2 objects first, including revision numbers, deleted tombstones, last-operation IDs/hashes and media bytes/metadata. Do not expect original ETags or object versions; the application must read the restored object and use its new ETag for the next conditional write.
3. Restore the KV canonical records to match that R2 snapshot. Where the restored R2 state has a record/tombstone, its corresponding KV canonical value must match; where no R2 authority object exists, preserve the selected legacy KV value. Then rebuild or verify only the derived lookup/group indexes against the restored canonical records.
4. Verify object counts, keys, byte hashes, HTTP/custom metadata, canonical record/tombstone equality, ordering/category/status/media references and index resolution. Confirm a stale revision is rejected and a fresh revisioned mutation can commit before reopening admin writes. If any mismatch remains, keep writes frozen and reconcile from the approved snapshot; never blindly restore a partial KV or R2 backup.
5. Reopen writes only after the owner accepts the recovery verification. For a rollback with post-backup writes, do not roll both stores back wholesale: preserve accepted writes and selectively reconcile affected records from current authoritative R2 state.

### Production release and rollback sequence — NOT AUTHORIZED

1. Obtain owner approval and close all release gates: the frozen four-section equivalence and object-only R2 rehearsal now pass; obtain genuine Linux validation, verify the $5 account-wide budget, and either safely verify application CAS/KV recovery or obtain explicit acceptance of that test gap. Record the six-exception risk acceptance and review staging test-data hygiene. Verify the exact approved commit, production bindings, routes and prior 100% Worker version.
2. Freeze production admin writes. Take and independently verify coordinated KV and R2 backups; confirm complete inventories and checksums/metadata. Keep writes frozen through recovery rehearsal, backfill, deployment and cutover checks.
3. Run the KV `dry-run`; investigate failures and unexpected orphans. Run `apply` only when the backup hash matches the current canonical snapshot, then require `verify --strict` to pass. Allow for KV propagation before proceeding.
4. From the approved production `main` checkout and deployment workflow only, run `npm run deploy:cloudflare` (builds with `npm run build:cloudflare`, then invokes `wrangler deploy --keep-vars --config wrangler.toml`). Verify the deployed version, routes, bindings, admin login, public content, logs and index reads. Reopen writes only after the owner accepts the smoke-test results.
5. On regression, freeze writes, record the failing version and evidence, then use Cloudflare Workers Deployments to restore only a verified post-rotation version; never restore v34 or earlier or any version with compromised secrets. Verify routes, bindings, login and fresh reads. Worker rollback does **not** roll back KV or R2. Preserve subsequent writes; compare current state with the approved backups and selectively reconcile only owner-approved affected records/objects using the coordinated recovery order above. Rebuild/verify derived indexes before reopening writes. Never purge/recreate a namespace or bucket.

No production backup, backfill, deployment, push, merge or rollback was authorized or performed in this task.

## Earlier validation snapshot (before CI preparation)

- `BHAKTIYOG_FINAL_RELEASE_VALIDATION.md` — updated with verified R2 evidence, the final all-section comparison, actual build/regression results, cost sensitivity, safe recovery boundaries, operational risks and the remaining release checklist. The report already had unstaged changes before this continuation; they were preserved.
- `lib/server/content.ts` — bounded navbar-only summary query and legacy-compatible ordering.
- `scripts/test-concurrency.mjs` — frozen Programs navbar fixture regression and KV operation assertions.
- `scripts/rehearse-r2-staging.ps1` — standalone staging R2 rehearsal; the owner executed it, and its sanitized report/manifest passed review.
- `wrangler.staging.local.toml` — ignored local-only config updated from the zero placeholder to the verified staging KV namespace ID and corrected staging R2 bucket name. It is not tracked and contains no credentials.
- No source file, dependency manifest, lockfile, production config or Git history was changed during this final validation. The complete all-section harness was run inline and did not add a repository file.

At completion, the branch/HEAD remain `optimization/production-ready` / `3d6a77a7d63b9a1aae78eef46920a6c798e7d508`. Existing local candidate changes were preserved; no commit, push or merge occurred. `wrangler.staging.local.toml` remains ignored local-only configuration. No staging Worker was deployed; this process performed no R2/KV operation. The owner-run R2 rehearsal did create and clean only its unique synthetic R2 prefix as documented above.

## Remaining release checklist — mandatory blockers and operational risks

### Mandatory before any production release

1. Production rotation is complete. Keep historical credentials revoked and obtain a successful Ubuntu validation run for the exact release SHA. No Linux pass recorded.
2. Verify account-wide projected and actual usage for Bhakti Yog, Janasagar and other Workers against the $5/month combined hosting target. The 1M-request upper-bound scenario exceeds it; no account billing/usage totals were available here.
3. Before any recovery claim beyond object restoration, either run application CAS/KV recovery on owner-approved isolated R2/KV resources and a Worker bound only to them, or explicitly accept the untested application-recovery gap. Existing shared staging resources are not a safe isolated target; do not provision or deploy without approval.
4. Record owner acceptance of the six unresolved connection exceptions with the monitoring plan above. No root cause is asserted and no speculative retry/fix is proposed.
5. Before any staging redeployment or recovery work, review persistent synthetic staging records and possible orphaned uploads; do not promote test data. Any cleanup requires separate authorization.
6. For a production release, obtain explicit approval, verify exact production bindings/routes and prior rollback version, freeze admin writes, create and independently verify a coordinated private KV/R2 backup, run the additive KV backfill with strict verification, and complete the approved deployment/smoke-test/rollback procedure. No production access, mutation, backfill, deployment, push or merge is authorized by this report.

## Accepted operational risks and final decision

- The six historical/candidate connection exceptions cannot be attributed because their request IDs, stacks and sufficiently detailed binding traces are unavailable. The completed controlled retest did not reproduce an application failure or data-integrity defect; one deliberately interrupted request was confirmed as a client cancellation. This is an evidence limitation, not a guarantee of zero future network failures. No root cause is asserted and no retry behavior was added without a proven safe operation.
- KV remains eventually consistent, and R2 mutation commit plus KV/index publication is not a multi-store transaction. Same-operation replay helps recover a failed publication, but hard process loss/prolonged divergence requires coordinated reconciliation.
- Staging contains persistent synthetic/test-labeled records in the shared browser snapshots, and uploaded staging media may be orphaned. No cleanup was attempted; do not promote staging fixtures into production.
- Real R2 object backup/restore is verified and cleaned; application CAS recovery remains mock-only and KV/coordinated recovery is untested. Do not conflate this with the separately verified remote concurrency behavior.
- The Programs Navbar discrepancy is corrected in the local candidate: its focused frozen fixture returns all 35 rows in legacy order. No Worker CPU measurement was taken; the local KV mock confirms two bounded list calls and no more than 100 batched reads for the 35-row fixture.
- The final Windows Cloudflare build passed but emitted OpenNext's Windows compatibility/WSL warning. No Linux build/test evidence was produced because no Linux runtime was available.
- The model does not establish current shared Cloudflare usage or a guaranteed $5 cap; actual account consumption and navbar cache-miss rate are unknown.

**Final verdict: HOLD.** The real R2 object restoration, complete frozen equivalence, local regression gates, audits and canonical Windows build pass. Release remains blocked pending Linux evidence, verification that account-wide usage meets the $5 combined target, explicit owner disposition of application CAS/KV recovery and the six network exceptions, and the required authorized production backup/backfill/release approvals. Persistent staging fixtures and possible orphaned uploads remain operational hygiene items. No production resource was accessed or changed; no deployment, push or merge occurred.

## Bhakti Yog credential incident — 2026-12-17 (separate from release)

**Applied 2026-12-17.** This supersedes all prior rollback guidance: v34 and earlier are disallowed. Never restore compromised credentials. No optimization build, candidate deployment, staging edit, KV or R2 mutation.

- Cloudflare deployments and versions: lupinkazi-bhaktiyog-client, v34 c7a2d040-4424-435d-b82c-320376848e01, latest and 100%, deployed 2026-12-13 11:48:45 UTC. Downloaded production content in memory; ETag matched version script 8a1d83f5815ecfc92c0a3a5bba2b4377e6d79c2d210b53566b85d392c43e60df.
- Executable module reads four ADMIN security settings from process.env, all secret_text. Missing/invalid configuration fails closed (503). Node scrypt(password, salt string, 64), timing-safe hex comparison, trimmed case-insensitive email. Session HMAC-SHA256 with one key, 30-minute expiry. No alternate password/key fallback found. This describes the pre-rotation version only.
- Independent local and proposed production derivations checked. Windows user-only ACL, CurrentUser DPAPI records under ignored .private/bhakti-rotation; local runtime settings in ignored user-only .env.local. Git dry-run refused normal staging; force-add can bypass ignore. Restart local dev processes to reload. LocalPassword action returns a SecureString for a password manager, not plaintext.
- Preview URLs enabled. Anonymous GET /api/admin/session across prior version URLs: v3–33 returned 401; v1–2 returned 200 with 11-byte plain text, not proof of login. No old credentials submitted. Treat previews as exposed. Separately disable preview URLs or enforce Cloudflare Access before cutover; retain the main workers.dev route. Recheck old URLs and aliases externally. Do not declare containment while old versions remain accessible.

### Historical cutover procedure (completed; do not repeat)

1. Coordinate a deployment pause. Save an existing valid session privately for the negative test. Record routes, bindings, secret names and script ETag. Use a fresh unique password saved in a password manager. Run scripts/rotate-bhakti.ps1 Enter, then Check, in separate pwsh -NoProfile -File invocations. Enter replaces the generated proposal without retaining the entered password. Refresh Wrangler login if expired.
2. Only after explicit approval run Apply once. It rechecks latest and 100% version and sends one merge PATCH to the pinned Worker secrets-bulk endpoint for ADMIN_HASH, ADMIN_SALT and ADMIN_SESSION_KEY only. ADMIN_EMAIL omitted. No code upload. On ambiguous failure inspect deployments before retrying.
3. Confirm new version at 100%, unchanged code ETag, routes, bindings and unrelated secrets. Verify old session GET returns 401 and old password POST returns 401 (not 403/429). Never send new credentials to previews. Verify new login 204, authenticated GET 200, logout 204, then browser GET 401. Logout clears the cookie, not server-side revocation of copied tokens.
4. Check public home and representative content and images, expected status and rendering. Inspect Worker logs for errors, 5xx and unexpected auth activity without recording cookies, request bodies or secrets.
5. After all checks, record the new version UUID, timestamp, ETag and 100% traffic here as the first safe rollback baseline. Use the confirmed baseline below. Remove production.dpapi after success and secure password storage. Keep local credentials separate. Recheck preview restrictions after future deployments.

Credential-only rollback baseline: v35 `ce929849-1d18-4266-8e18-2cf740570f33`, deployed 2026-12-17 05:13:59 UTC, 100%. Script ETag unchanged from v34 above. Binding metadata identical. Only ADMIN_HASH, ADMIN_SALT and ADMIN_SESSION_KEY included in the single merge PATCH. Never roll back to v34 or earlier. Keep preview_urls = false.

Before rotation, v34 latest and 100%; all v1–34 previews returned Cloudflare 404 for / and /api/admin/session. After rotation, v1–35 returned the same. Both custom domains passed nine public pages and one image each. First login returned 401 during cutover; two subsequent login/session/logout/session sequences returned 204/200/204/401. Local password rejected (401). No prior production plaintext or valid pre-cutover cookie available for direct rejection tests. Retain protected production record pending owner vault transfer.

Seven days of sampled zone analytics for /api/admin/* on both custom domains showed no apparent suspicious writes. Prior successful session activity from Nepal on Dec 10, 11 and 13; identity unverified. Worker telemetry access forbidden. Zone data excludes workers.dev and cannot rule out misuse.

## Final local release preparation — 17 December 2026

**HOLD.** Production rotation is complete; v35 is the secure rollback baseline. The optimization still needs an actual GitHub Actions Ubuntu run for the exact candidate SHA and the recovery, usage, incident and approval gates above.

An isolated Windows checkout with Node 24.21.0 passed npm ci, lint (8 warnings, no errors), TypeScript, both npm audits (zero vulnerabilities), 11 regression tests, frozen comparison (144 rows across four sections), loopback backfill rehearsal and the Cloudflare build. The Programs fixture used two lists and 41 reads. Dependency files stayed unchanged. The branch-only workflow has read-only contents permission, pinned actions, no deployment step and no production credentials.

Local exact-value checks found no rotated admin hash, salt or signing key in candidate files or existing and fresh build outputs. The protected rotation records and one-off v34 cutover helper are not release inputs. Historical Git objects still contain revoked values; do not publish raw diffs. No push, merge, deployment or production storage operation was part of this preparation.
