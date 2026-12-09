# 🔧 Fix Cloudflare Dashboard Configuration

## ⚠️ Problem Identified

Your GitHub repository has the correct OpenNext configuration on the `cloudflare-workers` branch, but **Cloudflare is still using the old settings**:

| Current (Wrong) | Should Be (Correct) |
|----------------|---------------------|
| Branch: `main` | Branch: `cloudflare-workers` |
| Build: `npm run build` | Build: `npm run build:cloudflare` |
| Deploy: `npx wrangler deploy` | Deploy: `npm run deploy` |

**Result:** Next.js compiles successfully, but OpenNext never runs, so there's no Worker entry point.

---

## ✅ Solution: Update Cloudflare Dashboard Settings

### Step 1: Open Your Worker Settings

1. Go to [Cloudflare Dashboard](https://dash.cloudflare.com)
2. Navigate to: **Workers & Pages**
3. Select: **bhaktiyog-foundation-worker** (or whatever name you created)
   - ⚠️ **NOT** the old `bhaktiyog-foundation` Pages project
4. Click: **Settings**

### Step 2: Change Production Branch

1. In Settings, find: **Builds & deployments**
2. Look for: **Production branch** or **Branch control**
3. Current value: `main` ❌
4. Click **Change branch** or **Edit**
5. Select: `cloudflare-workers` ✅
6. Click **Save**

**What this does:** Tells Cloudflare to deploy from your updated branch instead of the old one.

### Step 3: Update Build Configuration

1. In Settings, find: **Build configuration**
2. Click **Edit** or **Configure build**
3. Update these fields:

**Current (Wrong):**
```
Build command: npm run build
Deploy command: npx wrangler deploy
```

**Change to (Correct):**
```
Build command: npm run build:cloudflare
Deploy command: npm run deploy
```

4. Verify other settings:

| Setting | Value |
|---------|-------|
| Framework preset | None (or Next.js) |
| Build output directory | `.open-next/assets` |
| Root directory | (leave empty) |

5. Click **Save**

### Step 4: Verify Environment Variables

Make sure these are set in: **Settings → Environment variables**

Required variables:
- ✅ `ADMIN_EMAIL` (Secret)
- ✅ `ADMIN_HASH` (Secret)
- ✅ `ADMIN_SALT` (Secret)
- ✅ `ADMIN_SESSION_KEY` (Secret)
- ✅ `NODE_ENV` = `production` (Plain text)
- ✅ `GITHUB_PAGES` = `false` (Plain text) ⚠️ **Important!**

### Step 5: Trigger New Deployment

Option A: **Retry from Dashboard**
1. Go to **Deployments** tab
2. Find the latest failed deployment
3. Click **Retry deployment**

Option B: **Push a Small Change**
```bash
# Already done - compatibility date was just updated and pushed!
# This should trigger an automatic deployment
```

Option C: **Manual Trigger**
1. Go to **Deployments** tab
2. Click **Create deployment**
3. Select branch: `cloudflare-workers`
4. Click **Deploy**

---

## 📊 What Your New Build Log Should Show

### ❌ Old Log (Current - Wrong):
```
Executing user build command: npm run build
> next build
✓ Compiled successfully

Executing user deploy command: npx wrangler deploy
[ERROR] Missing entry-point to Worker script
```

### ✅ New Log (Expected - Correct):
```
Executing user build command: npm run build:cloudflare
> client@0.1.0 build:cloudflare
> opennextjs-cloudflare build

┌─────────────────────────────┐
│ OpenNext — Cloudflare build │
└─────────────────────────────┘

App directory: /opt/buildhome/repo
Next.js version: 16.5.1
@opennextjs/cloudflare version: 1.20.20

┌──────────────────────────────┐
│ OpenNext — Generating bundle │
└──────────────────────────────┘

Bundling middleware function...
Bundling static assets...
Building server function: default...
✓ Build complete

Executing user deploy command: npm run deploy
✓ Deployment complete
```

**Key differences:**
- Shows "OpenNext — Cloudflare build"
- Generates `.open-next/worker.js` and `.open-next/assets/`
- No "Missing entry-point" error

---

## 🔍 Verification Checklist

Before the next deployment, verify:

### GitHub Repository ✅ (Already Done)
- [x] `cloudflare-workers` branch exists
- [x] OpenNext installed in package.json
- [x] `open-next.config.ts` exists
- [x] `wrangler.toml` configured for Workers
- [x] Build scripts in package.json
- [x] Compatibility date updated to 2026-12-09

### Cloudflare Dashboard ⏳ (You Need to Do)
- [ ] Worker project selected (not Pages)
- [ ] Production branch set to `cloudflare-workers`
- [ ] Build command: `npm run build:cloudflare`
- [ ] Deploy command: `npm run deploy`
- [ ] Environment variables configured
- [ ] `GITHUB_PAGES=false` set

---

## 🎯 Expected Results After Fix

### ✅ Will Work:
- OpenNext build executes successfully
- Worker entry point (.open-next/worker.js) generated
- Deployment succeeds
- Public pages load (homepage, about, programs, etc.)
- Static assets and images work
- Navigation functions correctly
- Admin login page accessible

### ⚠️ Will Need R2 Migration:
- Admin content uploads
- Gallery management
- Publication management
- Program management

---

## 📸 Screenshots to Check

After updating settings, verify these screens show correct values:

1. **Settings → Builds & deployments**
   - Production branch: `cloudflare-workers` ✅

2. **Settings → Build configuration**
   - Build command: `npm run build:cloudflare` ✅
   - Deploy command: `npm run deploy` ✅

3. **Settings → Environment variables**
   - All 6 variables present ✅
   - `GITHUB_PAGES = false` ✅

4. **Deployments (Latest)**
   - Shows "OpenNext — Cloudflare build" in log ✅
   - Status: Success ✅

---

## 🆘 If Build Still Fails

### Common Issues:

**1. Still shows "npm run build" in log**
- Dashboard settings weren't saved properly
- Clear browser cache and check again
- Try using incognito mode to update settings

**2. "OpenNext not found" error**
- Wrong branch still being used
- Verify production branch is `cloudflare-workers`

**3. Environment variable errors**
- Missing `GITHUB_PAGES=false`
- This causes Next.js to try static export

**4. Build succeeds but deployment fails**
- Check deploy command is `npm run deploy` not `npx wrangler deploy`

---

## 📋 Quick Reference

| Configuration | Location | Correct Value |
|---------------|----------|---------------|
| Production branch | Dashboard → Settings | `cloudflare-workers` |
| Build command | Dashboard → Build config | `npm run build:cloudflare` |
| Deploy command | Dashboard → Build config | `npm run deploy` |
| Build output | Dashboard → Build config | `.open-next/assets` |
| Compatibility date | wrangler.toml | `2026-12-09` ✅ |
| GITHUB_PAGES | Environment variables | `false` |

---

## ✅ Latest GitHub Status

```
Branch: cloudflare-workers
Latest commit: 7288759 "Update Cloudflare Worker compatibility date to 2026-12-09"
Status: Pushed to GitHub ✅
```

Your GitHub configuration is 100% correct. The only issue is the Cloudflare dashboard settings.

---

**Next step:** Update the 3 dashboard settings (branch, build command, deploy command), then retry the deployment. The build should succeed!
