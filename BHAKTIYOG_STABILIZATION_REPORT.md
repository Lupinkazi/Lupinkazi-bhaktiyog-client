# Bhakti Yog Foundation — Bilingual Stabilization Report

**Date:** 19 December 2026  
**Scope:** Staging final stabilization phase for `feature/bilingual-public`  
**Staging target:** `https://bhaktiyog-foundation-staging.seatechp.workers.dev`  
**Observed live staging version:** `f748593c-3f4c-42e9-854b-2a8b0214c345` (100%, unchanged; all captured Worker-tail events — 132 admin and 38 public — reported this script version)

## Final verdict

| Area | Verdict |
|---|---|
| Staging stabilization / regression | **PASS** — all public-page, admin CRUD/sync, concurrency, lint, TypeScript, frozen-equivalence, backfill-rehearsal and Cloudflare-build gates passed. |
| Latency investigation | **No reproducible 15 s application stall.** Current cold/warm/browser runs show sub-second-to-few-second edge/network/KV tails; the historical 15 s event is consistent with a pre-request connection/queue stall, not Worker processing. |
| Content sync | **PASS with documented eventual consistency.** Admin writes are immediate in the saving admin tab; public/cross-tab visibility can take the next cache expiry or the 90 s refresh timer when the first refresh receives stale content. |
| Translation completeness | **Staging fixture inventory complete; editorial content not audit-ready from staging alone.** All live staging fixtures are synthetic and missing every required English field by construction. Production needs an approved, read-only audit before any completeness claim. |
| Production release | **HOLD — approval-gated.** No production access, backup, backfill, deployment, commit, merge or push was performed in this phase. Complete the preflight/backup/approval sequence below before any production release. |

**Changes made in this phase:** no application, library, content, script, font-loading or configuration changes. This report is the only new repository file; working evidence remains under the ignored private `.private/stabilization-1219/` directory. Existing uncommitted bilingual work was preserved.

---

## 1. Environment, scope and evidence boundaries

- Work tree: `feature/bilingual-public` at `20b1b8c` plus pre-existing uncommitted bilingual changes. No commits, merges, pushes or deployments.
- No production access, production KV/R2 access, production deployment, DNS change, credential rotation or staging redeployment occurred in this phase.
- Staging measurements used the existing deployed staging version and its existing `BHAKTI_METRICS="staging"` / observability instrumentation. The ignored local `wrangler.staging.local.toml` is stale relative to the evidence copy (missing staging metrics/observability settings); it was intentionally left untouched. Regenerate/restore it from the template or evidence copy only if an authorized staging rebuild/deploy is later approved; do not deploy as-is.
- Staging admin credentials were read only from the ignored local private credential store for browser tests; no password, token, cookie, session secret or raw credential content is included in this report or in shared evidence.
- Test records created during CRUD/race tests were deleted through the admin UI. A final read-only check found only KV tombstones for those test IDs (no live test records remain). Staging fixtures were not modified or cleaned.
- **Network/region limitation:** measurements were taken from one local Kathmandu network (Subisu Cablenet ASN 4007) to the Cloudflare Kathmandu (KTM) edge, IPv4-only. No alternate network, region, VPN, mobile carrier or IPv6 path was available. Percentiles are therefore a point-in-time single-path sample, not a global SLO.
- **Browser/tooling:** Chromium via Playwright (desktop/mobile widths, fresh browser contexts), curl 8.23, Node 24.21.0, Wrangler 4.172.1, Python 3.14.
- **Private evidence location:** `.private/stabilization-1219/evidence/` (ignored, not committed). Key files include `cold_conn.jsonl`, `keepalive.jsonl`, `browser_nav.jsonl`, `browser_concurrent.jsonl`, `browser_summary.txt`, `http_summary.txt`, `tail_public.jsonl`, `tail_public2.jsonl`, `analytics_workers.json`, `fixture_audit.json`, `kv_inventory.json`, `phase2_gallery_timing.json`, `phase2_admin_crud.json`, `phase2_extra.json`, `tail_phase2.jsonl`, `tail_phase2_extra.jsonl`, `phase2_tail_summary.txt`.

---

## 2. Phase 1 — Latency root-cause report

### 2.1 Measurement design and coverage

| Cohort | Requests | Routes / design | Result |
|---|---:|---|---|
| Cold fresh-connection curl | 54 | 18 public NE/EN routes × 3 rounds, `--compressed`, `Cache-Control: no-cache`, fresh connection each time | 54/54 HTTP 200; no 15 s stall |
| Keep-alive curl | 108 | 18 routes × 6 sequential transfers per route on one reused connection | 108/108 HTTP 200; no 15 s stall |
| Fresh-context sequential Chromium | 72 | 18 routes × 4 rounds, 1536×900, fresh context each navigation | 72/72 HTTP 200, 0 errors/exceptions; `h2`, zstd, **0 font preloads** on all 72 |
| Concurrent full-load Chromium | 54 | 9 paths × 2 locales × 3 widths (1536/390/768), concurrency 5, fresh context per page | 54/54 HTTP 200, 0 errors/exceptions; `h2`, zstd |
| Cloudflare Workers GraphQL | 1,241 | Last 45 min staging analytics: 1,220 `success` + 21 `clientDisconnected` | 0 Worker errors |
| Worker tail public sample | 56 driver requests | Two captures: 20/36 and 18/20 events parsed and time-matched | 38/38 matched events `outcome=ok`, 0 exceptions |
| Worker tail admin sample | 132 events | CRUD + concurrency windows | 131/132 events no exception; one stream-close exception noted in §3.5 |

### 2.2 Cold fresh-connection curl (HTTP/1.1, compressed)

All timings in ms; `n=27` per language. Response medians were ~13.7 KB compressed NE and ~12.8 KB EN. Remote anycast IPs were mostly `172.67.195.98` (one request to `104.21.44.51`); HTTP/1.1 on all requests.

| Phase | NE mean / p50 / p95 / max | EN mean / p50 / p95 / max |
|---|---|---|
| DNS (`time_namelookup`) | 15.46 / 16.18 / 23.31 / 24.67 | 14.04 / 12.53 / 23.25 / 24.66 |
| TCP connect | 25.00 / 10.68 / 79.63 / 206.12 | 18.11 / 9.55 / 62.65 / 77.12 |
| TLS handshake | 65.97 / 34.52 / 236.71 / 466.07 | 83.34 / 34.72 / 281.57 / 370.06 |
| Request wait / TTFB | 319.64 / 133.08 / 923.18 / 1704.51 | 322.25 / 118.52 / 1011.28 / 3292.08 |
| Response transfer | 24.79 / 0.74 / 119.40 / 286.40 | 22.97 / 0.69 / 60.68 / 502.77 |
| Total | 451.02 / 260.01 / 1397.02 / 1842.05 | 460.89 / 226.56 / 1099.84 / 3543.34 |

Three of 54 cold-connection requests exceeded 1.5 s total, all dominated by request-wait/TTFB rather than connect/TLS:

- Round 1 NE `/`: total 1842.1 ms, TTFB 1841.1 ms.
- Round 1 NE `/gallery`: total 1592.0 ms, TTFB 1468.5 ms.
- Round 3 EN `/en/campaigns`: total 3543.3 ms, TTFB 3542.6 ms.

Cold per-route medians were generally 128–445 ms total, with EN `/en/campaigns` and NE `/programs`/`/publications`/`/gallery`/`/` around 320–444 ms. No 15 s delay occurred.

### 2.3 Keep-alive / warm connection curl

- 18/18 routes completed 6 transfers each on the same connection; 108/108 HTTP 200; remote IP `172.67.195.98` for all.
- First request on each new connection (index 0, `n=18`): DNS mean 16.57 ms, cumulative connect mean 26.64 ms, TTFB mean 233.12 ms / p95 814.96 / max 1574.61 ms, total mean 294.45 ms / p95 874.30 / max 1634.04 ms.
- Reused transfers (index 1–5, `n=90`): DNS/connect 0; per-index TTFB mean 114–211 ms, p95 257–674 ms, max ~1526 ms; transfer median 1–2 ms with one 400 ms tail. Route-median warm TTFB was 39–286 ms; warm total medians ~44–287 ms.
- Isolated warm outliers up to ~1.6 s total occurred on reused connections (EN `/en/about-us` 1568.0 ms, EN `/en/gallery` 1620.5 ms, NE `/jyotish-consultation` 1500.2 ms, NE `/programs` 530.1 ms), but no 15 s stall.

### 2.4 DNS, resolver and network path observations

- OS `dns.lookup(all)` over 20 runs: min 0.48 ms, mean 2.14 ms, p50 0.57 ms, p95 4.06 ms, max 29.79 ms.
- Explicit fresh c-ares queries:
  - `1.1.1.1`: A mean 17.27 ms / p95 32.2 / max 38.66; AAAA mean 9.18 ms / max 13.28.
  - `1.0.0.1`: A mean 7.12 ms / p50 7.25 / max 12.51; AAAA mean 11.09 ms / p50 8.18 / max 27.12.
  - `8.8.8.8`: A mean 61.24 ms / p50 32.98 / p95 200.45 / max 331.05; AAAA mean 110.78 ms / p50 35.64 / p95 361.79 / max 399.22.
  - `8.8.4.4`: A mean 28.81 ms / max 37.59; AAAA mean 38.77 ms / max 163.16.
- Default resolver (`nslookup` default) timed out once after 2 s before replying.
- A records: `104.21.44.51`, `172.67.195.98`; AAAA records exist (`2606:4700:3031::6815:2c33`, `2606:4700:3033::ac43:c362`) but this local IPv4-only Wi-Fi network has no IPv6 route (`curl -6` fails resolution as expected). Public requests used IPv4.
- Local resolver latency is low; forwarding to public resolvers such as `8.8.8.8` can add noticeable latency, but DNS was not the dominant cause of current outliers.

### 2.5 Browser fresh-context sequential measurements

All 72 navigations were HTTP 200 with `nextHopProtocol=h2`, zstd, `Cache-Control: private, no-cache, no-store, max-age=0, must-revalidate`, zero console/page errors, zero exceptions, and **zero font preloads**. Corrected phase calculations use `secureConnectionStart - connectStart` for true TCP and `connectEnd - secureConnectionStart` for TLS (not a combined connect bucket).

| Phase (ms) | All 72 mean / p50 / p95 / max | NE 36 mean / p95 | EN 36 mean / p95 |
|---|---|---|---|
| DNS | 1.77 / 0.80 / 8.69 / 29.10 | 2.71 / 9.12 | 0.83 / 1.10 |
| TCP (true) | 23.64 / 8.70 / 67.29 / 420.90 | 32.91 / 160.22 | 14.37 / 49.80 |
| TLS | 98.29 / 23.95 / 422.11 / 1153.60 | 134.86 / 678.15 | 61.73 / 291.93 |
| Before request (nav start→requestStart; includes queue/DNS/TCP/TLS) | 163.53 / 35.90 / 629.99 / 2782.70 | 248.04 / 1207.38 | 79.03 / 343.02 |
| Request wait (TTFB) | 208.54 / 120.20 / 697.81 / 1283.20 | 227.25 / 627.35 | 189.84 / 682.52 |
| Response transfer | 8.05 / 2.00 / 17.25 / 197.30 | 11.80 / 38.82 | 4.29 / 8.43 |
| TTFB from nav start | 372.08 / 210.35 / 1119.14 / 3535.90 | 475.29 / 1427.53 | 268.86 / 797.75 |
| Total to responseEnd | 380.12 / 213.15 / 1121.35 / 3551.30 | 487.09 / 1452.70 | 273.16 / 799.30 |

Sequential outliers (>2.5 s total, >1 s before request, or >500 ms TLS):

| Round / locale / route | Total | Before request | DNS | True TCP | TLS | Wait | Transfer |
|---|---:|---:|---:|---:|---:|---:|---:|
| 1 NE `/jyotish-consultation` | 3551 | 2783 | 9 | 11 | 48 | 753 | 15 |
| 1 NE `/campaigns` | 1320 | 1196 | 29 | 11 | 1154 | 122 | 2 |
| 1 EN `/en/contact-us` | 809 | 609 | 1 | 46 | 561 | 199 | 2 |
| 3 NE `/publications` | 1838 | 1242 | 1 | 421 | 818 | 499 | 97 |
| 3 NE `/jyotish-consultation` | 959 | 656 | 1 | 22 | 632 | 301 | 2 |

The 3.55 s NE `/jyotish-consultation` outlier spent **2,715 ms before DNS lookup even started** (browser/context scheduling queue) plus 753 ms request wait; its DNS was 9 ms, true TCP ~11 ms and TLS ~48 ms. This is a pre-request client/connection queue tail, not an application render stall. The `/campaigns` and `/publications` outliers are dominated by TLS/TCP handshake tails.

### 2.6 Browser concurrent full-load measurements

54/54 pages loaded HTTP 200 with `h2`, zstd, and 0 errors/exceptions across NE/EN and 1536/390/768 px widths. (The concurrent capture records protocol/encoding/headers but not a preload counter; the sequential suite verified 0 preloads on all 72.)

| Phase (ms) | All 54 mean / p50 / p95 / max | NE 27 mean / p95 | EN 27 mean / p95 |
|---|---|---|---|
| DNS | 1.22 / 0.80 / 3.03 / 10.60 | 1.14 / 2.19 | 1.30 / 3.33 |
| TCP (true) | 16.79 / 13.75 / 41.68 / 63.50 | 18.46 / 52.40 | 15.12 / 30.86 |
| TLS | 180.29 / 79.20 / 697.74 / 2012.60 | 167.93 / 683.36 | 192.64 / 642.73 |
| Before request | 200.96 / 96.40 / 756.70 / 2023.90 | 189.93 / 742.77 | 212.00 / 666.86 |
| Request wait (TTFB) | 313.11 / 216.55 / 733.90 / 1463.70 | 304.60 / 722.66 | 321.61 / 707.76 |
| Response transfer | 6.20 / 2.60 / 16.97 / 65.00 | 4.42 / 15.60 | 7.99 / 19.53 |
| TTFB from nav start | 514.07 / 372.50 / 1233.81 / 2217.00 | 494.53 / 1113.24 | 533.61 / 1463.88 |
| Total to responseEnd | 520.27 / 394.20 / 1242.04 / 2217.90 | 498.95 / 1121.47 | 541.60 / 1466.26 |

Largest concurrent outlier: EN `/en/contact-us` at 768 px — total 2218 ms, TLS 2013 ms, TTFB 2217 ms; again handshake-dominated. Other >500 ms TLS cases: NE `/gallery` 1536 px (TLS 679 ms, total 1286 ms), NE `/gallery` 390 px (TLS 685 ms, total 1218 ms), NE `/about-us` 390 px (TLS 721 ms), EN `/en` 390 px (TLS 766 ms). No 15 s stall.

### 2.7 Cloudflare Workers analytics and Worker tail

**Cloudflare Workers GraphQL (last 45 min, mixed public/admin, reporting lag possible):**

- `status=success`: 1,220 requests, 0 errors; CPU p50/p95/p99 **30.593 / 92.186 / 232.076 ms**; wall time p50/p95/p99 **47.461 / 588.977 / 2422.799 ms**.
- `status=clientDisconnected`: 21 requests, 0 errors; CPU p50/p95/p99 8.613 / 12.580 / 25.532 ms; wall time 185.772 / 209.675 / 214.234 ms.

**Public Worker tail sample (38 matched events from two captures):**

| Subset | n | Worker CPU mean / p50 / p95 / max (ms) | Worker wall mean / p50 / p95 / max (ms) |
|---|---:|---|---|
| First-visit groups (`A_cold` + `C_first`) | 24 | 73.5 / 57.5 / 166.9 / 190 | 290.9 / 246.0 / 584.0 / 950 |
| Repeat groups (`B_warm` + `D_repeat`) | 14 | 69.4 / 62.0 / 118.6 / 131 | 113.4 / 109.0 / 232.4 / 237 |
| All matched public events | 38 | 72.0 / 59.0 / 152.1 / 190 | 225.5 / 138.0 / 514.0 / 950 |

- All 38 matched events had `outcome=ok` and no exceptions; the captures covered 20/36 and 18/20 driver requests, so tail sampling/loss is material and these are not billing totals or full-cohort correlations.
- Observed binding-operation counters in the 38-event sample included KV `list` and batched `read` operations only; cold `/en/gallery` requested four lists and then reads of 50+20+50+24 items (Worker wall 950 ms, CPU 75 ms), while warm repeats commonly had walls 25–237 ms.
- Logs are emitted **before** the awaited binding operation; intervals between log timestamps are upper-bound phase indications including JavaScript/render time, not pure KV/R2 SDK durations.
- In cold/first visits, 8 of 27 matched list+read events showed a **183–210 ms** gap from `list` log to first `read` log; the other events logged list/read at the same timestamp or immediate reads. From last `read` log to Worker wall end, median was **203 ms** (max 736 ms on cold `/en/gallery`). Representative cold patterns:
  - `/en/gallery`: list×4 @ 0 ms, reads @ 202–214 ms, wall ends 950 ms.
  - `/en/publications`: list×2 @ 0 ms, reads @ 184–186 ms, wall 483 ms.
  - `/en/jyotish-consultation`: list @ 0 ms, read @ 184 ms, wall 468 ms.
  - `/programs`: list×2 @ 0 ms, reads @ 204–207 ms, wall 320 ms.
  - `/` and `/en`: list/read batches begin near 0 ms, walls 320–332 ms, CPU 170–190 ms.

### 2.8 Root-cause classification and historical 15 s outlier

1. **Primary variance driver: client/network-to-edge path (pre-request and handshake/queue tails).**
   - Cold curl showed DNS/TCP/TLS tails and a few TTFB peaks up to 3.5 s; sequential Chromium showed pre-request tails up to 2.78 s, including one 2.709 s delay before DNS even began, and TLS tails up to 1.15 s (sequential) / 2.01 s (concurrent load). The local network is a single IPv4-only Kathmandu path to the KTM edge.
   - The prior report's 15 s browser event had ~15,099 ms before request start and only ~239 ms request-to-first-byte, matching a local connection/queue/handshake stall rather than Worker request handling. Current tests did not reproduce any 15 s event; worst total was 3.55 s (sequential browser) and 3.54 s (cold curl).
2. **Secondary contributor: cold Worker/KV/render work.**
   - Cold public pages reach ~0.48–0.95 s Worker wall (sample max 950 ms) with CPU up to 190 ms. A dominant pattern is first KV list/batched-read wave (~180–210 ms after list start) followed by render/streaming (~70–736 ms after last read log). Warm repeats are much smaller (sample wall ~25–237 ms, CPU ~23–131 ms).
   - Cloudflare GraphQL mixed-route wall p99 was 2.42 s with CPU p99 232 ms; no Worker errors.
3. **No separate origin server bottleneck observed.**
   - Pages are rendered by the Cloudflare Worker with KV content reads and R2 revision-state overlays; the tail's `scriptVersion.id` matched the staging Worker version. There is no separate VM/container origin in the request path for these pages.
4. **DNS was not the primary driver.**
   - Local OS DNS lookup averaged ~2 ms; public-resolver queries had resolver-dependent latency (slowest `8.8.8.8` p95 ~200–362 ms for A/AAAA) and one default-resolver timeout, but DNS was a small fraction of the observed totals.
5. **Caveats / unresolved attribution:**
   - The 3 cold curl TTFB peaks (1.47–3.54 s) were not individually matched to tail events; client-observed TTFB can include edge/connection queuing and HTTP-stack wait not present in Worker wall time. The 38-event public tail sample did not capture those exact requests.
   - Single network/region; no IPv6 path; staging traffic is low-volume, so cache/isolate warmth varies; results are not a production SLO.

---

## 3. Phase 2 — Content-sync measurements and behavior

### 3.1 Observed implementation path (source read only; no code changes)

- **Authoritative revision state:** `lib/server/concurrency.ts` stores versioned state under R2 with conditional ETag writes (`r2-state-get`, `r2-state-put`), tombstones and operation IDs; R2 429s get bounded retries with reused condition.
- **Publish:** `app/admin/actions.ts` commits the R2 revision first, then `publishCommitted()` in `lib/server/content.ts` updates KV canonical records/index pointers and calls `revalidatePath` for both locale paths (`/section`, `/en/section`), `/admin`, and for Programs the client layouts. Local isolate page caches (`recent`) are cleared in `publishCommitted`.
- **Caching:** public first-page content has a **15 s isolate-local cache** (`lib/server/content.ts`) and public responses use private/no-store headers at the page level; admin reads overlay R2 authoritative state for listed IDs. Staging KV is eventually consistent; a fresh admin list reads KV list keys (with a `?saved=<id>` server fallback to fetch that specific record from R2 when missing from the list).
- **Client notification:** `app/admin/admin-dashboard-client.tsx` calls `notifyContentUpdate()` after a successful save/delete, posting on `BroadcastChannel("bhaktiyog-admin-updates")`. `lib/client/use-content-sync.ts` refreshes once on that message, plus on a **90 s interval**, and on focus/visibility, except hidden/dirty suppression rules.
- **No aggressive polling, no excess KV reads, no global cache disable** were introduced or observed. The sync test used bounded observations and UI cleanup only.

### 3.2 Admin immediate updates, CRUD and media (all four sections)

Clean production-style admin CRUD was exercised through the live staging UI. Times are browser click → admin row visible/updated in the same admin tab (no page reload); `create` includes media upload when applicable. After each edit, a reload verified the updated `titleEn`; after each delete, a reload verified the record absent. Test records were deleted through the UI.

| Section | Create (ms) | Edit (ms) | Delete (ms) | Media fetch and type | Reload after edit: visible / `titleEn` preserved | Reload after delete: absent |
|---|---:|---:|---:|---|---|---|
| Programs | 2953.8 | 1404.2 | 1403.5 | `/api/admin/thumbnails/...`: HTTP 200, `image/webp`, 216,478 bytes | true / true | true |
| Gallery | 4495.7 | 1933.3 | 1937.5 | `/api/admin/gallery/...`: HTTP 200, `image/webp`, 216,478 bytes | true / true | true |
| Publications | 4013.8 | 1932.5 | 1425.3 | `/api/admin/covers/...`: HTTP 200, `image/webp`, 216,478 bytes | true / true | true |
| Jyotish consultation | 1428.0 | 5520.5 | 1931.3 | No media field | true / true | true |

- Summary across sections: create median ~3,484 ms (range 1,428–4,496 ms); edit median ~1,933 ms (range 1,404–5,521 ms); delete median ~1,678 ms (range 1,404–1,938 ms). These include local browser/network/server-action time; uploaded media creation adds ~1–1.5 s on Programs/Gallery/Publications.
- A separate gallery create probe waiting for the success notification text (`परिवर्तन प्रकाशित भयो।`) recorded **3,473.0 ms** and row count 1. The admin tab reflects the saved row and notification immediately after the action response, before any public refresh.

### 3.3 Same-browser and separate-browser public visibility

**Gallery create probe (same browser context, both public pages open before save):**

- Admin save notification/row: 3,473.0 ms after click.
- BroadcastChannel event arrived around admin success (~112 ms before the script recorded notification success); both NE `/gallery` and EN `/en/gallery` issued immediate `_rsc` refreshes (~328–515 ms duration). Those responses did **not** include the new record (stale cache/KV propagation).
- No further automatic refresh occurred until the **90 s interval**: the marker appeared in both locales at **89,999.4 ms (NE)** and **90,081.9 ms (EN)** after the admin click — i.e. **86,526.4 ms / 86,608.9 ms after admin success**. The record was visible in both locales at that refresh.
- This confirms the earlier staging observation that an 8 s expectation was too short, and shows a stale first refresh is not immediately retried.

**Gallery edit/delete timing run (fresh record; same-browser public pages vs separate browser context):**

| Action | Same-browser public NE | Same-browser public EN | Separate browser context (fresh reload) |
|---|---|---|---|
| Create baseline | Record visible after >15 s cache expiry before test | Record visible after >15 s cache expiry | Baseline pages showed record |
| Edit title (NE/EN) | Admin row visible at 2,426.9 ms; public text updated **521.6 ms after admin row visible** (2,948.5 ms from click). BroadcastChannel arrived ~237 ms before admin row visibility; immediate RSC refresh succeeded. | Updated **525.6 ms after admin row visible** (2,952.5 ms from click). | Immediate reload: stale for NE (4,322.7 ms) and EN (5,615.0 ms). Reload **after 16 s** from admin visibility: updated in both NE (881.9 ms) and EN (383.6 ms). |
| Delete record | Admin row/delete complete at 1,931.1 ms; public NE absent at next check **5.1 ms after admin visibility** (1,936.2 ms from click). | Public EN remained stale through immediate refresh; absent only on next refresh at **67,308.4 ms after admin visibility** (69,239.5 ms from click). | Reload after 16 s from admin visibility: absent in both NE (1,597.2 ms reload) and EN (825.4 ms reload). |

Notes:
- The separate browser context has no BroadcastChannel connection to the admin context; its open pages do not receive the immediate refresh message. Fresh reloads still hit the 15 s isolate cache and/or KV propagation window.
- The EN delete case illustrates the key eventual-consistency edge: when the immediate refresh gets stale data, the next automatic retry may be the 90 s timer (observed ~67 s after admin success because the timer is anchored to page load). The NE delete in the same run happened to observe fresh state immediately, so both fast and delayed outcomes were observed.
- `contains_old` checks in the edit test were not meaningful because the edited marker contained the old marker as a prefix; the edited marker was present after 16 s and absent after delete as shown above.

**Cache invalidation verification:** Admin `invalidate()` runs for both locale paths; fresh separate-browser loads after >15 s showed the edited content in both locales and absence after delete. A direct fresh load inside the 15 s window could return stale content in either locale until expiry/KV propagation. No global cache disable or KV cache bypass was needed or applied.

### 3.4 Concurrency, revisions and stale-tab conflict

Remote staging UI test on a Jyotish consultation record opened in two admin tabs at the same revision:

- Tab B plain admin list did not immediately include the just-created record after Tab A created it (KV list eventual consistency); navigating Tab B to `/admin?section=jyotish-consultation&saved=<id>` loaded it via the authoritative R2 lookup.
- Tab A saved an edit (click → row update **1,414.8 ms**), advancing the revision.
- Tab B then submitted a stale edit: conflict alert appeared in **906.0 ms** with message beginning `यो सामग्री अन्य प्रयोगकर्ताद्वारा परिवर्तन भइसकेको छ…`; no overwrite occurred.
- Clicking **`नवीनतम संस्करण लोड गर्नुहोस्`** loaded latest state, preserved Tab B's unsaved local title input, and updated base revision to `rev:2`; Tab B then saved successfully in **1,362.9 ms**.
- Tab A reload saw Tab B's saved title; cleanup delete completed in **1,401.5 ms** and the record was absent after reload.
- Tail evidence for concurrency: stale save request returned in **255 ms** Worker wall / 11 ms CPU with a single `r2-state-get`; the reload-latest action took **158 ms** Worker wall / 51 ms CPU with one `r2-state-get`. Successful create/save/delete actions showed the expected two state reads + conditional state put + KV publish/render sequence.

### 3.5 Admin and storage timing observations from tail

Admin tail capture during the CRUD/race window:

- 10 main-window POST `/admin` action invocations (9 CRUD + concurrency create): Worker wall mean 3,259.5 ms / median 2,634.5 ms / range 2,080–6,093 ms; CPU mean 43.3 ms / median 45.5 ms / range 25–86 ms. These POSTs include the action handler plus post-action admin RSC/list rendering; they are not just the database write.
- 6 media `GET` invocations (`gallery`, `covers`, `thumbnails`): Worker wall 415–668 ms, CPU 14–28 ms, each returning the 216 KB WebP object.
- Log-to-log phase bounds (logs are emitted before awaiting each op; values include surrounding JS and therefore are upper-bound indications, not pure binding SDK timings):
  - Second R2 revision-state read log → conditional state-put log: **153–842 ms**, median **177.5 ms** (n=10); the 842 ms high was the slow jyotish edit.
  - Conditional state-put log → next KV/list log: **437–2,863 ms**, median **519 ms** (n=10); the 2,863 ms high was the same slow jyotish edit (which also had a 5,520.5 ms client edit time).
  - Create media upload interval from `put` log to next commit state-read log: **548 ms** (Gallery) and **688 ms** (Publications).
  - KV publish/edit/delete interval from write log to post-action list log: edits ~409 ms, deletes ~398 ms, Jyotish create ~395 ms; create catalog/pointer log gaps were roughly 193–745 ms depending on operation and include JS/render boundaries.
- One tail exception occurred in 132 admin events: `Error: Network connection lost.` on a Publications delete POST 2.5 s after request start; the event had no response record, while the client received a successful UI update, the record persisted as a tombstone, and the subsequent reload confirmed deletion. The remaining 131 events had no exceptions and `outcome=ok`. This appears to be a request-stream/connection-close artifact around navigation/reload after persistence, but the tail log does not prove its cause; monitor it in future production logs.
- Staging KV/R2 per-operation durations are not exposed directly by Cloudflare analytics; all per-op timings above are inferred from log intervals + Worker wall/CPU and are labelled accordingly. The existing deployed staging metrics were used without redeploying.

### 3.6 Eventual consistency guidance

- **Authoritative state:** R2 conditional revision state is committed first; KV canonical/index publication follows.
- **Public pages:** isolate-local 15 s cache plus Cloudflare KV propagation can serve old content to a fresh request immediately after a save; after cache expiry (and KV propagation) fresh requests show the update. We observed stale separate-browser reloads immediately after edits and correct content after 16 s.
- **Same browser:** BroadcastChannel triggers one immediate refresh; if that refresh lands on stale cache/KV, the next automatic refresh is the 90 s timer (or focus/visibility/next notification). Do **not** remove caching or add aggressive polling to mask this.
- **Admin other tabs:** fresh admin lists rely on KV list readability; `?saved=<id>` explicitly overlays/reads the authoritative R2 record and can display it immediately.
- **Operational recommendation:** document the up-to-90 s cross-tab/public convergence window for stale first refreshes; keep KV reads bounded and the 90 s cadence. Any UX change (for example a “sync pending” indicator or a bounded second retry after a stale refresh) should be a separate approved change, not part of this stabilization.

---

## 4. Phase 3 — Translation completeness audit (staging)

Audit snapshot: `2026-12-19T13:57:14Z`, read-only bulk read of staging KV canonical `section/<id>.json` keys (no writes, no production access). Counts below are the full dataset, not the admin UI's first-page “incomplete” counts. Required English fields come from `data/english-fields.ts`.

### 4.1 Inventory by section

| Section | Required English fields | Total keys | Tombstones | Live keys | Bad JSON | Fixture live / complete / incomplete | Non-fixture live / complete / incomplete |
|---|---|---:|---:|---:|---:|---|---|
| Programs | `titleEn`, `shortTitleEn` | 5,007 | 57 | 4,950 | 0 | 4,949 / 0 / 4,949 | 1 / 0 / 1 |
| Publications | `titleEn`, `categoryEn`, `descriptionEn` | 5,007 | 57 | 4,950 | 0 | 4,949 / 0 / 4,949 | 1 / 0 / 1 |
| Gallery | `titleEn`, `summaryEn`, `descriptionEn`, `categoryEn` | 5,057 | 77 | 4,980 | 0 | 4,949 / 0 / 4,949 | 31 / 0 / 31 |
| Jyotish consultation | `titleEn`, `descriptionEn` | 5,010 | 59 | 4,951 | 0 | 4,949 / 0 / 4,949 | 2 / 0 / 2 |

- **Complete live records: 0 in every section.**
- **Blank English values: 0**; all missing English fields are absent keys, not empty strings.
- **Missing base (Nepali/default) fields: 0** for all fields checked; every live record has its base fields.
- All live records are therefore marked incomplete by the `data/english-fields.ts` policy: 4,950/4,950 Programs, 4,950/4,950 Publications, 4,980/4,980 Gallery, 4,951/4,951 Jyotish consultation.

### 4.2 Missing English field counts (fixtures / non-fixtures)

| Section | Field | Live fixtures missing | Live non-fixtures missing |
|---|---|---:|---:|
| Programs | `titleEn` | 4,949 | 1 |
| Programs | `shortTitleEn` | 4,949 | 1 |
| Publications | `titleEn` | 4,949 | 1 |
| Publications | `categoryEn` | 4,949 | 1 |
| Publications | `descriptionEn` | 4,949 | 1 |
| Gallery | `titleEn` | 4,949 | 31 |
| Gallery | `summaryEn` | 4,949 | 31 |
| Gallery | `descriptionEn` | 4,949 | 31 |
| Gallery | `categoryEn` | 4,949 | 31 |
| Jyotish consultation | `titleEn` | 4,949 | 2 |
| Jyotish consultation | `descriptionEn` | 4,949 | 2 |

### 4.3 Fixture provenance and tombstone breakdown

- `scripts/seed-staging.mjs` deterministically generates synthetic staging content with IDs `fixture-0002` through `fixture-4999` (4,998 IDs per section) plus seed IDs; it does **not** emit `*En` fields. 49 fixture IDs per section are tombstones (multiples of 101: `fixture-0101` through `fixture-4949`), leaving **4,949 live synthetic fixtures per section**.
- Fixture tombstones are 49 per section; non-fixture tombstones are 8 (Programs), 8 (Publications), 28 (Gallery, including `seed-0`/`seed-1`/`seed-2` and 25 UUIDs) and 10 (Jyotish, including `seed-1` and 9 UUIDs).
- Fixture IDs are synthetic test-only data (`title = "<section> <id>"`, descriptions “Test only”); they are **not editorial production content** and must not be copied or promoted into production.
- The remaining live non-fixture records also lack every required English field:

| Section | Non-fixture live record ID(s) | Missing English fields |
|---|---|---|
| Programs | `janak-bohara-address` | `titleEn`, `shortTitleEn` |
| Publications | `seed-0` | `titleEn`, `categoryEn`, `descriptionEn` |
| Jyotish consultation | `c1a3cc01-491e-47c0-8cad-04f6a76340f2`; `seed-0` | `titleEn`, `descriptionEn` |
| Gallery | 31 live UUIDs listed below | `titleEn`, `summaryEn`, `descriptionEn`, `categoryEn` (all 31) |

**Gallery non-fixture live UUIDs (all 31 missing all four English fields):**

```text
09c2c7f9-b5a6-4efc-bdb1-8e26cedbb455
0d76ec18-02a0-47fc-ad00-58266783ea92
143c3187-ac7a-4ce6-8696-fa4c32fca77c
1c973bbb-33aa-4a8f-8786-8d29c43f5159
2188ffa8-1ec4-4cbe-bbd0-9e67d141196a
4d1feeca-f879-4892-a782-ee0669c6dc36
52e5d305-ddb3-4b3e-acf8-48ae092c2183
55372cb7-63d7-4243-9b83-f660d3e35eed
63e4d392-2853-4719-aec4-17a480018a21
66cc0ddb-48db-4861-a907-e9a95ddbb5d7
6ff1c515-fdfc-4afb-a888-dc0362429a54
825f5c53-a5a0-457c-9c20-9b75d1ad118f
9ab47977-33dc-47fb-ba7c-6ab38e68e292
a18c02a0-175e-497f-b70a-c8ac15055ed9
aac9f6eb-4d4d-4bf9-a6c2-b0dc64dfc5f7
b18a5c25-86e4-4429-b7d9-2b3b5dddeda7
b6245174-e5f3-488e-b335-4aa948b71674
b8520e56-26a8-48da-9ffd-c8336b2eae01
be845783-a877-48db-ae61-51a622f7baa5
ca5884ba-d174-462f-b6b7-ac6107cc8ef7
cfecbb12-e4c3-4011-b6ee-fe8fa4df9204
d3e00762-9abe-4d01-ad6d-8b87e83a80d9
d8cbfaf8-cdeb-42fc-8d4e-64f978ab869f
dd555958-3d19-4457-b702-e3962f71d4b7
e5356dc5-fecf-4c17-91b8-f7e3b92e0b78
e561c75a-9f26-4c8f-93b6-46b5e20e1af0
e9809464-6d68-4da1-87fe-9f9414b3e430
ed5e0a2d-865f-4c5f-aec1-1b791abf1662
fbf9b13c-06eb-4d52-b65e-ac154280df88
fdd2fa6b-ac6b-4975-bca7-bcf8f672db44
fefaadfe-bd0f-4014-99ab-297e772a6e79
```

- The prior report's first-admin-view incomplete counts (Gallery 23, Programs 31, Publications 33, Consultation 12) were only counts among the first displayed candidates; they are superseded by the full-dataset counts above.
- No translations were invented or written during this audit. Staging records were not modified.

### 4.4 Editorial checklist (for later authorized content work)

1. **Fields to complete per record:**
   - Programs: `titleEn`, `shortTitleEn` (plus keep base `title`, `shortTitle`, `videoUrl`, `thumbnail`, `status` intact).
   - Publications: `titleEn`, `categoryEn`, `descriptionEn` (English description is required when base description is non-empty; base description may be blank in the existing policy).
   - Gallery: `titleEn`, `summaryEn`, `descriptionEn`, `categoryEn`.
   - Jyotish consultation: `titleEn`, `descriptionEn` (preserve icon if present).
2. **Translation quality:** natural, publication-quality English; translate meaning rather than transliterating blindly; agree organization names, place names, honorifics, event titles, dates and numerals; keep URLs/video links valid; no Nepali-only text left in English fields (except intentional proper nouns/mantras as editorially approved).
3. **Consistency:** ensure `categoryEn` labels match across all Gallery/Publications records and match the category filter catalog; avoid one-off variants/casing; check summary/description lengths fit existing card/detail layouts and SEO metadata limits; verify page titles/descriptions/canonical/hreflang remain correct after edits.
4. **Traceability:** maintain a per-record editorial tracker with section, record ID, field, old value, new value, translator/reviewer, date and status; never overwrite Nepali fields when adding English.
5. **Verification:** after translations are saved through the approved admin workflow, check English public pages and category/listing pagination, then rerun the read-only audit and confirm complete/incomplete counts and no blank/missing English fields.
6. **Scope hygiene:** do not treat synthetic `fixture-*` staging records as editorial content; do not seed production from staging; if staging fixture cleanup is desired later, require separate approval and never touch production or shared backups.

### 4.5 Safe later production audit procedure (read-only; not executed)

Do this only after explicit production-read access approval. No production access was performed in this phase.

1. **Authorize and isolate:** use an approved operator workstation and a read-only scoped API token (KV read/list for the production content namespace; R2 read/list only if auditing revision-state overlays). Verify exactly one production account/Worker/namespace/R2 identity against approved config before reading; never use staging credentials, never print tokens or record bodies in shared logs.
2. **Snapshot safely:** read the production canonical KV `section/<id>.json` records and the authoritative R2 revision-state objects (`system/content-state/v1/<section>/<id>.json`) needed to compute effective live records. Overlay the latest committed R2 state when present; treat `{"__deleted":true}` as absent; account for legacy/seed fallback used by readers; paginate completely and check for malformed JSON and orphaned/missing index references. Store raw output only in an owner-only encrypted/ignored private directory; prefer exporting only counts/IDs for the shared report.
3. **Classify:** for each effective live record, validate required fields against `data/english-fields.ts`; count complete/incomplete, missing-per-field, blank values, missing base fields, tombstones and bad JSON by section; list record IDs with missing fields. Keep production record content out of repository files and shared chat/logs.
4. **Compare and report:** compare production counts/IDs to the staging fixture report above (production should not contain staging `fixture-*` IDs). Produce a sanitized gap report and editorial work queue; do not invent translations, alter production data, run a backfill or deploy as part of an audit.
5. **After approved editorial updates:** re-run the same read-only audit under a new approval, verify the live English pages and metadata, and only then treat translation completeness as release evidence.

---

## 5. Phase 4 — Regression, build and font verification

### 5.1 Staging public retest (coordinates with Phase 1 browser runs)

- Fresh-context sequential: **72/72** pages HTTP 200; 0 errors/exceptions; HTTP/2; zstd; **0 font preloads on every navigation**.
- Concurrent full-load: **54/54** pages HTTP 200 across NE/EN and 1536/390/768 widths; 0 errors/exceptions; HTTP/2; zstd.
- Corrected TTFB p50/p95: sequential **210 / 1,119 ms**; concurrent **373 / 1,234 ms**. No 15 s stall reproduced.
- Font-loading optimization preserved: `app/Document.tsx` still declares all four next/font instances with `preload: false`; no font is speculatively preloaded. No app code was changed in this phase.

### 5.2 Local verification gates

| Gate | Result | Details |
|---|---|---|
| `npm run lint` | **PASS** | 0 errors; 8 pre-existing warnings (unused imports/variables in auth hooks/providers and legacy scripts). |
| `npx tsc --noEmit` | **PASS** | Exit 0, no diagnostics. |
| `node scripts/test-concurrency.mjs` | **PASS** | 17/17 cases/reports passed, including CAS races, stale conflicts, tombstones, R2 429 retry, KV publish retry, overlay, bounded Programs list, bilingual fields, legacy/untranslated edits and media/identity preservation. Counters: 221 KV reads, 134 KV writes, 12 lists, 41 navbar reads, 2 navbar lists, 101 R2 state reads, 36 write attempts/33 writes. |
| `node scripts/test-concurrency.mjs --frozen` | **PASS** | 144/144 rows matched: Programs 35, Publications 35, Gallery 36, Jyotish consultation 38. |
| `node scripts/rehearse-backfill.mjs` | **PASS** | Four sections; 13 backup keys verified; dry-run 11 missing/0 failures; apply 11 writes, originals unchanged; rerun idempotent; interrupted recovery verified; mismatch/orphan refusal; rollback compatibility. Local mock only. |
| `npm run build:cloudflare` | **PASS** | Next.js 16.5.1 compile/type/page generation and OpenNext worker bundle generated (`.open-next/worker.js`). Existing OpenNext warning: Windows not fully supported; recommends WSL. |
| `git diff --check` | **PASS** | Exit 0; only Git LF→CRLF working-copy warnings, no whitespace errors. |
| Staging cleanup check | **PASS** | Read-only KV check after tests: 0 live probe records in Programs/Gallery/Publications/Jyotish; only tombstones remain for deleted test records. |

**Note:** `npm run build:cloudflare` was a local Windows build. It did not deploy anything. Existing release discipline still requires any production artifact to be built from the approved commit via the approved release workflow; staging artifacts/backups/data must not be promoted.

---

## 6. Production preflight and rollback plan (NOT EXECUTED — requires explicit approval)

### 6.1 Preflight checklist

- [ ] Explicit owner/approval to release the exact reviewed commit; no release from an uncommitted working tree or unreviewed local build. Commit/review is outside this phase and has not been done.
- [ ] Verify production identity: Worker **`lupinkazi-bhaktiyog-client`** with production config `wrangler.toml`, confirmed account and production KV/R2 bindings; never reuse staging bindings, staging backups, or staging artifacts.
- [ ] Confirm current production live version and rollback floor: **v37 `dd2ca31f-6510-4c36-aff3-c5245309e78e`** (deployed 07:22:02 UTC, latest/sole 100% version; `preview_urls = false`; apex and www attached). **Never roll back to v36 or earlier** (compromised-credential history).
- [ ] Review this stabilization report, local gate results and any required Linux CI validation for the exact approved SHA; ensure fonts remain `preload: false` and build output is clean.
- [ ] Run the approved read-only **production** translation audit (§4.5) if English completeness is a release claim; do not infer production content from staging fixtures.
- [ ] Freeze production admin writes for the backup/backfill/deploy/cutover window.
- [ ] Create and independently verify a coordinated private production KV + R2 backup (counts, hashes/checksums, metadata/expiry). Keep backups encrypted, owner-only and off-repository.
- [ ] If additive index backfill is required, run the approved `scripts/backfill-index.mjs` inspect / backup / dry-run / apply / verify sequence with strict verification; stop on mismatch/orphan findings; never delete or repair canonical values as part of backfill.
- [ ] Verify no production credentials or private evidence are in Git changes, reports or build logs. Restore/regenerate local staging config only if a separate staging deploy is approved; production config must never point at staging.

### 6.2 Authorized production deployment and smoke checks (procedure documented only)

1. From the approved production checkout/commit and approved workflow, deploy with the production path (`npm run deploy:cloudflare`, which runs `npm run build:cloudflare` then `wrangler deploy --keep-vars --config wrangler.toml`). Never deploy `.open-next` from a staging build.
2. Record the new production version UUID, timestamp and traffic allocation. Verify routes, bindings, both domains, preview restriction, admin login/session/logout, public NE/EN pages status 200, zero font preload regression, CRUD in all sections, media fetch, index reads and logs/tail. Keep admin writes frozen until owner accepts smoke results.
3. Reopen writes only after owner acceptance; monitor errors/tail and KV/R2 operations.

### 6.3 Rollback plan (production)

- On regression, freeze writes, record the failing version/evidence, and use Cloudflare Workers Deployments to roll back **only to the verified post-rotation version v37 `dd2ca31f-6510-4c36-aff3-c5245309e78e`**. Never restore v36 or earlier.
- Verify active version, routes/bindings, admin login/session behavior and fresh public reads after rollback.
- **Worker rollback does not roll back KV or R2.** Preserve writes accepted after backup; compare current state with the approved backups and reconcile only owner-approved records/objects from authoritative state/coordinated recovery; verify derived indexes before reopening writes. Never purge or recreate a namespace or bucket as a rollback strategy.
- Staging rollback baseline (only if a future authorized staging deploy needs rollback): prior staging version `599718c5-2b65-438f-920e-786b4c95a131`; worker rollback still does not revert staging KV/R2. No staging rollback was performed.

**Executed in this phase:** none of the production preflight backup/backfill/deploy/rollback actions were run. Production was not accessed.

---

## 7. Summary of remaining risks and follow-ups

1. **Single-path network measurements:** all timings came from one Kathmandu IPv4-only network to KTM edge; no alternate region/network/IPv6 comparison. Historical 15 s pre-request stall was not reproduced; monitor client connection/handshake tails in production.
2. **Stale-first-refresh eventual consistency:** public/cross-tab stale refreshes can persist until focus/visibility or the 90 s timer; document this behavior and avoid aggressive polling or disabling caches. Optional UX/retry improvements require separate approval.
3. **One admin tail exception:** `Network connection lost.` on a delete POST stream (persistence and client UI succeeded; 131/132 events clean). Monitor in production tail; no code change made on unproven cause.
4. **Translation coverage:** staging is dominated by synthetic fixtures with no English fields; real editorial completeness is unmeasured until a read-only production audit is approved and run. Do not invent translations or copy staging fixtures.
5. **Production release gates:** explicit approval, coordinated production KV/R2 backup, possible additive backfill + strict verify, production read-only translation audit if required, Linux/approved build validation, and the v37-only rollback baseline. No commit, merge, push or deploy has been performed.
6. **Operational hygiene:** ignored local staging TOML is stale for metrics/observability; regenerate from template/evidence copy before any authorized staging build/deploy. Staging contains persistent synthetic fixtures and possible orphaned media; do not promote staging data or artifacts.

---

## 8. Evidence and sanitization statement

- Full private evidence and scripts are under ignored `.private/stabilization-1219/` (not committed and not part of the release artifact).
- This report contains no passwords, tokens, cookies, session secrets, API keys or private credential content. Staging admin credentials were used only inside browser automation and were never printed.
- No production resource was accessed. No commit, merge, push, deployment, backfill or rollback was performed.
