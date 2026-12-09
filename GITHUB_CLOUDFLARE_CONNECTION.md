# 🔗 Connect GitHub to Cloudflare Pages

## Account Information

- **Cloudflare Account**: seatechp@gmail.com
- **GitHub Account**: aayushb963@gmail.com (username: lupinkazi)
- **Repository**: Lupinkazi/Lupinkazi-bhaktiyog-client
- **Cloudflare Project**: bhaktiyog-foundation

**Note**: Different emails between Cloudflare and GitHub is perfectly fine! Cloudflare uses OAuth to connect to any GitHub account.

---

## ✅ Method 1: Connect via Cloudflare Dashboard (Recommended)

### Step 1: Open Cloudflare Dashboard

Go to your Pages project:
```
https://dash.cloudflare.com/7e201c91780ce3f086fc7571a7d812c5/pages/view/bhaktiyog-foundation
```

You're already logged in as: **seatechp@gmail.com**

### Step 2: Navigate to Source Settings

1. Click on project **bhaktiyog-foundation**
2. Click the **Settings** tab
3. Scroll down to **Builds & deployments** section
4. Look for **Source** or **Git integration**
5. Click **Connect to Git** button

### Step 3: Authorize GitHub

1. A popup will open asking to authorize Cloudflare Pages
2. You'll be redirected to GitHub
3. **Important**: Make sure you're logged into GitHub as **aayushb963@gmail.com** (lupinkazi)
   - If logged in as different account, logout and login as lupinkazi
4. GitHub will ask: "Authorize Cloudflare Pages to access your repositories?"
5. Click **Authorize Cloudflare**

### Step 4: Select Repository

1. After authorization, you'll see a list of your repositories
2. Find and select: **Lupinkazi-bhaktiyog-client**
3. Click **Install & Authorize** (if prompted)
4. Click **Continue** or **Connect**

### Step 5: Configure Build Settings

Cloudflare will show build configuration form:

**Production branch**: `main`

**Build configuration**:
- **Framework preset**: Select **"Next.js (SSR)"** from dropdown
- **Build command**: `npm run build`
- **Build output directory**: `.next`
- **Root directory**: `/` (leave empty or default)

**Advanced settings** (expand if needed):
- **Node.js version**: Will auto-detect from `.node-version` file (24)

### Step 6: Verify Environment Variables

Before clicking deploy, verify environment variables are set:
1. Go to **Settings** → **Environment variables** → **Production**
2. Check these 5 variables exist:
   - ✅ ADMIN_EMAIL
   - ✅ ADMIN_SALT
   - ✅ ADMIN_HASH
   - ✅ ADMIN_SESSION_KEY
   - ✅ NODE_ENV

If any are missing, add them from DEPLOYMENT_STATUS.md.

### Step 7: Save and Deploy

1. Click **Save and Deploy** button
2. Cloudflare will immediately trigger a build
3. Watch the deployment logs in real-time

---

## ✅ Method 2: GitHub App Installation (If Method 1 Doesn't Work)

### Step 1: Install Cloudflare Pages GitHub App

1. Go directly to: https://github.com/apps/cloudflare-pages
2. Make sure you're logged in as **lupinkazi** (aayushb963@gmail.com)
3. Click **Install** or **Configure**
4. Select: **Only select repositories**
5. Choose: **Lupinkazi-bhaktiyog-client**
6. Click **Install**

### Step 2: Return to Cloudflare Dashboard

1. Go back to: https://dash.cloudflare.com/7e201c91780ce3f086fc7571a7d812c5/pages/view/bhaktiyog-foundation
2. Go to **Settings** → **Builds & deployments**
3. Click **Connect to Git**
4. GitHub should now show your repository
5. Select **Lupinkazi-bhaktiyog-client**
6. Configure build settings (same as Method 1, Step 5)
7. Click **Save and Deploy**

---

## ✅ Method 3: Use Wrangler CLI to Link Repository

If dashboard methods have issues, we can use CLI:

### Step 1: Authenticate GitHub with Wrangler

```bash
npx wrangler pages project link bhaktiyog-foundation
```

This will:
1. Open browser for GitHub authentication
2. Login as **lupinkazi** when prompted
3. Authorize Cloudflare Pages
4. Select repository: **Lupinkazi-bhaktiyog-client**
5. Link it to the project

### Step 2: Configure via Dashboard

After linking, go to dashboard and configure build settings.

---

## 🔍 Troubleshooting

### "No repositories found"

**Cause**: GitHub app not installed for lupinkazi account

**Solution**:
1. Go to: https://github.com/settings/installations
2. Find "Cloudflare Pages"
3. Click **Configure**
4. Add repository: **Lupinkazi-bhaktiyog-client**
5. Save
6. Return to Cloudflare and refresh

### "Authorization failed"

**Cause**: Logged into wrong GitHub account

**Solution**:
1. Open GitHub in a new private/incognito window
2. Login as: aayushb963@gmail.com (lupinkazi)
3. Go to Cloudflare dashboard
4. Try connecting again
5. The GitHub auth popup should use the correct account

### "Cannot connect repository"

**Cause**: Repository is private and permissions not granted

**Solution**:
1. Go to: https://github.com/Lupinkazi/Lupinkazi-bhaktiyog-client/settings
2. Scroll to **Danger Zone**
3. Verify repository is Public (or grant Cloudflare access to private repos)
4. Try connecting again

### Different email warning

**This is normal and expected!** Cloudflare (seatechp@gmail.com) can connect to any GitHub account (lupinkazi). No action needed.

---

## 📊 Expected Deployment Flow

Once connected:

1. **Initializing** (10 seconds)
   - Cloudflare sets up build environment
   - Clones repository from GitHub

2. **Installing dependencies** (1-2 minutes)
   - Runs `npm ci`
   - Installs all packages from package-lock.json

3. **Building** (2-3 minutes)
   - Runs `npm run build`
   - Next.js builds all pages
   - Optimizes assets

4. **Deploying** (30-60 seconds)
   - Uploads build to Cloudflare's global network
   - Configures routing
   - Applies environment variables

5. **Success!** ✅
   - Site live at: https://bhaktiyog-foundation.pages.dev

**Total time**: 3-5 minutes

---

## ✅ Post-Connection Verification

After GitHub is connected and first deployment succeeds:

### 1. Check Deployment Status
```
✅ Deployment: Success
✅ Commit: Latest from main branch
✅ Time: ~3-5 minutes
```

### 2. Test the Site
Visit: https://bhaktiyog-foundation.pages.dev

- [ ] Home page loads
- [ ] All pages work
- [ ] Images display (WebP format)
- [ ] Go to /login
- [ ] Login works (bhaktiyogf@gmail.com + password)
- [ ] Admin dashboard accessible
- [ ] CRUD operations work

### 3. Check Automatic Deployments
```
✅ Connected: GitHub watches main branch
✅ Automatic: Push to main = auto deploy
✅ Time: ~3-5 minutes per deployment
```

---

## 🎯 Next Steps After Connection

Once GitHub is connected and first deployment works:

1. ✅ Test everything on .pages.dev URL
2. ✅ Add custom domain: bhaktiyogfoundationnepal.org
3. ✅ Configure DNS at your registrar
4. ✅ Wait for DNS propagation
5. ✅ Test on custom domain

---

## 🔗 Quick Links

- **Cloudflare Project**: https://dash.cloudflare.com/7e201c91780ce3f086fc7571a7d812c5/pages/view/bhaktiyog-foundation
- **GitHub Repository**: https://github.com/Lupinkazi/Lupinkazi-bhaktiyog-client
- **GitHub App**: https://github.com/apps/cloudflare-pages
- **GitHub Settings**: https://github.com/settings/installations

---

## 📞 Support

If connection still fails after trying all 3 methods:
1. Check GitHub app is installed: https://github.com/settings/installations
2. Verify repository is accessible (not private or archived)
3. Try in incognito/private browser window
4. Clear browser cache and cookies
5. Try different browser

---

**Ready to connect! Follow Method 1 above.** 🚀
