# Testing Guide: Logout Back Button Fix

## Prerequisites
- Ensure you have admin credentials configured in `.env.local`
- Development server should be running (`npm run dev`)

## Test Scenarios

### ✅ Test 1: Basic Logout Flow
**Steps:**
1. Navigate to `http://localhost:3000/login`
2. Enter admin credentials and log in
3. Verify you're redirected to `/admin` dashboard
4. Click the "Logout" button in the dashboard
5. Verify you're redirected to `/login`
6. **Click the browser back button ←**

**Expected Result:**
- ❌ You should NOT see the admin dashboard
- ✅ You should stay on the login page OR be redirected back to login

**Actual Behavior Before Fix:**
- User could see the cached dashboard page

---

### ✅ Test 2: Multiple Back Button Clicks
**Steps:**
1. Log in to the admin dashboard
2. Navigate to different sections (e.g., `/admin?section=publications`)
3. Navigate to another section (e.g., `/admin?section=gallery`)
4. Logout
5. **Click back button multiple times**

**Expected Result:**
- Each back button click should either stay on login or redirect to login
- Never show any admin content

---

### ✅ Test 3: Direct URL Access After Logout
**Steps:**
1. Log in to admin dashboard
2. Copy the URL `http://localhost:3000/admin`
3. Logout
4. Paste the copied URL in the address bar and press Enter

**Expected Result:**
- Redirected to `/login` page
- No admin content visible

---

### ✅ Test 4: Tab Switching After Logout
**Steps:**
1. Open admin dashboard in Tab A
2. Open another tab (Tab B) with the same session
3. In Tab A, click logout
4. Switch to Tab B (which still shows admin dashboard)
5. Try to interact with the page or refresh

**Expected Result:**
- Tab B should detect invalid session
- Redirect to login when page becomes visible or on interaction

---

### ✅ Test 5: Normal Navigation While Logged In
**Steps:**
1. Log in to admin dashboard
2. Navigate between sections using the navigation menu
3. Use browser back button to go to previous section
4. Use browser forward button to go forward

**Expected Result:**
- Navigation should work normally
- Back and forward buttons function as expected while logged in

---

### ✅ Test 6: Session Expiry
**Steps:**
1. Log in to admin dashboard
2. Wait for session to expire (or manually delete the session cookie using browser DevTools)
3. Try to interact with the dashboard
4. Try using the back button

**Expected Result:**
- Redirected to login when session is detected as invalid
- Cannot access dashboard without valid session

---

## Developer Tools Verification

### Check Cache Headers
1. Open DevTools (F12)
2. Go to Network tab
3. Navigate to `/admin`
4. Click on the request to `/admin`
5. Look at Response Headers

**Expected Headers:**
```
Cache-Control: no-store, no-cache, must-revalidate, proxy-revalidate
Pragma: no-cache
Expires: 0
Surrogate-Control: no-store
```

### Check Session API
1. Open DevTools Console
2. While on admin page, run:
```javascript
fetch('/api/admin/session').then(r => console.log(r.status))
// Should return: 200 (when logged in)
```
3. After logout, run the same command:
```javascript
fetch('/api/admin/session').then(r => console.log(r.status))
// Should return: 401 (when logged out)
```

---

## Browser Testing Matrix

Test on these browsers for compatibility:

| Browser | Version | Status |
|---------|---------|--------|
| Chrome  | Latest  | ⬜ Not Tested |
| Firefox | Latest  | ⬜ Not Tested |
| Safari  | Latest  | ⬜ Not Tested |
| Edge    | Latest  | ⬜ Not Tested |

---

## Troubleshooting

### Issue: Back button still shows dashboard
**Possible Causes:**
- Browser has aggressive caching
- Service worker is interfering
- Middleware not running

**Solutions:**
1. Clear browser cache completely
2. Try in incognito/private mode
3. Check middleware.ts is in project root
4. Verify no service worker is registered

### Issue: Can't log in after implementing fix
**Possible Causes:**
- Session API endpoint issue
- Cookie settings incorrect

**Solutions:**
1. Check browser console for errors
2. Verify `/api/admin/session` endpoint works
3. Check cookie settings in Network tab

---

## Automated Testing (Optional)

You can add E2E tests using Playwright:

```javascript
// tests/logout-back-button.spec.ts
import { test, expect } from '@playwright/test';

test('should prevent back button access after logout', async ({ page }) => {
  // Login
  await page.goto('/login');
  await page.fill('input[name="email"]', process.env.ADMIN_EMAIL);
  await page.fill('input[name="password"]', process.env.ADMIN_PASSWORD);
  await page.click('button[type="submit"]');
  
  // Wait for dashboard
  await expect(page).toHaveURL('/admin');
  
  // Logout
  await page.click('text=Logout');
  await expect(page).toHaveURL('/login');
  
  // Try back button
  await page.goBack();
  
  // Should still be on login (or redirected back)
  await expect(page).toHaveURL('/login');
});
```

---

## Sign Off Checklist

Before considering this feature complete:

- [ ] Test 1 passes (basic logout flow)
- [ ] Test 2 passes (multiple back clicks)
- [ ] Test 3 passes (direct URL access)
- [ ] Test 4 passes (tab switching)
- [ ] Test 5 passes (normal navigation)
- [ ] Cache headers are present
- [ ] Session API works correctly
- [ ] No console errors
- [ ] Works in primary browser
- [ ] Documentation reviewed

---

## Support

If you encounter issues:
1. Check the browser console for errors
2. Verify middleware.ts exists in project root
3. Check that all modified files are saved
4. Restart the development server
5. Clear browser cache and try in incognito mode
