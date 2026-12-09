# R2 Storage Migration Guide

## Why This Migration Is Necessary

Cloudflare Workers run in a V8 isolate, not a traditional Node.js server. They don't have access to a persistent filesystem. Your current admin dashboard code uses Node.js `fs` methods:

```typescript
// Current implementation (won't work on Workers)
import { readdir, readFile, writeFile, mkdir, rename } from "node:fs/promises";

const root = process.env.ADMIN_CONTENT_DIR || 
  path.join(process.cwd(), ".admin-content");
```

This needs to be replaced with Cloudflare R2 object storage.

## What Needs to Be Migrated

Based on your `lib/server/content.ts`:

1. **Gallery images** - Uploaded photos
2. **Publication covers** - Book/publication cover images
3. **Program thumbnails** - Program preview images
4. **Content records** - JSON files storing:
   - Campaigns
   - Programs
   - Publications
   - Jyotish consultations

## R2 Setup Steps

### 1. Create an R2 Bucket

1. Go to Cloudflare Dashboard
2. Navigate to **R2** → **Create bucket**
3. Name: `bhaktiyog-content`
4. Location: Choose closest to your users (Asia for Nepal)

### 2. Add R2 Binding to wrangler.toml

Add this to your `wrangler.toml`:

```toml
[[r2_buckets]]
binding = "CONTENT_BUCKET"
bucket_name = "bhaktiyog-content"
```

### 3. Update Your Environment Type

Create or update `cloudflare-env.d.ts`:

```typescript
interface CloudflareEnv {
  CONTENT_BUCKET: R2Bucket;
  ADMIN_EMAIL: string;
  ADMIN_HASH: string;
  ADMIN_SALT: string;
  ADMIN_SESSION_KEY: string;
  NODE_ENV: string;
}
```

## Code Migration Examples

### Before: Filesystem

```typescript
// lib/server/content.ts (current)
export async function getAllRecords(section: keyof typeof fields) {
  const dir = path.join(root, section);
  const files = await readdir(dir);
  const records = new Map<string, ContentRecord>();
  
  for (const file of files.filter(name => name.endsWith(".json"))) {
    const data = await readFile(path.join(dir, file), "utf-8");
    const item = JSON.parse(data);
    records.set(item.id, item);
  }
  
  return records;
}
```

### After: R2 Storage

```typescript
// lib/server/content.ts (R2 version)
export async function getAllRecords(
  section: keyof typeof fields,
  env: CloudflareEnv
) {
  const records = new Map<string, ContentRecord>();
  
  // List all objects in the section prefix
  const list = await env.CONTENT_BUCKET.list({ prefix: `${section}/` });
  
  for (const object of list.objects) {
    // Get each JSON file
    const response = await env.CONTENT_BUCKET.get(object.key);
    if (response) {
      const data = await response.text();
      const item = JSON.parse(data);
      records.set(item.id, item);
    }
  }
  
  return records;
}
```

### Image Upload Example

```typescript
// Before: Filesystem
await writeFile(path.join(uploadDir, filename), buffer);

// After: R2
await env.CONTENT_BUCKET.put(`gallery/${filename}`, buffer, {
  httpMetadata: {
    contentType: 'image/jpeg',
  },
});
```

### Image Retrieval

```typescript
// API route: /api/admin/gallery/[name]/route.ts
export async function GET(
  request: Request,
  { params, env }: { params: { name: string }; env: CloudflareEnv }
) {
  const object = await env.CONTENT_BUCKET.get(`gallery/${params.name}`);
  
  if (!object) {
    return new Response('Not found', { status: 404 });
  }
  
  return new Response(object.body, {
    headers: {
      'Content-Type': object.httpMetadata?.contentType || 'image/jpeg',
      'Cache-Control': 'public, max-age=31536000',
    },
  });
}
```

## Accessing Environment in Next.js

In Next.js route handlers on Cloudflare Workers:

```typescript
import type { NextRequest } from 'next/server';

export const runtime = 'edge';

export async function GET(request: NextRequest) {
  // Access Cloudflare env through process.env
  const env = process.env as unknown as CloudflareEnv;
  
  // Now you can use env.CONTENT_BUCKET
  const object = await env.CONTENT_BUCKET.get('some-key');
  
  // ...
}
```

## Migration Strategy

### Phase 1: Dual Write (Transition Period)

Write to both filesystem (for local dev) and R2 (for production):

```typescript
if (process.env.NODE_ENV === 'production') {
  // Use R2
  await env.CONTENT_BUCKET.put(key, data);
} else {
  // Use filesystem for local development
  await writeFile(path.join(root, filename), data);
}
```

### Phase 2: Full R2 (Production)

Replace all filesystem operations with R2 calls.

For local development, you can:
1. Use Wrangler's local R2 simulator
2. Use a development R2 bucket
3. Keep filesystem for local dev only

## Testing R2 Locally

Wrangler supports local R2 emulation:

```bash
npm run preview
```

This runs a local Workers runtime with R2 simulation.

## Files That Need Changes

Based on your project structure:

1. **lib/server/content.ts** - Main content management (high priority)
2. **app/api/admin/gallery/[name]/route.ts** - Gallery image upload/retrieval
3. **app/api/admin/covers/[name]/route.ts** - Cover image handling
4. **app/api/admin/thumbnails/[name]/route.ts** - Thumbnail handling
5. Any component that reads from `.admin-content/`

## R2 Structure Recommendation

```
bhaktiyog-content/
├── campaigns/
│   ├── {uuid}.json
│   └── ...
├── programs/
│   ├── {uuid}.json
│   └── ...
├── publications/
│   ├── {uuid}.json
│   └── ...
├── jyotish/
│   ├── {uuid}.json
│   └── ...
├── gallery/
│   ├── image-{uuid}.jpg
│   └── ...
├── covers/
│   ├── cover-{uuid}.jpg
│   └── ...
└── thumbnails/
    ├── thumb-{uuid}.jpg
    └── ...
```

## Existing Content Migration

To migrate your existing `.admin-content/` data to R2:

1. **Create a migration script** (run once):

```typescript
// scripts/migrate-to-r2.ts
import { readdir, readFile } from 'fs/promises';
import path from 'path';

async function migrateToR2() {
  const sections = ['campaigns', 'programs', 'publications', 'jyotish'];
  
  for (const section of sections) {
    const dir = path.join('.admin-content', section);
    const files = await readdir(dir);
    
    for (const file of files) {
      if (file.endsWith('.json')) {
        const content = await readFile(path.join(dir, file), 'utf-8');
        
        // Upload to R2 using Wrangler CLI or API
        console.log(`Uploading ${section}/${file}`);
        // Use wrangler r2 object put command
      }
    }
  }
}

migrateToR2();
```

2. **Upload images** to R2 using Wrangler CLI:

```bash
# Upload all gallery images
wrangler r2 object put bhaktiyog-content/gallery/image1.jpg --file .admin-content/gallery/image1.jpg

# Or use a script to batch upload
```

## R2 Pricing

- **Storage:** $0.015 per GB-month
- **Class A operations (write):** $4.50 per million requests
- **Class B operations (read):** $0.36 per million requests
- **Egress:** Free (included with Workers)

For a typical website like yours with moderate traffic, this will be just a few dollars per month.

## Public URL Access

To serve images directly from R2 without going through Workers:

1. Enable **Public Access** on your R2 bucket
2. Add a custom domain: `cdn.bhaktiyogfoundationnepal.org`
3. Images will be accessible at: `https://cdn.bhaktiyogfoundationnepal.org/gallery/image.jpg`

This reduces Worker execution costs and improves performance.

## Need Help?

The R2 migration is the most critical part of making your admin dashboard work on Cloudflare Workers. 

Would you like me to:
1. Create the complete R2-compatible version of `lib/server/content.ts`?
2. Update your API routes to use R2?
3. Create a migration script to upload your existing data?

Let me know and I can implement the full migration!

---

**Status:** 📋 Guide created - Migration required before admin features work in production  
**Priority:** High - Blocks admin functionality on Cloudflare Workers
