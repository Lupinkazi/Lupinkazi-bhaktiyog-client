# Bhakti Yog Foundation Nepal — release assessment · 16 December 2026

> Historical local baseline only. The [staging report](./BHAKTIYOG_STAGING_VALIDATION_REPORT.md) supersedes the resource names, migration, cost and release instructions below. Do not provision another namespace or deploy without index preparation.

**HOLD production. Local candidate ready for authorized isolated staging, not a production sign-off.** No push, merge, remote provisioning, backup, DNS, owner-account changes or access to Janasagar. All data exercises used local synthetic records and shipped seeds. The existing public contact recipient was preserved for production; staging substitutes a non-deliverable recipient.

## Baseline and diagnosis

Clean main, local HEAD and remote HEAD/main all b6790c6a9018bc59cf55f7cf49a3492b880f2268 before editing. Existing detached Kilo worktree untouched. New local branch optimization/production-ready in original checkout. Node 24.21.0, npm 11.12.1, Windows. Next 16.5.1, React/DOM 19.3.1, OpenNext Cloudflare 1.20.20 / AWS 4.2.2, Wrangler 4.172.1 retained. Baseline Next build passed with deprecated middleware warning. No tracked Pages workflow; older deployment notes describing plain Next export/build are superseded by this report. No dashboard access verified.

Every layout and Hero independently traversed the section, with per-key reads in groups of ten; entire collections crossed the server boundary. KV context failures silently selected volatile memory. Redundant 45-second timers and throttled broadcasts could miss changes. Public POST revalidation had no application caller. Sharp backup could be stranded by process.exit. Broad static-export switching and an edge API conflicted with Worker packaging.

## Evidence and limits

- Clean npm ci (audit run separately), npm ls, npm audit and npm audit --omit=dev. Before: 14 total (12 moderate, 1 high, 1 critical); production tree 6 (5 moderate, 1 high). After: **0 / 0**. Not a security guarantee. ESLint 9.39.5 is deprecated; plan a separate major compatibility review. Aligned eslint-config-next 16.5.1; typescript-eslint 8.76.0 adopts patched minimatch 11 instead of forcing a major across consumers. cross-spawn 7.1.2, semver 6.3.2/7.8.6, source-map-js 1.3.0; only @node-minify/terser overrides its pinned Terser to 5.51.3. ws 8.23.1 unchanged.
- npm run lint: 0 errors, 8 unused-variable warnings in older hooks/providers/utilities. npx tsc --noEmit after type generation, npm run build, npm run build:cloudflare and staging variant passed. Sharp restored, no .node binaries or public maps detected. Windows OpenNext warns it prefers WSL. Linux CI **NOT TESTED**. Local Wrangler dry-run sample 5800.42 KiB, 1208.41 KiB gzip. Staging verifier passed on final local build with dummy namespace. Credential generator hash round-trip and isolated bulk import passed. No secrets included in report.
- Reproduce storage test: node scripts/bench-content.mjs with baseline git objects available. Real TS retrieval functions with deterministic in-memory KV emulator; two legacy calls versus one summary render, including edited/deleted seed, new records and tombstones. Asserts archive traversal, uniqueness, cache hit and deletion invalidation. Single samples, no network; bytes are one serialized programs array vs summaries, **not** whole pages.

| KV records | key reads before → after | lists | get calls | JSON bytes | wall ms |
|---:|---:|---:|---:|---:|---:|
|100|200 → 18|2 → 1|200 → 1|56,331 → 1,521|1.35 → 1.75|
|1,000|2,000 → 18|2 → 1|2,000 → 1|556,740 → 1,524|7.37 → 1.04|
|5,000|10,000 → 18|10 → 1|10,000 → 1|2,781,972 → 1,526|19.07 → 0.15|

5k heap delta ~5.21 MB vs 29 KB; GC makes snapshots noisy, not peak memory. Node CPU counters too coarse for billing. No writes or R2 operations in these reads. One successful mutation writes one KV value, one additional R2 PUT for a replacement; unchanged media requires none. Public media normally one GET, matching ETag one HEAD. No automatic deletion. No paid image binding assumed.

Local OpenNext preview sample (empty local KV + seeds): initial homepage 854 ms, warm 51 ms, 69,372 HTML bytes, 29,280 RSC bytes following redirect. Eight simultaneous home responses 200 in 189–234 ms, no observed cross-request error. Public /, /programs, /publications, /gallery, /jyotish-consultation, /contact-us, /about-us, /mission and /campaigns returned 200. /login private no-store, /admin 307 anonymous, session GET 401, foreign-origin POST 403, removed POST /api/revalidate 404, malformed/missing media 404. Browser homepage 37 requests unseeded, 33–34 seeded in separate runs including assets. **NOT TESTED:** before-change HTTP/RSC and R2 timings, actual Worker CPU, memory peaks, platform outcomes or sustained throughput. Do not infer production speedup from the mock.

Chrome against local workerd, synthetic login and isolated KV/R2: login, create/edit/delete and reload in all four sections, automatic dialog closure, uploads and HTTP 200 on all three public media paths, editing without new files, gallery seed edit/delete across reload, malformed and 5 MB + 1 byte rejection with form retained, logout/back to login. Seed program changed to live; both shortcut lists updated across tabs; HTML placed it in live group. Archive anchor fixture-029 resolved ~90 px from viewport top, gallery cursor/filter/lightbox and Escape worked. Contact required validation and Gmail/WhatsApp draft hosts verified with window.open intercepted; nothing sent. Homepage no horizontal overflow at 390/768/1280/1440. **NOT TESTED:** Safari/device rendering, full visual or screen-reader audit, end-to-end unauthorized Server Action replay, all image variants/resize fidelity, all seed types, multi-region races, detailed failure injection and long-running refresh. Remote gates all **NOT TESTED**.

## Consistency and security

- Original section/id.json keys, seed IDs, overrides, tombstones, focus/icon and media URLs remain authoritative. No migration/backfill. First page reserves seed slots, then KV key order, max 20 public or 25 admin, cursor links including sparse/empty pages. Bulk reads billed per key. No shared manifest, unrelated writes remain independent. Same-key edits remain last-writer-wins and subject to KV write throttling (~1/s); wait and retry only confirmed failures.
- React render cache plus up to four completed first pages for 15 seconds per isolate, no admin cache or cross-request promises. Cursor reads bypass completed cache. Write invalidates local section and Next paths; KV propagation/negative caching can take 60 seconds or longer. Admin displays confirmed result immediately, not a guarantee after reload. One public layout listener, immediate affected-tab broadcast, hidden-tab deferral, visible 90 s refresh and 60 s focus threshold. Router handles transition ordering. No version endpoint or adaptive polling backoff. Dynamic navbar keeps public routes dynamic.
- **Important limitation:** first-page summaries cap each status at eight. A later live program may not appear in shortcuts; gallery filters and live/past grouping are page-local, not global. A stable direct program URL still fetches its record. No safe bounded global secondary query exists on the unchanged KV schema. Before requiring global completeness, approve an indexed transactional store (e.g. D1): snapshot KV privately, import IDs, ordering, statuses/categories and tombstones, compare shadow reads and counts, freeze edits for final delta, switch reads/writes together behind a rollback flag, retain KV and reconcile post-cutover writes before reverting. No such service or migration created.
- Production storage errors fail closed. Session remains HMAC authenticated, random nonce, 30 minutes, __Host- prefix, Secure/HttpOnly/SameSite Strict in production; malformed/expired tokens rejected. Logout expires browser cookie, not a stolen stateless token. No password rotation. Production origin checks require HTTPS and matching host except local loopback. Login body 4 KiB, Server Actions 6 MB, files 5 MB. Retain isolate-local 8-attempt/15-minute guard; it can lock out a legitimate admin and is not distributed. Before release evaluate a zone WAF rule for the exact Bhakti host, POST /api/admin/session using Cloudflare's observed IP, not forwarded headers; start with logging then challenge/rate limit, account for shared NAT and logout. Confirm plan/fees and workers.dev bypass first. A global account counter needs coordinated state and approval. No paid provisioning.
- Image headers/dimensions checked, max 12k per side/40 MP, not a full codec decode. Large JPEG/PNG can downscale in browser. SHA-256 paths immutable. Existing responsive static variants used without native Worker Sharp. CSP not enforced: audit scripts, maps, fonts and embeds in report-only mode first. Source maps uploaded privately per production config are distinct from public assets. No credentials in client env: ADMIN_EMAIL, ADMIN_HASH, ADMIN_SALT, ADMIN_SESSION_KEY runtime only. ADMIN_CONTENT_DIR development only. Public contact address already matched the configured admin identifier; it is public by design, not a secret authenticator. Staging removes this overlap. Scans compare known literal values, not encoded or unknown credentials.

## Staging runbook — only after explicit authorization

Use PowerShell 7, clean private checkout on Node 24, authenticated Wrangler in the intended account. Disable non-main automatic builds/version uploads first; confirm no inherited production secrets, routes, DNS, service or preview bindings. Check names are unused; stop on collision. Never reuse existing preview resources. Commands below are a plan, **not executed remotely**. Stop on any error. Secure .private with owner-only ACLs and transfer credentials to a password manager; never print them.

~~~powershell
$ErrorActionPreference = 'Stop'
$PSNativeCommandUseErrorActionPreference = $true
npm.cmd ci
node scripts/staging.mjs prepare 00000000000000000000000000000000
npx.cmd wrangler kv namespace create bhaktiyog-foundation-staging-content --config wrangler.staging.local.toml
$id = Read-Host 'New staging namespace ID only'
node scripts/staging.mjs prepare $id
$cfg = 'wrangler.staging.local.toml'
npx.cmd wrangler r2 bucket create bhaktiyog-foundation-staging-images --config $cfg
node scripts/staging-credentials.mjs
node scripts/seed-staging.mjs | Set-Content -Encoding utf8NoBOM .private/fixtures.json
npm.cmd run build:cloudflare -- --staging
node scripts/staging.mjs verify $id
npx.cmd wrangler deploy --dry-run --config $cfg
# Review bindings and confirm the namespace belongs to staging before continuing.
npx.cmd wrangler deploy --config $cfg --keep-vars
npx.cmd wrangler secret bulk .private/staging-secrets.json --config $cfg
npx.cmd wrangler kv bulk put .private/fixtures.json --binding ADMIN_CONTENT --remote --config $cfg
~~~

First deployment has no login secrets and must fail closed until secret installation. Re-seeding replaces only reserved fixture IDs. Never use the default production config for staging. Verify every public route, assets, mobile accessibility, real staging authentication/logout/back, unauthorized actions, all section CRUD and seeds, all media and invalid inputs, live/past, cross-tab and multi-region freshness, deep links, filters/lightbox and intercepted drafts. Run cold, warm and concurrent traffic; require no unexpected 5xx, exceededCpu, exceededMemory or cross-request failures. Record p50/p95/p99, billing counters, logs and backup rehearsal before approval.

## Cost and monitoring

[Workers](https://developers.cloudflare.com/workers/platform/pricing/), [KV](https://developers.cloudflare.com/kv/platform/pricing/), [R2 Standard](https://developers.cloudflare.com/r2/pricing/) checked during review. Paid base shared $5/month, not unlimited. Illustrative **all measured 18-key homepage misses**, one list each, zero writes/R2, no other tenant usage. Not a traffic forecast. c = measured mean billed CPU ms, unavailable locally.

| Invocations | CPU ms | reads | lists | incremental request + KV operations |
|---:|---:|---:|---:|---:|
|30,000|30,000c|540,000|30,000|$0|
|100,000|100,000c|1.8M|100,000|$0|
|300,000|300,000c|5.4M|300,000|$0|
|1,000,000|1,000,000c|18M|1M|$4|

Add usage across account **before** deducting allowances. Per million excess: requests $0.30 over 10M; CPU $0.02 over 30M ms; KV reads $0.50 over 10M; lists/writes/deletes each $5 over separate 1M allowances. KV storage $0.50/GB-month above 1 GB. R2 Standard 10 GB-month included then $0.0185/GB-month, Class A $4.50/M above 1M, B $0.36/M above 10M, subject to billing rounding. No new Images or rate-limit spend; existing observability volume, storage and other tenant metrics unknown. Actual total and combined bill **NOT MEASURED**. Set owner alerts at 70/90% allowances and spend anomaly; monitor route CPU, exceptions, auth 429s, KV throttling, R2 failures, latency and unexpected log volume. No account-wide hard caps.

## Production backup, release and recovery — plan only

1. Freeze edits. Record current Worker version/deployment IDs, git SHA, config, routes, secret names and bindings. Confirm owner vault recovery. Export only the intended KV namespace using cursor pagination to completion, fetching each raw value plus metadata and absolute expiry. Include overrides and tombstones. Encrypt off-repo, record counts and SHA-256 manifest. Inventory only the intended R2 bucket via paged S3 listing; copy original bytes, keys, HTTP/custom metadata and checksums privately. Verify every hash and rehearse into isolated storage, compare seed merge, expiry and media URLs. Never put production data in public staging.
2. After staging and owner approval, review main-only GitHub integration settings: root repository, Node 24, build command npm ci && npm run lint && npm run build:cloudflare, deploy command npm run deploy:cloudflare (deliberately rebuilds before Wrangler --keep-vars). No Pages export, GITHUB_PAGES or base path, no build-time admin secrets. Confirm correct Worker, self-reference, assets, KV, R2, runtime secrets, dates/flags and no branch previews. Preserve existing production resources. Validate dashboard commands in Linux first. No release from this local branch without approval.
3. Record new version and monitor smoke tests/errors before unfreezing. On regression freeze edits, restore recorded Worker version via Deployments, verify bindings and retest. **Code rollback does not restore data.** Diff current keys against backup; preserve newer writes separately, restore only approved affected values with metadata and unexpired absolute TTLs, pacing same-key writes, then restore missing/corrupt media from verified originals at exact keys. Verify hashes, allow KV propagation, recheck tombstones and public pages. No bulk purge, namespace recreation or automatic orphan cleanup.

## Exact local change inventory

### 4c7fa87da3e8d913412d392fde4157621f6400ec Harden Worker builds, update vulnerable dependencies and remove public revalidation

- .gitignore — exclude private local release inputs
- api/auth.api.ts — narrow Axios errors
- app/(auth)/login/page.tsx — remove Pages-only branch
- app/(client)/contact-us/InquiryForm.tsx — use build-specific public recipient
- app/api/revalidate/route.ts — remove unused public invalidation
- components/common/ui/input.tsx — type form field paths
- eslint.config.mjs — ignore generated outputs
- middleware.ts — remove deprecated middleware; headers now in Next config
- next.config.ts — Worker image loader, headers and draft destination
- package-lock.json — lock patched transitive versions
- package.json — canonical scripts and narrowly scoped override
- scripts/build-cloudflare-safe.mjs — restore Sharp and check artifacts

### 6496fcc0a79d56078815665b1ead95b2aec9f1ed Bound KV reads and paginate public and admin content with shared synchronization

- app/(client)/gallery/Publications.tsx — connect bounded cursor retrieval and navigation
- app/(client)/gallery/PublicationsClient.tsx — render current server props without duplicate synchronization
- app/(client)/gallery/page.tsx — connect bounded cursor retrieval and navigation
- app/(client)/jyotish-consultation/ConsultationClient.tsx — render current server props without duplicate synchronization
- app/(client)/jyotish-consultation/page.tsx — connect bounded cursor retrieval and navigation
- app/(client)/layout.tsx — deduplicate public summaries
- app/(client)/programs/ProgramsClient.tsx — render current server props without duplicate synchronization
- app/(client)/programs/page.tsx — connect bounded cursor retrieval and navigation
- app/(client)/publications/page.tsx — connect bounded cursor retrieval and navigation
- app/admin/page.tsx — connect bounded cursor retrieval and navigation
- app/api/publications/route.ts — connect bounded cursor retrieval and navigation
- components/client/ContentPager.tsx — accessible cursor navigation
- components/client/Gallery.tsx — derive valid filters and close stale selection
- components/client/GalleryClient.tsx — render current server props without duplicate synchronization
- components/client/Hero/hero.tsx — consume summary projection
- components/client/layout/navbar.tsx — share refresh listener and avoid repeated prefetch
- lib/client/use-content-sync.ts — merge refresh triggers and resolve anchors
- lib/server/content.ts — merge seeds and cache bounded pages
- lib/server/storage.ts — bulk KV and fail-closed storage
- scripts/bench-content.mjs — baseline and regression measurements

### 94b2dc0078904d3c0ac3e2d1e4b33718169e1d61 Validate media and origins, fail closed on storage errors and preserve admin history

- app/admin/actions.ts — validate origin and separate invalidation failures
- app/admin/admin-dashboard-client.tsx — handle submission failures and resize uploads
- app/admin/admin-guard.tsx — check restored sessions without trapping history
- app/admin/sign-out.tsx — avoid unrelated cache deletion
- app/api/admin/covers/[name]/route.ts — delegate public image requests to shared handler
- app/api/admin/gallery/[name]/route.ts — delegate public image requests to shared handler
- app/api/admin/session/route.ts — check scheme and original host
- app/api/admin/thumbnails/[name]/route.ts — delegate public image requests to shared handler
- lib/client/image-utils.ts — optional browser downscaling
- lib/server/media.ts — shared immutable R2 response handling
- lib/server/publication-cover.ts — image validation and content hashing

### e376bc1a80f9c605c6accca763e8b64fe4cc65a3 Prepare isolated staging configuration, artifact checks and synthetic fixtures

- scripts/seed-staging.mjs — generate stable synthetic records
- scripts/staging-credentials.mjs — generate isolated private credentials
- scripts/staging.mjs — prepare and verify staging isolation
- wrangler.staging.template.toml — dedicated staging bindings

Final documentation commit adds only BHAKTIYOG_PRODUCTION_READINESS_REPORT.md (this assessment and runbook); use git log -1 for its own hash.
