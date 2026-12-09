# Cloudflare Workers Production Deployment Guide

## Overview

This document provides complete instructions for deploying the Bhakti Yog Foundation website to Cloudflare Workers with full admin dashboard CRUD functionality.

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Architecture](#architecture)
3. [Environment Configuration](#environment-configuration)
4. [Build and Deployment](#build-and-deployment)
5. [Database and Storage](#database-and-storage)
6. [Verification](#verification)
7. [Troubleshooting](#troubleshooting)
8. [Rollback](#rollback)

---

## Prerequisites

- Node.js 24.x or later
- Wrangler CLI 4.x (`npm install -g wrangler`)
- Cloudflare account with Workers enabled
- Access to the Cloudflare dashboard
- Git repository access

## Architecture

### Technology Stack

- **Runtime**: Cloudflare Workers with `nodejs_compat`
- **Framework**: Next.js 16.5.1 with OpenNext Cloudflare adapter
- **Database**: Cloudflare KV (key-value store)
- **Image Storage**: Cloudflare R2 (object storage)
- **Image Processing**: Browser-compatible validation (Sharp removed for Workers compatibility)

### Data Storage

#### Cloudflare KV Namespace (ADMIN_CONTENT)
- Stores admin content (programs, publications, gallery, jyotish consultation)
- Namespace ID: `8d2335298be840abbf062a7e1651018f`
- Preview ID: `da9f01ceaf874511ae2b6f66a698d2e3`
- Key format: `{section}/{id}.json`
- Supports eventual consistency and deletion tombstones

#### Cloudflare R2 Bucket (ADMIN_IMAGES)
- Stores uploaded images (covers, gallery images, thumbnails)
- Bucket name: `bhaktiyog-admin-images`
- Preview bucket: `bhaktiyog-admin-images-preview`
- Directory structure:
  - `covers/` - Publication cover images
  - `gallery/` - Gallery photos
  - `thumbnails/` - Program thumbnails
- Filename format: `{sha256-hash}.{webp|png|jpg}`

### Security

- Admin authentication via PBKDF2-hashed passwords
- HMAC-signed session cookies
- Origin and CSRF validation
- Secure-only cookies in production (`__Host-` prefix)
- Input validation and sanitization

---

## Environment Configuration

### Required Secrets

Add these secrets to your Cloudflare Worker via the dashboard or Wrangler CLI:

```bash
# Using Wrangler CLI
wrangler secret put ADMIN_EMAIL
wrangler secret put ADMIN_SALT
wrangler secret put ADMIN_HASH
wrangler secret put ADMIN_SESSION_KEY
```

### Secret Generation

Generate secure values using Node.js:

```javascript
// Generate salt (32 bytes)
node -e "console.log(require('crypto').randomBytes(16).toString('hex'))"

// Generate password hash
node -e "const crypto = require('crypto'); const salt = 'YOUR_SALT_HERE'; const password = 'YOUR_PASSWORD_HERE'; console.log(crypto.pbkdf2Sync(password, salt, 100000, 64, 'sha512').toString('hex'));"

// Generate session key (64 bytes)
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### Local Development

Create `.dev.vars` for local testing:

```env
ADMIN_EMAIL=your-admin@example.com
ADMIN_SALT=your_generated_salt
ADMIN_HASH=your_generated_hash
ADMIN_SESSION_KEY=your_generated_session_key
NODE_ENV=development
```

**Important**: Never commit `.dev.vars` or `.env.local` to Git.

---

## Build and Deployment

### Pre-Deployment Checklist

1. ✅ All secrets configured in Cloudflare
2. ✅ KV namespace and R2 bucket exist
3. ✅ Wrangler authenticated: `wrangler whoami`
4. ✅ Local tests passing
5. ✅ Backup of current deployment available

### Build Process

The project uses a custom build script that temporarily removes the Sharp dependency to prevent Windows symlink issues and ensure Cloudflare Workers compatibility.

```bash
# Install dependencies
npm ci

# Generate Cloudflare runtime types
npm run cf-typegen

# Validate TypeScript
npx tsc --noEmit

# Build Next.js application
npm run build

# Build for Cloudflare Workers
npm run build:cloudflare
```

### Build Output

- `.open-next/` - OpenNext Cloudflare bundle
- `.open-next/worker.js` - Worker entry point
- `.open-next/assets/` - Static assets
- `.open-next/server-functions/` - Server-rendered functions

### Deployment Steps

#### Option 1: Automatic Deployment (Recommended for Production)

The repository is configured to deploy automatically from the `main` branch via Cloudflare Pages:

1. Push changes to `main`
2. Cloudflare automatically builds using: `npm run build:cloudflare`
3. Deployment completes automatically

#### Option 2: Manual Deployment

```bash
# Build and deploy in one step
npm run deploy:cloudflare

# Or deploy existing build
npx opennextjs-cloudflare deploy
```

#### Option 3: Preview Deployment

Test changes without affecting production:

```bash
# Local preview with Wrangler
npm run preview

# Access at http://localhost:8771
```

**Note**: Local preview requires `.dev.vars` with valid credentials.

---

## Database and Storage

### Cloudflare KV Setup

The KV namespace `ADMIN_CONTENT` must exist before deployment.

#### Create KV Namespace (if needed)

```bash
# Production namespace
wrangler kv:namespace create ADMIN_CONTENT

# Preview namespace
wrangler kv:namespace create ADMIN_CONTENT --preview
```

Update `wrangler.toml` with the returned IDs:

```toml
[[kv_namespaces]]
binding = "ADMIN_CONTENT"
id = "your-namespace-id"
preview_id = "your-preview-id"
```

#### KV Data Structure

Content is stored with the following schema:

```json
{
  "id": "unique-identifier",
  "title": "Entry title",
  "description": "Entry description",
  ... additional section-specific fields
}
```

Deletion is handled via tombstones:
- Key exists with `null` value = deleted record
- Prevents seed data from reappearing

#### Backup KV Data

```bash
# List all keys
wrangler kv:key list --namespace-id=YOUR_NAMESPACE_ID

# Export specific key
wrangler kv:key get "programs/some-id.json" --namespace-id=YOUR_NAMESPACE_ID

# Bulk export (manual scripting required)
```

### Cloudflare R2 Setup

The R2 bucket `bhaktiyog-admin-images` must exist before deployment.

#### Create R2 Bucket (if needed)

```bash
# Create production bucket
wrangler r2 bucket create bhaktiyog-admin-images

# Create preview bucket
wrangler r2 bucket create bhaktiyog-admin-images-preview
```

Verify `wrangler.toml` configuration:

```toml
[[r2_buckets]]
binding = "ADMIN_IMAGES"
bucket_name = "bhaktiyog-admin-images"
preview_bucket_name = "bhaktiyog-admin-images-preview"
```

#### R2 Backup

```bash
# List objects in bucket
wrangler r2 object list bhaktiyog-admin-images

# Download all images (use rclone or custom script)
```

---

## Verification

### Post-Deployment Verification

After deployment, verify the following:

#### 1. Public Website

- [ ] Homepage loads: `https://your-domain.com`
- [ ] All navigation links work
- [ ] Programs dropdown populates correctly
- [ ] Gallery images load
- [ ] Publications display with covers
- [ ] Responsive design works on mobile

#### 2. Admin Dashboard

- [ ] Login page: `https://your-domain.com/login`
- [ ] Authentication successful with correct credentials
- [ ] Authentication fails with incorrect credentials
- [ ] Admin dashboard loads: `https://your-domain.com/admin`

#### 3. CRUD Operations

Test each section:

**Jyotish Consultation (ज्योतिष परामर्श)**
- [ ] Create new consultation topic
- [ ] Edit existing topic
- [ ] Delete topic
- [ ] Deleted topic stays deleted after refresh

**Publications (प्रकाशन)**
- [ ] Create new publication with cover image
- [ ] Edit publication details
- [ ] Replace cover image
- [ ] Delete publication
- [ ] Publication appears on `/publications` page

**Gallery (तस्बिरसङ्ग्रह)**
- [ ] Add new gallery image with metadata
- [ ] Edit gallery entry
- [ ] Replace image
- [ ] Delete gallery entry
- [ ] Gallery displays on `/gallery` page

**Programs (कार्यक्रम)**
- [ ] Create new program with thumbnail
- [ ] Edit program details
- [ ] Change status (live/past)
- [ ] Update video URL
- [ ] Program appears in navbar dropdown
- [ ] Delete program
- [ ] Navbar updates immediately

#### 4. Persistence

- [ ] Logout and login again - changes persist
- [ ] Hard refresh browser - changes persist
- [ ] Wait 5 minutes (KV consistency) - changes persist
- [ ] Check different browser - changes visible

#### 5. Image Validation

- [ ] Upload valid JPEG - succeeds
- [ ] Upload valid PNG - succeeds
- [ ] Upload valid WebP - succeeds
- [ ] Upload >5MB file - rejected
- [ ] Upload corrupt image - rejected
- [ ] Upload non-image file - rejected

---

## Troubleshooting

### Common Issues

#### Build Failures

**Problem**: `Error: EPERM: operation not permitted, symlink ... sharp`

**Solution**: The custom build script should handle this automatically. If it persists:
1. Ensure Sharp is in `devDependencies`, not `dependencies`
2. Run `npm run build:cloudflare` (not `npx opennextjs-cloudflare build` directly)
3. Delete `.next` and `.open-next` folders and rebuild

**Problem**: TypeScript errors during build

**Solution**:
1. Run `npm run cf-typegen` to regenerate Cloudflare types
2. Verify `cloudflare-env.d.ts` exists and contains runtime types
3. Run `npx tsc --noEmit` to identify specific errors

#### Deployment Failures

**Problem**: `Export getRequestContext doesn't exist`

**Solution**: This was fixed by using `getCloudflareContext` from `@opennextjs/cloudflare`. Ensure imports are correct.

**Problem**: `Cannot find name 'KVNamespace'`

**Solution**: Run `npm run cf-typegen` to generate runtime types.

#### Runtime Errors

**Problem**: Admin CRUD operations return 500 errors

**Solution**:
1. Check Worker logs: `wrangler tail`
2. Verify KV and R2 bindings in Cloudflare dashboard
3. Verify secrets are set correctly
4. Check browser console for specific error messages

**Problem**: Images not loading

**Solution**:
1. Verify R2 binding is correct
2. Check image URL format matches: `/api/admin/{covers|gallery|thumbnails}/{hash}.{ext}`
3. Inspect R2 bucket in dashboard - verify images exist
4. Check browser network tab for 403/404 errors

**Problem**: Deleted seed content reappears

**Solution**:
1. Verify deletion creates a `null` tombstone in KV
2. Check seed loading logic in `lib/server/content.ts`
3. Use Wrangler to inspect KV: `wrangler kv:key get "section/id.json"`

#### Authentication Issues

**Problem**: Unable to login

**Solution**:
1. Verify secrets in Cloudflare dashboard (not visible, but confirm they're set)
2. Check browser cookies - should see `__Host-bhakti-admin` or `bhakti-admin`
3. Verify password hash generation matches login logic
4. Check Worker logs for authentication errors

**Problem**: Session expires immediately

**Solution**:
1. Verify `ADMIN_SESSION_KEY` is set and ≥32 characters
2. Check cookie settings in browser dev tools
3. Verify domain matches (localhost vs production domain)

---

## Rollback

### Rollback Strategy

#### Option 1: Git Revert

```bash
# Identify last good commit
git log --oneline

# Revert to last good commit
git revert HEAD
git push origin main

# Cloudflare automatically redeploys
```

#### Option 2: Cloudflare Dashboard Rollback

1. Navigate to Cloudflare Pages
2. Select the project
3. Go to "Deployments"
4. Find last successful deployment
5. Click "Rollback to this deployment"

#### Option 3: Manual Deployment of Previous Build

```bash
# Checkout last good commit
git checkout COMMIT_HASH

# Rebuild and deploy
npm run build:cloudflare
npx opennextjs-cloudflare deploy

# Return to main branch
git checkout main
```

### Data Recovery

#### KV Data Recovery

If data is corrupted or deleted:

1. Restore from backup (manual process)
2. Re-seed from `data/content-seed.ts`
3. Manually re-enter recent additions

#### R2 Image Recovery

1. Download from backup storage
2. Re-upload via admin dashboard
3. Use Wrangler to bulk upload:

```bash
wrangler r2 object put bhaktiyog-admin-images/covers/image.webp --file=local-image.webp
```

---

## Maintenance

### Regular Tasks

**Weekly**
- Monitor Worker logs for errors
- Check KV storage usage (10GB limit on free tier)
- Verify backup systems

**Monthly**
- Review and update dependencies
- Test full CRUD cycle in production
- Audit image storage size

**Quarterly**
- Rotate admin credentials
- Review Cloudflare usage and costs
- Test disaster recovery procedures

### Monitoring

**Cloudflare Dashboard**
- Workers Analytics - Request volume, errors, latency
- KV Operations - Read/write counts
- R2 Operations - Storage usage, bandwidth

**Application Logs**
```bash
# Real-time logs
wrangler tail

# Filter for errors
wrangler tail --format=json | jq 'select(.level == "error")'
```

---

## Support

### Documentation

- [Next.js Documentation](https://nextjs.org/docs)
- [Cloudflare Workers](https://developers.cloudflare.com/workers/)
- [OpenNext Cloudflare](https://opennext.js.org/cloudflare)
- [Wrangler CLI](https://developers.cloudflare.com/workers/wrangler/)

### Repository

- GitHub: https://github.com/Lupinkazi/Lupinkazi-bhaktiyog-client
- Branch: `cloudflare-deployment-fix` (pending merge to `main`)

---

## Changelog

### 2026-12-09 - Cloudflare Deployment Fix

**Changes**:
- Removed Sharp native dependency from production build
- Implemented browser-compatible image validation
- Fixed KV pagination for large datasets
- Added support for multiple image formats (WebP, PNG, JPEG)
- Created safe build script for Windows compatibility
- Updated Cloudflare runtime type generation
- Fixed filesystem path resolution for development

**Files Modified**:
- `lib/server/publication-cover.ts` - Cloudflare-compatible image processing
- `lib/server/storage.ts` - Complete KV pagination
- `app/api/admin/covers/[name]/route.ts` - Multi-format support
- `app/api/admin/gallery/[name]/route.ts` - Multi-format support
- `app/api/admin/thumbnails/[name]/route.ts` - Multi-format support
- `next.config.ts` - Sharp exclusion from tracing
- `package.json` - Sharp moved to devDependencies
- `scripts/build-cloudflare-safe.mjs` - Custom build script (new)
- `cloudflare-env.d.ts` - Generated runtime types

**Breaking Changes**: None

**Migration Required**: None (backward compatible)
