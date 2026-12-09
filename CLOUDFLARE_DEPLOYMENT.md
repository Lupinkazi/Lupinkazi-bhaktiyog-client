# Cloudflare Pages Deployment Guide

This guide explains how to deploy the Bhakti Yog Foundation website to Cloudflare Pages with secure admin authentication.

## Overview

The application uses:
- **Frontend**: Next.js 16 static pages (accessible to everyone)
- **Backend**: Next.js API routes with Node.js runtime (for admin authentication)
- **Security**: Encrypted environment variables stored in Cloudflare (never exposed to browser)
- **Images**: WebP format for optimal performance

## Prerequisites

1. Cloudflare account (seatechp@gmail.com)
2. GitHub repository pushed to main branch
3. Node.js 24 installed locally (for testing)

## Step 1: Push Code to GitHub

The repository is already configured. Push your latest changes:

```bash
git add .
git commit -m "feat: cloudflare deployment setup with secure admin auth"
git push origin main
```

## Step 2: Create Cloudflare Pages Project

1. Log in to [Cloudflare Dashboard](https://dash.cloudflare.com) with seatechp@gmail.com
2. Navigate to **Workers & Pages** → **Create application** → **Pages** → **Connect to Git**
3. Select your GitHub repository: `Lupinkazi-bhaktiyog-client`
4. Configure build settings:

### Build Configuration

| Setting | Value |
|---------|-------|
| **Framework preset** | Next.js (SSR) |
| **Build command** | `npm run build` |
| **Build output directory** | `.next` |
| **Root directory** | `/` (default) |
| **Environment variables** | See Step 3 below |

### Advanced Settings

- **Node.js version**: `24` (automatically detected from `.node-version` file)
- **Build caching**: Enabled (default)

## Step 3: Configure Environment Variables (Secrets)

**CRITICAL**: Add these as **encrypted environment variables** in Cloudflare Pages dashboard.

### Navigate to Environment Variables

1. After creating the project, go to **Settings** → **Environment variables**
2. Add each variable for the **Production** environment
3. Click **Encrypt** for each sensitive value

### Required Environment Variables

Add these exact values from your `.env.local` file:

```plaintext
ADMIN_EMAIL=bhaktiyogf@gmail.com
ADMIN_SALT=c35740620fe0eb3aa73594dfbbff4fae
ADMIN_HASH=fdc9d8a3d2df508ab6ca54f27fb386ec6a6441cab8646698e63a6362f93a4c83391d7fb1d5fab3a49a157efb775ab2aafd252f367dcf0583e895ab0345d03258
ADMIN_SESSION_KEY=b18a1bace894a94f58d77ca029fa8e2deb05f61ffd237f90f789c3a3fda62af1
NODE_ENV=production
```

### Important Security Notes

- ✅ **DO**: Store these only in Cloudflare dashboard (encrypted)
- ✅ **DO**: Mark all as "Encrypted" for production
- ❌ **NEVER**: Commit `.env.local` to Git (already in .gitignore)
- ❌ **NEVER**: Share these values publicly or in browser code

## Step 4: Deploy

1. Click **Save and Deploy** in Cloudflare dashboard
2. Cloudflare will:
   - Clone your repository
   - Install dependencies with `npm ci`
   - Run `npm run build`
   - Deploy to Cloudflare's global network
3. First deployment takes ~3-5 minutes

## Step 5: Verify Deployment

### Test Public Pages

Visit your Cloudflare Pages URL (e.g., `https://bhaktiyog-foundation.pages.dev`):

- ✅ Home page loads
- ✅ All navigation works
- ✅ Images display (WebP format)
- ✅ All public content accessible

### Test Admin Login

1. Navigate to `/login` (e.g., `https://bhaktiyog-foundation.pages.dev/login`)
2. Enter credentials:
   - **Email**: `bhaktiyogf@gmail.com`
   - **Password**: Your admin password (the one you used to generate the hash)
3. Click **साइन इन गर्नुहोस्** (Sign In)
4. Verify:
   - ✅ Login succeeds → redirects to `/admin`
   - ✅ Admin panel loads with CRUD functionality
   - ✅ Logout button works
   - ❌ Invalid credentials are rejected

## Step 6: Custom Domain Setup

After verifying deployment works with the `.pages.dev` domain:

1. In Cloudflare Pages dashboard, go to **Custom domains**
2. Click **Set up a custom domain**
3. Enter your domain name (e.g., `bhaktiyog.org`)
4. Follow DNS instructions:
   - If domain is on Cloudflare: CNAME record added automatically
   - If external: Add CNAME record pointing to your Pages URL
5. Wait for DNS propagation (~5-10 minutes)
6. Test your custom domain with the same verification steps above

## Architecture: How Security Works

### Public Frontend (Browser)
- Static HTML, CSS, JavaScript
- No secrets or API keys
- Next.js pages pre-rendered at build time

### Admin Authentication (Server-side only)
1. **Login form** (`/login`): Sends email + password via HTTPS POST
2. **API route** (`/api/admin/session`): 
   - Runs on Cloudflare's Node.js runtime (server-side only)
   - Reads environment variables from encrypted secrets
   - Verifies credentials with PBKDF2 + timing-safe comparison
   - Issues secure HTTP-only session cookie
3. **Admin panel** (`/admin`):
   - Checks session cookie server-side before rendering
   - All CRUD operations authenticated via session

### Key Security Features
- ✅ Credentials never sent to browser
- ✅ Password hashed with PBKDF2 (100,000 iterations)
- ✅ Session tokens cryptographically signed with HMAC-SHA256
- ✅ HTTP-only cookies (not accessible via JavaScript)
- ✅ SameSite=Strict (CSRF protection)
- ✅ Rate limiting (8 attempts per 15 minutes)
- ✅ Timing-safe equality checks (prevents timing attacks)

## Updating the Site

### Update Content or Code

```bash
# Make changes locally
# ... edit files ...

# Test locally
npm run dev

# Commit and push
git add .
git commit -m "feat: your changes here"
git push origin main
```

Cloudflare automatically rebuilds and deploys when you push to `main` branch.

### Update Admin Password

If you need to change the admin password:

1. Generate new salt:
   ```bash
   node -e "console.log(require('crypto').randomBytes(16).toString('hex'))"
   ```

2. Generate new hash with your new password:
   ```bash
   node -e "const crypto = require('crypto'); const salt = 'YOUR_NEW_SALT'; const password = 'YOUR_NEW_PASSWORD'; console.log(crypto.pbkdf2Sync(password, salt, 100000, 64, 'sha512').toString('hex'));"
   ```

3. Update environment variables in Cloudflare dashboard:
   - Go to **Settings** → **Environment variables** → **Production**
   - Edit `ADMIN_SALT` with new salt
   - Edit `ADMIN_HASH` with new hash
   - Click **Save**

4. Redeploy (or deployment happens automatically on next push)

## Troubleshooting

### Login doesn't work

1. Check environment variables are set correctly in Cloudflare dashboard
2. Verify ADMIN_EMAIL matches exactly (case-insensitive but no extra spaces)
3. Regenerate ADMIN_HASH if password was changed
4. Check browser console for errors

### Images not loading

1. Verify images are in `/public/images/` directory
2. Check image paths in code use `/images/...` (absolute paths)
3. Ensure images are WebP format (or supported formats)

### Build fails

1. Check build logs in Cloudflare dashboard
2. Verify Node.js version is 24 (check `.node-version` file)
3. Try building locally: `npm run build`
4. Check for TypeScript errors: `npm run lint`

### Admin panel 401 errors

1. Session cookie might have expired (30-minute timeout)
2. Log out and log back in
3. Check browser is accepting cookies
4. Verify ADMIN_SESSION_KEY is set correctly

## Rollback

If deployment breaks:

1. Go to Cloudflare Pages dashboard
2. Navigate to **Deployments** tab
3. Find a previous working deployment
4. Click **...** → **Rollback to this deployment**

## Support

- Cloudflare Pages docs: https://developers.cloudflare.com/pages/
- Next.js on Cloudflare: https://developers.cloudflare.com/pages/framework-guides/nextjs/
- Contact: bhaktiyogf@gmail.com

---

**Security Reminder**: Never commit or share your `.env.local` file. All secrets stay in Cloudflare's encrypted environment variables.
