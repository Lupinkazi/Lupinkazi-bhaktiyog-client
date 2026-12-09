# Cloudflare Workers Deployment Guide

## ✅ Configuration Complete

Your Next.js project has been successfully configured for Cloudflare Workers deployment using OpenNext.

### What Was Changed:

1. **Updated Next.js to 16.5.1** (from 16.3.7) - Required for OpenNext compatibility
2. **Installed @opennextjs/cloudflare** - Adapter for running Next.js on Cloudflare Workers
3. **Updated wrangler.toml** - Changed from Pages to Workers configuration
4. **Created open-next.config.ts** - OpenNext configuration file
5. **Updated package.json scripts** - Added Cloudflare-specific build and deploy commands
6. **Updated .gitignore** - Added `.open-next/` and related build artifacts

## ⚠️ Windows Build Issue

The OpenNext build encountered a Windows-specific symlink permission error with the `sharp` image library.

```
Error: EPERM: operation not permitted, symlink
```

### Solution Options:

#### Option 1: Use WSL (Recommended)

Windows Subsystem for Linux provides full Linux compatibility. This is the recommended approach.

1. Install WSL if you haven't already:
   ```powershell
   wsl --install
   ```

2. After WSL is installed and you've set up Ubuntu, navigate to your project:
   ```bash
   cd /mnt/c/Users/Lupin/Downloads/Do\ Not\ Delete/project_bhaktiyog_client
   ```

3. Run the build in WSL:
   ```bash
   npm run build:cloudflare
   ```

#### Option 2: Run PowerShell as Administrator

1. Close this VS Code instance
2. Right-click PowerShell or Windows Terminal
3. Select "Run as Administrator"
4. Navigate back to your project directory
5. Try the build again:
   ```powershell
   npm run build:cloudflare
   ```

#### Option 3: Let GitHub Actions Handle the Build

Since Cloudflare Workers will build your project in a Linux environment, you can skip the local build and push directly to GitHub. The Cloudflare build environment won't have this Windows limitation.

## 📦 New npm Scripts

- `npm run build:cloudflare` - Build for Cloudflare Workers
- `npm run preview` - Build and preview locally
- `npm run deploy` - Deploy to Cloudflare (after build)
- `npm run deploy:cloudflare` - Build and deploy in one command
- `npm run cf-typegen` - Generate TypeScript types for Cloudflare environment

## 🚀 Next Steps

### 1. Test the Build Locally (Choose one option above)

After successfully building, you should see:
```
.open-next/
  ├── worker.js
  ├── assets/
  ├── cache/
  └── server-functions/
```

### 2. Push to GitHub

```bash
git push -u origin cloudflare-workers
```

### 3. Create Cloudflare Worker

1. Go to [Cloudflare Dashboard](https://dash.cloudflare.com)
2. Navigate to: **Workers & Pages** → **Create application**
3. Choose **Import a repository** / **Connect to GitHub**
4. Select: `Lupinkazi-bhaktiyog-client`
5. Configure build settings:

   | Setting | Value |
   |---------|-------|
   | Project name | `bhaktiyog-foundation-worker` |
   | Production branch | `main` (or `cloudflare-workers` for testing) |
   | Root directory | `/` (leave blank) |
   | Build command | `npm run build:cloudflare` |
   | Deploy command | `npm run deploy` |

6. Enable automatic production deployments

### 4. Configure Environment Variables

Your existing secrets from the Pages project need to be added to the new Worker:

**Workers & Pages** → **bhaktiyog-foundation-worker** → **Settings** → **Variables and Secrets**

Add these secrets:
- `ADMIN_EMAIL` - Your admin email
- `ADMIN_HASH` - Password hash
- `ADMIN_SALT` - Password salt
- `ADMIN_SESSION_KEY` - Session encryption key
- `NODE_ENV` - Set to `production`
- `GITHUB_PAGES` - Set to `false` (important!)

### 5. Important: Storage Migration Required

⚠️ **Critical Issue:** Your admin dashboard uses Node.js filesystem operations that won't work in Cloudflare Workers.

**Current code (won't work):**
```typescript
// lib/server/content.ts
const root = process.env.ADMIN_CONTENT_DIR || 
  path.join(process.cwd(), ".admin-content");
```

**Solution:** Migrate to Cloudflare R2 (object storage)

Your application stores:
- Gallery uploads (images)
- Publication cover images
- Program thumbnails
- Jyotish consultation content (JSON)
- Admin-created records (JSON)

All of these need to be migrated from filesystem to R2 storage.

### 6. Test Deployment

After deployment succeeds:
1. Test the generated Worker URL: `https://bhaktiyog-foundation-worker.<your-subdomain>.workers.dev`
2. Verify all pages load correctly
3. Test navigation and images
4. **Admin functionality will NOT work until storage is migrated to R2**

### 7. Transfer Custom Domain

Once everything works:
1. Record existing Pages custom domain configuration
2. Detach `bhaktiyogfoundationnepal.org` from the old Pages project
3. Remove conflicting CNAME record if it exists
4. Go to Worker Settings → **Domains & Routes**
5. Click **Add** → **Custom Domain**
6. Enter `bhaktiyogfoundationnepal.org`
7. Confirm and test HTTPS

## 🔍 Build Warnings to Address

The Next.js build showed several warnings about dynamic filesystem access in `lib/server/content.ts`. These warnings are related to the filesystem code that needs to be migrated to R2.

After R2 migration, these warnings will be resolved.

## 📚 Documentation References

- [OpenNext Cloudflare Documentation](https://opennext.js.org/cloudflare)
- [Cloudflare Workers Documentation](https://developers.cloudflare.com/workers/)
- [Cloudflare R2 Storage](https://developers.cloudflare.com/r2/)
- [Next.js on Cloudflare](https://developers.cloudflare.com/workers/frameworks/framework-guides/nextjs/)

## 🆘 Troubleshooting

### Build fails with EPERM on Windows
Use WSL or run PowerShell as Administrator (see solutions above)

### Admin dashboard not working after deployment
This is expected - storage migration to R2 is required

### Environment variables not found
Verify secrets are set in the Worker (not Pages) dashboard

### Custom domain can't be added
Remove the existing CNAME record from your old Pages project first

---

**Branch:** `cloudflare-workers`  
**Committed:** ✅ Configuration changes committed  
**Next Action:** Push to GitHub or test build in WSL/Admin PowerShell
