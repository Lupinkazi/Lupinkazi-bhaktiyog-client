# 🔧 Fix 404 Error & Configure Custom Domain

## ❌ Problem

The main URL `https://bhaktiyog-foundation.pages.dev` shows **404 error**.

**But this URL works**: https://070a7fac.bhaktiyog-foundation.pages.dev

## ✅ Solution: Add Custom Domain Records in Cloudflare DNS

Since your domain **bhaktiyogfoundationnepal.org** is already on Cloudflare (nameservers updated), we just need to add DNS records!

---

## 🌐 STEP 1: Add DNS Records (2 Minutes)

I've opened the DNS management page for you. Follow these steps:

### In Cloudflare DNS Dashboard

**URL**: https://dash.cloudflare.com/7e201c91780ce3f086fc7571a7d812c5/bhaktiyogfoundationnepal.org/dns/records

### Add These 2 DNS Records:

#### Record 1: Root Domain (@)

Click **"Add record"** button:

```
Type: CNAME
Name: @ (or leave blank for root)
Target: bhaktiyog-foundation.pages.dev
Proxy status: Proxied (orange cloud)
TTL: Auto
```

**OR** if CNAME at root is not allowed:

```
Type: CNAME
Name: @
Target: 070a7fac.bhaktiyog-foundation.pages.dev
Proxy status: Proxied (orange cloud)
TTL: Auto
```

#### Record 2: WWW Subdomain

Click **"Add record"** button again:

```
Type: CNAME
Name: www
Target: bhaktiyog-foundation.pages.dev
Proxy status: Proxied (orange cloud)
TTL: Auto
```

**Click "Save" for each record.**

---

## 🌐 STEP 2: Add Custom Domain in Pages

Go to: https://dash.cloudflare.com/7e201c91780ce3f086fc7571a7d812c5/pages/view/bhaktiyog-foundation

1. Click **"Custom domains"** tab
2. Click **"Set up a custom domain"**
3. Enter: **bhaktiyogfoundationnepal.org**
4. Click **"Continue"**
5. Cloudflare will verify DNS (should be instant since domain is on Cloudflare)
6. Click **"Activate domain"**

Repeat for **www.bhaktiyogfoundationnepal.org**:
1. Click **"Set up a custom domain"** again
2. Enter: **www.bhaktiyogfoundationnepal.org**
3. Click **"Continue"** and **"Activate domain"**

---

## ⏱️ Wait Time

Since your domain is already on Cloudflare nameservers:
- DNS changes: **Instant to 5 minutes**
- SSL certificate: **5-10 minutes** (automatic)

---

## 🧪 Test After Setup

### Test the deployment URL (should work now):
```
https://070a7fac.bhaktiyog-foundation.pages.dev
```

### Test custom domain (after DNS setup):
```
https://bhaktiyogfoundationnepal.org
https://www.bhaktiyogfoundationnepal.org
```

---

## 📋 Why 404 Happened

The deployment was successful, but:
- The main `bhaktiyog-foundation.pages.dev` domain needs custom domain setup
- Once you add the custom domain, it will route properly
- The specific deployment URL `070a7fac...pages.dev` works fine

---

## ✅ Quick Checklist

In Cloudflare Dashboard:

**DNS Records** (at bhaktiyogfoundationnepal.org/dns/records):
- [ ] Add CNAME: @ → bhaktiyog-foundation.pages.dev (Proxied)
- [ ] Add CNAME: www → bhaktiyog-foundation.pages.dev (Proxied)

**Pages Custom Domains** (at pages/view/bhaktiyog-foundation):
- [ ] Add: bhaktiyogfoundationnepal.org
- [ ] Add: www.bhaktiyogfoundationnepal.org
- [ ] Both show "Active" status

**Test**:
- [ ] https://070a7fac.bhaktiyog-foundation.pages.dev (should work immediately)
- [ ] https://bhaktiyogfoundationnepal.org (after DNS + custom domain setup)
- [ ] https://www.bhaktiyogfoundationnepal.org (after DNS + custom domain setup)
- [ ] Admin login works at: /login
- [ ] Admin dashboard works at: /admin

---

## 🚀 Expected Result

After completing both steps:
- ✅ https://bhaktiyogfoundationnepal.org → Your website
- ✅ https://www.bhaktiyogfoundationnepal.org → Your website
- ✅ HTTPS/SSL working (green padlock)
- ✅ Admin login functional
- ✅ All pages load correctly

---

**I've opened both dashboards for you. Add the DNS records and custom domain!** 🌐
