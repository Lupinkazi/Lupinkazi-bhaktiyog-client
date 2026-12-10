# Publications System Architecture

## System Overview

```
┌─────────────────────────────────────────────────────────────────────────┐
│                         BHAKTIYOG CLIENT SYSTEM                          │
│                     Cloudflare Workers + OpenNext.js                     │
└─────────────────────────────────────────────────────────────────────────┘

┌──────────────────────┐         ┌──────────────────────┐
│   ADMIN DASHBOARD    │         │   PUBLIC WEBSITE     │
│  /admin?section=...  │         │   /publications      │
└──────────────────────┘         └──────────────────────┘
         │                                   │
         │                                   │
         ▼                                   ▼
┌─────────────────────────────────────────────────────────┐
│              CLOUDFLARE WORKERS (Edge)                   │
│                                                          │
│  ┌─────────────────────────────────────────────────┐   │
│  │          Next.js 16 App Router                   │   │
│  │  - Server Components                             │   │
│  │  - Server Actions                                │   │
│  │  - API Routes (Edge Runtime)                     │   │
│  └─────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────┘
         │                                   │
         │                                   │
         ▼                                   ▼
┌──────────────────────┐         ┌──────────────────────┐
│   CLOUDFLARE KV      │         │   CLOUDFLARE R2       │
│   (Content Data)     │         │   (Images Storage)    │
│                      │         │                      │
│  ADMIN_CONTENT       │         │  ADMIN_IMAGES        │
│  - publications/     │         │  - covers/           │
│  - gallery/          │         │  - thumbnails/       │
│  - programs/         │         │  - gallery/          │
│  - jyotish-...       │         │                      │
└──────────────────────┘         └──────────────────────┘
```

---

## Publications CRUD Flow

### CREATE PUBLICATION

```
┌──────────────┐
│ Admin User   │
│ Fills Form   │
└──────┬───────┘
       │
       │ 1. Submit form with
       │    - title, category, description
       │    - cover image file
       ▼
┌─────────────────────────────────────────────┐
│  AdminDashboardClient (Client Component)    │
│  - Captures form submission                 │
│  - Calls server action                      │
└──────────────┬──────────────────────────────┘
               │
               │ 2. FormData
               ▼
┌────────────────────────────────────────────────────────────┐
│  saveContent() Server Action                                │
│  app/admin/actions.ts                                       │
│  ┌──────────────────────────────────────────────────────┐  │
│  │ 1. Validate authentication & origin                   │  │
│  │ 2. Validate form data (title, category, description) │  │
│  │ 3. Process cover image:                              │  │
│  │    └─→ saveCover(file)                               │  │
│  │        ├─ Validate magic bytes (JPG/PNG/WebP)        │  │
│  │        ├─ Generate SHA-256 hash                       │  │
│  │        └─→ Upload to R2: covers/{hash}.{ext}         │  │
│  │ 4. Generate UUID for publication                     │  │
│  │ 5. Create record object                              │  │
│  │ 6. persist() to KV: publications/{uuid}.json         │  │
│  │ 7. revalidatePath("/publications")  ← NEW            │  │
│  │ 8. revalidatePath("/admin")                          │  │
│  │ 9. Return success + complete record                  │  │
│  └──────────────────────────────────────────────────────┘  │
└────────────────────┬───────────────────────────────────────┘
                     │
                     │ 3. SaveResult
                     ▼
┌─────────────────────────────────────────────────────────────┐
│  AdminDashboardClient                                        │
│  handleSuccess()                                             │
│  ┌────────────────────────────────────────────────────────┐ │
│  │ 1. Add record to local state: setRows([...rows, new]) │ │
│  │ 2. Show success notification                          │ │
│  │ 3. Close modal via closeDialog()                      │ │
│  │ 4. Send BroadcastChannel message  ← NEW              │ │
│  │    └─→ { type: "publications-updated" }              │ │
│  └────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
       │                              │
       │                              │ 4. BroadcastChannel
       ▼                              ▼
┌────────────────┐          ┌────────────────────────────┐
│ Dashboard      │          │ PublicationsClient         │
│ Updates        │          │ /publications page (open)  │
│ Immediately    │          │                            │
│ ✅ New record  │          │ Receives message           │
│ ✅ Count +1    │          │ ↓                          │
│ ✅ Modal close │          │ fetchPublications()        │
│                │          │ ↓                          │
│                │          │ GET /api/publications      │
│                │          │ ↓                          │
│                │          │ Updates UI (~5 seconds)    │
└────────────────┘          └────────────────────────────┘
```

---

## Public Page Auto-Synchronization

### STRATEGY 1: Visibility-Based Refresh

```
┌──────────────────────────────────────┐
│  User switches back to publications  │
│  page tab after 40 seconds           │
└─────────────┬────────────────────────┘
              │
              │ visibilitychange event
              ▼
┌──────────────────────────────────────────────┐
│  PublicationsClient                           │
│  handleVisibilityChange()                     │
│  ┌────────────────────────────────────────┐  │
│  │ if (!document.hidden) {                │  │
│  │   timeSinceLastFetch > 30s ?           │  │
│  │   └─→ fetchPublications()              │  │
│  │ }                                       │  │
│  └────────────────────────────────────────┘  │
└───────────────────┬──────────────────────────┘
                    │
                    ▼
           GET /api/publications
                    │
                    ▼
           Fresh data returned
                    │
                    ▼
         UI updates if changed
```

### STRATEGY 2: Controlled Polling

```
┌─────────────────────────────────────────┐
│  Page remains visible                   │
│  45 seconds pass since last fetch       │
└──────────────────┬──────────────────────┘
                   │
                   │ setInterval(45000)
                   ▼
┌─────────────────────────────────────────────┐
│  PublicationsClient                          │
│  Polling Timer                               │
│  ┌───────────────────────────────────────┐  │
│  │ if (isVisible && !document.hidden) {  │  │
│  │   fetchPublications()                 │  │
│  │ } else {                              │  │
│  │   skip (save bandwidth)               │  │
│  │ }                                     │  │
│  └───────────────────────────────────────┘  │
└──────────────────┬──────────────────────────┘
                   │
                   ▼
           Fetches only when visible
           Suspends when tab hidden ✅
```

### STRATEGY 3: Cross-Tab Synchronization

```
┌──────────────────────────┐       ┌──────────────────────────┐
│  Admin Dashboard Tab     │       │  Public Page Tab         │
│  (Same Browser)          │       │  /publications           │
└────────────┬─────────────┘       └───────────┬──────────────┘
             │                                  │
             │ 1. Admin creates                │ 3. Listening to
             │    publication                  │    BroadcastChannel
             │                                  │
             ▼                                  │
┌──────────────────────────────────┐           │
│  notifyPublicationsUpdate()      │           │
│  ┌────────────────────────────┐  │           │
│  │ if (section==="publications│  │           │
│  │    && BroadcastChannel) {  │  │           │
│  │   const channel = new      │  │           │
│  │     BroadcastChannel(      │  │           │
│  │     "bhaktiyog-admin-..."  │  │           │
│  │   );                       │  │           │
│  │   channel.postMessage({    │  │           │
│  │     type: "publications-   │  │           │
│  │            -updated",      │  │           │
│  │     timestamp: Date.now()  │  │           │
│  │   });                      │  │           │
│  │ }                          │  │           │
│  └────────────────────────────┘  │           │
└──────────────┬───────────────────┘           │
               │                               │
               │ 2. Broadcast message          │
               │ (same origin only)            │
               └───────────────────────────────┤
                                               │
                                               ▼
                           ┌────────────────────────────────┐
                           │  channel.onmessage = (event)  │
                           │  if (type === "publications-  │
                           │      updated") {              │
                           │    fetchPublications()        │
                           │  }                            │
                           └────────────┬───────────────────┘
                                        │
                                        ▼
                                   Update UI
                                 (~2-5 seconds)
```

---

## Storage Architecture

### Cloudflare KV Structure

```
ADMIN_CONTENT (KV Namespace)
│
├── publications/
│   ├── seed-0.json         ← Original seed content
│   ├── seed-1.json
│   ├── ...
│   ├── 550e8400-e29b-...json  ← User-created publication
│   └── abc12345-...json       ← {"__deleted": true} (tombstone)
│
├── gallery/
│   ├── seed-0.json
│   └── ...
│
├── programs/
│   └── ...
│
└── jyotish-consultation/
    └── ...
```

### Cloudflare R2 Structure

```
ADMIN_IMAGES (R2 Bucket)
│
├── covers/
│   ├── 3a4f5b2c8d1e...9f7a.webp  ← Content-addressed (SHA-256)
│   ├── 7c8d9e0f1a2b...6e5d.jpg
│   └── ...
│
├── thumbnails/
│   └── ...
│
└── gallery/
    └── ...
```

### Content-Addressed Images

```
┌───────────────────┐
│  Upload Image     │
│  (5MB max)        │
└─────────┬─────────┘
          │
          ▼
┌────────────────────────────┐
│  Validate Magic Bytes      │
│  - JPEG: FF D8 FF          │
│  - PNG:  89 50 4E 47       │
│  - WebP: RIFF...WEBP       │
└─────────┬──────────────────┘
          │
          ▼
┌────────────────────────────┐
│  Generate SHA-256 Hash     │
│  of image bytes            │
│  Result: 64 hex chars      │
└─────────┬──────────────────┘
          │
          ▼
┌────────────────────────────┐
│  Upload to R2              │
│  Key: covers/{hash}.{ext}  │
│  Immutable: same content   │
│           = same hash      │
│           = same URL       │
└─────────┬──────────────────┘
          │
          ▼
┌────────────────────────────┐
│  Return URL                │
│  /api/admin/covers/{hash}  │
│  .{ext}                    │
└────────────────────────────┘

Served with:
Cache-Control: public, max-age=31536000, immutable
```

---

## Cache & Consistency Layers

### Layer 1: Cloudflare KV Cache (30s TTL)

```
┌────────────────────────────────────────────────────────┐
│  Cloudflare KV (Global)                                 │
│  ┌──────────────────────────────────────────────────┐  │
│  │  Edge Location: San Francisco                    │  │
│  │  Cache TTL: 30 seconds                           │  │
│  │  After write: May take seconds to propagate      │  │
│  └──────────────────────────────────────────────────┘  │
│  ┌──────────────────────────────────────────────────┐  │
│  │  Edge Location: Tokyo                            │  │
│  │  Cache TTL: 30 seconds                           │  │
│  │  Eventual consistency: <30-45s typically         │  │
│  └──────────────────────────────────────────────────┘  │
└────────────────────────────────────────────────────────┘

Dashboard DOES NOT wait for KV ✅
Uses server action response instead
```

### Layer 2: Next.js Route Cache

```
┌────────────────────────────────────────────────┐
│  Next.js (Server)                               │
│  ┌──────────────────────────────────────────┐  │
│  │  Cached Route: /publications             │  │
│  │  Invalidated by: revalidatePath()        │  │
│  │  After mutation: Next render is fresh    │  │
│  └──────────────────────────────────────────┘  │
└────────────────────────────────────────────────┘
```

### Layer 3: API Response Cache

```
┌────────────────────────────────────────────────┐
│  GET /api/publications                          │
│  Cache-Control: public, s-maxage=30,           │
│                 stale-while-revalidate=60      │
│  ┌──────────────────────────────────────────┐  │
│  │  Cloudflare CDN caches for 30 seconds    │  │
│  │  Stale responses revalidated in bg       │  │
│  └──────────────────────────────────────────┘  │
└────────────────────────────────────────────────┘
```

### Layer 4: Browser Cache

```
┌────────────────────────────────────────────────┐
│  PublicationsClient (Browser)                   │
│  ┌──────────────────────────────────────────┐  │
│  │  Request throttling: 10s minimum         │  │
│  │  Prevents overlapping requests           │  │
│  │  Smart updates: Only if data changed     │  │
│  └──────────────────────────────────────────┘  │
└────────────────────────────────────────────────┘
```

---

## State Management Flow

### Admin Dashboard State

```
┌────────────────────────────────────────────────────────┐
│  AdminDashboardClient                                   │
│  Section: "publications"                                │
│  Key: "publications" (forces remount on change) ← NEW  │
│                                                         │
│  State:                                                 │
│  ┌────────────────────────────────────────────────┐   │
│  │  const [rows, setRows] = useState(initialRows) │   │
│  │                                                 │   │
│  │  After mutation:                                │   │
│  │  - Create: setRows([...rows, newRecord])       │   │
│  │  - Update: setRows(rows.map(r => ...))         │   │
│  │  - Delete: setRows(rows.filter(r => ...))      │   │
│  │                                                 │   │
│  │  DOES NOT wait for KV ✅                       │   │
│  │  Uses server action response                   │   │
│  └────────────────────────────────────────────────┘   │
└────────────────────────────────────────────────────────┘

Navigation to different section:
 ↓
key="gallery" → React destroys old component
              → Mounts new component with fresh state
              → No stale publications data ✅
```

### Public Page State

```
┌──────────────────────────────────────────────────────┐
│  Publications (Server Component)                      │
│  - Fetches initial data server-side                  │
│  - Passes to PublicationsClient                      │
└──────────────┬───────────────────────────────────────┘
               │
               ▼
┌──────────────────────────────────────────────────────┐
│  PublicationsClient (Client Component)                │
│  State:                                               │
│  ┌────────────────────────────────────────────────┐  │
│  │  const [works, setWorks] =                     │  │
│  │    useState(initialWorks)                      │  │
│  │                                                 │  │
│  │  Updates via:                                  │  │
│  │  1. Polling (45s)                              │  │
│  │  2. Visibility change                          │  │
│  │  3. BroadcastChannel message                   │  │
│  │                                                 │  │
│  │  Smart update:                                 │  │
│  │  setWorks(current => {                         │  │
│  │    const hasChanged = /* compare */;           │  │
│  │    return hasChanged ? newData : current;      │  │
│  │  });                                           │  │
│  │  ↑ Preserves scroll position when no change   │  │
│  └────────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────────┘
```

---

## Timeline: User Experience

### Same Browser (Admin + Public Tab Open)

```
Time    Admin Dashboard                 Public Page
────────────────────────────────────────────────────────
0:00    User clicks "Create"
0:01    Form submits
0:02    Image uploads to R2
0:03    KV write completes
0:04    Dashboard updates ✅            
0:04    Modal closes ✅
0:04    BroadcastChannel sent
0:05                                    Receives message
0:05                                    Fetches /api/publications
0:06                                    UI updates ✅
────────────────────────────────────────────────────────
Total:  4 seconds (admin)              6 seconds (public)
```

### Different Browser or Incognito

```
Time    Admin Dashboard                 Public Page
────────────────────────────────────────────────────────
0:00    User clicks "Create"
0:01    Form submits
0:02    Image uploads to R2
0:03    KV write completes
0:04    Dashboard updates ✅
0:04    Modal closes ✅
...                                     (polling continues)
0:45                                    45s timer triggers
0:45                                    Fetches /api/publications
0:46                                    UI updates ✅
────────────────────────────────────────────────────────
Total:  4 seconds (admin)              46 seconds (public)
```

---

## Error Handling Architecture

### Network Failure

```
PublicationsClient
  ↓
fetchPublications()
  ↓
try {
  fetch("/api/publications")
} catch (error) {
  console.error(error)
  // Retain last good data ✅
  // Don't update UI
  // Keep showing cached publications
}
  ↓
Next poll attempt in 45s
```

### Storage Failure

```
Server Action
  ↓
await persist(section, id, record)
  ↓
Throws error
  ↓
Catch in saveContent()
  ↓
return { success: false, error: "storage" }
  ↓
Client receives error
  ↓
Show error notification
Keep modal open
Preserve form data ✅
User can retry
```

---

## Security Architecture

### Authentication Flow

```
Client Request
  ↓
Server Action / API Route
  ↓
Check session cookie
  ↓
validSession(cookie.value)
  ↓
If invalid → 401 Unauthorized
If valid → Continue
```

### Origin Validation

```
Admin mutation request
  ↓
Check headers
  ↓
Origin header matches Host header?
  ↓
No → return { error: "invalid_origin" }
Yes → Continue
  ↓
Prevents CSRF attacks ✅
```

### File Upload Validation

```
Image upload
  ↓
Server-side validation:
├─ Size check: ≤5MB
├─ Magic byte validation
│  ├─ JPEG: FF D8 FF
│  ├─ PNG:  89 50 4E 47
│  └─ WebP: RIFF...WEBP
└─ Extension allowlist: .jpg, .png, .webp
  ↓
If invalid → return { error: "cover" }
If valid → Upload to R2
  ↓
Prevents malicious uploads ✅
```

---

## Deployment Architecture

```
┌──────────────────────────────────────────────────────┐
│  Local Development                                    │
│  npm run dev                                          │
│  ├─ Next.js Dev Server (Node.js)                     │
│  ├─ In-Memory Storage (MemoryStorage class)          │
│  └─ Local Filesystem (images in .admin-content/)     │
└──────────────────────────────────────────────────────┘
                    │
                    │ npm run build:cloudflare
                    ▼
┌──────────────────────────────────────────────────────┐
│  Build Artifacts                                      │
│  .open-next/                                          │
│  ├─ worker.js      (Cloudflare Worker bundle)        │
│  ├─ assets/        (Static files)                    │
│  └─ server/        (Server functions)                │
└──────────────────────────────────────────────────────┘
                    │
                    │ npx wrangler deploy
                    ▼
┌──────────────────────────────────────────────────────┐
│  Cloudflare Workers (Production)                      │
│  ├─ Edge Runtime (V8 Isolates)                       │
│  ├─ KV: ADMIN_CONTENT                                │
│  ├─ R2: ADMIN_IMAGES                                 │
│  └─ Domain: lupinkazi-bhaktiyog-client.seatechp...   │
└──────────────────────────────────────────────────────┘
```

---

## Monitoring & Observability

```
┌─────────────────────────────────────────────────────┐
│  Cloudflare Dashboard                                │
│  ┌───────────────────────────────────────────────┐  │
│  │  Workers Metrics                              │  │
│  │  - Invocations (requests/second)              │  │
│  │  - CPU time (milliseconds)                    │  │
│  │  - Success rate (%)                           │  │
│  │  - Error rate (%)                             │  │
│  └───────────────────────────────────────────────┘  │
│  ┌───────────────────────────────────────────────┐  │
│  │  KV Metrics                                   │  │
│  │  - Read operations                            │  │
│  │  - Write operations                           │  │
│  │  - Cache hit rate                             │  │
│  └───────────────────────────────────────────────┘  │
│  ┌───────────────────────────────────────────────┐  │
│  │  R2 Metrics                                   │  │
│  │  - Upload operations                          │  │
│  │  - Download operations                        │  │
│  │  - Bandwidth used                             │  │
│  └───────────────────────────────────────────────┘  │
│  ┌───────────────────────────────────────────────┐  │
│  │  Real-Time Logs                               │  │
│  │  - console.log/error output                   │  │
│  │  - Exception traces                           │  │
│  └───────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────┘
```

---

## Summary

**New Components**:
- PublicationsClient (auto-refresh UI)
- /api/publications (data endpoint)
- BroadcastChannel integration

**Enhanced Components**:
- AdminDashboardClient (immediate state updates + notifications)
- Server actions (proper path revalidation)
- Storage layer (reduced cache TTL)

**Key Improvements**:
- ✅ Immediate dashboard updates (no KV wait)
- ✅ Automatic public page sync (<45s)
- ✅ Cross-tab synchronization (<5s same browser)
- ✅ Clean section navigation (no stale state)
- ✅ Automatic modal closure
- ✅ Real-time count updates

**Architecture Principles**:
- Server-first rendering (SEO)
- Progressive enhancement (works without JS)
- Optimistic updates (immediate feedback)
- Graceful degradation (older browsers)
- Edge-native (Cloudflare Workers)
- Content-addressed storage (immutable URLs)

---

**Document Version**: 1.0  
**Last Updated**: 2025-06-02
