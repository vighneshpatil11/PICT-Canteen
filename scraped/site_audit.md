# PICT Canteen Website Audit (`https://canteen.pict.edu/`)

Scraped on **2026-12-25** to serve as the baseline for renovating the website.

## 1. Site Overview & Tech Stack
- **Brand:** `PICT Canteen` — `MANAGED BY AP CATERERS` (`PICT Canteen & Mess Services`)
- **Architecture:** Single-Page Application (SPA) backed by Supabase (`https://supabase.canteen.pict.edu/rest/v1/...`)
- **Authentication:** Google OAuth only (`Continue with Google` on `/login`)
- **Routes:**
  - `/` — Public menu, live search, category pills, cart bottom sheet, weekly menu modal
  - `/login` — Sign-in card with Google OAuth button
  - `/orders` — Login-gated (redirects unauthenticated users to `/login`)
  - Catch-all fallback to `/` for `/about`, `/contact`, `/cart`, `/profile`, `/wallet`, `/weekly`

## 2. Current Design Tokens
- **Primary Brand:** `#E86A33` (burnt orange), Light `#FFF0E8`, Dark `#C9531A`
- **Backgrounds:** Base `#FAFAF8`, Secondary `#FFF7F2`, Card `#FFFFFF`, Hover `#F5F0EB`, Input `#F7F4F0`
- **Text:** Primary `#1C1C1C`, Secondary `#666666`, Muted `#999999`
- **Borders:** `#ECE8E2`
- **Semantic Status:** Success `#2E8B57`, Pending `#EAB308`, Error `#D92D20`, Info `#2563EB`
- **Typography:** `"Geist", system-ui, -apple-system, sans-serif`
- **Mismatched PWA Theme:** Floating Install App button uses `#F98E00`; `manifest.json` and `theme-color` declare `#0F0F12` (dark) even though the site is light-only.

## 3. Existing Content & Features
- **Header (`~69px`):** `PICT Logo`, `PICT Canteen`, `Search menu...`, `Weekly Menu`, `Cart` (badge), `Sign In`
- **Category Pills:** `Snacks`, `Meals`, `Beverages`, `Breakfast / Snacks`, `Dosa / Uttappa`, `Maggie`, `Sandwiches`, `Paratha / Other`
- **Menu Cards:** Text-only cards showing item name, prep badge (`Instant` or `~X min`), price (`₹X`), and `ADD +` / `Unavailable` / `- qty +` stepper
- **Cart:** `localStorage`-persisted, clear-all button, quantity steppers, `Total to pay`, `Login to Order →` CTA
- **Weekly Menu Modal:** Single notice-board JPEG embedded as a massive inline `data:image/jpeg;base64,...` URI (`WEEKLY MENU 05 OCTOBER TO 11 OCTOBER`)
- **Footer:** `MANAGED BY AP CATERERS` / `PICT Canteen & Mess Services`
- **Backend Data Not Shown in UI:** Opening/closing hours (`07:00:00` – `21:15:00`), `override_status: "FORCE_OPEN"`, `special_items`, `prebooking_windows`, and counter/location (`basecanteen` vs `mealcanteen`)

## 4. Assets Found
- Logo / Favicon / Apple Touch Icon: `https://canteen.pict.edu/pict_logo.jpg`
- PWA Icons: `https://canteen.pict.edu/icon-192.png`, `https://canteen.pict.edu/icon-512.png`
- Weekly Menu Photo: inline base64 JPEG (no static URL)
- Food / Hero Images: None

## 5. Key UX, UI & Data Issues to Fix in the Renovation
1. **Floating `Install App ×` button overlap:** Fixed at `left: 16px; bottom: 84px; z-index: 99999`, directly overlapping the floating cart bar and the `Total to pay` label inside the open cart sheet.
2. **Dirty production menu data & typos:**
   - Dummy `test` item (`Instant · ₹1 · Unavailable`) appears first in `Snacks`.
   - Misplaced/duplicate items: `Cold coffee` & `Nimboo sarbat` in `Snacks` instead of `Beverages`; `Tawa Pulav` (₹65) in `Snacks` vs `Tawa pulav` (₹60) in `Meals`; `Dal Khichadi` and `Veg pulav` in `Snacks`.
   - Imbalanced categories: `Snacks` has 50 items while `Breakfast / Snacks` has only 1 (`Kanda Poha`, overlapping with `Pohe`).
   - Typos & casing: `Cheese chilly tost sendwich`, `Appe( 6)`, `Special TEA`, `Without sugar Tea `, `Uttapa Plain` vs `Cheese Uttappa`.
3. **Outdated Weekly Menu:** Crooked photo of a printed notice (`05 OCTOBER TO 11 OCTOBER`) as inline base64 instead of a structured, filterable schedule table.
4. **Missing Canteen Info:** No visible timings (`07:00 AM – 09:15 PM`), no counter/floor guidance (`Ground floor` / `basecanteen` vs `mealcanteen`), no contact details, no item descriptions or veg/allergen tags.
5. **Responsive Layout Inconsistencies:** Cart opens as a full-width mobile bottom sheet on desktop; `/login` hides the desktop header and renders the mobile bottom nav bar at `1280px`.
6. **Accessibility & SEO:** No `<h1>` on `/`, `user-scalable=no` / `maximum-scale=1.0` blocks pinch-to-zoom, no food imagery or visual hero, and mismatched dark `theme-color` (`#0F0F12`).
