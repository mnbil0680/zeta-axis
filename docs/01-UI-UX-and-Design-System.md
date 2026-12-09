# 01 — UI/UX and Design System

**Platform:** ZetaAxis (custom-product, store, marketplace and manufacturing platform for the Egyptian market)
**Source:** `prototype_of_page_design.docx` (8 headed sections, 19 embedded images — 6 UI screenshots and 13 workflow diagrams)
**Companion documents:** [02 Pages and Components](./02-Pages-and-Components.md) · [03 Features and MVP Prioritization](./03-Features-and-MVP-Prioritization.md) · [04 MVP Implementation Plan](./04-MVP-Implementation-Plan.md)

---

## 0. How to read this documentation set

Every statement is tagged so it can be traced:

| Tag | Meaning |
|---|---|
| **[Source]** | Directly visible in, or stated by, the attached document. |
| **[Interpretation]** | A reasonable reading of the source; flagged because the source does not say it outright. |
| **[Recommendation]** | A proposal by the authors of this documentation. Not a requirement. |
| **[Open Question]** | Information missing from the source; needs a product-owner decision. |

### 0.1 Figure index (used throughout all four documents)

The document contains no running text beyond eight section headings, so the images carry all the requirements. They are referred to as **F1–F19**, in document order.

| ID | Document section | Type | What it shows |
|---|---|---|---|
| F1 | 1. Overall platform workflow | Flowchart | Start → Homepage → six top-level user actions → unified cart → checkout → payment → confirmation → tracking → delivered |
| F2 | 1. (under "Home page") | **UI screenshot** | ZetaAxis Homepage (desktop) |
| F3 | 1. (under "Home page") | Flowchart | Product-led journey: explore → select → customize → AI-assisted design → preview → "satisfied?" loop → purchase → delivery |
| F4 | 2. Customer workflow — Homepage | Flowchart | Navigation fan-out from Homepage to Search, Marketplace, Our Store, Design Studio, Shops, My Account, Services |
| F5 | 3. Official Store workflow | **UI screenshot** | "ZetaAxis Official Store" listing page with filters |
| F6 | 3. Official Store workflow | Flowchart | Browse → filter → sort → product details → availability → optional customization → cart → checkout |
| F7 | 4. Marketplace workflow | **UI screenshot** | Multi-store Marketplace page |
| F8 | 4. Marketplace workflow | Flowchart | Browse products / collections / shops → unified cart → group by shop → unified checkout → fulfilment |
| F9 | 5. Personalized customer dashboard | **UI screenshot** | "For You" customer dashboard |
| F10 | 5. Personalized customer dashboard | Flowchart | Dashboard sections and their sub-flows |
| F11 | 6. Order tracking — Your Creation's Journey | **UI screenshot** | Order tracking page |
| F12 | 6. Order tracking | Flowchart | Order tracking actions and status lifecycle incl. quality-fail rework loop |
| F13 | 7. Platform Owner Dashboard workflow | Flowchart (**very low resolution**) | Owner dashboard information architecture |
| F14 | 7. Platform Owner Dashboard workflow | **UI screenshot** | Platform Owner Dashboard |
| F15 | 8. Role-Based Workflow Architecture | Flowchart | Seven roles all converging on an Order Management System |
| F16 | 8. | Flowchart | Owner ↔ Manufacturer ↔ Customer message exchange |
| F17 | 8. | Flowchart | Customer activity → preference profile → personalized recommendations |
| F18 | 8. | Flowchart | Brand/Shop Portal and Manufacturer Portal |
| F19 | 8. | Flowchart | Consolidated sitemap incl. Shop Dashboard and Owner Dashboard |

> **[Interpretation]** F3 sits between the "Home page" label and heading 2, so it is treated as part of the overall workflow in section 1. The stray words "Owner", "Drafts" and "Workflows" in the file are treated as editing residue, not requirements.

### 0.2 Important scope observation

**[Source]** The attachment describes a **very large** commerce ecosystem: a customer storefront, a multi-vendor marketplace, an AI design studio, manufacturing services, seven user roles, live delivery tracking and an owner analytics console.

**[Recommendation]** Because the technical constraint is Google Sheets + Google Drive (not a transactional database), the documentation separates *what the prototype shows* from *what the first release should build*. See [03](./03-Features-and-MVP-Prioritization.md) for the MVP boundary. The design system below is written for the **whole** product so that early pages do not need re-skinning later, but components are ordered by MVP relevance in [02](./02-Pages-and-Components.md).

> **Material limitation:** The screenshots are **mock-ups (appear AI-generated / illustrative)**, only at **desktop width**. No mobile, tablet, dialog, error, empty, hover or focus states are shown. Everything in those categories below is a **[Recommendation]**.

---

## 1. Visual identity and design direction

### 1.1 What is visible **[Source: F2, F5, F7, F9, F11, F14]**

- **Brand mark:** a stylised italic "Z" (violet/indigo, two-tone) followed by the wordmark "ZetaAxis" in a bold geometric sans-serif. On product mock-ups the mark appears as "Z" or "ZA".
- **Tagline / hero copy:** "Design • Customize • Manufacture • Deliver" and "Your Idea. Designed. Made *Real.*" (the word *Real.* uses a violet→indigo gradient with an underline swoosh).
- **Overall mood:** modern, tech-forward, youthful streetwear/creator brand. Light lavender-white canvases for browsing pages, **deep navy-indigo** for hero banners, the owner-dashboard sidebar and the "Strategic Overview" strip.
- **Dominant colour:** electric violet used for primary buttons, active navigation pills, prices, links, badges, progress bars and charts.
- **Surfaces:** white cards with large rounded corners, very soft shadows, pale lavender borders; glassmorphism-style translucent info cards over hero imagery (F2 "AI Design / Manufacturing / Delivery").
- **Imagery:** studio-lit product photography on neutral backgrounds; dark, purple-lit lifestyle photography for banners; isometric/illustrated assets in the tracking journey (F11: laptop, heat press, clipboard, truck, house).
- **Iconography:** single-weight outline icons (rounded line caps) in violet or navy; sparkle icon marks anything AI-related.
- **Locale cues:** currency **EGP**; "Delivery across Egypt"; Cairo map; an Arabic-lettered tote ("مصر / EGYPT") and the owner-dashboard insight "High interest in Arabic & cultural designs".

### 1.2 Inconsistencies observed between screenshots **[Source]**

| # | Observation | Where | Impact |
|---|---|---|---|
| 1 | Prices on the home page are in **$** (e.g. $28.00) but all other pages use **EGP**. | F2 vs F5/F7/F9 | Confirm currency; documentation assumes EGP only. |
| 2 | Top navigation differs: *Home · Marketplace ▾ · Design Studio ✦ · Services · Our Store · Shops* (F2, F5, F7, F9) vs *Shop · Customize · Orders · Support* (F11). | | Treat F11 as a different/simplified "logged-in order" header; unify in implementation. |
| 3 | The Owner Dashboard uses a **left sidebar** layout; customer pages use a **top bar**. | F14 vs others | Two layout shells required. |
| 4 | Order numbers use `#ZA-10458` (F9) and `#ZX-10428` (F11). | | Confirm order-ID format. |
| 5 | Dates mix Oct 2026 (F9, F14) and Nov 2026 (F11). | | Mock data only; no requirement. |
| 6 | Footer, cookie banner, login/sign-up, cart, checkout, product-details and design-studio screens are **not shown**. | | Must be designed from the pattern language below. |

### 1.3 Design direction statement **[Recommendation]**

> *"Confident, creator-friendly, and calm."* Dark indigo and violet provide energy and brand recall; generous white space and soft cards keep dense catalogue screens readable. The product photo is always the hero of a card; violet is reserved for **action and price**.

---

## 2. Design principles and UX objectives **[Recommendation, derived from F1–F19]**

| Principle | What it means in this product | Evidence |
|---|---|---|
| **Idea-to-doorstep clarity** | Every screen reinforces the Design → Customize → Manufacture → Deliver narrative and shows the next step. | F2 hero, F11 journey strip |
| **One cart, many sources** | Users never think about whether an item is "official", "partner" or "custom"; one cart, one checkout. | F1, F8 ("Unified Cart / Unified Checkout") |
| **Trust signals near decisions** | Verified shops, secure payment, delivery promise, ratings appear beside CTAs. | F2 trust row, F7 trust strip |
| **Progressive disclosure** | Filters collapse; dashboards use "View all →" links to reveal depth. | F5/F7 filter groups, F9 |
| **Status transparency** | Orders always show *where*, *what next*, *when*. | F11, F12 |
| **Personal relevance** | Recommendations, favourites and recent items are first-class. | F9, F17 |
| **Mobile-first reality** | Primary audience (Egypt e-commerce) is predominantly mobile; the mock-ups are desktop-only, so mobile layouts must be designed deliberately. | **[Open Question]** |

**UX objectives (measurable) [Recommendation]**

1. A first-time visitor reaches a product detail page in ≤ 2 clicks from the homepage.
2. Product listing LCP ≤ 2.5 s on a mid-range mobile over 4G (important with Drive-hosted images; see [04 §11](./04-MVP-Implementation-Plan.md)).
3. Order submission in ≤ 3 steps (Cart → Details → Confirm) for guests.
4. Any order status is findable from the confirmation message alone.

---

## 3. Colour palette

### 3.1 Sampled from the screenshots **[Source — approximate; mock-ups are raster images compressed by Word]**

| Role | HEX (sampled) | Where it appears |
|---|---|---|
| Primary violet (buttons/badges/prices) | `#672BEF` – `#7B4AFB` | "Apply Filters" button, active sidebar item, price text |
| Active pill / soft violet surface | `#EDE1FD` | Active nav "Home" pill, selected tiles |
| Lavender tile / accent card | `#DCBBFD` | "Custom Design" category tile |
| Hero lavender wash | `#F7F6FD` | Hero backgrounds |
| Page canvas | `#FCFCFD` – `#FEFEFE` | Page background |
| Deep navy (hero & sidebar) | `#121940` – `#18173F` | Official Store hero, owner sidebar, strategic strip |

### 3.2 Proposed tokens **[Recommendation]**

Final values must be confirmed by a designer from a brand source file; the screenshots are not a reliable colour source.

| Token | HEX | Usage |
|---|---|---|
| `--color-brand-50` | `#F5F0FF` | Tinted backgrounds |
| `--color-brand-100` | `#EDE1FD` | Active pill, chips |
| `--color-brand-200` | `#DCBBFD` | Accent tile, borders on hover |
| `--color-brand-500` | `#7B4AFB` | Secondary violet, gradients, charts |
| `--color-brand-600` | `#6A2FF0` | **Primary** (buttons, links, price) |
| `--color-brand-700` | `#5521C9` | Hover/pressed |
| `--color-ink-950` | `#0E1030` | Headline text |
| `--color-ink-900` | `#17153C` | Dark surfaces (sidebar) |
| `--color-ink-700` | `#3B3D63` | Body text |
| `--color-ink-500` | `#6B6E8F` | Secondary text, captions |
| `--color-line` | `#E7E3F5` | Borders/dividers |
| `--color-canvas` | `#FCFCFD` | Page background |
| `--color-surface` | `#FFFFFF` | Cards |
| `--color-success` / `-bg` | `#1E9E57` / `#E4F6EC` | Delivered, completed steps, positive deltas |
| `--color-info` / `-bg` | `#2F6FED` / `#E6EEFE` | In transit, orders line in charts |
| `--color-warning` / `-bg` | `#E8860C` / `#FFF1DC` | Delayed, pending |
| `--color-danger` / `-bg` | `#DC2F3F` / `#FDE7EA` | Alerts badge, errors, out-of-stock |

**Gradients [Source, F2/F9/F5]:** violet→indigo diagonal (CTA "Start Designing with AI", "Try Design Studio", level progress bar); navy→violet hero overlays with a diagonal light "shard" shape.

**Contrast check [Recommendation]:** white text on `--color-brand-600` ≈ 5.6:1 (passes AA for normal text). Do **not** use brand-500 text on lavender surfaces for body copy.

**Product swatches [Source, F5]:** black, white, grey, blue, violet, red and a multicolour "any" swatch — driven by data (see [04 §7](./04-MVP-Implementation-Plan.md)).

---

## 4. Typography

### 4.1 Visible **[Source]**
Geometric humanist sans-serif, bold/extra-bold for headings (hero H1 ≈ 56–64 px equivalent at 1672 px width), semibold for navigation and buttons, regular for body. Price figures are bold in violet; "EGP" is smaller and lighter than the number. The exact typeface cannot be identified from the images. **[Open Question]**

### 4.2 Proposed **[Recommendation]**

| Concern | Choice |
|---|---|
| Latin | **Plus Jakarta Sans** (closest free match to the geometric look) via `next/font/google` |
| Arabic | **IBM Plex Sans Arabic** or **Noto Sans Arabic** as a paired fallback — *needed only if Arabic UI/content is confirmed* **[Open Question]** |
| Monospace (order IDs, codes) | `ui-monospace` system stack |

| Style | Size / line-height (desktop → mobile) | Weight | Use |
|---|---|---|---|
| Display | 60/64 → 36/40 | 800 | Hero H1 |
| H1 | 40/48 → 30/36 | 800 | Page titles ("Official Store", "Your Creation's Journey") |
| H2 | 28/36 → 22/28 | 700 | Section titles ("Featured Collections", "Trending Now") |
| H3 | 20/28 | 700 | Card group titles |
| Body L | 18/28 | 500 | Hero sub-copy |
| Body | 16/24 | 400/500 | Default |
| Body S | 14/20 | 400/500 | Product subtitle, filters |
| Caption | 12/16 | 500 | Counts "(120)", dates, badges |
| Price | 18/24 | 800 | Violet price; "EGP" at 12–13 px |
| Button | 14–16/20 | 600 | CTAs |

Headings use tight letter-spacing (−0.02em). Body text never below 14 px on mobile.

---

## 5. Spacing, sizing, layout and grid **[Recommendation unless noted]**

**Spacing scale (4 px base):** 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96.

**Container:** max-width **1280 px** (content), 24 px side padding ≥ md, 16 px on mobile. Hero sections bleed full-width with inner container.

**Layout patterns visible in the source**

| Pattern | Source | Structure |
|---|---|---|
| Storefront shell | F2/F5/F7 | Sticky top header → hero → category strip → content |
| Listing with sidebar | F5, F7 | 260 px filter column + fluid product grid; **5 product cards per row** at ~1180–1540 px width |
| Dashboard 3-column | F9 | 240 px left nav · fluid centre · 300 px right rail |
| Order tracking 2-column | F11 | 320 px left (order summary + vertical timeline) · fluid right (journey, live update, ETA, map, action tiles) |
| Admin shell | F14 | 240 px dark sidebar + top bar + KPI row (6 cards) + 3-column widget grid + bottom strategy strip |

**Grid:** 12 columns, 24 px gutters (desktop); 4 columns/16 px (mobile). Product grid: 2 cols (<640 px), 3 (≥768), 4 (≥1024), 5 (≥1280 with filters).

**Radii / shadows / borders [Source: visibly large radii; values proposed]**

| Token | Value | Use |
|---|---|---|
| `radius-sm` | 8 px | Inputs, chips |
| `radius-md` | 12 px | Buttons (pill-ish) |
| `radius-lg` | 20 px | Cards |
| `radius-xl` | 28 px | Hero panels, banners |
| `radius-full` | 9999 px | Nav pills, badges, avatars, "Add to Cart" |
| `shadow-card` | `0 4px 20px rgba(60,30,140,.08)` | Resting card |
| `shadow-float` | `0 12px 32px rgba(60,30,140,.16)` | Hover/popovers |
| `shadow-glow` | `0 0 24px rgba(123,74,251,.35)` | Active "Now" step, focus on AI CTA |
| `border` | `1px solid var(--color-line)` | Cards, inputs |

---

## 6. Responsive breakpoints and behaviour **[Recommendation — no responsive views exist in the source]**

| Name | Min width | Layout behaviour |
|---|---|---|
| `base` | 0 | Single column; header collapses to logo + search icon + cart + menu button |
| `sm` | 640 | 2-column grids |
| `md` | 768 | 3-column grids; filters in a bottom-sheet drawer |
| `lg` | 1024 | Inline top nav; sidebar filters visible; dashboards 2-column |
| `xl` | 1280 | Full desktop as in mock-ups (5-col grid, 3-col dashboard) |

Rules:
- Filter sidebar (F5/F7) → **"Filters" button opening a full-height drawer** below `lg`.
- Category strip (F2/F5) → horizontal scroll-snap row.
- Dashboard left nav (F9) → bottom tab bar or collapsible drawer below `lg`; right rail stacks below main content.
- Tracking page (F11): vertical timeline first, journey illustration hidden below `md`.
- Owner dashboard (F14) is **desktop/tablet-first**; below `lg` show a read-only compact KPI view.
- Header search is a full-width overlay on mobile.

---

## 7. UI patterns and component styling

Each pattern lists what is **visible** and what is **proposed**. Component APIs are in [02](./02-Pages-and-Components.md).

### 7.1 Buttons
| Variant | Visible in | Style |
|---|---|---|
| Primary (filled) | "Start Designing with AI →", "Apply Filters", "Try Design Studio →", "Upgrade Now" | Violet gradient fill, white text, `radius-md`, trailing arrow icon, leading ✦ sparkle for AI |
| Secondary (outline) | "Shop Now", "Add to Cart" | White fill, 1 px violet/ink border; "Add to Cart" has a cart icon, pill shaped, full card width |
| Ghost / text link | "View All →", "Clear All", "Edit" | Violet text, no background |
| On-dark (white) | "Shop ZetaAxis →", "Explore Shops →", "Shop the Collection →" | White pill, dark text |
| Icon button | Heart, bell, help, cart (with count badge) | 40 px circle; cart badge violet with white number |
| Follow toggle | "+ Follow" on shop chips (F9) | Small grey pill → *(proposed)* violet when following |
| Copy code | "Use Code: FOR YOU10" with copy icon (F9) | Dashed-border white pill on dark card |

States **[Recommendation]**: hover → one shade darker + `shadow-float`; focus-visible → 2 px `brand-600` ring with 2 px offset; active → scale .98; disabled → 50 % opacity, `cursor-not-allowed`; loading → spinner replaces icon, label retained, `aria-busy`.

### 7.2 Navigation **[Source: F2/F5/F7/F9]**
Sticky white header: logo · pill nav (*Home, Marketplace ▾, Design Studio ✦, Services, Our Store, Shops*) · wide rounded search ("Search products, shops, or services…" — placeholder adapts per page, e.g. "Search products in Our Store…") · heart · cart with count badge · avatar (F9 adds bell). Active route = filled pill (soft violet for Home/Marketplace states, **solid violet** for "Our Store" in F2/F5 — treat as the same "active" style). Marketplace has a dropdown chevron (**[Open Question]** — contents not shown).

Breadcrumb on inner pages ("Home › Our Store") in F5.

Dark admin sidebar **[F14]**: grouped sections (*Ecosystem Management, Operations, Business & Growth, Platform Control*) with outline icons; active item = violet rounded block; user card at bottom (avatar "ZA", "Anas Sayed – Platform Owner", settings cog).

### 7.3 Cards
- **Product card** (F2, F5, F7, F9): rounded white card; heart (top-right); optional shop badge (top-left, F7); image on neutral bg; name (semibold), subtitle (grey: material/size), price (violet), optional rating ★ + count, full-width outline "Add to Cart".
- **Category tile** (F2): icon/thumbnail + title + 2-word subtitle; "Custom Design" tile highlighted violet.
- **Feature banner** (F2 "Our Store / Partner Shops / Our Services"): dark photo card, title, one-line description, white pill CTA.
- **Collection card** (F5): image with gradient overlay, title + subtitle at bottom.
- **Store chip** (F7): circular logo, name, tagline, ★ rating (count), circular arrow button; verified tick on official.
- **KPI card** (F14): icon, label, big number, green delta with arrow.
- **Info/glass card** (F2): translucent white, blur, icon + title + description.
- **Order mini-card** (F9, F11): thumbnail, order number, status chip, date.

### 7.4 Inputs and forms **[Source: filters only]**
Visible: checkbox lists with counts, dual-handle **price range slider** with two numeric "EGP" boxes, size toggle chips (XS–XXL), colour swatches, store search box, star-rating filter rows, "Sort by" select. Checked checkbox = violet fill with white tick.
**[Recommendation]** for unseen forms (checkout, service request, profile): 48 px tall inputs, `radius-sm`, floating or top-aligned labels, helper text below, inline validation message in `danger`, required marker, `autocomplete` attributes, Egyptian mobile-number masking (`01X XXXX XXXX`) **[Open Question: phone format/country scope]**.

### 7.5 Status chips and progress
Delivered = green on pale green; In Transit = blue on pale blue; In Production = green dot + pale-green pill (F11 header); "Now" = solid violet mini-badge; alert count = red circle. Timeline: completed = green check circle with green connector; current = violet ring with glow; upcoming = grey ring with grey connector. Horizontal journey (F11) mirrors the vertical one.

### 7.6 Dialogs, toasts, empty/loading/error **[Recommendation — none visible]**
- **Dialogs** (quick view, confirm remove, size guide): centred, max-width 520 px, `radius-xl`, backdrop `rgba(14,16,48,.55)`, focus trap, Esc closes, returns focus to trigger.
- **Toasts:** bottom-centre mobile / top-right desktop; 4 s auto-dismiss (errors persist); `role="status"`.
- **Skeletons:** card-shaped shimmer for product grids; never a blank page.
- **Empty states:** illustration or icon + one-line explanation + one primary action ("No products match your filters — Clear all").
- **Error states:** friendly headline, cause in plain language, retry action; keep user-entered form data.

### 7.7 Data visualisation **[Source: F14]**
Dual-axis area chart (violet revenue + blue orders) with gradient fills; donut gauge for health (92 %); horizontal progress bars for ranked lists; stylised Egypt map with pins and ranked governorates; checklist for milestones. Colour-independent cues (labels, values) are always present.

---

## 8. Visual effects, motion and interaction **[Source for effects; Recommendation for timing]**

**Visible effects:** diagonal light shards and violet glow behind hero imagery; glass cards; image overlay gradients; soft glow around the active tracking step; "Live Update" chip over a dark production photo.

**Motion guidelines**
| Interaction | Motion | Duration / easing |
|---|---|---|
| Hover on card | lift 2–4 px + shadow-float | 180 ms ease-out |
| Button press | scale .98 | 90 ms |
| Filter drawer / dialog | slide-up / fade-scale | 220 ms `cubic-bezier(.2,.8,.2,1)` |
| Add to Cart | cart badge bump (scale 1→1.2→1) + toast | 300 ms |
| Tracking step change | progress line fills, new step pulses once | 600 ms |
| Carousels | scroll-snap, arrow buttons (F9 »)| native |
| Skeleton shimmer | 1.4 s loop | linear |

Must respect `prefers-reduced-motion: reduce` (remove parallax, pulses, bump; keep fades ≤ 100 ms). No autoplaying video with sound; hero imagery must not block LCP.

---

## 9. Accessibility requirements **[Recommendation — none stated in source]**

Target **WCAG 2.2 AA**.

1. **Contrast:** 4.5:1 body text, 3:1 large text and UI boundaries. Verify violet-on-lavender and white-on-gradient (gradient mid-points).
2. **Keyboard:** all interactive elements reachable in DOM order; visible focus ring; skip-to-content link; dropdown (Marketplace ▾) operable with arrows/Esc.
3. **Semantics:** one `<h1>` per page; `<nav aria-label>`; filters in `<fieldset><legend>`; price slider = two labelled number inputs plus range controls; product card is a single link with the "Add to cart" as a separate button.
4. **Images:** meaningful `alt` from product name (e.g. "ZetaAxis Hoodie, black"); decorative hero shards `alt=""`. Drive-hosted images need `alt` text in the Sheet or generated from name.
5. **Status not by colour alone:** chips include text; timeline steps include text and `aria-current="step"`.
6. **Forms:** programmatic labels, `aria-describedby` for hints/errors, error summary at top on submit failure, no placeholder-only labels.
7. **Targets:** ≥ 44 × 44 px touch targets (heart and icon buttons in mock-ups are close to the limit).
8. **Live regions:** cart count and toasts announced politely.
9. **Language/RTL:** set `lang`; build with CSS logical properties (`margin-inline-start`) so Arabic/RTL can be added without rework **[Open Question: is Arabic required?]**.
10. **Charts/Map:** provide a data table alternative for the owner dashboard charts.

---

## 10. Design tokens (implementation-ready) **[Recommendation]**

Tailwind CSS v4 `@theme` in `app/globals.css` (see [04 §3](./04-MVP-Implementation-Plan.md)):

```css
@import "tailwindcss";

@theme {
  --font-sans: var(--font-jakarta), ui-sans-serif, system-ui, sans-serif;
  --font-arabic: var(--font-plex-arabic), ui-sans-serif, sans-serif;

  --color-brand-50:  #f5f0ff;
  --color-brand-100: #ede1fd;
  --color-brand-200: #dcbbfd;
  --color-brand-500: #7b4afb;
  --color-brand-600: #6a2ff0;
  --color-brand-700: #5521c9;

  --color-ink-950: #0e1030;
  --color-ink-900: #17153c;
  --color-ink-700: #3b3d63;
  --color-ink-500: #6b6e8f;
  --color-line:    #e7e3f5;
  --color-canvas:  #fcfcfd;

  --color-success: #1e9e57;
  --color-info:    #2f6fed;
  --color-warning: #e8860c;
  --color-danger:  #dc2f3f;

  --radius-sm: 8px;  --radius-md: 12px;
  --radius-lg: 20px; --radius-xl: 28px;

  --shadow-card:  0 4px 20px rgb(60 30 140 / .08);
  --shadow-float: 0 12px 32px rgb(60 30 140 / .16);
  --shadow-glow:  0 0 24px rgb(123 74 251 / .35);

  --breakpoint-sm: 40rem;  --breakpoint-md: 48rem;
  --breakpoint-lg: 64rem;  --breakpoint-xl: 80rem;
}
```

**Styling conventions**
- Utility-first (Tailwind) + a small set of owned components in `components/ui/`; use `class-variance-authority` for variants (`Button`: `primary | secondary | ghost | onDark`; sizes `sm | md | lg`).
- No hard-coded HEX in components — tokens only.
- One component = one file; props typed in TypeScript; `forwardRef` for form controls.
- Icons: `lucide-react` (outline, 1.75 stroke) — closest to the visible icon style.
- Radix primitives (`@radix-ui/react-dialog`, `-dropdown-menu`, `-slider`, `-accordion`) only for complex accessible widgets (dialog, dropdown, range slider, accordion); avoid adopting a whole UI kit.

---

## 11. Open questions affecting design

1. Is there a brand guideline / vector logo / font file? (Colours here are sampled estimates.)
2. Is Arabic (RTL) a launch requirement? Is the site bilingual?
3. What does the **Marketplace ▾** dropdown contain?
4. Mobile and tablet designs, checkout, cart, product detail, login, design studio and footer are not supplied — who designs them?
5. Is the owner dashboard (F14) expected to be responsive?
6. Final currency presentation: "EGP 620" (F5/F7/F9) vs "$28.00" (F2).
7. Are the product/mock imagery assets (F2/F5) real or placeholders?
