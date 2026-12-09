# 🚀 Deploy to Cloudflare via CLI (Wrangler)

This guide shows how to deploy to Cloudflare Pages using the Wrangler CLI.

## Prerequisites

- ✅ Wrangler installed (already in package.json)
- ✅ Project built successfully
- ✅ GitHub repository pushed
- 🔑 Cloudflare account access (seatechp@gmail.com)

---

## Option 1: Dashboard Deployment (Recommended - Easiest)

### Step 1: Login to Cloudflare Dashboard

1. Go to: **https://dash.cloudflare.com**
2. Email: **seatechp@gmail.com**
3. Enter your password

### Step 2: Create Pages Project

1. Click **Workers & Pages** (left sidebar)
2. Click **Create application** button
3. Click **Pages** tab
4. Click **Connect to Git**

### Step 3: Connect Repository

1. Authorize Cloudflare to access GitHub (if first time)
2. Select repository: **Lupinkazi/Lupinkazi-bhaktiyog-client**
3. Click **Begin setup**

### Step 4: Configure Project

**Project name**: `bhaktiyog-foundation`

**Production branch**: `main`

**Build configuration**:
- **Framework preset**: Next.js (SSR)
- **Build command**: `npm run build`
- **Build output directory**: `.next`
- **Root directory**: (leave default `/`)

### Step 5: Add Environment Variables

Click **Environment variables** → Add for **Production** environment:

| Variable | Value | Encrypt |
|----------|-------|---------|
| `ADMIN_EMAIL` | `bhaktiyogf@gmail.com` | ✅ Yes |
| `ADMIN_SALT` | `c35740620fe0eb3aa73594dfbbff4fae` | ✅ Yes |
| `ADMIN_HASH` | `fdc9d8a3d2df508ab6ca54f27fb386ec6a6441cab8646698e63a6362f93a4c83391d7fb1d5fab3a49a157efb775ab2aafd252f367dcf0583e895ab0345d03258` | ✅ Yes |
| `ADMIN_SESSION_KEY` | `b18a1bace894a94f58d77ca029fa8e2deb05f61ffd237f90f789c3a3fda62af1` | ✅ Yes |
| `NODE_ENV` | `production` | ❌ No |

**IMPORTANT**: Check "Encrypt" for the first 4 variables!

### Step 6: Deploy

1. Click **Save and Deploy**
2. Wait 3-5 minutes for build
3. Your site will be live at: `https://bhaktiyog-foundation.pages.dev`

### Step 7: Add Custom Domain

1. After deployment succeeds, go to **Custom domains** tab
2. Click **Set up a custom domain**
3. Enter: **bhaktiyogfoundationnepal.org**
4. Cloudflare will show DNS instructions

**DNS Records You Need to Add** (at your domain registrar):

If domain is managed by Cloudflare:
```
Type: CNAME
Name: @ (or root/apex)
Target: bhaktiyog-foundation.pages.dev
Proxy: Yes (orange cloud)
```

If domain is external:
```
Type: CNAME
Name: www
Target: bhaktiyog-foundation.pages.dev

Type: A (or CNAME flattening)
Name: @
Target: (Cloudflare will provide IP or CNAME)
```

5. Click **Activate domain**
6. Wait for DNS propagation (5-30 minutes)
7. SSL certificate will be issued automatically

---

## Option 2: CLI Deployment via Wrangler

If you prefer command line deployment:

### Step 1: Authenticate Wrangler

```bash
npx wrangler login
```

This will:
- Open browser for Cloudflare authentication
- Login with **seatechp@gmail.com**
- Grant Wrangler access to your account

### Step 2: Build the Project

```bash
npm run build
```

Verify build completes successfully.

### Step 3: Create Pages Project (First Time Only)

```bash
npx wrangler pages project create bhaktiyog-foundation --production-branch=main
```

### Step 4: Set Environment Variables

**IMPORTANT**: You must set secrets via dashboard (more secure) or CLI:

```bash
# Set each secret one by one
npx wrangler pages secret put ADMIN_EMAIL --project-name=bhaktiyog-foundation
# When prompted, paste: bhaktiyogf@gmail.com

npx wrangler pages secret put ADMIN_SALT --project-name=bhaktiyog-foundation
# When prompted, paste: c35740620fe0eb3aa73594dfbbff4fae

npx wrangler pages secret put ADMIN_HASH --project-name=bhaktiyog-foundation
# When prompted, paste: fdc9d8a3d2df508ab6ca54f27fb386ec6a6441cab8646698e63a6362f93a4c83391d7fb1d5fab3a49a157efb775ab2aafd252f367dcf0583e895ab0345d03258

npx wrangler pages secret put ADMIN_SESSION_KEY --project-name=bhaktiyog-foundation
# When prompted, paste: b18a1bace894a94f58d77ca029fa8e2deb05f61ffd237f90f789c3a3fda62af1

npx wrangler pages secret put NODE_ENV --project-name=bhaktiyog-foundation
# When prompted, paste: production
```

### Step 5: Deploy

```bash
npx wrangler pages deploy .next --project-name=bhaktiyog-foundation --branch=main
```

This will:
- Upload your `.next` build directory
- Deploy to Cloudflare Pages
- Show deployment URL

### Step 6: Add Custom Domain via CLI

```bash
npx wrangler pages domain add bhaktiyogfoundationnepal.org --project-name=bhaktiyog-foundation
```

Then follow the DNS instructions shown.

---

## Verification After Deployment

### Test Public Pages
Visit your URLs:
- `https://bhaktiyog-foundation.pages.dev` (Cloudflare subdomain)
- `https://bhaktiyogfoundationnepal.org` (after DNS setup)

Test these pages:
- ✅ `/` - Home page
- ✅ `/about-us` - About page
- ✅ `/mission` - Mission page
- ✅ `/programs` - Programs page
- ✅ `/gallery` - Gallery page
- ✅ `/contact-us` - Contact page

### Test Admin Authentication
1. Go to `/login`
2. Enter:
   - **Email**: `bhaktiyogf@gmail.com`
   - **Password**: (your admin password)
3. Click **साइन इन गर्नुहोस्**
4. Should redirect to `/admin`
5. Test CRUD operations
6. Test logout

---

## DNS Configuration for Custom Domain

### If Domain Registrar is Cloudflare:
Cloudflare will automatically add DNS records. Just activate the domain.

### If Domain Registrar is External (GoDaddy, Namecheap, etc.):

**Add these DNS records at your registrar:**

#### For root domain (bhaktiyogfoundationnepal.org):
```
Type: A
Name: @ (or leave blank for root)
Value: 192.0.2.1 (Cloudflare will provide actual IP)
TTL: Auto or 3600
```

#### For www subdomain:
```
Type: CNAME
Name: www
Value: bhaktiyog-foundation.pages.dev
TTL: Auto or 3600
```

**OR** if registrar supports CNAME flattening:
```
Type: CNAME
Name: @ (root)
Value: bhaktiyog-foundation.pages.dev
TTL: Auto or 3600
```

### Verify DNS Propagation

After adding DNS records, check propagation:
```bash
# Check root domain
nslookup bhaktiyogfoundationnepal.org

# Check www subdomain
nslookup www.bhaktiyogfoundationnepal.org
```

Or use online tool: https://dnschecker.org

---

## Continuous Deployment (Automatic Updates)

Once set up via dashboard (Option 1), Cloudflare automatically:
- Watches your GitHub repository
- Builds and deploys on every push to `main` branch
- Takes ~3-5 minutes per deployment

**To update your site:**
```bash
# Make changes locally
# ... edit files ...

# Commit and push
git add .
git commit -m "your update message"
git push origin main

# Cloudflare automatically rebuilds and deploys!
```

---

## Troubleshooting

### Build Fails
- Check build logs in Cloudflare dashboard
- Verify environment variables are set correctly
- Try building locally: `npm run build`

### Admin Login Doesn't Work
- Verify all environment variables are set
- Check they are marked as "Encrypted"
- Ensure ADMIN_EMAIL matches exactly (case-insensitive)
- Try regenerating ADMIN_HASH if password changed

### Custom Domain Not Working
- Verify DNS records are correct
- Wait 5-30 minutes for propagation
- Check DNS with `nslookup` or dnschecker.org
- Ensure SSL certificate is issued (automatic, takes ~10 mins)

### Environment Variables Not Working
- Redeploy after adding/changing variables
- Variables only apply after redeployment
- Check spelling and values exactly match

---

## Support

- Cloudflare Pages Docs: https://developers.cloudflare.com/pages/
- Wrangler CLI Docs: https://developers.cloudflare.com/workers/wrangler/
- Custom Domains: https://developers.cloudflare.com/pages/platform/custom-domains/

---

## Summary

**Recommended Flow:**
1. ✅ Use **Dashboard** (Option 1) for initial setup (easiest)
2. ✅ Connect GitHub repository
3. ✅ Set environment variables in dashboard
4. ✅ Deploy
5. ✅ Add custom domain in dashboard
6. ✅ Configure DNS at registrar
7. ✅ Wait for SSL certificate
8. ✅ Test everything

**After initial setup:**
- Push to GitHub `main` branch → Automatic deployment
- No manual CLI commands needed

---

**Ready to deploy!** Use Option 1 (Dashboard) for the easiest experience.
