# 05 — UI Fidelity Guide (make the built UI match the prototype)

**Purpose:** Instructions an engineer or AI coding agent can follow to make the implemented ZetaAxis UI look **as close as possible to the attached prototype screenshots**.
**Supersedes:** The colour and layout values in [01 UI/UX and Design System](./01-UI-UX-and-Design-System.md) where they differ. Those were rough estimates; the values here were **measured from the screenshots**.
**Reference images** (in `documentation/reference/`):

| Ref | File | Screen | Source figure |
|---|---|---|---|
| R1 | `ref-01-home.png` | Homepage | F2 |
| R2 | `ref-02-official-store.png` | Official Store | F5 |
| R3 | `ref-03-marketplace.png` | Marketplace | F7 |
| R4 | `ref-04-customer-dashboard.png` | "For You" customer dashboard | F9 |
| R5 | `ref-05-order-tracking.png` | Order tracking | F11 |
| R6 | `ref-06-owner-dashboard.jpg` | Platform Owner dashboard | F14 |

> **Honest limits of "exact".** The references are flattened, compressed, AI-style mock-ups, not design files. Colours and sizes below are measured to roughly ±2 px / ±4 HEX steps. Photos, illustrations and the logo **cannot be recreated from code**; they must be supplied as assets (§9). Hover/focus/mobile states do not exist in the references. Match what is visible; everything else follows [01](./01-UI-UX-and-Design-System.md).

---

## 1. How to work (process)

1. **Fix the viewport.** Compare at **1440 × 900** (all numbers below are normalised to a 1440 px-wide page; the screenshots are 1456–1672 px wide, so scale = 1440 ÷ screenshot width).
2. **Build the shared pieces first** (tokens → header → buttons → cards → chips). Page-level mismatches usually come from these.
3. **Compare each screen against its reference** using one of:
   - **Overlay:** open the reference as an `<img>` at `opacity: .5; position: fixed; inset: 0; width: 1440px; pointer-events: none; z-index: 9999` in DevTools and align the layers.
   - **Side-by-side + pixel diff:** the Playwright script in §10.
4. **Fix in this order:** layout and spacing → typography → colour → radius/shadow → imagery → micro-details.
5. **Stop** when the diff checklist for that screen (§8) passes. Do not invent extra elements.

---

## 2. Measured design tokens (replace the proposals in 01 §3 / §10)

### 2.1 Colour (measured dominant colours)

| Token | HEX | Measured where | Used for |
|---|---|---|---|
| `brand-600` (primary) | **`#5622EA`** | CTA "Start Designing with AI", "All Products" pill | Primary buttons, active tabs, prices |
| `brand-500` | **`#662AEE`** → `#7A4AFA` | "Apply Filters" button, owner sidebar active item | Gradient end, active nav item, chart line |
| `brand-accent` (bright violet) | **`#9212F2`** | Active "Our Store" nav pill, cart badge | Active nav pill (solid), badge |
| `brand-700` | `#4E0AC6` | Darkest gradient stop on "Apply Filters" | Pressed/hover, gradient start |
| `brand-100` | **`#EEE2FE`** | "Home" active pill | Soft active pill, chips |
| `brand-200` | **`#EAD6FE`** / `#F2E2FE` | "Custom Design" category tile | Highlighted tile |
| `lavender-wash` | `#F2F2FA` → `#F6F6FE` | Hero left background | Hero gradient start |
| `blue-wash` | `#E2E6FE` → `#EEF2FE` | Marketplace hero background | Marketplace hero gradient |
| `canvas` | `#FEFEFE` | Page background | Body |
| `surface` | `#FAFAFE` | Cards, category tiles | Card fill (very faint lavender, **not pure white**) |
| `navy-950` | **`#0E122A`** – `#121636` | Store hero, dashboard hero | Dark hero banners |
| `navy-900` | **`#161642`** (sidebar), `#161236` (promo banner) | Owner sidebar, "ZetaAxis Originals" banner | Dark surfaces |
| `navy-800` | **`#1A1A4A`** | Owner "Strategic Overview" strip | Dark strip |
| `navy-band` | `#221E52` – `#261E5E` | Marketplace "How It Works?" band | Mid-navy band |
| `success` | **`#2E9642`** | Completed timeline step check | Success |
| `success-bg` | **`#E2F2EE`** – `#E6F2EE` | "In Production" chip | Success chip background |
| `info-bg` | **`#D2EAFE`** | "In Transit" chip | Info chip background |
| `now-badge` | `#861EEA` | "Now" badge on tracking timeline | Current-step badge |

Still **proposed** (not measurable as flat colours): headline ink `#0E1030`–`#14163A`, body `#3B3D63`, muted `#6B6E8F`, border `#E7E3F5`, danger `#DC2F3F`, warning `#E8860C`, info `#2F6FED`.

### 2.2 Gradients

| Name | Value | Where |
|---|---|---|
| `grad-cta` | `linear-gradient(90deg, #5622EA 0%, #7A3CF4 100%)` | Primary buttons ("Start Designing with AI", "Try Design Studio") |
| `grad-apply` | `linear-gradient(90deg, #4E0AC6 0%, #662AEE 100%)` | "Apply Filters", "Upgrade Now" outline→filled variants |
| `grad-real` | `linear-gradient(90deg, #4C2BEA 0%, #9B3CF5 100%)` (text clip) | The word "Real." in the hero headline, with a 3 px curved underline swoosh in the same gradient |
| `grad-hero-home` | `linear-gradient(100deg, #F6F6FE 0%, #EFE9FE 55%, #7B52F0 100%)` + a diagonal translucent white "shard" | Home hero background behind the model photo |
| `grad-hero-dark` | `linear-gradient(110deg, #0E122A 0%, #161636 55%, #3A1D8F 100%)` | Store / dashboard hero |
| `grad-progress` | `linear-gradient(90deg, #5622EA, #9212F2)` | XP bar, tracking progress line |

### 2.3 Tailwind v4 `@theme` (drop-in)

```css
@theme {
  --color-brand-100:#eee2fe; --color-brand-200:#ead6fe;
  --color-brand-500:#662aee; --color-brand-600:#5622ea; --color-brand-700:#4e0ac6;
  --color-accent:#9212f2;
  --color-canvas:#fefefe; --color-surface:#fafafe;
  --color-wash:#f4f3fd; --color-wash-blue:#e8ecfe;
  --color-navy-950:#0e122a; --color-navy-900:#161642; --color-navy-800:#1a1a4a; --color-navy-band:#241e58;
  --color-ink:#12143a; --color-body:#3b3d63; --color-muted:#6b6e8f; --color-line:#e7e3f5;
  --color-success:#2e9642; --color-success-bg:#e4f2ee; --color-info-bg:#d2eafe;
  --color-danger:#dc2f3f; --color-warning:#e8860c;
  --radius-chip:10px; --radius-btn:12px; --radius-card:18px; --radius-panel:24px;
  --shadow-card:0 2px 14px rgb(70 40 160 / .07);
  --shadow-float:0 12px 32px rgb(70 40 160 / .15);
}
```

### 2.4 Typography (as measured at 1440 px)

| Element | Size / line-height | Weight | Notes (R-ref) |
|---|---|---|---|
| Hero H1 "Your Idea. Designed. Made **Real.**" | **≈ 50 / 52 px** | 800 | Two lines; tight tracking `-0.025em`; ink colour; R1 |
| Hero kicker "Design • Customize • Manufacture • Deliver" | 16 px | 500 | Above H1; R1 |
| Hero paragraph | 17–18 / 27 px | 400–500 | max-width ≈ 470 px; R1 |
| Store/Marketplace page H1 | **≈ 40 / 46 px** | 800 | R2 "ZetaAxis Official Store ✔", R3 |
| Section H2 ("Featured Collections", "All Products", "Trending Now") | **≈ 24–26 px** | 700 | With 20 px violet outline icon to the left |
| Card title (product name) | 14–15 px | 600–700 | R2/R3 |
| Card subtitle | 12–13 px | 400 | muted |
| Price | 17–18 px | 800 | Violet `#5622EA`; **"EGP" in same weight, slightly smaller** (R2: "EGP 620") |
| Nav item | 14 px | 600 | R1 header |
| Button | 14–15 px | 600 | |
| Filter label / option | 13–14 px | 500 / 400 | Counts in parentheses, muted |
| Caption / badge | 11–12 px | 600 | |
| KPI value (owner) | **≈ 26–28 px** | 800 | R6 |

Font: geometric sans. Use **Plus Jakarta Sans** (closest free match). If the real brand font is known, swap `--font-sans` only.

---

## 3. Global layout rules (measured)

- **Page is fluid, not a narrow container.** Content edge padding is **≈ 24–32 px at 1440** (R1 banners start at x≈33; R2 filter sidebar at x≈14–24). Use `mx-auto max-w-[1536px] px-6 lg:px-8`. *Do not* use a 1280 px container (that is what 01 §5 proposed; the references are wider).
- **Vertical rhythm between major sections:** 20–28 px (sections sit close together; the look is dense). Section padding inside hero: ≈ 40 px.
- **Card gap:** 12 px in product grids and banner rows (R1, R2, R3); 16 px in dashboards (R4, R6).
- **Radii:** product cards ≈ 16–18 px; category tiles ≈ 16 px; hero feature banners ≈ 20–24 px; chips/pills fully round; inputs/search fully round (pill); buttons ≈ 12 px (CTA) or fully round ("Add to Cart", nav pills).
- **Shadow:** extremely soft; cards are mostly defined by a **1 px very pale lavender border** plus a faint shadow. No hard drop shadows.
- **Surface colour is `#FAFAFE`** (a hint of lavender) on a `#FEFEFE` page. Pure `#FFF` cards on white look wrong.

---

## 4. Shared components — exact specs

### 4.1 Header (R1–R4) — height **≈ 52 px**, white, bottom hairline, sticky
- Logo: violet "Z" mark (≈ 32 px) + wordmark "ZetaAxis" bold ≈ 22 px, left at x ≈ 48.
- Nav: pills **≈ 30 px tall**, horizontal padding ≈ 14 px, 14 px/600 text, gap ≈ 6 px. Order: *Home · Marketplace ▾ · Design Studio ✦ · Services · Our Store · Shops* (R1). On R1 the **active** page is "Home" = `brand-100` pill with a thin violet underline bar beneath (≈ 2 px); **"Our Store" is always rendered as a solid bright-violet pill** (`#9212F2`, white text) in R1/R2 — treat it as a *highlighted* nav item, separate from the active state. On R3 "Marketplace ▾" is the solid violet pill (active). → Implement: `active` = solid `accent` pill with white text on R2/R3; "Home" active on R1 = soft `brand-100` pill + underline. (Pick one rule, **solid accent pill = active**, and give "Home" the same treatment if matching R2/R3 is preferred.)
- Search: pill input **≈ 313 px × 32 px** (R1) with a 16 px search icon left, placeholder 13 px muted, tiny search icon right; border 1 px `line`, background `surface`. Placeholder text changes per page ("Search products, shops, or services…", "Search products in Our Store…", "Search for products, stores, or designs…").
- Right icons: heart, cart (badge **violet circle ≈ 16 px, white 10 px number**, offset top-right), avatar **≈ 32 px circle** (dark circle with person icon on R1; photo on R4). R4 adds a bell icon between cart and avatar.

### 4.2 Buttons
| Name | Spec |
|---|---|
| **Primary large (CTA)** | Height **46 px**, padding-x 22 px, radius 12 px, `grad-cta`, white 15/600, leading sparkle icon 18 px, trailing arrow 16 px, gap 8 px. Width fits content (R1 ≈ 261 px). |
| **Secondary large ("Shop Now")** | Same height, white fill, 1.5 px `ink`/dark border, radius 12 px, leading bag icon. |
| **Text + play ("How It Works")** | Circle outline play icon 28 px + 15/600 text, no border. |
| **"Add to Cart" (card)** | Full-width, height **≈ 26–30 px**, **fully round**, white fill, 1.5 px `brand-600` border, text 12–13/600 violet, 14 px cart icon left, centred. |
| **Apply Filters** | Full-width in sidebar, height ≈ 40 px, radius 10–12 px, `grad-apply`, white 15/700. |
| **On-dark pill** | White fill, ink text 13/600, radius full, height ≈ 28–32 px, trailing arrow. ("Shop ZetaAxis →", "Explore Shops →", "Shop the Collection →") |
| **Follow** | Height ≈ 22 px, radius full, `#F0EEF9` fill, text 11/600 ink with "+" |
| **Icon (heart on card)** | 20 px outline heart, top-right inside card (12 px inset), no background. |

### 4.3 Product card (R1 trending, R2, R3, R4)
- Width at 1440 for a 5-column grid with sidebar: **≈ 208 px** (R2) / **≈ 211 px** (R3); height ≈ 268 px (R2) / ≈ 322 px with shop badge + rating (R3). Trending (R1): ≈ 160 × 142 (compact: image + price + button only).
- Structure top→bottom: (R3 only) shop badge row (14 px logo + 11 px name) top-left; heart top-right; **image area ≈ 55–60 % of card height**, centred, `object-contain`, product on transparent/neutral background; name (14/700); subtitle (12/400 muted); (R3) price then ★ rating line; price (17/800 violet, "EGP" prefix); full-width outline "Add to Cart".
- Padding **12 px**; internal gaps 4 px; border `1px solid #ECE8F8`; radius 16–18 px; background `surface`.

### 4.4 Category strip (R1) — 6 tiles
Height **≈ 63 px**, equal widths (≈ 212 px), gap 12 px, radius 16 px, fill `surface`, 1 px border. Left: product thumbnail or icon (≈ 44 px). Right: title 14/700 + subtitle 12/400 muted (e.g. "T-Shirts, Hoodies, …"). Last two tiles use **icon-in-circle** treatment: "Custom Design" = `brand-200` fill + pencil icon in violet circle; "Services" = pale-blue fill + gear icon.

### 4.5 Feature banners (R1 "Our Store / Partner Shops / Our Services")
Three equal cards ≈ **457 × 125 px**, radius 20 px, background = dark photo with left-to-right navy gradient overlay (`rgba(14,18,42,.92)` → transparent). Content left: 18 px icon + title (22/700 white), 13 px description (white 85 %), white pill button below.

### 4.6 Filter sidebar (R2, R3) — width **≈ 288 px** (R2) / 260 px (R3)
White panel, radius 16 px, 1 px border. Header row "Filters" 20/800 + "Clear All" violet 13/600 right. Each group: title 15/700 with chevron-up right, divider between groups, options 13–14 px with 16 px square checkbox (radius 4, border 1.5 px muted; checked = `brand-600` fill + white tick), counts muted in parentheses. **Price (EGP)**: dual-handle range, track 4 px (filled part violet gradient, rest `#E7E3F5`), 16 px round thumbs with white centre and violet ring, two boxed inputs "EGP 0 — EGP 2,000" (radius 8, height 32). **Size**: chips 28 × 24 px, radius 6, 1 px border. **Color**: 22 px circles (black, white-with-border, grey, blue, violet, red, conic rainbow). **Apply Filters** button pinned at the bottom.

### 4.7 Status chips (R4, R5)
Height ≈ 22 px, padding-x 10 px, radius full, 11/700. `Delivered` = `#DDF3E4` bg / `#1E7F3A` text; `In Transit` = `#D2EAFE` bg / `#2F6FED` text; `In Production` = `#E4F2EE` bg + 6 px green dot + `#1E7F3A` text; `Now` = solid `#861EEA` bg, white text, radius 6, 11/700.

---

## 5. Screen-by-screen specs

### 5.1 Homepage (R1)
| Zone | Specification |
|---|---|
| Header | 52 px (§4.1) |
| **Hero** | y 52 → 410; **height ≈ 358 px**; full-bleed; `grad-hero-home`. Left text column x 82 → ~560 (≈ 480 px max). Right 55 %: model photo (hoodie, dark, with violet smoke effect) cut out over diagonal violet panel; three white-glass info cards stacked at right of photo (each ≈ 180 × 66 px, radius 14, white 70 % + blur, icon in violet circle, title 14/700, text 12/400); a vertical strip of three product thumbnails (hoodie, tee, cap) at far right (each ≈ 94 × 94 px, radius 14, soft grey bg). |
| Hero text stack | kicker → 14 px gap → H1 (2 lines) → 16 px → paragraph (3 lines) → 22 px → CTA row (gap 16 px) → 20 px → trust row of 4 items (icon 18 px + 13/600 text, gap 28 px) |
| **Category strip** | 12 px below hero; §4.4 |
| **Channel banners** | 22 px below strip; §4.5 |
| **Trending Now** | Left rail (≈ 230 px): 🔥 icon 28 px (orange-red), "Trending Now" 26/800, 2-line muted paragraph; then 6 compact product cards (§4.3), then "View All →" right, 13/600 ink with arrow |

Exact copy: *"Design • Customize • Manufacture • Deliver"*, *"Your Idea. Designed. Made Real."*, *"Create custom products with AI, shop unique designs from our store and partner shops, or bring your own idea to life with our manufacturing services."*, CTAs *"Start Designing with AI →"*, *"Shop Now"*, *"How It Works"*, trust row *"Custom & Ready Products · Verified Shops · Production to Delivery · Secure Payment"*, glass cards *"AI Design — Turn your idea into a design in seconds."*, *"Manufacturing — We produce it with trusted partners."*, *"Delivery — Get it to your doorstep."*

### 5.2 Official Store (R2)
| Zone | Specification |
|---|---|
| Hero | **≈ 284 px tall**, `grad-hero-dark`; breadcrumb (13 px white 80 %) → H1 40/800 white + blue verified badge 28 px → paragraph 17 px white 85 % (max ≈ 560 px) → 4 trust items (icon 28 px in outline circle + 2-line 12/600 white text, separated by 1 px vertical dividers). Right: product still-life (hoodie, cap, tee, bottle, tote) with a **neon "Z" outline glow** (violet/white) top-right. |
| Category tabs | 107 px tall band under hero, white; 8 items + first selected as a **filled violet rounded pill "All Products (328)"** (≈ 154 × 58 px, radius 16); others: 24 px outline icon above 13/600 label and 12 px muted count; one item ("Bags") shows a faint hover outline (ignore). |
| Layout | Sidebar 288 px + 24 px gap + content ≈ 1101 px; page padding ≈ 14–24 px |
| Promo banner | **≈ 178 px tall**, radius 20, navy photo of hoodie chest logo; left content: "ZA" logo 56 px, title 28/800 white "ZetaAxis Originals", subtitle 18/600 white, white pill "Shop the Collection →" |
| Featured Collections | Title row with layers icon, "View All Collections →" violet right; 5 cards **≈ 196 × 185 px**, radius 18, image fills card, bottom-left white translucent label block (title 14/700 ink + subtitle 12 muted) with blur; card tints: neutral grey, purple, light grey, lavender, deep violet |
| All Products | Title row with shirt icon; "Sort by: **Newest** ⌄" as bordered pill (height 36 px) right; grid 5 × N, gap 12 px, cards §4.3 |

### 5.3 Marketplace (R3)
Hero **≈ 276 px** with `grad-hero` blue-lavender wash (`#E2E6FE → #F5F3FF`), left: H1 40/800 ink with "Multiple Stores" in violet gradient, paragraph, two buttons (**"Explore Stores ⌄"** solid violet 46 px; **"How It Works"** outline with play). Right: white glass checklist card (≈ 250 × 200, 4 rows with violet check circles) + illustration: branded delivery van, cardboard boxes marked "ZA", skyline of Cairo Tower and pyramids, glowing map pin and violet neon arc. Trust strip (≈ 75 px): 5 equal items with 36 px violet icon + 2-line (14/700 + 12/400 muted), separated by 1 px dividers, rounded card with soft shadow. Sidebar 260 px; tabs row "All Products (9,430) | Stores (320) | Collections (112)" — selected = solid violet pill, others white pill with border (height ≈ 36 px); Featured Stores: 5 chips (≈ 214 × 77 px, radius 16) with circular logos (violet "ZA" on black, "CH" lavender, nile tan, "A" dark, "P" violet), name 14/700, tagline 12 muted, ★ 4.9 (2.4K) row, round arrow button (28 px) at right. Product grid 5 across; "How It Works?" band **≈ 101 px**, `navy-band` rounded 20 px with 4 steps (outline icons in white, "1 Explore" etc., violet arrows between).

### 5.4 Customer dashboard "For You" (R4)
3-column grid at 1440: **left 244 px · centre ≈ 842 px · right 304 px**, gaps 14 px. Header as §4.1 + bell. Left card: avatar 88 px with violet camera badge, name 20/800, "ZetaAxis Member" gradient pill; menu rows 44 px high (icon 20 px + 15/600 label), **active row = solid violet gradient rounded 12 px, white**; count badges: violet circle (24) and (5); divider; second group; **ZetaAxis Plus** card at bottom (lavender panel, crown icon, outline "Upgrade Now →" button). Centre: "For You" hero (**≈ 186 px**, navy with violet light shards, user photo right, sparkle icon + 36/800 title where "You" is light-blue `#7FD6FF`), chip row (All for You = solid violet), sections with 20/800 titles and subtitle muted, product cards ≈ 152 px wide with carousel arrow (36 px white circle with shadow) at the right edge; two side-by-side mini carousels; "Shops Matching Your Style" (4 shop mini-cards + "Follow") next to a lavender **"Create Your Own Design"** promo card with hoodie render. Right rail: "My ZetaAxis" card (level badge hexagon, "Level 3", "Creator" chip, XP bar gradient 8 px high, "1,250 / 2,000 XP"), "My Interests" chips (lavender, removable ×, dashed "+ Add Interest"), "My Recent Orders" list with 44 px thumbnails and status chips, **dark coupon card** (`#060E2E`) with gift-box art, "10% OFF" 32/800 white, dashed-border code pill "Use Code: FORYOU10" + copy icon.

### 5.5 Order tracking (R5)
Header here is **different** (Shop · Customize · **Orders** (active soft pill) · Support; bell with violet dot; avatar "A" + "Anas S." + chevron). Background: soft lavender gradient with faint cloud shapes. Left column **338 px**: "← Back to Orders"; order card (hoodie thumbnail 96 px, "Order #ZX-10428" 16/800, product, "Size: L | Color: Black / Qty: 1"); **Order Progress** card: vertical timeline, line 3 px, 28 px circles (done = `success` filled + white tick; current = white fill + 4 px violet ring + glow; upcoming = grey ring), step title 15/700, timestamp 12 muted, description 12.5/400; "Now" badge right of current step. Main: title **"Your Creation's Journey"** 36/800 with "Journey" in violet gradient and a violet swoosh under the subtitle; "● In Production" chip top-right; **illustrated horizontal track** (laptop → heat press → clipboard check → delivery truck → house with a "Delivered to Your Home" pin card) over a curved road; progress line from first node to the current node in violet with green checks on done nodes. Row below: **Live Update** card (≈ 540 × 320, dark photo of print press, "Live Update" chip, "Quality Check" 28/800 white + 14 px description) · right stack: **Estimated Delivery** card (calendar icon in lavender square, "Nov 14, 2026" 24/800, "2 Days Left" lavender pill) and **Live Tracking** card (map with violet route, truck and house markers, "Cairo, Egypt" flag chip). Bottom row: four action tiles (**≈ 73 px tall**, radius 16): Order Details · Product Preview · Contact Support · Request Change (icon in 40 px lavender circle + 15/700 label).

### 5.6 Owner dashboard (R6)
Sidebar **208 px**, `#161642`, logo top, grouped sections (group title 14/700 white 85 %; items 13/500 with 18 px icons, item height 28 px, gap 4 px; **active = solid `#7A4AFA` rounded 10 px**), user card pinned bottom (avatar circle "ZA", name 13/700, role 11 muted, cog). Top bar: title "Platform Owner Dashboard" 24/800 + subtitle 13 muted; search pill (≈ 360 px), bell with red-violet badge "3", help, avatar; date-range select "Last 30 Days ⌄" below right. **KPI row:** 6 cards, each **≈ 211 × 114 px**, radius 16, 24 px violet icon, label 13 muted, value 26/800, delta 12/700 green with ▲. Widget grid below (16 px gaps): Revenue & Orders area chart (violet gradient fill + blue fill, dual axis, dashed grid, legend dots top-right), Marketplace Health donut (**92 %**, ring 14 px, gradient violet), Ecosystem at a Glance list; second row: Egypt map card (violet-filled silhouette with pins + governorate bars), Top Performing Categories (violet progress bars, 6 px high), **AI Insights** card with lavender gradient background and sparkle header, Alerts & Action Items (coloured 8 px dots red/orange/orange/green, red count badge "3"); Quick Actions: 6 white pill buttons with violet icons; bottom **Strategic Overview** dark strip (`#1A1A4A`, radius 20, ≈ 100 px) with target icon, four KPI blocks (values in **green `#4ADE80`-style** for growth/retention, white for others) and a Q4 milestones checklist with checkboxes and a faint neon "Z" watermark right.

---

## 6. Iconography and imagery rules
- Icons: **outline, 1.75 px stroke, rounded caps/joins**, violet (`#5622EA`) in content, ink in nav, white on dark. Use `lucide-react`. Sparkle (`Sparkles`) = anything AI. Sizes: 16 (inline), 20 (nav/list), 24 (KPI/feature), 28–40 (trust/feature circles).
- Product photography: centred product, neutral light-grey or transparent background, soft contact shadow, **consistent 1:1 crop**.
- Brand marks on products: stylised "Z" / "ZA" in violet-white.
- Dark hero photography always carries a **violet rim-light** and a navy left gradient so text stays legible.

---

## 7. Interaction details to add (not in the references, keep subtle)
Card hover: translate-y −2 px + `shadow-float`, 180 ms. Button hover: gradient brightness +6 %. Nav pill hover: `brand-100` background. Focus-visible: 2 px `brand-600` ring, 2 px offset. Skeletons use `#F0EEF9` → `#F8F7FD` shimmer. Respect `prefers-reduced-motion`.

---

## 8. Per-screen acceptance checklist (tick before moving on)

**Global:** [ ] page bg `#FEFEFE`, cards `#FAFAFE` · [ ] Plus Jakarta Sans loaded · [ ] header 52 px, pill nav, pill search, badge on cart · [ ] radii 16–18 on cards, full on pills · [ ] borders 1 px `#ECE8F8`.

**R1 Home:** [ ] hero 358 px tall · [ ] H1 ≈ 50 px two lines with gradient "Real." + swoosh · [ ] CTA 46 px gradient, outlined "Shop Now", play link · [ ] 4-item trust row · [ ] three glass cards + 3 thumbnails · [ ] 6 category tiles (Custom Design highlighted) · [ ] three dark channel banners 125 px · [ ] Trending row with left intro column + 6 compact cards + "View All →".

**R2 Store:** [ ] 284 px dark hero with verified badge and 4 trust items · [ ] tab row with filled "All Products (328)" pill · [ ] 288 px filter sidebar with all 5 groups + Apply · [ ] "ZetaAxis Originals" banner · [ ] 5 collection cards with glass labels · [ ] 5-column product grid, "Sort by: Newest".

**R3 Marketplace:** [ ] blue-lavender hero with glass checklist + van illustration · [ ] 5-item trust strip · [ ] filters incl. Store search + Rating · [ ] pill tabs · [ ] Featured Stores chips with ratings · [ ] product cards with shop badge + ★ · [ ] navy "How It Works?" band.

**R4 Dashboard:** [ ] 3-column grid 244 / 842 / 304 · [ ] active row gradient · [ ] "For You" hero with light-blue "You" · [ ] carousel arrows · [ ] level/XP card · [ ] interest chips · [ ] coupon card with dashed code pill.

**R5 Tracking:** [ ] alternate header · [ ] 338 px left column with vertical timeline (done/current/upcoming styles) · [ ] journey illustration with progress line · [ ] Live Update card, ETA card, map card · [ ] 4 action tiles.

**R6 Owner:** [ ] 208 px dark sidebar with 4 groups · [ ] 6 KPI cards 114 px · [ ] area chart, donut (92 %), map, bars · [ ] alert dots · [ ] quick action pills · [ ] dark Strategic Overview strip.

---

## 9. Assets you must supply (cannot be coded)

| Asset | Used in | How to get it |
|---|---|---|
| Logo (SVG) — italic "Z" mark + wordmark | All headers | From brand files; else vectorise from R1 |
| Hero model photo (hoodie, violet smoke) | R1 hero, R4 "For You" hero | Regenerate/commission; the screenshot crop is too low-res |
| Product photos (hoodie, tee, cap, bottle, tote, mug, headphones, desk mat…) | Cards | Photograph; upload to Google Drive ([04 §8](./04-MVP-Implementation-Plan.md)) |
| Illustrations: journey track (laptop, press, clipboard, truck, house), delivery van + Cairo skyline | R5, R3 | Illustrator/AI-generated SVG or PNG @2x |
| Banner photos (embroidery machine, clothes rack, chest logo) | R1, R2 | Stock/own photography |
| Map artwork (Egypt silhouette, route map) | R6, R5 | SVG map + a map library later |

To crop **temporary placeholders** straight from the references (not for production):
```bash
python3 - <<'E'
from PIL import Image
im = Image.open("documentation/reference/ref-01-home.png")
s = im.width / 1456
im.crop((int(760*s), int(56*s), int(1320*s), int(418*s))).save("public/placeholder-hero.png")
E
```

---

## 10. Visual regression script (Playwright)

```ts
// e2e/visual.spec.ts — compare each route with its reference at 1440×900
import { test, expect } from "@playwright/test";

const screens = [
  { name: "home", url: "/", ref: "documentation/reference/ref-01-home.png" },
  { name: "store", url: "/store", ref: "documentation/reference/ref-02-official-store.png" },
];

for (const s of screens) {
  test(`visual ${s.name}`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(s.url, { waitUntil: "networkidle" });
    await page.screenshot({ path: `e2e/__shots__/${s.name}.png`, fullPage: true });
    // Open both images side by side for human review; pixel-exact diffing against a
    // generated mock-up is not meaningful (photos differ), so review layout, spacing and colour.
  });
}
```
Use this together with the overlay technique in §1 — judge **layout, spacing, type and colour**, not photo content.

---

## 11. Common mistakes to avoid
1. Using pure white cards and grey borders (reference cards are faint lavender with pale-lavender borders).
2. A centred 1280 px container (reference is nearly full-width with 24–32 px padding).
3. Large drop shadows and heavy borders; the reference is airy and soft.
4. Blue-ish primary (`#2563EB`) or generic indigo; the primary is a **red-shifted violet** (`#5622EA`) with a magenta-violet accent (`#9212F2`).
5. Square-ish buttons: "Add to Cart", search, nav items and chips are **pills**.
6. Forgetting the small details: cart badge, verified tick, count in parentheses, "EGP" prefix, sparkle on "Design Studio", arrows on CTAs, heart on every card.
7. Letting product images fill the card edge to edge; they sit inside padding on a neutral background.
8. Mixing currencies: use **EGP** everywhere (R1 shows `$` — treat as a mock-up error unless confirmed).

---

## 12. What is still ambiguous
- Exact brand font and brand colours (measured, not specified).
- Which nav item is "active" vs "highlighted" (R1 vs R2 differ — §4.1 gives a rule).
- Mobile/tablet appearance: not in the references; derive from [01 §6](./01-UI-UX-and-Design-System.md).
- Product detail, cart, checkout, login and footer: no reference exists; use the components above.
