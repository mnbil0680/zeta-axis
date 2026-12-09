# 02 — Pages and Components

**Related:** [01 UI/UX and Design System](./01-UI-UX-and-Design-System.md) (figure index F1–F19, tokens) · [03 Features and MVP](./03-Features-and-MVP-Prioritization.md) · [04 Implementation Plan](./04-MVP-Implementation-Plan.md)

Tags: **[Source]** stated/visible · **[Interpretation]** · **[Recommendation]** · **[Open Question]**. Each page carries an **MVP flag**: ✅ MVP (P0) · ⏭ P1 · 🔭 P2+ (see [03](./03-Features-and-MVP-Prioritization.md)).

---

## 1. Sitemap and page hierarchy

### 1.1 Sitemap as shown in the source **[Source: F1, F4, F19]**

```
ZetaAxis Homepage
├── Search → Search Results
├── Marketplace → Marketplace Page (Browse Products | Collections | Shops)
├── Our Store → Official Store Page
├── Design Studio → Create Custom Product → Design Preview
├── Shops → Partner Shops Page → Shop Profile → Shop Products
├── Services → Services Page → Select Service → Service Request → Submit Service Request
├── My Account → Customer (Personalized) Dashboard
│     ├── For You          ├── Your Favorites     ├── Recently Viewed
│     ├── My Orders → View Order → Track Order
│     ├── My Designs → Open / Edit / Preview Design
│     ├── Saved Collections ├── Following Shops   └── My Profile (+ Payments & Addresses, Preferences)
├── (shared) Product Details → Customization → Cart (Unified) → Checkout → Payment
│        → Order Confirmation → Order Tracking → Delivered → (Confirm Delivery → Rate Product/Shop)
├── Shop Dashboard (role: Shop Owner)   → Products · Orders · Earnings
└── Owner Dashboard (role: Platform Owner) → Platform Management · Financial Analytics · Users & Shops
     (F14 sidebar: Ecosystem Management / Operations / Business & Growth / Platform Control)
Also in F15/F18 (roles): Designer, Manufacturer Portal (Capabilities & Capacity, Production Requests,
Manufacturing & Quality), Supplier, Logistics Partner portals.
```

### 1.2 Proposed Next.js App Router route map **[Recommendation]**

Route groups separate layouts without affecting URLs. Items marked `—` are not in the MVP and are listed so the structure does not need to change later.

| URL | Page | Route file | MVP |
|---|---|---|---|
| `/` | Homepage | `app/(store)/page.tsx` | ✅ |
| `/store` | Official Store listing | `app/(store)/store/page.tsx` | ✅ |
| `/store/[category]` | Category-filtered listing (SEO-friendly) | `app/(store)/store/[category]/page.tsx` | ✅ |
| `/products/[slug]` | Product details | `app/(store)/products/[slug]/page.tsx` | ✅ |
| `/search?q=` | Search results | `app/(store)/search/page.tsx` | ✅ (simple) |
| `/cart` | Cart | `app/(store)/cart/page.tsx` | ✅ |
| `/checkout` | Checkout (details + review) | `app/(store)/checkout/page.tsx` | ✅ |
| `/order/confirmation/[orderId]` | Order confirmation | `app/(store)/order/confirmation/[orderId]/page.tsx` | ✅ |
| `/track` | Order lookup form | `app/(store)/track/page.tsx` | ✅ |
| `/track/[orderId]` | Order tracking ("Your Creation's Journey") | `app/(store)/track/[orderId]/page.tsx` | ✅ |
| `/services` | Services overview | `app/(store)/services/page.tsx` | ✅ |
| `/services/[slug]` | Service detail + request form | `app/(store)/services/[slug]/page.tsx` | ✅ |
| `/how-it-works` | How it works (CTA "How It Works" in F2/F7) | `app/(store)/how-it-works/page.tsx` | ⏭ |
| `/marketplace` | Multi-store marketplace | `app/(store)/marketplace/page.tsx` | ⏭ |
| `/shops` , `/shops/[slug]` | Partner shops, shop profile | `app/(store)/shops/...` | ⏭ |
| `/collections/[slug]` | Collection page | `app/(store)/collections/[slug]/page.tsx` | ⏭ |
| `/favorites` | Favourites (local, no account) | `app/(store)/favorites/page.tsx` | ⏭ |
| `/design-studio` | Design Studio / AI design | `app/(store)/design-studio/page.tsx` | 🔭 |
| `/login`, `/register` | Auth | `app/(auth)/...` | ⏭ |
| `/account/*` | For You, orders, designs, profile… | `app/(account)/account/...` | 🔭 |
| `/shop-admin/*` | Shop Dashboard | `app/(shop-admin)/...` | 🔭 |
| `/admin/*` | Owner Dashboard | `app/(admin)/admin/...` | ⏭ (thin) / 🔭 (full) |
| `/api/...` | Route Handlers (images, orders, requests) | `app/api/.../route.ts` | ✅ |

Special files: `app/not-found.tsx`, `app/error.tsx`, `app/global-error.tsx`, `loading.tsx` per heavy route, `sitemap.ts`, `robots.ts`, `opengraph-image` per product (optional).

**Navigation model [Source F4 / F2]:** the primary nav order is *Home · Marketplace ▾ · Design Studio ✦ · Services · Our Store · Shops*. **[Recommendation]** In the MVP, render only the items that exist (Home, Our Store, Services); hidden items are not shown disabled — avoid dead links.

---

## 2. Layouts (shells)

| Layout | File | Used by | Contents |
|---|---|---|---|
| Root | `app/layout.tsx` | all | `<html lang>`, fonts, global CSS, providers (`CartProvider`, `ToastProvider`) |
| Storefront | `app/(store)/layout.tsx` | public pages | `SiteHeader`, `<main>`, `SiteFooter`, `MobileNav` |
| Account | `app/(account)/layout.tsx` | account area **[F9]** | Header + 3-column dashboard shell (`AccountSidebar`, content, `AccountRail`) |
| Admin | `app/(admin)/layout.tsx` | owner dashboard **[F14]** | Dark `AdminSidebar` + `AdminTopbar` |
| Auth | `app/(auth)/layout.tsx` | login/register | Minimal centred card |

---

## 3. Page specifications

For each page: purpose → sections → data → states → interactions.

### 3.1 Homepage `/` ✅ **[F2, F1, F4]**

**Purpose:** Brand introduction and routing hub into the three commerce channels (Our Store, Partner Shops, Services) and Design Studio.

**Sections (top → bottom, as visible)**
1. **Header** – logo, nav pills, search, favourites, cart (badge "3"), account.
2. **Hero** – kicker "Design • Customize • Manufacture • Deliver"; H1 "Your Idea. Designed. Made Real."; paragraph; CTAs **Start Designing with AI →**, **Shop Now**, **How It Works ▷**; four trust points (*Custom & Ready Products, Verified Shops, Production to Delivery, Secure Payment*); hero model image; floating glass cards (*AI Design, Manufacturing, Delivery*); three product thumbnails (hoodie, tee, cap).
3. **Category strip** – *Apparel (T-Shirts, Hoodies…), Accessories (Caps, Bags…), Home & Living (Mugs, Decor…), Tech & Lifestyle (Cases, Gear…), Custom Design (Create your own), Services (Printing, Embroidery…)*.
4. **Channel banners** – *Our Store* ("Official ZetaAxis products and exclusive collections" → Shop ZetaAxis), *Partner Shops* ("Discover unique products from independent brands and creators" → Explore Shops), *Our Services* ("Design, printing, embroidery, and manufacturing solutions" → View Services).
5. **Trending Now** – 6 product cards (name hidden in F2, price + Add to Cart), "View All →".
6. Footer — **not shown** **[Open Question]**.

**MVP behaviour [Recommendation]:** "Start Designing with AI" and "Partner Shops" banners are shown only if the target feature exists; otherwise the CTA reads "Request a Custom Order" → `/services/custom-order` (see [03](./03-Features-and-MVP-Prioritization.md) FT-14). "Trending Now" = products flagged `is_featured` in the Products sheet (no analytics-driven trending in MVP).

**Data:** categories, featured products, site settings (hero copy, banners).
**States:** skeleton for Trending; if no featured products, hide the section.

### 3.2 Official Store `/store` ✅ **[F5, F6]**

**Purpose:** Browse ZetaAxis's own catalogue with filtering and sorting.

**Sections**
1. Breadcrumb "Home › Our Store"
2. Store hero – "ZetaAxis Official Store ✔" (verified), copy "Exclusive ZetaAxis designs and premium, ready-to-order products with guaranteed quality and fast delivery in Egypt."; four trust points (*Official Products by ZetaAxis, Premium Quality Materials, Fast Delivery Across Egypt, Original Designs & Limited Editions*).
3. Category tabs with counts – *All Products (328), Apparel (120), Accessories (56), Drinkware (28), Bags (34), Tech & Lifestyle (40), Home & Decor (26), Office & Stationery (24), Limited Edition (12)*.
4. Filter sidebar – **Category** (checkbox + count), **Price (EGP)** slider 0–2,000, **Size** (XS–XXL), **Color** (swatches), **Design Type** (*ZetaAxis Originals, Limited Edition, Community Collection, Basic Essentials*), **Apply Filters**, **Clear All**.
5. Promo banner "ZetaAxis Originals – Exclusive Designs Only at Our Store → Shop the Collection".
6. Featured Collections – 5 cards (*ZetaAxis Essentials, Limited Edition, Tech Lifestyle, Creator Series, Premium Gifts*) + "View All Collections →".
7. All Products – heading, **Sort by: Newest**, grid of 5/row (name, subtitle, "EGP 620", Add to Cart, heart).

**Flow [F6]:** Browse categories → apply filters → sort → select product → product details → *Available?* (No → *Notify When Available*) → *Customize?* (Yes → Design Studio → preview → save/confirm; No → skip) → select size/colour/qty → add to cart → cart → checkout.

**Data per product:** id, slug, name, subtitle (material/size), price, images, category, design type, sizes, colours, stock status, `is_customizable`.
**URL state:** filters live in the query string (`?category=apparel&min=0&max=2000&size=M,L&color=black&sort=newest&page=2`) so pages are shareable and server-renderable.
**States:** loading skeleton grid; empty ("No products match…" + Clear all); error with retry.
**Interpretation:** category counts in the mock-up (328 total) are sample figures; they must be computed from data. The "Customize?" branch is conditional per product → `is_customizable` flag **[Interpretation]**.
**MVP trims:** Collections strip and "Design Type" filter are P1; category/price/size/colour filtering and sort are P0 (simple, in-memory over the cached catalogue).

### 3.3 Product Details `/products/[slug]` ✅ **[F1, F6, F8 — page not drawn]**

**Purpose:** Decide and add to cart. No screenshot exists; the elements below come from the flow diagrams and are **[Interpretation/Recommendation]**.

**Sections:** breadcrumb · image gallery (Drive images) · title, shop/official badge, rating (marketplace), price · size / colour / quantity selectors (**"Select Size, Color, Quantity" [F6]**) · availability indicator · **Add to Cart** (primary) · **Customize** (if `is_customizable`; P2) · **Notify When Available** (if out of stock [F6]) · description & specs · related products · recently viewed (P1).
**Data:** full product record + variants options + related items (same category).
**States:** out of stock → disable Add to Cart, show Notify form; variant required validation ("Please choose a size").
**SEO:** `generateMetadata`, JSON-LD `Product`.

### 3.4 Cart `/cart` ✅ **[F1 "Unified Cart", F8]**
**Purpose:** Review items from any source. **[Source]** F8: group items by shop when from multiple shops; otherwise single-shop cart. **MVP:** all items are ZetaAxis (single group), so grouping UI is P1 with Marketplace.
**Sections:** line items (thumb, name, size/colour, qty stepper, unit price, remove) · order summary (subtotal, shipping, total) · promo code field (P1; "FOR YOU10" appears in F9) · Checkout button.
**Behaviour:** cart persisted in `localStorage` (client); prices re-validated on the server at checkout; stock warnings.

### 3.5 Checkout `/checkout` ✅ **[F1 Checkout → Payment → Confirmation]**
**Purpose:** Collect delivery details and place the order.
**Fields [Recommendation]:** full name, mobile (required), email (optional/required **[Open Question]**), governorate (list from F14 shows Cairo, Giza, Alexandria, Dakahlia…), city/area, street address, notes, payment method.
**Payment [Open Question]:** the source shows a *Payment* step but no gateway, methods or screens. **MVP recommendation:** order is **submitted as a request** with *Cash on Delivery* (or "we will contact you to confirm"); online payment gateway is P1/P2.
**Server logic:** `submitOrder` Server Action → validate → re-price → append to Google Sheets → return order ID → redirect to confirmation.
**States:** field-level validation, submit-pending (button disabled + spinner), failure banner with retry (duplicate-submission safe via idempotency key — see [04 §9](./04-MVP-Implementation-Plan.md)).

### 3.6 Order Confirmation `/order/confirmation/[orderId]` ✅ **[F1, F3]**
Shows success mark, order ID, summary, delivery estimate, "Track your order" link, support contact. Access by unguessable token **[Recommendation]**.

### 3.7 Order Tracking `/track` & `/track/[orderId]` ✅ **[F11, F12]**

**Purpose:** "Your Creation's Journey" — see where an order is.

**Sections visible in F11**
- Back to Orders link; notification bell; user menu.
- **Order summary card:** thumbnail, "Order #ZX-10428", product ("Custom Hoodie"), Size/Color/Qty.
- **Order Progress (vertical timeline):** *Design Approved (date/time, "Your design is confirmed.") → In Production ("Your product is being manufactured and customized.") → Quality Check [**Now**] ("We're making sure everything meets our quality standards.") → Out for Delivery ("Preparing your package for delivery.") → Delivered to Your Home ("Arriving at your doorstep.")*.
- **Journey header:** "Your Creation's Journey – From your idea to your doorstep", status chip "● In Production", horizontal illustrated track with the same steps.
- **Live Update card:** headline of current stage + description + photo.
- **Estimated Delivery card:** "Nov 14, 2026 — 2 Days Left — Arriving at your home".
- **Live Tracking card:** map (truck → house, "Cairo, Egypt").
- **Action tiles:** *Order Details, Product Preview, Contact Support, Request Change*.

**Lifecycle in F12 (richer than F11):** Design Approved → In Production → Quality Check → *Quality Passed?* (No → Rework Product → back to Quality Check; Yes → Ready for Shipment) → Out for Delivery → Delivered to Customer's Home → Confirm Delivery → Rate Product or Shop → Order Completed.

**[Interpretation]** F11 shows 5 customer-facing stages; F12 has 4 more internal/post-delivery states (*Ready for Shipment, Confirm Delivery, Rate, Completed*) and a rework loop. Recommended canonical status list is in [04 §7](./04-MVP-Implementation-Plan.md).

**MVP simplification [Recommendation]:** lookup by *order ID + phone number*; status read from the Orders sheet (updated manually by staff); timeline + ETA + order summary + "Contact Support" (WhatsApp/phone/email link). **Live map tracking, live production photos, Request Change, Rate** are P1–P3 (needs courier integration/storage).
**Data:** order row (status, per-stage timestamps, items snapshot), ETA. **Never** expose other customers' data or full PII (mask phone/address).
**States:** order not found; lookup rate-limited; cancelled; delayed.

### 3.8 Services `/services`, `/services/[slug]` ✅ **[F1, F4, F2]**
**Purpose:** Present manufacturing/customization services (*Printing, Embroidery, design, manufacturing*) and let a visitor submit a request.
**Flow [F1]:** Services → Select Customization Service → Service Request → Submit Service Request.
**Sections:** service list cards · service detail · **Service Request form** (service type, name, phone, email, description, quantity, optional file upload ≤ N MB to Drive — attachment P1, deadline).
**[Open Question]** the list of services, pricing and required fields are not specified; the form above is a recommendation.
**Data:** Services sheet, Requests sheet (write).

### 3.9 Search `/search` ✅ (simple) **[F4]**
Header search input → results page showing products (and, later, shops and services — the placeholder says "Search products, shops, or services…"). MVP: server-side substring/token match on name, category, tags over cached catalogue; no external search engine.

### 3.10 Marketplace `/marketplace` ⏭ **[F7, F8]**
**Sections:** hero ("Explore Thousands of Products from Multiple Stores", **Explore Stores ▾**, **How It Works**, glass checklist *Browse & Choose / Order from Any Store / Unified Checkout / We Deliver to You*); trust strip (*Multiple Stores – One Platform; Verified Sellers; Secure Payment; Unified Shipping; Delivery in Egypt*); filter sidebar (**Category** with counts, **Store** with search + "Show More", **Price** 0–5,000, **Rating** ★ thresholds); tabs *All Products (9,430) / Stores (320) / Collections (112)*; sort "Popularity"; **Featured Stores** (5 chips with rating); **Products from Multiple Stores** grid (shop badge, rating, Add to Cart); "How It Works?" 4-step band (*Explore → Order (one checkout) → Package (we prepare together) → Deliver*).
**Flow [F8]:** Browse Products | Collections | Shops → results → product details → cart (group by shop) → unified checkout → payment → order creation → packaging & fulfilment → unified delivery.
**[Interpretation]** "Unified delivery" implies ZetaAxis consolidates shipments; this is operationally heavy → keep out of MVP. A read-only multi-shop catalogue (a `shop_id` column) is cheap and sits at P1.

### 3.11 Partner Shops `/shops`, Shop Profile `/shops/[slug]` ⏭ **[F1, F4, F8]**
List of verified shops → shop profile (logo, tagline, rating, products, follow) → product details. Profile content is **not drawn**; derive from the F7 store chip and F9 "Shops Matching Your Style" card.

### 3.12 Design Studio `/design-studio` 🔭 **[F1, F3]**
Visible only as flow nodes: *Create Custom Product → (AI-Assisted Design) → Design Preview → "Satisfied with Design?" (No → Customize Product loop; Yes → Add to Cart)*; hero chips "AI Design – Turn your idea into a design in seconds". No UI screenshot. **Everything about the editor is [Open Question]**: product templates, canvas capabilities, AI provider, prompt limits, moderation, file formats, pricing of custom items, print-area specs. **MVP replacement [Recommendation]:** "Custom order request" form (upload artwork + notes) handled manually.

### 3.13 Customer Dashboard `/account` 🔭 **[F9, F10, F17]**
Header adds a notification bell. **Left nav:** profile card (avatar, name, "ZetaAxis Member") · *For You, Your Favorites (24), Recently Viewed, My Orders, My Designs, Saved Collections, Following Shops (5)* · *My Profile, Payments & Addresses, Preferences* · **ZetaAxis Plus** upsell ("Upgrade Now").
**Centre:** "For You" banner · filter chips (*All for You, Apparel, Accessories, Tech, Home & Decor, Gifts, Services*) · **Picked for You** carousel · **Because You Liked** · **Recently Viewed** · **Shops Matching Your Style** (Follow buttons) · **Create Your Own Design** promo.
**Right rail:** **My ZetaAxis** (Level 3 "Creator", XP 1,250 / 2,000) · **My Interests** (editable chips) · **My Recent Orders** (status chips) · **Exclusive for You** coupon (10 % OFF, code `FORYOU10`).
**Data flow [F17]:** browsing, favourite designs, purchases, search history and AI designs feed a *Customer Preference Profile* → *For You*, *Suggested Shops*, *Recommended Services*, *Personalized Collections*.
**[Interpretation]** loyalty levels/XP, ZetaAxis Plus subscription and coupons are implied but have no rules in the source → **[Open Question]**. Requires authentication and per-user event storage → not suitable for Sheets at scale; P2 at earliest.

### 3.14 Platform Owner Dashboard `/admin` ⏭ / 🔭 **[F13, F14, F15, F19]**
**Layout:** dark sidebar with 4 groups → *Ecosystem Management* (Users & Customers, Brands & Shops, Manufacturers, Suppliers, Logistics Partners), *Operations* (Orders & Fulfillment, Production Requests, Quality & Compliance, Returns & Disputes), *Business & Growth* (Revenue & Finance, Analytics & Insights, Marketing & Campaigns, AI & Recommendation, Business Development), *Platform Control* (System & Integrations, Marketplace Settings, Roles & Permissions, Security & Compliance).
**Main:** title + search + date range ("Last 30 Days") · **6 KPI cards** (Total GMV EGP 4,820,000; Total Orders 12,640; Active Customers 148,320; Active Shops 1,240; Manufacturers 86; On-Time Delivery 96.2 %; each with Δ) · *Revenue & Orders* dual area chart · *Marketplace Health* donut (92 %: uptime, order success, payment success, fulfilment efficiency) · *Ecosystem at a Glance* · *Market Performance – Egypt* map + top governorates · *Top Performing Categories* · *AI Insights & Opportunities* · *Alerts & Action Items* (3) · *Quick Actions* (Onboard a Shop, Add Manufacturer, Invite Supplier, Add Logistics Partner, Launch Campaign, View Reports) · *Strategic Overview* (Growth +28.4 %, Retention 63.7 %, Take Rate 12.5 %, Monthly Revenue EGP 602,500, Q4 milestones).
**F13 flows:** Operations: *Orders & Fulfillment → Monitor Order Status*, *Production Requests → Assign Manufacturer*, *Quality & Compliance → Approve Quality*, *Returns & Disputes → Resolve Dispute*, all converging on *Operational Monitoring*. (F13 is very low-resolution; labels were read at best effort.)
**MVP recommendation:** **no custom owner dashboard.** The owner manages products and orders **directly in Google Sheets** (the "admin panel"). A minimal protected `/admin` (orders list + status change) is P1. All KPI/analytics widgets, multi-actor ecosystem management are P2–P3.

### 3.15 Role portals 🔭 **[F15, F16, F18, F19]**
| Role | Responsibility (F15) | Portal content (F18/F19) |
|---|---|---|
| Customer | Browse, customize, purchase, track | Storefront + account |
| Shop Owner | Manage shop, products, orders | Brand/Shop Portal: Storefront, Products & Retail Orders, Sales & Payouts → feeds Customer Marketplace; Shop Dashboard: Products, Orders, Earnings |
| Designer | Create, edit, approve designs | **No portal drawn** |
| Manufacturer | Receive production requests | Manufacturer Portal: Capabilities & Capacity, Production Requests, Manufacturing & Quality |
| Supplier | Manage materials and inventory | **No portal drawn** |
| Logistics Partner | Manage shipments and delivery | **No portal drawn** |
| Platform Owner | Manage entire ecosystem | Owner Dashboard |

All roles converge on an **Order Management System** which yields **Unified Customer Order Tracking** [F15]. F16 describes message types: Owner→Manufacturer *Match & coordinate, Production order*; Manufacturer→Owner *Quotation & feasibility, Production & delivery updates*; Owner→Customer *Offer to customer, Progress tracking*; Customer→Owner *Product request, Approve & pay*.
**[Open Question]** Is the Designer an internal staff role, a freelancer or a customer? Are manufacturers/suppliers external organisations with logins?

---

## 4. Navigation and user flows

```mermaid
flowchart TD
  A[Home] --> B[Our Store]
  A --> S[Search]
  A --> SV[Services]
  B --> P[Product Details]
  S --> P
  P -->|Out of stock| N[Notify When Available]
  P -->|Add to cart| C[Cart]
  C --> CO[Checkout]
  CO --> OC[Order Confirmation]
  OC --> T[Track Order]
  SV --> SR[Service Request Form] --> SC[Request Confirmation]
```

Post-MVP additions: Marketplace/Shops → Product; Design Studio → Cart; Account → Orders/Favourites.

---

## 5. Component catalogue

Conventions: TypeScript; Server Components by default; `"use client"` only where noted (**[C]**). Paths are relative to `src/`. "Data" = domain types from `lib/data/types.ts` ([04 §7](./04-MVP-Implementation-Plan.md)).

### 5.1 Directory structure **[Recommendation]**

```
src/
├── app/                     # routes (see §1.2)
├── components/
│   ├── ui/                  # Button, Input, Select, Checkbox, Chip, Badge, Dialog, Skeleton, Toast, Rating, Slider
│   ├── layout/              # SiteHeader, SiteFooter, NavLinks, SearchBox, CartButton, MobileNav, Breadcrumbs
│   ├── home/                # Hero, TrustBar, CategoryStrip, ChannelBanners, TrendingSection
│   ├── catalog/             # ProductCard, ProductGrid, FilterPanel, SortSelect, CategoryTabs, CollectionCard, Pagination
│   ├── product/             # Gallery, VariantPicker, QuantityStepper, AddToCart, StockNotice, NotifyForm, RelatedProducts
│   ├── cart/                # CartProvider, CartLine, CartSummary
│   ├── checkout/            # CheckoutForm, AddressFields, OrderReview
│   ├── tracking/            # OrderLookupForm, OrderSummaryCard, StatusTimeline, JourneyTrack, EtaCard, SupportTiles
│   ├── services/            # ServiceCard, ServiceRequestForm
│   └── admin/               # (post-MVP) AdminSidebar, KpiCard, ChartCard
├── lib/                     # google/, repositories, validation, utils (see 04)
└── styles/
```

### 5.2 Shared UI primitives (`components/ui`)

| Component | Purpose | Key props | Notes |
|---|---|---|---|
| `Button` | All actions | `variant: 'primary'\|'secondary'\|'ghost'\|'onDark'`, `size`, `loading`, `leftIcon`, `rightIcon`, `asChild` | Renders `<a>`/`<button>`; states in 01 §7.1 |
| `Input`, `Textarea`, `Select` | Form fields | `label`, `error`, `hint`, `required` + native props | `forwardRef`, `aria-describedby` |
| `Checkbox`, `RadioGroup`, `SwatchGroup`, `SizeChips` | Filter/variant controls | `options`, `value`, `onChange` | Swatch needs text label for a11y |
| `RangeSlider` **[C]** | Price filter | `min`, `max`, `value`, `onValueChange`, `step`, `currency` | Radix slider + two number inputs |
| `Badge`/`StatusChip` | Status, counts | `tone: 'success'\|'info'\|'warning'\|'danger'\|'brand'` | |
| `Dialog` **[C]** | Modals, mobile filter drawer | `open`, `onOpenChange`, `title` | Focus-trap |
| `Skeleton`, `Spinner`, `EmptyState`, `ErrorState` | Async feedback | | |
| `Toast` **[C]** | Notifications | via `useToast()` | |
| `Rating` | Stars + count | `value`, `count` | Marketplace |
| `Price` | Formats EGP | `amount`, `compareAt?` | Uses `Intl.NumberFormat('en-EG',{style:'currency',currency:'EGP'})` |

### 5.3 Layout components

| Component | Purpose / behaviour | Props / data | Interactions |
|---|---|---|---|
| `SiteHeader` | Sticky header [F2] | `navItems` (from config) | Highlights active route via `usePathname` ([C] child `NavLinks`) |
| `SearchBox` **[C]** | Header search | `defaultValue`, `placeholder` | Submit → `/search?q=`; debounced suggestions P1 |
| `CartButton` **[C]** | Heart/cart icons with count | reads `CartProvider` | Opens `/cart`; badge `aria-label="Cart, 3 items"` |
| `MobileNav` **[C]** | Menu drawer < `lg` | `navItems` | Dialog |
| `SiteFooter` | Links, contact, social | `settings` | **Content [Open Question]** |
| `Breadcrumbs` | "Home › Our Store" | `items` | |

### 5.4 Home components
| Component | Responsibility | Props/Data |
|---|---|---|
| `Hero` | Headline, CTAs, imagery, glass cards | `content` (Settings sheet) |
| `TrustBar` | 4 icon+label items | `items: {icon,label}[]` |
| `CategoryStrip` | Category tiles linking to `/store?category=` | `categories: Category[]` |
| `ChannelBanners` | Three dark banners | `banners` config; hide unavailable channels |
| `TrendingSection` | Heading + `ProductCard`s | `products: Product[]` (featured) |

### 5.5 Catalogue components
| Component | Responsibility | Props | Dependencies |
|---|---|---|---|
| `ProductCard` | Image, name, subtitle, price, favourite, Add to Cart | `product`, `showShop?`, `showRating?`; image via `ProductImage` | `Price`, `AddToCartButton` [C], `FavoriteButton` [C] |
| `ProductImage` | Drive-backed `next/image` wrapper with fallback | `fileId`, `alt`, `sizes`, `priority?` | `/api/media/[fileId]` ([04 §8](./04-MVP-Implementation-Plan.md)) |
| `ProductGrid` | Responsive grid + empty state | `products`, `columns?` | |
| `FilterPanel` **[C]** | Filters, writes to URL | `facets` (counts), `current` | `RangeSlider`, `SwatchGroup`, `useRouter` + `useSearchParams`; "Apply" button or live apply (**Open Question**) |
| `CategoryTabs` | Tabs with counts | `categories`, `active` | links (no JS needed) |
| `SortSelect` **[C]** | Newest / Price ↑ / Price ↓ (/ Popularity P1) | `value` | |
| `CollectionCard` (P1) | Image + overlay | `collection` | |
| `Pagination` | Page links or "Load more" | `page`, `pageCount` | 12–24 items/page |

### 5.6 Product & cart components
| Component | Responsibility | Props | Notes |
|---|---|---|---|
| `Gallery` **[C]** | Main image + thumbs | `images: {fileId,alt}[]` | Keyboard arrows |
| `VariantPicker` **[C]** | Size, colour | `sizes`, `colors`, `value`, `onChange` | Emits validity |
| `QuantityStepper` **[C]** | 1–10 | `value`, `max` | |
| `AddToCart` **[C]** | Validates variant, adds line, shows toast | `product` | `useCart().add` |
| `StockNotice` / `NotifyForm` **[C]** | Out-of-stock path [F6] | `productId` | Server Action `requestRestock` |
| `CartProvider` **[C]** | Context + `localStorage` persistence | — | State: `items: {productId,size,color,qty}[]` — **store IDs not prices** |
| `CartLine`, `CartSummary` | Line and totals | `line`, `totals` | Totals recomputed from latest catalogue |

### 5.7 Checkout & services
| Component | Responsibility | Props |
|---|---|---|
| `CheckoutForm` **[C]** | Fields, client validation (Zod), calls `submitOrder` via `useActionState` | `governorates`, `paymentMethods` |
| `OrderReview` | Read-only summary beside form | `lines`, `totals` |
| `ServiceCard`, `ServiceRequestForm` **[C]** | Service list & request submission → `submitServiceRequest` | `service` |

### 5.8 Tracking components **[F11]**
| Component | Responsibility | Props | Data |
|---|---|---|---|
| `OrderLookupForm` **[C]** | Order ID + phone | — | action `lookupOrder` |
| `OrderSummaryCard` | Thumbnail, #id, product, size/colour/qty | `order` | |
| `StatusTimeline` | Vertical stepper with dates, "Now" badge | `steps: {key,label,description,at?,state}[]` | `state: done\|current\|upcoming` |
| `JourneyTrack` | Illustrated horizontal progress (hidden < md) | `currentStatus` | Static art assets |
| `LiveUpdateCard` | Stage headline + image | `status`, `imageFileId?` | Photo optional |
| `EtaCard` | Estimated date + days left | `eta` | |
| `SupportTiles` | Order Details / Product Preview / Contact Support / Request Change | `orderId`, `supportContact` | Request Change = P2 |
| `LiveTrackingMap` (P2) | Map | `coords` | Needs courier data; no map provider chosen **[Open Question]** |

### 5.9 Post-MVP component families (for planning only)
`AccountSidebar`, `ForYouBanner`, `RecommendationCarousel`, `InterestChips`, `LevelCard`, `CouponCard` (F9); `AdminSidebar`, `KpiCard`, `AreaChart`, `HealthDonut`, `GovernorateMap`, `AlertList`, `QuickActions` (F14); `ShopCard`, `FollowButton`, `StoreChip` (F7/F9).

---

## 6. Forms, validation, and states (summary)

| Form | Fields (required **bold**) | Validation | Success | Failure |
|---|---|---|---|---|
| Checkout | **name**, **phone**, **governorate**, **city**, **address**, email, notes, **payment method** | Zod, server-validated; phone pattern; max lengths | Redirect to confirmation | Inline errors; banner on server/Google failure; data retained |
| Order lookup | **order ID**, **phone** | Format check | Redirect to tracking | Generic "not found" (no enumeration hint) |
| Service request | **service**, **name**, **phone**, **description**, email, qty | Zod | Confirmation with request ID | As above |
| Notify when available | **email or phone**, product | Zod | Toast | Toast error |
| Newsletter (if footer has one) | email | Zod | Toast | — |

**Empty states:** no results, empty cart, no orders found, no featured products. **Loading:** `loading.tsx` skeletons for `/store`, `/products/[slug]`, `/track/[orderId]`. **Errors:** `error.tsx` boundaries with retry; `not-found.tsx` for unknown slugs.

---

## 7. Data required per page

| Page | Sheets read | Sheets written | Other |
|---|---|---|---|
| Home | Settings, Categories, Products (featured) | — | Drive images via `/api/media` |
| Store / Search | Products, Categories | — | |
| Product | Products (+ related) | NotifyRequests (optional) | |
| Cart | Products (price check) | — | `localStorage` |
| Checkout | Products, ShippingRates | Orders (one row incl. `items_json`) | idempotency key |
| Confirmation / Tracking | Orders (status + `ts_*` timestamp columns) | — | signed token |
| Services | Services | ServiceRequests | |
| (Post-MVP) Marketplace | Shops, Products | — | |
| (Post-MVP) Admin | Orders etc. | Orders.status | Auth |

Sheet schemas: [04 §7](./04-MVP-Implementation-Plan.md).

---

## 8. Open questions affecting pages/components
1. Footer content, legal pages (Terms, Privacy, Returns), contact details.
2. Authentication at launch? Guest checkout is assumed.
3. Payment methods and gateway.
4. Marketplace ▾ dropdown items; Services list; shipping fees/zones.
5. Does "Add to Cart" on cards add a default variant or open the product page when variants exist? (**Recommendation:** open product page/quick view for products with required variants.)
6. Search scope (products only vs shops/services).
7. Bilingual/RTL requirement.
