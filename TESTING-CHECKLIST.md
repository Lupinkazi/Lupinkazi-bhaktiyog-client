# Testing Checklist — Production Repair Validation

**Branch:** `targeted-production-repair`  
**Tester:** _______________  
**Date:** _______________  

---

## Pre-Deployment Testing (Local/Preview)

### Environment Setup
```bash
npm ci
npm run cf-typegen
npx tsc --noEmit
npm run build:cloudflare
npx opennextjs-cloudflare preview
```

Access: `http://localhost:8788/admin`

---

## Image Rendering Tests

### Test 1: Publication Cover Upload (JPG)
- [ ] Login to admin dashboard
- [ ] Navigate to प्रकाशन section
- [ ] Click "नयाँ सामग्री थप्नुहोस्"
- [ ] Fill title: "Test Publication JPG"
- [ ] Fill category: "परीक्षण"
- [ ] Upload JPG image (< 5 MB)
- [ ] Verify pending state: "सुरक्षित हुँदैछ..."
- [ ] Verify success message: "परिवर्तन प्रकाशित भयो।"
- [ ] Verify dialog closes automatically
- [ ] Verify record appears in list immediately
- [ ] Navigate to `/publications`
- [ ] Verify new publication cover displays
- [ ] Inspect image URL format: `/api/admin/covers/{64-char-hash}.jpg`
- [ ] Open browser DevTools Network tab
- [ ] Verify image request returns 200 OK
- [ ] Verify Content-Type: `image/jpeg`
- [ ] Verify no console errors

**Result:** ☐ Pass ☐ Fail  
**Notes:** _______________

---

### Test 2: Publication Cover Upload (PNG)
- [ ] Add another publication with PNG cover
- [ ] Verify PNG renders correctly on `/publications`
- [ ] Verify URL: `/api/admin/covers/{hash}.png`
- [ ] Verify Content-Type: `image/png`

**Result:** ☐ Pass ☐ Fail  
**Notes:** _______________

---

### Test 3: Publication Cover Upload (WebP)
- [ ] Add publication with WebP cover
- [ ] Verify WebP renders on `/publications`
- [ ] Verify URL: `/api/admin/covers/{hash}.webp`
- [ ] Verify Content-Type: `image/webp`

**Result:** ☐ Pass ☐ Fail  
**Notes:** _______________

---

### Test 4: Program Thumbnail Upload (JPG)
- [ ] Navigate to कार्यक्रम section
- [ ] Add new program with JPG thumbnail
- [ ] Fill required fields (title, shortTitle, videoUrl, status)
- [ ] Upload JPG thumbnail
- [ ] Verify success
- [ ] Navigate to `/programs`
- [ ] Verify thumbnail displays in program card
- [ ] Verify play button overlay displays
- [ ] Verify URL: `/api/admin/thumbnails/{hash}.jpg`

**Result:** ☐ Pass ☐ Fail  
**Notes:** _______________

---

### Test 5: Program Thumbnail Upload (PNG)
- [ ] Add program with PNG thumbnail
- [ ] Verify renders on `/programs`

**Result:** ☐ Pass ☐ Fail  
**Notes:** _______________

---

### Test 6: Program Thumbnail Upload (WebP)
- [ ] Add program with WebP thumbnail
- [ ] Verify renders on `/programs`

**Result:** ☐ Pass ☐ Fail  
**Notes:** _______________

---

### Test 7: Gallery Image Upload (JPG)
- [ ] Navigate to तस्बिरसङ्ग्रह section
- [ ] Add new gallery entry with JPG image
- [ ] Fill all fields (title, category, summary, description)
- [ ] Upload JPG image
- [ ] Navigate to `/gallery`
- [ ] Verify image displays in gallery grid
- [ ] Click image to open lightbox
- [ ] Verify full-size image displays in lightbox
- [ ] Verify URL: `/api/admin/gallery/{hash}.jpg`

**Result:** ☐ Pass ☐ Fail  
**Notes:** _______________

---

### Test 8: Gallery Image Upload (PNG & WebP)
- [ ] Add gallery entry with PNG
- [ ] Add gallery entry with WebP
- [ ] Verify both render in gallery grid and lightbox

**Result:** ☐ Pass ☐ Fail  
**Notes:** _______________

---

### Test 9: Admin Dialog Image Previews
- [ ] Edit existing publication with cover
- [ ] Verify cover preview displays in edit dialog
- [ ] Verify preview is unoptimized (no blur/loading state issues)
- [ ] Edit existing program with thumbnail
- [ ] Verify thumbnail preview displays
- [ ] Edit existing gallery entry with image
- [ ] Verify image preview displays

**Result:** ☐ Pass ☐ Fail  
**Notes:** _______________

---

### Test 10: Existing Uploaded Images
- [ ] Verify all previously uploaded images still render
- [ ] Check publications page for existing covers
- [ ] Check programs page for existing thumbnails
- [ ] Check gallery page for existing images
- [ ] Verify no broken image icons

**Result:** ☐ Pass ☐ Fail  
**Notes:** _______________

---

### Test 11: Static Website Images
- [ ] Navigate to homepage `/`
- [ ] Verify seal logo displays in navbar
- [ ] Verify hero background images display
- [ ] Navigate to `/about-us`
- [ ] Verify any static images display
- [ ] Verify favicon displays

**Result:** ☐ Pass ☐ Fail  
**Notes:** _______________

---

### Test 12: Responsive Image Rendering
- [ ] Test publication covers on mobile viewport (375px)
- [ ] Test program thumbnails on tablet viewport (768px)
- [ ] Test gallery images on desktop viewport (1440px)
- [ ] Verify images scale correctly
- [ ] Verify aspect ratios preserved

**Result:** ☐ Pass ☐ Fail  
**Notes:** _______________

---

## CRUD Performance Tests

### Test 13: Create — ज्योतिष परामर्श
- [ ] Navigate to ज्योतिष परामर्श section
- [ ] Note initial record count
- [ ] Click "नयाँ सामग्री थप्नुहोस्"
- [ ] Fill title: "परीक्षण सेवा"
- [ ] Fill description: "यो परीक्षण सेवा हो।"
- [ ] Click submit
- [ ] Verify button changes to "सुरक्षित हुँदैछ..."
- [ ] Verify button is disabled during save
- [ ] Time the save operation: _____ ms
- [ ] Verify success notification appears
- [ ] Verify dialog closes automatically
- [ ] Verify new record appears in list immediately
- [ ] Verify record count increments immediately
- [ ] Do NOT manually refresh
- [ ] Verify record persists on page reload

**Result:** ☐ Pass ☐ Fail  
**Save Duration:** _____ ms  
**Notes:** _______________

---

### Test 14: Create — प्रकाशन
- [ ] Add new publication with all fields
- [ ] Upload cover image
- [ ] Verify immediate appearance
- [ ] Verify cover thumbnail displays in admin list
- [ ] Navigate to `/publications` (without manual refresh)
- [ ] Verify new publication displays

**Result:** ☐ Pass ☐ Fail  
**Notes:** _______________

---

### Test 15: Create — तस्बिरसङ्ग्रह
- [ ] Add new gallery entry with all fields
- [ ] Upload image
- [ ] Verify immediate appearance
- [ ] Navigate to `/gallery`
- [ ] Verify new entry displays

**Result:** ☐ Pass ☐ Fail  
**Notes:** _______________

---

### Test 16: Create — कार्यक्रम (Past)
- [ ] Add new program
- [ ] Set status: "सम्पन्न" (past)
- [ ] Upload thumbnail
- [ ] Verify immediate appearance
- [ ] Navigate to `/programs`
- [ ] Verify program appears in "सम्पन्न कार्यक्रमहरू" section
- [ ] Verify navbar does NOT include this program (past programs excluded)

**Result:** ☐ Pass ☐ Fail  
**Notes:** _______________

---

### Test 17: Create — कार्यक्रम (Live)
- [ ] Add new program
- [ ] Set status: "प्रत्यक्ष" (live)
- [ ] Upload thumbnail
- [ ] Navigate to `/programs`
- [ ] Verify program appears in "प्रत्यक्ष कार्यक्रम" section
- [ ] Verify live badge displays
- [ ] Navigate to homepage `/`
- [ ] Verify navbar includes new live program link

**Result:** ☐ Pass ☐ Fail  
**Notes:** _______________

---

### Test 18: Read — List Performance
- [ ] Navigate to section with most records
- [ ] Open browser DevTools Performance tab
- [ ] Start recording
- [ ] Reload admin page
- [ ] Stop recording
- [ ] Measure time from navigation to list render: _____ ms
- [ ] Verify no sequential KV read waterfalls
- [ ] Verify batched concurrent requests (check Network tab)

**Result:** ☐ Pass ☐ Fail  
**List Render Time:** _____ ms  
**Notes:** _______________

---

### Test 19: Update — Edit Record
- [ ] Edit existing ज्योतिष परामर्श record
- [ ] Change title to: "अद्यावधिक सेवा"
- [ ] Click submit
- [ ] Verify pending state
- [ ] Verify success notification
- [ ] Verify updated title displays immediately
- [ ] Verify dialog closes
- [ ] Do NOT manually refresh
- [ ] Reload page → verify change persisted

**Result:** ☐ Pass ☐ Fail  
**Notes:** _______________

---

### Test 20: Update — Replace Image
- [ ] Edit existing publication
- [ ] Upload new cover image (do not change title)
- [ ] Verify pending state during upload
- [ ] Verify success
- [ ] Navigate to `/publications`
- [ ] Verify new cover displays
- [ ] Verify old cover is replaced (not duplicated)

**Result:** ☐ Pass ☐ Fail  
**Notes:** _______________

---

### Test 21: Update — Change Program Status
- [ ] Edit existing past program
- [ ] Change status from "सम्पन्न" to "प्रत्यक्ष"
- [ ] Save
- [ ] Navigate to `/programs`
- [ ] Verify program moved to live section
- [ ] Verify live badge appears
- [ ] Navigate to homepage
- [ ] Verify program appears in navbar

**Result:** ☐ Pass ☐ Fail  
**Notes:** _______________

---

### Test 22: Delete — Remove Record
- [ ] Delete test publication created earlier
- [ ] Check "यो सामग्री हटाउने पुष्टि गर्छु।"
- [ ] Click "हटाउनुहोस्"
- [ ] Verify button shows "हटाउँदै..."
- [ ] Verify success notification: "सामग्री हटाइयो।"
- [ ] Verify record disappears from list immediately
- [ ] Verify record count decrements
- [ ] Navigate to `/publications`
- [ ] Verify deleted publication no longer displays
- [ ] Reload admin page
- [ ] Verify deletion persisted

**Result:** ☐ Pass ☐ Fail  
**Notes:** _______________

---

### Test 23: Delete — Seed Content (if applicable)
- [ ] Identify a seed content record (ID starts with "seed-")
- [ ] Delete the seed record
- [ ] Verify it disappears
- [ ] Reload page
- [ ] Verify deleted seed record does NOT reappear
- [ ] Verify deletion marker persisted in KV

**Result:** ☐ Pass ☐ Fail  
**Notes:** _______________

---

### Test 24: Duplicate Submission Prevention
- [ ] Add new record
- [ ] Click submit button
- [ ] Immediately click submit button again (before save completes)
- [ ] Verify button is disabled during first save
- [ ] Verify second click is ignored
- [ ] Verify only one record is created

**Result:** ☐ Pass ☐ Fail  
**Notes:** _______________

---

### Test 25: Error Handling — Invalid Data
- [ ] Attempt to add publication without title
- [ ] Verify browser validation message
- [ ] Attempt to add publication with title but no cover
- [ ] Verify error message: "५ एमबीसम्मको JPG, PNG वा WebP तस्बिर छान्नुहोस्।"
- [ ] Verify dialog remains open
- [ ] Fill valid data and submit
- [ ] Verify success

**Result:** ☐ Pass ☐ Fail  
**Notes:** _______________

---

### Test 26: Error Handling — Invalid Video URL
- [ ] Add new program
- [ ] Enter invalid videoUrl: "https://example.com/video"
- [ ] Submit
- [ ] Verify error message about valid social media links
- [ ] Verify dialog remains open
- [ ] Enter valid videoUrl: "https://facebook.com/bhaktiyog/videos/123"
- [ ] Verify success

**Result:** ☐ Pass ☐ Fail  
**Notes:** _______________

---

### Test 27: Error Handling — Oversized File
- [ ] Attempt to upload image > 5 MB
- [ ] Verify error or rejection
- [ ] Verify dialog remains open with error message

**Result:** ☐ Pass ☐ Fail  
**Notes:** _______________

---

### Test 28: Error Handling — Invalid File Type
- [ ] Attempt to upload .txt file as cover
- [ ] Verify file picker restricts to image types
- [ ] Attempt to upload .gif or .bmp if possible
- [ ] Verify rejection or error

**Result:** ☐ Pass ☐ Fail  
**Notes:** _______________

---

## Multi-Section CRUD Test

### Test 29: All Sections CRUD
For each section, perform Create, Read, Update, Delete:

**ज्योतिष परामर्श:**
- [ ] Create new record
- [ ] Edit record
- [ ] Delete record
- [ ] Verify immediate updates

**प्रकाशन:**
- [ ] Create with cover upload
- [ ] Edit and replace cover
- [ ] Delete
- [ ] Verify images render

**तस्बिरसङ्ग्रह:**
- [ ] Create with image upload
- [ ] Edit and replace image
- [ ] Delete
- [ ] Verify gallery updates

**कार्यक्रम:**
- [ ] Create live program
- [ ] Create past program
- [ ] Update status
- [ ] Delete
- [ ] Verify navbar updates

**Result:** ☐ Pass ☐ Fail  
**Notes:** _______________

---

## Browser Compatibility Tests

### Test 30: Chrome/Edge
- [ ] Test all image rendering on Chrome/Edge
- [ ] Test all CRUD operations on Chrome/Edge
- [ ] Verify no console errors

**Result:** ☐ Pass ☐ Fail  
**Notes:** _______________

---

### Test 31: Firefox
- [ ] Test image rendering on Firefox
- [ ] Test CRUD operations on Firefox
- [ ] Verify no console errors

**Result:** ☐ Pass ☐ Fail  
**Notes:** _______________

---

### Test 32: Safari (if available)
- [ ] Test image rendering on Safari
- [ ] Test CRUD operations on Safari
- [ ] Verify no console errors

**Result:** ☐ Pass ☐ Fail  
**Notes:** _______________

---

## Performance Benchmarks

### Test 33: Initial Page Load
- [ ] Clear browser cache
- [ ] Navigate to `/admin?section=programs`
- [ ] Measure time to interactive: _____ ms
- [ ] Measure time to list render: _____ ms

**Result:** ☐ Pass ☐ Fail  
**Notes:** _______________

---

### Test 34: Image Upload Performance
- [ ] Upload 1 MB JPG image
- [ ] Measure upload duration: _____ ms
- [ ] Upload 3 MB PNG image
- [ ] Measure upload duration: _____ ms
- [ ] Upload 5 MB WebP image
- [ ] Measure upload duration: _____ ms

**Results:**
- 1 MB: _____ ms
- 3 MB: _____ ms
- 5 MB: _____ ms

**Notes:** _______________

---

### Test 35: Mutation Performance
- [ ] Create new record
- [ ] Measure time from submit to list update: _____ ms
- [ ] Update record
- [ ] Measure time from submit to list update: _____ ms
- [ ] Delete record
- [ ] Measure time from submit to list update: _____ ms

**Results:**
- Create: _____ ms
- Update: _____ ms
- Delete: _____ ms

**Target:** < 500ms (excluding network latency)

**Notes:** _______________

---

## Post-Deployment Production Tests

**Production URL:** https://lupinkazi-bhaktiyog-client.seatechp.workers.dev

### Test 36: Production Image Rendering
- [ ] Navigate to `/programs`
- [ ] Verify all program thumbnails render
- [ ] Navigate to `/publications`
- [ ] Verify all publication covers render
- [ ] Navigate to `/gallery`
- [ ] Verify all gallery images render
- [ ] Check browser console for errors

**Result:** ☐ Pass ☐ Fail  
**Notes:** _______________

---

### Test 37: Production CRUD (Safe Test)
- [ ] Login to admin dashboard
- [ ] Add test record (mark as test in title)
- [ ] Verify immediate appearance
- [ ] Edit test record
- [ ] Verify updates immediately
- [ ] Delete test record
- [ ] Verify removal

**Result:** ☐ Pass ☐ Fail  
**Notes:** _______________

---

### Test 38: Production Image Upload
- [ ] Upload test image (small, clearly marked as test)
- [ ] Verify upload succeeds
- [ ] Verify image renders on public page
- [ ] Delete test record
- [ ] Verify image no longer displays

**Result:** ☐ Pass ☐ Fail  
**Notes:** _______________

---

### Test 39: Production Navbar Update
- [ ] Add new live program (test)
- [ ] Navigate to homepage
- [ ] Verify program appears in navbar
- [ ] Delete test program
- [ ] Verify program removed from navbar

**Result:** ☐ Pass ☐ Fail  
**Notes:** _______________

---

### Test 40: Production Performance
- [ ] Clear browser cache
- [ ] Navigate to admin dashboard
- [ ] Measure page load time: _____ ms
- [ ] Perform CRUD operation
- [ ] Measure response time: _____ ms

**Results:**
- Page load: _____ ms
- CRUD response: _____ ms

**Notes:** _______________

---

## Regression Tests

### Test 41: Authentication
- [ ] Logout of admin
- [ ] Attempt to access `/admin`
- [ ] Verify redirect to `/login`
- [ ] Attempt to call Server Action without auth
- [ ] Verify unauthorized error

**Result:** ☐ Pass ☐ Fail  
**Notes:** _______________

---

### Test 42: Public Pages (No Auth Required)
- [ ] Access `/` without login
- [ ] Access `/programs` without login
- [ ] Access `/publications` without login
- [ ] Access `/gallery` without login
- [ ] Verify all pages render correctly

**Result:** ☐ Pass ☐ Fail  
**Notes:** _______________

---

### Test 43: Existing Design System
- [ ] Verify Nepali fonts render correctly
- [ ] Verify color scheme unchanged
- [ ] Verify responsive layouts work
- [ ] Verify animations and transitions work
- [ ] Verify footer and navbar intact

**Result:** ☐ Pass ☐ Fail  
**Notes:** _______________

---

### Test 44: Existing Static Content
- [ ] Verify "About Us" page content intact
- [ ] Verify "Mission" page content intact
- [ ] Verify "Contact" page content intact
- [ ] Verify all Nepali text unchanged

**Result:** ☐ Pass ☐ Fail  
**Notes:** _______________

---

## Security Tests

### Test 45: Origin Validation
- [ ] Attempt to call Server Action from external origin (requires dev setup)
- [ ] Verify rejected

**Result:** ☐ Pass ☐ Fail  
**Notes:** _______________

---

### Test 46: Input Validation
- [ ] Attempt to submit record with 2001-character field
- [ ] Verify rejection
- [ ] Attempt SQL injection in title field
- [ ] Verify sanitized

**Result:** ☐ Pass ☐ Fail  
**Notes:** _______________

---

### Test 47: File Upload Restrictions
- [ ] Verify only JPG, PNG, WebP accepted
- [ ] Verify 5 MB limit enforced
- [ ] Verify executable files rejected

**Result:** ☐ Pass ☐ Fail  
**Notes:** _______________

---

## Final Verification

### Test 48: No Data Loss
- [ ] Count total records before testing: _____
- [ ] Count total records after testing: _____
- [ ] Verify counts match (excluding test records you deleted)

**Result:** ☐ Pass ☐ Fail  
**Notes:** _______________

---

### Test 49: No Console Errors
- [ ] Review browser console logs
- [ ] Verify no new errors introduced
- [ ] Verify no network errors (404, 500)

**Result:** ☐ Pass ☐ Fail  
**Notes:** _______________

---

### Test 50: Rollback Verification
- [ ] Document current deployment: `a762afb`
- [ ] Document previous deployment: `1db076a`
- [ ] Verify rollback command available:
  ```bash
  git checkout main
  npm run deploy:cloudflare
  ```

**Result:** ☐ Documented ☐ Not Documented  

---

## Sign-Off

**Tester Name:** _______________  
**Date:** _______________  
**Overall Result:** ☐ Pass ☐ Fail  

**Summary:**
_______________________________________________
_______________________________________________
_______________________________________________

**Issues Found:**
_______________________________________________
_______________________________________________
_______________________________________________

**Recommendation:** ☐ Deploy to Production ☐ Requires Fixes

**Signature:** _______________

---

**End of Testing Checklist**
