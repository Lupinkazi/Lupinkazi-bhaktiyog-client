# ⚡ ADD DNS RECORDS NOW - VISUAL GUIDE

## 🎯 Goal
Connect **bhaktiyogfoundationnepal.org** to your deployed website.

---

## ✅ Your Deployment is Ready!

**Working URL**: https://070a7fac.bhaktiyog-foundation.pages.dev

This proves your site is deployed successfully. We just need to point your custom domain to it!

---

## 📋 STEP-BY-STEP INSTRUCTIONS

### STEP 1: Open DNS Management

I've opened this for you: **DNS Records page in Cloudflare**

Or go manually to:
```
Cloudflare Dashboard → bhaktiyogfoundationnepal.org → DNS → Records
```

---

### STEP 2: Add First DNS Record (Root Domain)

Click the **"Add record"** button (top right)

Fill in these **exact values**:

```
┌─────────────────────────────────────────────┐
│ Type:          CNAME                        │
│ Name:          @                            │
│ Target:        070a7fac.bhaktiyog-         │
│                foundation.pages.dev         │
│ Proxy status:  ✅ Proxied (orange cloud)   │
│ TTL:           Auto                         │
└─────────────────────────────────────────────┘
```

**Visual**:
```
Type dropdown: Select "CNAME"
Name field: Type "@" (without quotes)
Target field: Paste "070a7fac.bhaktiyog-foundation.pages.dev"
Proxy toggle: Make sure the cloud is ORANGE (not gray)
```

Click **"Save"**

---

### STEP 3: Add Second DNS Record (WWW Subdomain)

Click **"Add record"** button again

Fill in these **exact values**:

```
┌─────────────────────────────────────────────┐
│ Type:          CNAME                        │
│ Name:          www                          │
│ Target:        070a7fac.bhaktiyog-         │
│                foundation.pages.dev         │
│ Proxy status:  ✅ Proxied (orange cloud)   │
│ TTL:           Auto                         │
└─────────────────────────────────────────────┘
```

**Visual**:
```
Type dropdown: Select "CNAME"
Name field: Type "www" (without quotes)
Target field: Paste "070a7fac.bhaktiyog-foundation.pages.dev"
Proxy toggle: Make sure the cloud is ORANGE (not gray)
```

Click **"Save"**

---

### STEP 4: Verify DNS Records

After adding both records, your DNS table should show:

```
┌──────┬──────┬────────────────────────────────────────┬────────┬────┐
│ Type │ Name │ Target                                 │ Proxy  │ TTL│
├──────┼──────┼────────────────────────────────────────┼────────┼────┤
│ CNAME│ @    │ 070a7fac.bhaktiyog-foundation.pages.dev│ 🟠 On  │Auto│
│ CNAME│ www  │ 070a7fac.bhaktiyog-foundation.pages.dev│ 🟠 On  │Auto│
└──────┴──────┴────────────────────────────────────────┴────────┴────┘
```

**Check**:
- ✅ Both records added
- ✅ Orange cloud (Proxied) is ON for both
- ✅ Targets match exactly

---

## ⏱️ STEP 5: Wait for DNS Propagation

Since your domain is already on Cloudflare:
- **Propagation time**: 2-5 minutes (usually instant)
- **SSL certificate**: 5-10 minutes (automatic)

You can check propagation:
```
https://dnschecker.org
Enter: bhaktiyogfoundationnepal.org
```

---

## 🧪 STEP 6: Test Your Website

### After 2-5 minutes, test these URLs:

**Main domain**:
```
https://bhaktiyogfoundationnepal.org
```

**WWW subdomain**:
```
https://www.bhaktiyogfoundationnepal.org
```

**Both should show your website!** ✅

---

## ✅ What to Test

Once your domain works:

1. **Home page** - https://bhaktiyogfoundationnepal.org
2. **About page** - https://bhaktiyogfoundationnepal.org/about-us
3. **Admin login** - https://bhaktiyogfoundationnepal.org/login
   - Email: `bhaktiyogf@gmail.com`
   - Password: (your admin password)
4. **Admin dashboard** - https://bhaktiyogfoundationnepal.org/admin
5. **Test CRUD** - Add/edit/delete content
6. **Logout** - Verify logout works

---

## 🔧 Troubleshooting

### "DNS record already exists"
- You may already have records for `@` or `www`
- **Edit** existing records instead of adding new ones
- Change their Target to: `070a7fac.bhaktiyog-foundation.pages.dev`

### Domain still not working after 10 minutes
- Clear browser cache (Ctrl+Shift+Delete)
- Try incognito/private window
- Check DNS propagation: https://dnschecker.org
- Verify records are correct (orange cloud ON)

### SSL certificate not issued
- Wait 10-15 minutes total
- SSL is automatic with Cloudflare
- Orange cloud (Proxy) must be ON

### 404 error on custom domain
- Verify Target is exactly: `070a7fac.bhaktiyog-foundation.pages.dev`
- Check orange cloud is ON
- Wait a bit longer for propagation

---

## 📱 After DNS Works

You can **optionally** add the domain in Cloudflare Pages:

1. Go to: https://dash.cloudflare.com/7e201c91780ce3f086fc7571a7d812c5/pages/view/bhaktiyog-foundation
2. Click: **Custom domains** tab
3. Click: **"Set up a custom domain"**
4. Enter: `bhaktiyogfoundationnepal.org`
5. It should verify automatically (since DNS is set)
6. Click: **"Activate domain"**

Repeat for `www.bhaktiyogfoundationnepal.org`

---

## 🎉 Expected Result

After completing all steps:

- ✅ https://bhaktiyogfoundationnepal.org loads your site
- ✅ https://www.bhaktiyogfoundationnepal.org loads your site
- ✅ HTTPS padlock shows (SSL working)
- ✅ Admin login works
- ✅ Admin CRUD operations work
- ✅ Site is live globally

---

## 📊 Summary

| Step | Action | Time |
|------|--------|------|
| 1 | Open DNS Records | Done ✅ |
| 2 | Add @ CNAME record | 30 sec |
| 3 | Add www CNAME record | 30 sec |
| 4 | Verify records | 10 sec |
| 5 | Wait for DNS | 2-5 min |
| 6 | Test domain | 1 min |
| **Total** | **~5-10 minutes** | |

---

**I've opened the DNS page. Add the 2 CNAME records now!** 🚀

---

## 🆘 Need Help?

If you're stuck, let me know which step you're on and I'll help!

**DNS Records page**: https://dash.cloudflare.com/7e201c91780ce3f086fc7571a7d812c5/bhaktiyogfoundationnepal.org/dns/records

**Working deployment**: https://070a7fac.bhaktiyog-foundation.pages.dev
