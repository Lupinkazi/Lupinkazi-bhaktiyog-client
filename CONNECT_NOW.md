# 🚀 CONNECT GITHUB NOW - Quick Guide

## Your Account Details
- **Cloudflare**: seatechp@gmail.com ✅ (Already logged in)
- **GitHub**: aayushb963@gmail.com (lupinkazi) ✅
- **Repository**: Lupinkazi-bhaktiyog-client ✅
- **Project**: bhaktiyog-foundation ✅

---

## ⚡ CONNECT IN 3 STEPS (5 minutes)

### STEP 1: Open Cloudflare Dashboard

**I've opened the browser for you!** 

If not opened, click this link:
👉 **https://dash.cloudflare.com/7e201c91780ce3f086fc7571a7d812c5/pages/view/bhaktiyog-foundation**

You should already be logged in as **seatechp@gmail.com**.

---

### STEP 2: Connect to Git

On the Cloudflare Pages project page:

1. Look for one of these options:
   - **"Connect to Git"** button (probably center of page)
   - **"Set up builds and deployments"** button
   - Or go to **Settings** tab → **Builds & deployments** → **Connect to Git**

2. Click the button

3. Select **GitHub**

---

### STEP 3: Authorize GitHub

A popup will open:

1. **GitHub login page appears**
   - Login as: **aayushb963@gmail.com** (lupinkazi)
   - Or if already logged in, it will skip this

2. **Authorize Cloudflare Pages**
   - GitHub will ask: "Authorize Cloudflare Pages?"
   - Click **Authorize Cloudflare** or **Authorize cloudflare**

3. **Install Cloudflare Pages app** (if prompted)
   - Select: **Only select repositories**
   - Choose: **Lupinkazi-bhaktiyog-client**
   - Click **Install & Authorize**

4. **Select repository**
   - You'll see a list of repositories
   - Select: **Lupinkazi-bhaktiyog-client**
   - Click **Begin setup** or **Continue**

---

### STEP 4: Configure Build

Cloudflare will show build settings form. **Copy these EXACTLY**:

```
Production branch: main

Framework preset: Next.js (SSR)
  (Select from dropdown - important!)

Build command: npm run build

Build output directory: .next

Root directory: (leave empty or /)

Node.js version: 24
  (Will auto-detect from .node-version file)
```

**Environment variables**: Already configured ✅
- ADMIN_EMAIL ✅
- ADMIN_SALT ✅
- ADMIN_HASH ✅
- ADMIN_SESSION_KEY ✅
- NODE_ENV ✅

You can verify in: Settings → Environment variables → Production

---

### STEP 5: Deploy!

1. Click **Save and Deploy** button
2. Wait 3-5 minutes (watch the build logs)
3. When done, you'll see: **"Success! Deployment complete"**

---

## 📊 Build Progress

You'll see these stages:

```
⏳ Initializing build environment...     (10 sec)
⏳ Cloning repository...                 (20 sec)
⏳ Installing dependencies (npm ci)...   (1-2 min)
⏳ Building (npm run build)...           (2-3 min)
⏳ Deploying to global network...        (30 sec)
✅ Success!
```

**Total**: 3-5 minutes

---

## ✅ After Deployment

Your site will be live at:
```
https://bhaktiyog-foundation.pages.dev
```

**Test immediately**:
1. Open the URL
2. Check home page loads
3. Navigate to other pages
4. Go to `/login`
5. Login with: bhaktiyogf@gmail.com + your password
6. Access admin dashboard
7. Test CRUD operations

---

## 🌐 Add Custom Domain (After Testing)

Once .pages.dev works:

1. In Cloudflare dashboard → **Custom domains** tab
2. Click **Set up a custom domain**
3. Enter: **bhaktiyogfoundationnepal.org**
4. Follow DNS instructions
5. Wait for DNS propagation (10-30 minutes)
6. Test: https://bhaktiyogfoundationnepal.org

---

## 🆘 Troubleshooting

### Can't find "Connect to Git" button?

Try these locations:
- Main project page (center)
- **Settings** tab → **Builds & deployments**
- **Deployments** tab → **Connect to Git**

### GitHub shows wrong account?

1. Logout from GitHub
2. Login as: aayushb963@gmail.com (lupinkazi)
3. Try connecting again

### "No repositories found"?

1. Go to: https://github.com/apps/cloudflare-pages
2. Click **Configure**
3. Select **Lupinkazi-bhaktiyog-client**
4. Click **Save**
5. Return to Cloudflare and try again

---

## 🎯 That's It!

**Three simple steps**:
1. Open Cloudflare dashboard (already done)
2. Connect to GitHub (authorize)
3. Configure build & deploy

**Expected time**: 5 minutes to connect + 3-5 minutes to build = **~10 minutes total**

---

**Browser should be open. Start with Step 2 above!** 🚀
