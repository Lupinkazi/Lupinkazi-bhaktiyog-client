# Publications Admin Dashboard - Testing Guide

## Prerequisites

Before testing, ensure:
- ✅ All builds pass (TypeScript, ESLint, Next.js, Cloudflare)
- ✅ Cloudflare KV binding: `ADMIN_CONTENT`
- ✅ Cloudflare R2 binding: `ADMIN_IMAGES`
- ✅ Admin authentication credentials available

## Test Environment Setup

### Local Development
```bash
npm run dev
```
Uses in-memory storage and local filesystem for images.

### Cloudflare Preview
```bash
npm run preview
```
Uses preview KV and R2 buckets configured in wrangler.toml.

### Production
Only test in production after successful preview testing.

---

## Test Suite 1: Create Publication

### Test Case 1.1: Create Publication with All Fields

**Steps**:
1. Navigate to `/admin?section=publications`
2. Click "नयाँ सामग्री थप्नुहोस्" (Add New Content)
3. Fill in:
   - शीर्षक (Title): "परीक्षण कृति" (Test Publication)
   - वर्ग (Category): "परीक्षण" (Test)
   - विवरण (Description): "यो एक परीक्षण कृति हो।" (This is a test publication)
   - आवरण चित्र (Cover Image): Select a test JPG/PNG/WebP (max 5MB)
4. Click "प्रकाशित गर्नुहोस्" (Publish)

**Expected Results**:
- ✅ Loading state appears ("सुरक्षित हुँदैछ...")
- ✅ Success notification appears: "परिवर्तन प्रकाशित भयो।"
- ✅ Modal closes automatically within 1 second
- ✅ New publication appears at the bottom of dashboard list immediately
- ✅ Publication count increases by 1 immediately
- ✅ Cover image displays correctly in dashboard
- ✅ No duplicate entries appear

**Verify Public Page**:
1. Open `/publications` in another tab (same browser)
2. Within 5 seconds, the new publication should appear (via BroadcastChannel)
3. If in a different browser/incognito, wait up to 45 seconds for polling refresh
4. Cover image displays correctly
5. Title, category, and description match

### Test Case 1.2: Create Publication Without Description

**Steps**:
1. Add new publication
2. Fill title, category, and cover
3. Leave description empty
4. Submit

**Expected Results**:
- ✅ Saves successfully (description is optional for publications)
- ✅ Dashboard shows publication without description
- ✅ Public page shows publication without description paragraph

### Test Case 1.3: Create Publication with Invalid Image

**Steps**:
1. Add new publication
2. Select a file >5MB or non-image file (PDF, TXT)
3. Submit

**Expected Results**:
- ✅ Error message appears: "५ एमबीसम्मको JPG, PNG वा WebP तस्बिर छान्नुहोस्।"
- ✅ Modal remains open
- ✅ Form retains entered data
- ✅ No publication created

### Test Case 1.4: Create Publication - Form Validation

**Steps**:
1. Try to submit empty form
2. Try to submit with only title

**Expected Results**:
- ✅ Browser validation prevents submission
- ✅ Required fields highlighted
- ✅ No network request sent

---

## Test Suite 2: Edit Publication

### Test Case 2.1: Edit Text Fields Only

**Steps**:
1. Click edit button (pencil icon) on existing publication
2. Change title to "सम्पादित शीर्षक" (Edited Title)
3. Change description
4. Do NOT select a new cover image
5. Submit

**Expected Results**:
- ✅ Dashboard updates with new title and description immediately
- ✅ Modal closes automatically
- ✅ Success notification appears
- ✅ Original cover image remains unchanged
- ✅ No duplicate record created
- ✅ Same position in list (not moved to end)

**Verify Public Page**:
- ✅ Title and description update (within 45s or immediately via BroadcastChannel)
- ✅ Cover image remains the same

### Test Case 2.2: Replace Cover Image

**Steps**:
1. Edit existing publication
2. Keep title and description same
3. Select a different cover image
4. Submit

**Expected Results**:
- ✅ Dashboard shows new cover image immediately
- ✅ Image URL changes (new content-addressed hash)
- ✅ Title and description unchanged
- ✅ Modal closes

**Verify Public Page**:
- ✅ New cover image appears
- ✅ No broken image links

### Test Case 2.3: Edit All Fields and Replace Image

**Steps**:
1. Edit publication
2. Change title, category, description
3. Replace cover image
4. Submit

**Expected Results**:
- ✅ All fields update immediately in dashboard
- ✅ New cover displays
- ✅ Public page reflects all changes

### Test Case 2.4: Cancel Edit Without Saving

**Steps**:
1. Click edit
2. Make changes
3. Click X (close) button without submitting

**Expected Results**:
- ✅ Modal closes
- ✅ No changes saved
- ✅ Dashboard shows original data

---

## Test Suite 3: Delete Publication

### Test Case 3.1: Delete User-Created Publication

**Steps**:
1. Create a test publication (see Test 1.1)
2. Click delete button (trash icon)
3. Check "यो सामग्री हटाउने पुष्टि गर्छु।" checkbox
4. Click "हटाउनुहोस्" (Delete)

**Expected Results**:
- ✅ Publication removed from dashboard immediately
- ✅ Publication count decreases by 1
- ✅ Modal closes automatically
- ✅ Success notification: "सामग्री हटाइयो।"
- ✅ Deleted publication does NOT reappear after:
  - Switching sections and back
  - Full page refresh
  - Browser restart

**Verify Public Page**:
- ✅ Publication removed (within 45s or immediately via BroadcastChannel)

### Test Case 3.2: Delete Seed Publication

**Steps**:
1. Navigate to publications section
2. Delete one of the original 5 seed publications
3. Submit

**Expected Results**:
- ✅ Deletes successfully (tombstone marker created)
- ✅ Removed from dashboard
- ✅ Does NOT reappear on refresh
- ✅ Removed from public page

### Test Case 3.3: Attempt Delete Without Confirmation

**Steps**:
1. Click delete
2. Do NOT check confirmation checkbox
3. Click delete button

**Expected Results**:
- ✅ Browser prevents submission
- ✅ Checkbox becomes required/highlighted
- ✅ No deletion occurs

### Test Case 3.4: Cancel Delete Operation

**Steps**:
1. Click delete
2. Click X (close) without checking or submitting

**Expected Results**:
- ✅ Modal closes
- ✅ No deletion occurs
- ✅ Publication remains in dashboard

---

## Test Suite 4: Section Navigation

### Test Case 4.1: Navigate Between All Sections

**Steps**:
1. Start at Publications section
2. Navigate to Jyotish Consultation
3. Navigate to Gallery
4. Navigate to Programs
5. Navigate back to Publications

**Expected Results**:
- ✅ Each section shows correct content
- ✅ Correct record counts for each section
- ✅ No mixed data from other sections
- ✅ No React key warnings in console
- ✅ Publications section shows publications (not jyotish topics or gallery items)

### Test Case 4.2: Create in One Section, Navigate, Return

**Steps**:
1. Create publication in Publications section
2. Navigate to Gallery section
3. Navigate back to Publications

**Expected Results**:
- ✅ Newly created publication still visible
- ✅ Correct publication count maintained
- ✅ No duplicate records

---

## Test Suite 5: Cross-Tab Synchronization

### Test Case 5.1: Same-Browser Multi-Tab Update

**Steps**:
1. Open `/admin?section=publications` in Tab A
2. Open `/publications` in Tab B (public page)
3. In Tab A: Create new publication
4. Observe Tab B

**Expected Results**:
- ✅ Tab B receives BroadcastChannel message
- ✅ Tab B fetches fresh data automatically
- ✅ New publication appears in Tab B within ~5 seconds
- ✅ No manual refresh required

### Test Case 5.2: Edit in Admin, Reflect in Public

**Steps**:
1. Admin tab: Edit publication title
2. Observe public tab

**Expected Results**:
- ✅ Title updates in public tab within seconds
- ✅ Scroll position preserved in public tab

### Test Case 5.3: Delete in Admin, Remove in Public

**Steps**:
1. Admin tab: Delete publication
2. Observe public tab

**Expected Results**:
- ✅ Publication removed from public tab
- ✅ Layout reflows smoothly

---

## Test Suite 6: Public Page Auto-Refresh

### Test Case 6.1: Polling While Visible

**Steps**:
1. Open `/publications` in browser
2. Keep tab visible and focused
3. Wait 50 seconds
4. Check network tab for fetch to `/api/publications`

**Expected Results**:
- ✅ Fetch occurs at ~45 second intervals
- ✅ Requests stop if no data changes
- ✅ UI updates only if data actually changed

### Test Case 6.2: Polling Suspended When Hidden

**Steps**:
1. Open `/publications`
2. Switch to different tab (hide publications page)
3. Wait 60 seconds
4. Check network tab

**Expected Results**:
- ✅ No fetch requests while tab hidden
- ✅ Saves bandwidth and server resources

### Test Case 6.3: Refresh on Visibility Change

**Steps**:
1. Open `/publications`
2. Switch to different tab for 40 seconds
3. Switch back to publications tab

**Expected Results**:
- ✅ Immediate fetch triggered (data >30s stale)
- ✅ Fresh data displayed
- ✅ Scroll position preserved

### Test Case 6.4: Incognito/Different Browser

**Steps**:
1. Create publication in admin dashboard (normal browser)
2. Open `/publications` in incognito/different browser
3. Wait and observe

**Expected Results**:
- ✅ New publication appears within 45 seconds (polling interval)
- ✅ No BroadcastChannel sync (different browsing context)
- ✅ Eventually consistent via API polling

---

## Test Suite 7: Image Handling

### Test Case 7.1: JPEG Upload

**Steps**:
1. Upload .jpg cover image
2. Verify in dashboard and public page

**Expected Results**:
- ✅ Uploads successfully
- ✅ URL pattern: `/api/admin/covers/{64-char-hash}.jpg`
- ✅ Displays correctly everywhere
- ✅ Proper MIME type served

### Test Case 7.2: PNG Upload

**Steps**:
1. Upload .png cover image

**Expected Results**:
- ✅ Uploads successfully
- ✅ URL pattern: `/api/admin/covers/{hash}.png`
- ✅ Displays correctly

### Test Case 7.3: WebP Upload

**Steps**:
1. Upload .webp cover image

**Expected Results**:
- ✅ Uploads successfully
- ✅ URL pattern: `/api/admin/covers/{hash}.webp`
- ✅ Displays correctly

### Test Case 7.4: Content-Addressed Naming

**Steps**:
1. Upload same image twice in different publications

**Expected Results**:
- ✅ Both publications use same URL (same hash)
- ✅ No duplicate storage
- ✅ Image loads from cache on second use

### Test Case 7.5: Image Caching

**Steps**:
1. Create publication with cover image
2. Check Network tab response headers

**Expected Results**:
- ✅ Headers include: `Cache-Control: public, max-age=31536000, immutable`
- ✅ Second page load serves from browser cache
- ✅ No repeated downloads

---

## Test Suite 8: Error Handling

### Test Case 8.1: Network Failure During Create

**Steps**:
1. Open DevTools > Network
2. Set throttling to "Offline"
3. Try to create publication
4. Re-enable network after 5 seconds

**Expected Results**:
- ✅ Error notification appears
- ✅ Modal remains open
- ✅ Form data preserved
- ✅ User can retry
- ✅ No partial/corrupt data created

### Test Case 8.2: Session Expired

**Steps**:
1. Log in to admin
2. Manually clear session cookie
3. Try to create publication

**Expected Results**:
- ✅ Error: "प्रमाणीकरण विफल भयो। कृपया पुनः लगइन गर्नुहोस्।"
- ✅ Redirect to login (may require manual implementation)

### Test Case 8.3: Large File Upload (>5MB)

**Steps**:
1. Try to upload 6MB image

**Expected Results**:
- ✅ Error: "५ एमबीसम्मको JPG, PNG वा WebP तस्बिर छान्नुहोस्।"
- ✅ Upload prevented

### Test Case 8.4: Corrupted Image File

**Steps**:
1. Upload renamed .txt file as .jpg

**Expected Results**:
- ✅ Server-side validation catches invalid magic bytes
- ✅ Error returned
- ✅ No corrupt record created

---

## Test Suite 9: Cloudflare KV Consistency

### Test Case 9.1: Create and Immediate Refresh

**Steps**:
1. Create publication
2. Immediately hard-refresh admin dashboard (Ctrl+Shift+R)

**Expected Results**:
- ✅ New publication appears in refreshed dashboard
- ✅ KV write succeeded
- ✅ Cache TTL allows read within 30s

### Test Case 9.2: Edit and Reload After 35 Seconds

**Steps**:
1. Edit publication
2. Wait exactly 35 seconds
3. Reload page

**Expected Results**:
- ✅ Updated data appears (past 30s cache TTL)

### Test Case 9.3: Multi-Region Consistency (If Applicable)

**Steps**:
1. Create publication from one geographic location
2. Access from different location immediately

**Expected Results**:
- ⚠️ May take seconds to minutes (eventual consistency)
- ✅ Dashboard in same session shows correct data (uses action response)
- ✅ Eventually all locations see same data

---

## Test Suite 10: Regression Testing

### Test Case 10.1: Other Admin Sections Unaffected

**Steps**:
1. Test Jyotish Consultation CRUD
2. Test Gallery CRUD
3. Test Programs CRUD

**Expected Results**:
- ✅ All sections work correctly
- ✅ No interference from publications changes
- ✅ Each section maintains its own state

### Test Case 10.2: Public Pages Unaffected

**Steps**:
1. Visit `/` (home)
2. Visit `/about-us`
3. Visit `/jyotish-consultation`
4. Visit `/gallery`
5. Visit `/programs`

**Expected Results**:
- ✅ All pages load correctly
- ✅ No console errors
- ✅ No broken images
- ✅ No React errors

### Test Case 10.3: Authentication Still Works

**Steps**:
1. Log out
2. Try to access `/admin`
3. Log in with correct credentials
4. Try to access admin without credentials

**Expected Results**:
- ✅ Redirect to login when not authenticated
- ✅ Login works correctly
- ✅ Admin access after login
- ✅ Protected routes remain protected

---

## Performance Benchmarks

### Expected Timings

| Operation | Expected Duration | Notes |
|-----------|------------------|-------|
| Create publication | 2-6 seconds | Includes R2 upload |
| Edit text only | 0.5-2 seconds | No image upload |
| Edit with image | 2-6 seconds | Includes R2 upload |
| Delete publication | 0.5-2 seconds | KV write + revalidation |
| Dashboard state update | <100ms | Immediate client update |
| Modal close | <100ms | Immediate |
| Public page sync (same browser) | 2-5 seconds | BroadcastChannel |
| Public page sync (different browser) | <45 seconds | Polling interval |
| API fetch `/api/publications` | <500ms | Edge runtime |
| KV consistency window | <30 seconds | Cache TTL |

### Performance Monitoring

**Check in Browser DevTools**:
- Network tab: Verify no excessive polling
- Performance tab: No memory leaks
- Console: No errors or warnings

**Check in Cloudflare Dashboard**:
- Worker invocations: Normal rate
- KV operations: Read/write balance
- R2 operations: Upload success rate
- Error rate: <0.1%

---

## Browser Compatibility

### Minimum Requirements
- **BroadcastChannel API**: Chrome 54+, Firefox 38+, Safari 15.4+
- **Fallback**: Polling still works in older browsers

### Test Browsers
- ✅ Chrome/Edge (latest)
- ✅ Firefox (latest)
- ✅ Safari (latest)
- ✅ Mobile Safari (iOS 15.4+)
- ✅ Chrome Android

---

## Troubleshooting

### Issue: "परिवर्तन सुरक्षित गर्न सकिएन" (Storage Failed)

**Possible Causes**:
1. KV binding not configured
2. R2 binding not configured
3. Network connectivity issue
4. Invalid image format

**Debug**:
- Check Cloudflare dashboard for KV/R2 bindings
- Check browser console for errors
- Verify wrangler.toml bindings
- Check server logs

### Issue: Publication Not Appearing on Public Page

**Possible Causes**:
1. BroadcastChannel not supported (old browser)
2. Page not visible (polling suspended)
3. KV cache stale

**Debug**:
- Wait 45 seconds for polling
- Manually refresh page
- Check `/api/publications` response in Network tab
- Verify KV data in Cloudflare dashboard

### Issue: Deleted Publication Reappears

**Possible Causes**:
1. Tombstone marker not written
2. KV write failed
3. Browser cache

**Debug**:
- Check KV for tombstone marker: `{"__deleted": true}`
- Hard refresh (Ctrl+Shift+R)
- Check server logs for errors

---

## Production Smoke Test Checklist

Before declaring production deployment successful:

- [ ] Admin login works
- [ ] Create publication succeeds
- [ ] New publication appears on `/publications` within 45s
- [ ] Edit publication succeeds
- [ ] Changes reflect on public page
- [ ] Delete publication succeeds
- [ ] Deleted item removed from public page
- [ ] All 4 admin sections functional
- [ ] No console errors on any page
- [ ] Images load correctly
- [ ] Mobile responsive layout intact
- [ ] Cloudflare Workers metrics normal
- [ ] KV read/write operations successful
- [ ] R2 uploads successful
- [ ] No increase in error rate

---

## Automated Testing (Future Enhancement)

Consider adding:
- Playwright E2E tests for CRUD operations
- API endpoint tests for `/api/publications`
- KV storage integration tests
- R2 upload integration tests
- Cross-browser testing via BrowserStack

---

**Testing Document Version**: 1.0  
**Last Updated**: 2025-06-02  
**Status**: Ready for QA
