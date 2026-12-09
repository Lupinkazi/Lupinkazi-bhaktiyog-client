# ✅ Cloudflare Pages Deployment via GitHub (Recommended)

## Status: Project Created ✓

✅ **Project Name**: `bhaktiyog-foundation`  
✅ **Account**: seatechp@gmail.com  
✅ **Environment Secrets**: All 5 variables configured  
✅ **GitHub Repo**: https://github.com/Lupinkazi/Lupinkazi-bhaktiyog-client  

---

## ⚡ Complete Deployment in Dashboard (5 Minutes)

Since the Pages project is already created with all secrets configured, you just need to connect it to GitHub:

### Step 1: Go to Cloudflare Dashboard

1. Open: **https://dash.cloudflare.com/7e201c91780ce3f086fc7571a7d812c5/pages**
2. You should see project: **bhaktiyog-foundation**
3. Click on the project name

### Step 2: Connect to GitHub

1. Click **Settings** tab
2. Scroll to **Build & deployments** section
3. Click **Connect to Git**
4. Select **GitHub**
5. Authorize Cloudflare (if not already)
6. Select repository: **Lupinkazi/Lupinkazi-bhaktiyog-client**
7. Click **Continue**

### Step 3: Configure Build Settings

| Setting | Value |
|---------|-------|
| **Production branch** | `main` |
| **Framework preset** | Next.js (SSR) |
| **Build command** | `npm run build` |
| **Build output directory** | `.next` |
| **Root directory** | `/` (default) |
| **Node.js version** | 24 (auto-detected from `.node-version`) |

### Step 4: Verify Environment Variables

Go to **Settings** → **Environment variables** → **Production**

You should see these 5 variables already set (via CLI):
- ✅ ADMIN_EMAIL (Encrypted)
- ✅ ADMIN_SALT (Encrypted)
- ✅ ADMIN_HASH (Encrypted)
- ✅ ADMIN_SESSION_KEY (Encrypted)
- ✅ NODE_ENV

If any are missing, add them:
```
ADMIN_EMAIL = bhaktiyogf@gmail.com
ADMIN_SALT = c35740620fe0eb3aa73594dfbbff4fae
ADMIN_HASH = fdc9d8a3d2df508ab6ca54f27fb386ec6a6441cab8646698e63a6362f93a4c83391d7fb1d5fab3a49a157efb775ab2aafd252f367dcf0583e895ab0345d03258
ADMIN_SESSION_KEY = b18a1bace894a94f58d77ca029fa8e2deb05f61ffd237f90f789c3a3fda62af1
NODE_ENV = production
```

### Step 5: Deploy

1. Click **Save and Deploy** (or trigger a manual deployment)
2. Cloudflare will:
   - Pull code from GitHub
   - Install dependencies
   - Build with Next.js
   - Deploy to global network
3. Wait 3-5 minutes

### Step 6: Test Your Site

Once deployed, your site will be live at:
**https://bhaktiyog-foundation.pages.dev**

Test:
- ✅ Home page loads
- ✅ All navigation works
- ✅ Go to `/login`
- ✅ Login with admin credentials
- ✅ Access `/admin` dashboard
- ✅ Test CRUD operations

---

## 🌐 Add Custom Domain: bhaktiyogfoundationnepal.org

### In Cloudflare Dashboard:

1. Go to your project **bhaktiyog-foundation**
2. Click **Custom domains** tab
3. Click **Set up a custom domain**
4. Enter: **bhaktiyogfoundationnepal.org**
5. Click **Continue**

### DNS Configuration Options:

#### Option A: Domain on Cloudflare DNS

If **bhaktiyogfoundationnepal.org** is already on Cloudflare:
- Cloudflare will automatically create DNS records
- Click **Activate domain**
- SSL certificate issues automatically (~5 mins)
- Done!

#### Option B: Domain on External Registrar

If domain is registered elsewhere (GoDaddy, Namecheap, etc.):

Cloudflare will show you these DNS records to add:

**For root domain:**
```
Type: CNAME (or A if CNAME not supported at root)
Name: @ (or bhaktiyogfoundationnepal.org)
Value: bhaktiyog-foundation.pages.dev
TTL: Auto or 3600
```

**For www subdomain:**
```
Type: CNAME
Name: www
Value: bhaktiyog-foundation.pages.dev
TTL: Auto or 3600
```

### After DNS Configuration:

1. Wait 5-30 minutes for DNS propagation
2. SSL certificate will be issued automatically
3. Your site will be accessible at:
   - https://bhaktiyogfoundationnepal.org
   - https://www.bhaktiyogfoundationnepal.org

### Verify DNS:

```bash
# Check if DNS is working
nslookup bhaktiyogfoundationnepal.org
nslookup www.bhaktiyogfoundationnepal.org
```

Or use: https://dnschecker.org

---

## 🔄 Automatic Deployments

After GitHub is connected:
- Every push to `main` branch triggers automatic deployment
- Takes ~3-5 minutes per deploy
- No manual CLI commands needed

**To update your site:**
```bash
# Make changes locally
git add .
git commit -m "your update message"
git push origin main

# Cloudflare automatically rebuilds!
```

---

## 📊 Current Status

| Item | Status |
|------|--------|
| Cloudflare Project | ✅ Created (`bhaktiyog-foundation`) |
| Environment Variables | ✅ All 5 secrets configured |
| GitHub Repository | ✅ Code pushed and ready |
| Build Configuration | ⏳ Needs GitHub connection |
| Deployment | ⏳ Waiting for GitHub connection |
| Custom Domain | ⏳ Add after first deployment |

---

## 🎯 Summary

**What's Done:**
- ✅ Cloudflare Pages project created
- ✅ All environment secrets configured
- ✅ GitHub repository ready
- ✅ Build files prepared

**What You Need to Do:**
1. Connect project to GitHub in Cloudflare dashboard (5 minutes)
2. Configure build settings (copy values from table above)
3. Deploy
4. Add custom domain **bhaktiyogfoundationnepal.org**
5. Configure DNS records (manual on your end)
6. Wait for SSL certificate
7. Test everything!

---

## 🔗 Quick Links

- **Cloudflare Dashboard**: https://dash.cloudflare.com/7e201c91780ce3f086fc7571a7d812c5/pages
- **Project**: bhaktiyog-foundation
- **GitHub Repo**: https://github.com/Lupinkazi/Lupinkazi-bhaktiyog-client
- **Future URL**: https://bhaktiyogfoundationnepal.org

---

**You're almost there! Just connect to GitHub in the dashboard and you're live!** 🚀
