# PICT Canteen Website — Complete Issues & Revamp Checklist

**Target:** `https://canteen.pict.edu/` (Managed by AP Caterers — PICT Canteen & Mess Services)  
**Baseline Data:** [menu.json](file:///d:/cnateen/scraped/menu.json) · [site_audit.md](file:///d:/cnateen/scraped/site_audit.md)  
**Plan:** Fix every issue locally in `d:\cnateen`, verify on mobile & desktop, then ship.

---

## Severity Legend
- **P0 (Critical):** Broken UI, blocked core flows, or embarrassing production bugs.
- **P1 (High):** Major UX friction, dirty/misleading menu data, or missing essential info.
- **P2 (Medium):** Visual, responsive, accessibility, or consistency flaws.
- **P3 (Low):** Polish, nice-to-have upgrades, and future-ready structure.

---

## 1. Broken UI & Layout Overlaps
- [ ] **[P0] Floating `Install App ×` button overlaps Cart bar and Cart sheet**
  - **Current:** `#pwa-install-btn` is `position: fixed; left: 16px; bottom: 84px; z-index: 99999`, covering `1 View Cart` on the floating cart bar and `Total to pay` inside the open cart sheet. On desktop (`1280px`), it floats awkwardly above empty space.
  - **Fix:** Remove the intrusive fixed pill. Place a subtle, dismissible install prompt inside the header/account menu or footer, and never let overlays collide with cart CTAs.
- [ ] **[P1] Cart renders as a full-width mobile bottom sheet on desktop**
  - **Current:** Even at `1280×800`, clicking `Cart` opens a full-width bottom sheet with a mobile drag handle.
  - **Fix:** Use a **right-hand slide-over drawer** on desktop (`≥1024px`) and a clean **bottom sheet** on mobile (`<1024px`).
- [ ] **[P1] `/login` drops desktop header and forces mobile bottom nav at `1280px`**
  - **Current:** Navigating to `/login` hides the top bar and displays the bottom tab bar on wide screens.
  - **Fix:** Keep a consistent top header (with a clear `← Back to Menu` link) on desktop; only show bottom tab navigation on mobile viewports.
- [ ] **[P2] Wrong icon for `Sign In` in bottom navigation**
  - **Current:** `Sign In` uses a clipboard/orders icon.
  - **Fix:** Use a proper user/account icon (`User` / `LogIn`).

---

## 2. Dirty Menu Data, Categorization & Typos
- [ ] **[P0] Test item live in production**
  - **Current:** `test` — `Instant`, `₹1`, `Unavailable` is the **very first card** in `Snacks`.
  - **Fix:** Remove `test` from the catalog (and filter out test/draft flags in the frontend).
- [ ] **[P1] Misplaced items across categories**
  - `Cold coffee` (`₹50`) and `Nimboo sarbat` (`₹20`) are in `Snacks` instead of `Beverages`.
  - `Dal Khichadi` (`₹45`) and `Veg pulav` (`₹60`) are in `Snacks` instead of `Meals` / `Rice`.
  - `Tawa Pulav` is **duplicated** in `Snacks` (`₹65`) and `Meals` (`₹60`).
  - `Single Idli`, `Idli Sambar / Chutney`, `Medu Wada Sambar Chutney`, `Pohe`, `Upma`, `Appe( 6)`, `Dhokla (4)` are buried in `Snacks` instead of a proper `Breakfast` / `South Indian` group.
  - **Fix:** Reorganize all 98 real items into balanced, logical categories (e.g., `Breakfast`, `Snacks & Chaat`, `South Indian / Dosa`, `Meals & Thali`, `Sandwiches`, `Maggi`, `Paratha & Rice`, `Beverages`).
- [ ] **[P1] Imbalanced category counts & overlap**
  - **Current:** `Snacks` dumps **50 items** into one wall of cards, while `Breakfast / Snacks` has just **1 item** (`Kanda Poha`), overlapping with `Pohe` in `Snacks`.
  - **Fix:** Merge duplicate/overlapping entries and cap category lists with clean sub-grouping or tabs so nothing feels like a 50-item dump.
- [ ] **[P2] Typos, spacing, and inconsistent casing**
  - `Cheese chilly tost sendwich` → `Cheese Chilli Toast Sandwich`
  - `Appe( 6)` → `Appe (6 Pcs)`
  - `Dhokla (4)` → `Dhokla (4 Pcs)`
  - `Special TEA` → `Special Tea`
  - `Without sugar Tea ` (trailing space) → `Sugar-Free Tea`
  - `Uttapa Plain` vs `Cheese Uttappa` → standardize to `Uttappa`
  - `Maggie` → `Maggi` (or keep consistent casing)
  - `SPDP` → add short description (`Sev Puri Dahi Puri`) so new students know what it is.
- [ ] **[P2] Duplicate/confusing similar items without descriptions**
  - `Cheese Dosa` (`₹45`) vs `Plain Cheese Dosa` (`₹45`)
  - `Pohe` (`₹25`, Instant) vs `Kanda Poha` (`₹25`, ~5 min)
  - `Chaat` variations (`Papdi chat`, `Kachori chat`, `Ragda chat`, etc.) have zero descriptions.
  - **Fix:** Add concise 1-line descriptions, portion counts, and clear tags (`Bestseller`, `Instant`, `Spicy`, `Jain`, `Veg`).

---

## 3. Missing Essential Content & Underused Backend Data
- [ ] **[P1] Canteen timings & live Open/Closed status are hidden**
  - **Current:** API returns `open_time: "07:00:00"`, `close_time: "21:15:00"`, `override_status: "FORCE_OPEN"`, yet **nothing** is displayed on the homepage.
  - **Fix:** Show a prominent live status pill (`Open now · 7:00 AM – 9:15 PM`) in the header/hero.
- [ ] **[P1] Weekly Menu is a crooked photo of a printed notice**
  - **Current:** Modal renders an outdated `05 OCTOBER TO 11 OCTOBER` notice-board photo via a giant inline `data:image/jpeg;base64,...` URI.
  - **Fix:** Replace with a **structured, interactive Weekly Menu** (Mon–Sun tabs, Lunch & Dinner cards, highlight today's day automatically).
- [ ] **[P1] Floor / counter info is invisible**
  - **Current:** API distinguishes `basecanteen` vs `mealcanteen`, and only one item hints at location (`Spl. Mini Thali Ground floor`).
  - **Fix:** Add clear counter/floor badges and a filter (`All Counters`, `Ground Floor / Main Canteen`, `Mess / Meal Counter`).
- [ ] **[P1] No hero, About, or Contact information**
  - **Current:** Site jumps straight from header to menu cards. `/about`, `/contact`, `/weekly`, `/wallet`, `/profile` silently fall back to `/`.
  - **Fix:** Add a compact, purposeful hero strip (live status, timings, today's highlight, quick jump to popular items/Weekly Menu) and a real footer with operator details, location, timings, and contact/feedback links.
- [ ] **[P2] Special items & prebooking windows not surfaced**
  - **Current:** Backend exposes `special_items` and `prebooking_windows`, unused in the public UI.
  - **Fix:** Build clean UI slots/sections for **Today's Specials** and **Pre-booking** so live API data can plug straight in.
- [ ] **[P2] Availability feedback is abrupt**
  - **Current:** Items silently flip between `ADD +` and `Unavailable` with no sorting or "hide unavailable" option.
  - **Fix:** Add an `Available Only` toggle, move unavailable items visually muted to the bottom of each category (or label `Sold Out / Back later`), and provide subtle live toast feedback when an item in the cart changes availability.

---

## 4. Visual Design, Imagery & Information Hierarchy
- [ ] **[P1] Zero food imagery or visual appetite appeal**
  - **Current:** 99 plain text-only white cards in a row — severe visual fatigue.
  - **Fix:** Redesign cards with clean typography, category iconography or tasteful curated imagery/illustrations, clear price alignment, prep-time badges, and a compact horizontal density option (`Quick Add` / grid view).
- [ ] **[P2] No clear visual hierarchy on homepage**
  - **Current:** No `<h1>`, no quick stats, no "Popular Right Now" or "Quick Bites (Instant)" shelf for students rushing between lectures.
  - **Fix:** Add a compact hero + horizontal **"Quick Picks / Instant"** strip + sticky category bar with active-section scroll spy.
- [ ] **[P2] Inconsistent brand colors & PWA theme mismatch**
  - **Current:** App uses `#E86A33` on `#FAFAF8`, floating button uses `#F98E00`, and `manifest.json` / `theme-color` declare `#0F0F12` (dark).
  - **Fix:** Unify on one cohesive color system across CSS tokens, buttons, `manifest.json`, and `<meta name="theme-color">`.
- [ ] **[P3] Skeleton loader is bland**
  - **Current:** Uniform 2-column grey shimmer pills before data loads (seen in the initial screenshot).
  - **Fix:** Match skeleton geometry to the final hero, pills, and responsive 3/4-column cards (and avoid showing skeletons for static/cached data).

---

## 5. Ordering Flow, Search & Usability
- [ ] **[P1] Search has no quick filters or fuzzy matching**
  - **Current:** Basic substring match on item names only. Searching `maggi` misses `Maggie`; searching `chaat` misses `chat`.
  - **Fix:** Add synonym/alias matching (`maggi`/`maggie`, `chaat`/`chat`, `poha`/`pohe`, `vada`/`wada`), plus quick filter chips: `Instant`, `Under ₹30`, `Available Only`, `Jain`, `Hot Beverages`.
- [ ] **[P2] Navigation relies purely on `<button>` elements (no real `<a href>` routes)**
  - **Current:** Cannot middle-click, bookmark, or share links to `/weekly`, `/menu`, `/cart`, etc.
  - **Fix:** Use proper client-side routes with real `<a href>` links (`/`, `/weekly`, `/login`, `/orders`, `/info`).
- [ ] **[P2] Guest checkout / sign-in messaging is abrupt**
  - **Current:** `Login to Order →` sends users straight to a bare `Continue with Google` card with zero explanation of why sign-in is needed (order tracking, token generation, pickup alerts).
  - **Fix:** Keep guest cart smooth and clearly explain the benefits on `/login` (`Get your digital token`, `Track order status live`, `Reorder favorites`).
- [ ] **[P2] Cart lacks prep-time estimate & order summary breakdown**
  - **Current:** Only shows item rows and `Total to pay`.
  - **Fix:** Show estimated total prep time (`Est. ~5–10 min`), counter grouping (if items come from different counters), and an optional quick-add upsell (e.g. `Add Tea ₹10`).

---

## 6. Accessibility, Performance & SEO
- [ ] **[P1] Missing `<h1>` on homepage**
  - **Current:** `h1Count = 0` on `/`; categories start at `<h2>`.
  - **Fix:** Use a proper semantic `<h1>` for the hero/page heading and preserve `h1 → h2 → h3` order.
- [ ] **[P1] Viewport blocks pinch-to-zoom**
  - **Current:** `user-scalable=no` and `maximum-scale=1.0` in `<meta name="viewport">`.
  - **Fix:** Change to `width=device-width, initial-scale=1.0` to meet WCAG zoom requirements.
- [ ] **[P1] Huge inline base64 JPEG in Weekly Menu modal**
  - **Current:** Bloats DOM/memory and hurts load performance.
  - **Fix:** Replace with structured HTML/JSON data (and lazy-load any static notice image if kept as fallback).
- [ ] **[P2] Missing ARIA labels, focus trapping, and keyboard support**
  - **Fix:** Ensure modals/drawers trap focus, close on `Escape`, announce cart updates with `aria-live`, and maintain ≥4.5:1 text contrast (especially on `#999999` muted text on `#FAFAF8`).
- [ ] **[P2] PWA manifest mismatch & meta tags**
  - **Fix:** Align `theme_color` and `background_color` in `manifest.json`, add Open Graph tags, favicon, and proper page `<title>` per route.
