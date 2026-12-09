# ⚡ Quick Start - Deploy to Cloudflare in 15 Minutes

## Step 1: Login to Cloudflare
- Go to: https://dash.cloudflare.com
- Email: **seatechp@gmail.com**
- Use your Cloudflare password

## Step 2: Create Pages Project
1. Click **Workers & Pages** (left sidebar)
2. Click **Create application**
3. Click **Pages** tab
4. Click **Connect to Git**
5. Authorize Cloudflare to access GitHub
6. Select repository: **Lupinkazi/Lupinkazi-bhaktiyog-client**
7. Click **Begin setup**

## Step 3: Configure Build
**Project name**: `bhaktiyog-foundation`

**Production branch**: `main`

**Framework**: **Next.js (SSR)**

**Build command**: `npm run build`

**Build output directory**: `.next`

## Step 4: Add Environment Variables
Click **Environment variables** and add these **5 variables** for **Production**:

### Copy-Paste These Exact Values:

```
ADMIN_EMAIL
bhaktiyogf@gmail.com
[✓] Encrypt

ADMIN_SALT
c35740620fe0eb3aa73594dfbbff4fae
[✓] Encrypt

ADMIN_HASH
fdc9d8a3d2df508ab6ca54f27fb386ec6a6441cab8646698e63a6362f93a4c83391d7fb1d5fab3a49a157efb775ab2aafd252f367dcf0583e895ab0345d03258
[✓] Encrypt

ADMIN_SESSION_KEY
b18a1bace894a94f58d77ca029fa8e2deb05f61ffd237f90f789c3a3fda62af1
[✓] Encrypt

NODE_ENV
production
[ ] Encrypt (leave unchecked)
```

**IMPORTANT**: Check **Encrypt** for first 4 variables!

## Step 5: Deploy
1. Click **Save and Deploy**
2. Wait 3-5 minutes
3. You'll get URL like: `https://bhaktiyog-foundation.pages.dev`

## Step 6: Test
Visit your URL and test:

✅ Home page loads  
✅ Navigate to other pages  
✅ Go to `/login`  
✅ Login with:
   - Email: `bhaktiyogf@gmail.com`
   - Password: (your admin password)
✅ Access `/admin` dashboard  
✅ Test CRUD operations  
✅ Logout works  

## Done! 🎉

### Add Custom Domain (Later)
1. Go to **Custom domains** in Cloudflare Pages
2. Add your domain
3. Follow DNS instructions
4. Wait for SSL (~10 minutes)

---

**Need Help?** See `DEPLOYMENT_INSTRUCTIONS_FOR_OWNER.md` for details.

**Repository**: https://github.com/Lupinkazi/Lupinkazi-bhaktiyog-client
