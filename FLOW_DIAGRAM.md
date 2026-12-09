# Logout and Back Button Flow Diagrams

## 1. Normal Login Flow (Before Logout)

```
┌─────────────┐
│   Browser   │
└──────┬──────┘
       │
       │ 1. Navigate to /login
       ▼
┌─────────────────────────────┐
│      Login Page             │
│  - Enter credentials        │
│  - Submit form              │
└──────┬──────────────────────┘
       │
       │ 2. POST /api/admin/session
       ▼
┌─────────────────────────────┐
│   Session API               │
│  - Validate credentials     │
│  - Create session cookie    │
│  - Return 204               │
└──────┬──────────────────────┘
       │
       │ 3. Redirect to /admin
       ▼
┌─────────────────────────────┐
│   Middleware                │
│  - Add no-cache headers     │
└──────┬──────────────────────┘
       │
       │ 4. Server-side check
       ▼
┌─────────────────────────────┐
│   Admin Layout              │
│  - Verify session cookie    │
│  - Load AdminGuard          │
└──────┬──────────────────────┘
       │
       │ 5. Client-side check
       ▼
┌─────────────────────────────┐
│   AdminGuard                │
│  - Check session via API    │
│  - Setup listeners          │
│  - Render if valid          │
└──────┬──────────────────────┘
       │
       │ 6. Render protected content
       ▼
┌─────────────────────────────┐
│   Admin Dashboard           │
│  ✅ User can access         │
└─────────────────────────────┘
```

---

## 2. Logout Flow

```
┌─────────────┐
│   Browser   │
│ (on /admin) │
└──────┬──────┘
       │
       │ 1. Click "Logout" button
       ▼
┌─────────────────────────────┐
│   SignOut Component         │
│  - POST /api/admin/session  │
│    with action: "logout"    │
└──────┬──────────────────────┘
       │
       │ 2. Server destroys session
       ▼
┌─────────────────────────────┐
│   Session API               │
│  - Clear session cookie     │
│  - Return 204               │
└──────┬──────────────────────┘
       │
       │ 3. Response OK
       ▼
┌─────────────────────────────┐
│   SignOut Component         │
│  - Clear browser caches     │
│  - history.replaceState()   │
│  - location.replace("/login")│
└──────┬──────────────────────┘
       │
       │ 4. No history entry created
       ▼
┌─────────────────────────────┐
│   Login Page                │
│  ✅ User redirected         │
│  ✅ No back button entry    │
└─────────────────────────────┘

HISTORY STACK:
Before logout: [/admin]
After logout:  [/login]  ← Replaced, not pushed
```

---

## 3. Back Button After Logout (The Fix)

```
┌─────────────┐
│   Browser   │
│ (on /login) │
└──────┬──────┘
       │
       │ 1. User clicks back button ←
       ▼
┌─────────────────────────────┐
│   Browser History           │
│  - Check history stack      │
│  - Previous: /admin?        │
└──────┬──────────────────────┘
       │
       │ 2a. Attempt navigation
       ▼
┌─────────────────────────────┐
│   Scenario A:               │
│   History was replaced      │
│  - No previous entry        │
│  ❌ Back button disabled    │
└──────┬──────────────────────┘
       │
       │ 2b. OR if history exists
       ▼
┌─────────────────────────────┐
│   Middleware                │
│  - Add no-cache headers     │
│  - Force fresh request      │
└──────┬──────────────────────┘
       │
       │ 3. Server-side check
       ▼
┌─────────────────────────────┐
│   Admin Layout              │
│  - Check session cookie     │
│  - Cookie invalid/expired   │
│  ❌ redirect("/login")      │
└──────┬──────────────────────┘
       │
       │ 4a. OR if somehow bypassed
       ▼
┌─────────────────────────────┐
│   AdminGuard (useEffect)    │
│  - Page becomes visible     │
│  - Trigger checkSession()   │
└──────┬──────────────────────┘
       │
       │ 5. GET /api/admin/session
       ▼
┌─────────────────────────────┐
│   Session API               │
│  - Check session cookie     │
│  - Return 401 (invalid)     │
└──────┬──────────────────────┘
       │
       │ 6. Session invalid
       ▼
┌─────────────────────────────┐
│   AdminGuard                │
│  - location.replace("/login")│
└──────┬──────────────────────┘
       │
       │ 7. Force redirect
       ▼
┌─────────────────────────────┐
│   Login Page                │
│  ✅ User stays/returns      │
│  ❌ Cannot access dashboard │
└─────────────────────────────┘
```

---

## 4. Multiple Defense Layers

```
┌──────────────────────────────────────────────────────────┐
│                    USER ACTION                            │
│              Click back button after logout               │
└─────────────────────┬────────────────────────────────────┘
                      │
        ┌─────────────┴─────────────┐
        │                           │
        ▼                           ▼
┌──────────────────┐      ┌──────────────────┐
│   LAYER 1:       │      │   LAYER 2:       │
│   History API    │      │   Middleware     │
│                  │      │                  │
│ - replaceState   │      │ - No-cache       │
│ - No back entry  │      │ - Fresh request  │
│                  │      │                  │
│ ✅ Prevents nav  │      │ ✅ No cached page│
└──────────────────┘      └────────┬─────────┘
                                   │
                                   ▼
                          ┌──────────────────┐
                          │   LAYER 3:       │
                          │   Server Layout  │
                          │                  │
                          │ - Cookie check   │
                          │ - Server redirect│
                          │                  │
                          │ ✅ Primary auth  │
                          └────────┬─────────┘
                                   │
                                   ▼
                          ┌──────────────────┐
                          │   LAYER 4:       │
                          │   AdminGuard     │
                          │                  │
                          │ - Visibility API │
                          │ - Session check  │
                          │ - Client redirect│
                          │                  │
                          │ ✅ UX protection │
                          └──────────────────┘

                    ALL LAYERS MUST FAIL
                    FOR USER TO ACCESS
                    PROTECTED CONTENT
```

---

## 5. Session Check Flow (AdminGuard)

```
┌─────────────────────────────┐
│   Component Mount           │
│   OR                        │
│   Page Becomes Visible      │
└──────┬──────────────────────┘
       │
       │ Trigger: useEffect()
       ▼
┌─────────────────────────────┐
│   checkSession()            │
│  - GET /api/admin/session   │
│  - credentials: "include"   │
│  - cache: "no-store"        │
└──────┬──────────────────────┘
       │
       ├─────────────┬──────────────┐
       │             │              │
       ▼             ▼              ▼
┌──────────┐  ┌──────────┐  ┌──────────┐
│ 200 OK   │  │ 401 Fail │  │  Error   │
└────┬─────┘  └────┬─────┘  └────┬─────┘
     │             │              │
     │             │              │
     ▼             ▼              ▼
┌──────────┐  ┌────────────────────────┐
│ Continue │  │  window.location       │
│ Render   │  │  .replace("/login")    │
└──────────┘  └────────────────────────┘

EVENTS THAT TRIGGER CHECK:
1. Component mount (initial load)
2. visibilitychange event (tab focus, back button)
3. User interaction (optional)
```

---

## 6. Cache Control Flow

```
┌─────────────────────────────┐
│   Browser requests /admin   │
└──────┬──────────────────────┘
       │
       ▼
┌─────────────────────────────┐
│   Browser cache check       │
│  - Is /admin cached?        │
└──────┬──────────────────────┘
       │
       ├──YES──────┬──NO────────┐
       │           │            │
       ▼           ▼            ▼
┌──────────┐ ┌────────────┐ ┌────────────┐
│ Check    │ │ Make fresh │ │ Make fresh │
│ headers  │ │ request    │ │ request    │
└────┬─────┘ └─────┬──────┘ └─────┬──────┘
     │             │              │
     ▼             ▼              ▼
┌──────────┐ ┌──────────────────────────┐
│Cache-    │ │   Middleware             │
│Control:  │ │  - Add headers:          │
│no-store  │ │    Cache-Control:        │
│          │ │    no-store, no-cache    │
│❌ Invalid│ │                          │
└────┬─────┘ └──────┬───────────────────┘
     │              │
     │              ▼
     │       ┌────────────────┐
     │       │ Browser        │
     │       │ receives       │
     │       │ response       │
     │       └────┬───────────┘
     │            │
     └────────────┴───────────┐
                              │
                              ▼
                    ┌──────────────────┐
                    │ Browser decides: │
                    │ ❌ Don't cache   │
                    └──────────────────┘
```

---

## 7. Complete User Journey (Success Case)

```
START
  │
  │ 1. User visits /login
  ▼
┌─────────────┐
│ Login       │
│ credentials │
└──────┬──────┘
       │
       │ 2. Submit login
       ▼
┌─────────────┐
│ Session     │
│ created     │ ✅ Cookie set
└──────┬──────┘
       │
       │ 3. Redirect
       ▼
┌─────────────┐
│ Dashboard   │
│ loaded      │ ✅ Access granted
└──────┬──────┘
       │
       │ 4. User works
       │    Navigate sections
       │    Edit content
       │
       │ 5. User clicks logout
       ▼
┌─────────────┐
│ Logout      │
│ process     │ ✅ Session destroyed
└──────┬──────┘      ✅ Cache cleared
       │             ✅ History replaced
       │
       │ 6. Redirect to login
       ▼
┌─────────────┐
│ Login page  │ ✅ Logged out
└──────┬──────┘
       │
       │ 7. User clicks back ←
       ▼
┌─────────────┐
│ Login page  │ ✅ STAYS on login
└─────────────┘ ❌ CANNOT see dashboard
  │
  END
```

---

## 8. Error Case: User Tries to Bypass

```
Logged out user at /login
  │
  │ 1. User manually types /admin in URL
  ▼
┌──────────────────────────────┐
│ Middleware intercepts        │
│ - Adds no-cache headers      │
└────────┬─────────────────────┘
         │
         │ 2. Request reaches server
         ▼
┌──────────────────────────────┐
│ Admin Layout (server)        │
│ - validSession(cookie)       │
│ - Returns FALSE              │
│ - redirect("/login")         │ ✅ Blocked
└────────┬─────────────────────┘
         │
         │ 3. User redirected
         ▼
┌──────────────────────────────┐
│ Login Page                   │
│ ❌ Cannot access dashboard   │
└──────────────────────────────┘
```

---

## Summary of Protection Mechanisms

| Mechanism | Type | Purpose | When Active |
|-----------|------|---------|-------------|
| history.replaceState | Client | Remove back target | On logout |
| location.replace | Client | No history entry | On logout |
| Cache clearing | Client | Remove stale data | On logout |
| Cache-Control headers | Server | Prevent caching | Every request |
| Cookie validation | Server | Primary auth | Every request |
| AdminGuard | Client | Session check | On mount + visibility |
| Popstate listener | Client | Prevent back nav | While on admin |

**Result:** Multi-layered protection ensures users cannot access protected content after logout, regardless of browser behavior.
