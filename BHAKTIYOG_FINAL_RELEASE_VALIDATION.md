# Bhakti Yog Cloudflare Release Validation

**Validation date:** 16 December 2026
**Recommendation: HOLD — not approved for production.**

The candidate builds and passed local regression checks, staging HTTP sweeps, and the synthetic index-backfill rehearsal. Production remains blocked: three historical navigation exceptions still lack diagnostic details, and the candidate staging log also recorded three unexplained `Network connection lost.` exceptions. The complete all-sections admin CRUD run did not produce a final result summary.

## Scope and safety

- Candidate staged only on the existing Worker `bhaktiyog-foundation-staging`, version `7a4c6a9a-0278-45f9-8d3c-a73f099fbcd7`, at [the staging site](https://bhaktiyog-foundation-staging.seatechp.workers.dev).
- No production deployment, production KV/R2 access or mutation, DNS change, GitHub push/merge, new Cloudflare resource, or Janasagar work was performed.
- Staging tests used synthetic data. The incomplete all-sections UI test may have left synthetic records or media in staging. No cleanup was performed or authorized.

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

## Local regression and backfill rehearsal

- `node scripts/test-concurrency.mjs`: **10/10 pass**. Covers concurrent stale saves, independent sessions, delete/edit races, tombstones, R2 conditional-write retry, idempotent replay after KV publication failure, index changes and the admin read overlay. Harness counters: 108 KV reads, 44 KV writes, 58 R2 state reads, 25 R2 state-write attempts and 22 successful state writes; one simulated R2 429 retry was exercised.
- `node scripts/rehearse-backfill.mjs`: **pass** against a local mock API only. It verified four sections, legacy values/tombstones/media references, backup integrity, 11 additive writes, interrupted recovery, idempotent rerun, mismatch/orphan refusal, optimized-reader behavior and old-reader compatibility.
- No production or staging backfill was run. The rehearsal is not a real Cloudflare outage or propagation test.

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

Do not classify these as harmless client cancellations solely because the responses were 200. They are distinct from the three earlier historical events (two consultation, one home) at `1797425036124`, `1797425097315` and `1797425199134` ms UTC. The historical telemetry query was denied with 403; the original request IDs, exception names/messages/stacks and per-event response details are still unavailable. **Runtime exception acceptance is unresolved; this alone blocks production signoff.**

## Admin behavior

- The real-staging two-tab and independent-session Jyotish test passed: a stale save conflicted explicitly, unsaved input remained available, loading latest and retrying succeeded, and a stale edit did not resurrect a deleted record.
- A later all-sections CRUD/upload/media-retention and repeated login/logout script failed while waiting for the admin section after a later login. It printed no final summary. Worker logs show successful 200 admin responses and media operations, but cannot prove the per-section create/edit/delete/reload assertions or the final auth cycle. Treat that test as **inconclusive**, not passed.
- No staging cleanup was performed; preserve the existing isolated resources and review synthetic staging records before any separately authorized cleanup.

## Storage, migration and rollback constraints

- R2 conditional ETag writes are the per-record revision authority; KV remains the canonical/index publication layer and is eventually consistent. A successful R2 commit followed by a failed KV publication requires a retry with the same operation ID. The local harness proves replay behavior, not recovery after every possible hard process loss or prolonged R2/KV divergence.
- The backfill is additive: it writes only derived `lookup/v1/` and `groups/v1/` keys. Production must be backed up and verified before applying it, and the new reader must not be deployed until the backfill is complete and verified. Do not run the tool without an explicit environment, namespace confirmation, and a verified private backup.
- KV same-key write throttling and eventual consistency remain relevant. No new Durable Object, D1 database, paid rate-limit product, or other Cloudflare infrastructure was provisioned.
- Worker rollback does **not** roll back KV or R2. Preserve subsequent writes and reconcile from the approved backup; never purge/recreate a namespace or bucket as a rollback strategy.

## Cost and production gates

Previous planning estimates, not an account bill or guarantee: at 1 million requests/month, the modeled mix is about 46.74 million CPU-ms and may incur approximately **$0.34 incremental CPU cost** if shared allowances are exhausted. Modeled KV/R2 operations remain below their published per-account allowances at that volume; actual usage, log volume and shared account consumption are unknown. See [the staging validation report](./BHAKTIYOG_STAGING_VALIDATION_REPORT.md) for the fuller tier assumptions.

Before any production release:

1. Obtain authorized Workers Logs access and resolve both the three historical navigation exceptions and the three candidate admin exceptions above. Preserve request IDs and stacks; reproduce or identify the failure rather than assuming cancellation.
2. Complete a logged, exception-safe all-sections staging CRUD/media-retention/auth run, including cleanup planning for synthetic records. Do not conflate HTTP 200 with each UI assertion passing.
3. Run Linux CI/WSL validation, confirm the production binding/configuration and release owner approvals, and review the concurrency and stale-index repair policy.
4. With explicit authorization, freeze writes; take and independently verify a private production KV/R2 backup including metadata, expiration and object hashes; rehearse restore; backfill only derived keys; verify coverage and rollback-reader compatibility.
5. Deploy only through the approved production workflow after the blockers are closed. No production operation was authorized or performed in this task.

**Final verdict: HOLD.** Build and isolated code checks pass, but unresolved runtime exceptions and incomplete staging admin acceptance do not support production readiness.
