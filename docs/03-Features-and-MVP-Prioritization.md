# 03 — Features and MVP Prioritization

**Related:** [01 UI/UX and Design System](./01-UI-UX-and-Design-System.md) (figure index **F1–F19**) · [02 Pages and Components](./02-Pages-and-Components.md) · [04 MVP Implementation Plan](./04-MVP-Implementation-Plan.md)

Feature IDs use the prefix **FT-** to avoid confusion with figure IDs (**F**). Tags: **[Source]** · **[Interpretation]** · **[Recommendation]** · **[Open Question]**.

---

## 1. Context and prioritization method

**[Source]** The prototype describes an ecosystem of seven actors (Customer, Shop Owner, Designer, Manufacturer, Supplier, Logistics Partner, Platform Owner — F15) around a unified Order Management System, with AI design, a multi-vendor marketplace, manufacturing coordination, personalization and an analytics console.

**[Recommendation]** Prioritization uses five tests, applied in order:

1. **Core value:** Does the feature let a visitor discover a ZetaAxis product (or service) and *commit to buying/requesting it*? (F1's backbone: Homepage → product → cart → checkout → order → tracking.)
2. **Dependency:** Is it a prerequisite for something already in P0?
3. **Fit with Google Sheets/Drive:** Can it be implemented reliably without transactional guarantees, high write concurrency or per-user event streams? Features that fail this test are pushed back or flagged for a database migration (§7).
4. **Operational load:** Can the business run it manually at launch volumes (e.g. staff update order status in a Sheet)?
5. **Reversibility:** Prefer features whose absence doesn't force data-model rework later.

**Complexity scale:** Low ≈ ≤ 2 dev-days · Medium ≈ 3–8 dev-days · High ≈ > 8 dev-days or external integrations/new infrastructure (estimates are rough, for one experienced Next.js developer).

---

## 2. Smallest viable product (SVP)

> **The ZetaAxis MVP is an online catalogue and order-request storefront for the Official Store.** A visitor browses ZetaAxis products (images from Drive, data from Sheets), adds them to a cart, submits an order with delivery details (no online payment), receives an order ID, and later checks the status of that order. A visitor can also submit a service / custom-order request. The ZetaAxis team manages products, orders and requests directly in Google Sheets and Drive.

**Why this is the smallest thing that delivers value [Recommendation]**
- It exercises the *entire* backbone of F1 (discover → cart → checkout → confirmation → tracking) at its simplest.
- It uses Sheets for exactly what Sheets is good at — a small, mostly-read catalogue plus low-volume appends of orders/requests.
- It defers every capability that needs identity, payments, real-time data, multi-party workflows or machine learning.

**Explicitly outside the MVP:** Marketplace and partner shops, Design Studio and AI design, customer accounts and "For You" personalization, online payment, live map tracking, all role portals (shop owner, manufacturer, supplier, logistics, designer), owner analytics dashboard, loyalty/XP/Plus, ratings, promo codes.

**Estimated size:** ~3–4 weeks for one developer (Phases 0–5 in [04](./04-MVP-Implementation-Plan.md)), assuming designs for unseen screens (product, cart, checkout) follow the system in [01](./01-UI-UX-and-Design-System.md).

---

## 3. P0 — Essential for MVP launch

| ID | Feature | Description | Business value / user benefit | Actor | Dependencies | Complexity | MVP |
|---|---|---|---|---|---|---|---|
| FT-01 | **Homepage** | Hero, trust bar, category strip, channel banners (only those available), "Trending Now" from featured flags **[F2]** | First impression, routing into the store; brand credibility | Visitor | FT-05, FT-12 | Low | ✅ |
| FT-02 | **Official Store listing** | Store hero, category tabs with counts, grid of product cards, sort **[F5, F6]** | Core discovery surface | Visitor | FT-05, FT-12 | Medium | ✅ |
| FT-03 | **Filtering & sorting** | Category, price range, size, colour filters; sort by Newest/Price; URL-driven **[F5, F6]** | Narrow large catalogues quickly | Visitor | FT-02 | Medium | ✅ |
| FT-04 | **Product details** | Gallery, variants (size/colour/qty), price, availability, Add to Cart **[F6 flow]** | Conversion point | Visitor | FT-05 | Medium | ✅ |
| FT-05 | **Drive-hosted product images** | Reliable image delivery from Google Drive via a server-side media route + `next/image` (see [04 §8](./04-MVP-Implementation-Plan.md)) | Fast, reliable images without a separate CDN/storage service | System | Google Drive setup | Medium | ✅ |
| FT-06 | **Basic search** | Header search → results of products by name/category/tags **[F4 "Search"]** | Findability | Visitor | FT-12 | Low | ✅ |
| FT-07 | **Cart** | Client-side cart (IDs, variants, qty), persisted in browser; server re-prices at checkout **[F1 "Unified Cart"]** | Lets users collect items; no account needed | Visitor | FT-04 | Low | ✅ |
| FT-08 | **Guest checkout → order request** | Delivery form + review; submits order to Sheets; no payment gateway (COD / "we will confirm") **[F1 Checkout/Payment — simplified]** | Captures revenue intent with minimum infrastructure | Visitor | FT-07, FT-17 | Medium | ✅ |
| FT-09 | **Order confirmation** | Confirmation page with order ID + tracking link **[F1, F3]** | Reassurance; entry to tracking | Visitor | FT-08 | Low | ✅ |
| FT-10 | **Order tracking (lookup + timeline)** | Order ID + phone lookup; status timeline, ETA, summary, contact support **[F11, F12 simplified]** | The "Your Creation's Journey" promise; reduces support calls | Customer | FT-08 | Medium | ✅ |
| FT-11 | **Services & service request** | Services list/detail + request form saved to Sheets **[F1 "Services → Service Request → Submit"]** | Captures leads for printing/embroidery/manufacturing | Visitor | FT-17 | Medium | ✅ |
| FT-12 | **Catalogue & order management in Google Sheets/Drive** | Documented Sheet schema, Drive folder conventions, data-validation rules, owner runbook | The owner's "admin panel" at zero build cost | Owner/staff | Google Cloud setup | Low (process + schema) | ✅ |
| FT-13 | **Availability handling** | Stock status (`in_stock`/`low`/`out`), disabled Add to Cart when out **[F6 "Available?"]** | Prevents unfulfillable orders | Visitor | FT-04, FT-12 | Low | ✅ |
| FT-14 | **Custom order request (manual)** | Request form (type "custom"), description, quantity; artwork upload deferred (FT-28) — replaces Design Studio in MVP **[F1/F3 intent]** | Preserves the "custom product" promise without building an editor | Visitor | FT-11 | Low | ✅ |
| FT-15 | **Static & trust pages** | Footer, How It Works, contact, shipping/returns, privacy, terms **[F2 "How It Works", trust items]** | Required for trust/legal; content not in source | Visitor | — | Low | ✅ |
| FT-16 | **SEO & performance baseline** | Metadata, sitemap, product JSON-LD, ISR/caching, responsive layouts | Organic traffic; Core Web Vitals | System | FT-02, FT-04 | Low | ✅ |
| FT-17 | **Form protection & validation** | Zod server validation, honeypot, rate limiting, idempotency keys, injection-safe Sheet writes | Prevents spam/abuse and Sheets quota exhaustion | System | — | Medium | ✅ |
| FT-18 | **Responsive layout (mobile-first)** | Mobile/tablet versions of all P0 pages (not supplied in source) **[Open Question]** | Majority of e-commerce traffic is mobile (assumption) | Visitor | [01 §6] | Medium | ✅ |

**Why P0:** each is on the critical path of the F1 backbone, or is a safety/quality prerequisite (FT-05, FT-12, FT-17). Without any one of FT-02/04/07/08/09/10, a visitor cannot complete the journey; FT-17 is P0 because a public form writing to Google Sheets is an easy target for spam and can burn the API quota.

---

## 4. P1 — Important, shortly after launch (weeks 5–10)

| ID | Feature | Description | Value | Actor | Depends on | Complexity | MVP |
|---|---|---|---|---|---|---|---|
| FT-19 | **Order status notifications** | Email (and/or WhatsApp link) when status changes | Fewer "where's my order?" contacts | Customer | FT-10, email provider | Medium | No |
| FT-20 | **Minimal admin (`/admin`)** | Auth-protected orders list, status update, request inbox | Safer/faster than editing Sheets directly | Owner/staff | Admin sign-in (see 04 §10) | Medium | No |
| FT-21 | **Collections & Design Type** | Featured Collections strip, collection pages, "Design Type" filter **[F5]** | Merchandising | Visitor | FT-02 | Low–Medium | No |
| FT-22 | **Read-only Marketplace** | Multi-shop catalogue with shop badges, store filter, rating display **[F7]**; shop products entered by ZetaAxis staff in Sheets | Validates marketplace demand before building seller tooling | Visitor | `Shops` sheet | Medium | No |
| FT-23 | **Partner Shops list & profile** | **[F1, F4, F8]** | Discovery of independent brands | Visitor | FT-22 | Medium | No |
| FT-24 | **Favourites (local)** | Heart toggles saved in browser, `/favorites` page **[F2, F5, F9]** | Engagement without accounts | Visitor | FT-02 | Low | No |
| FT-25 | **Recently viewed (local)** | Browser-stored list **[F9]** | Re-engagement | Visitor | FT-04 | Low | No |
| FT-26 | **Notify when available** | Capture contact for out-of-stock product **[F6]** | Recovers lost demand | Visitor | FT-13 | Low | No |
| FT-27 | **Service-request file attachments** | Upload artwork to a Drive "requests" folder via server (size/type limits) | Needed for realistic custom orders | Visitor | FT-11, Drive write scope | Medium | No |
| FT-28 | **Promo codes** | Code field + rules in `Promotions` sheet (e.g. `FORYOU10` seen in F9) | Conversion lever | Visitor | FT-08 | Medium | No |
| FT-29 | **Online payment** | Hosted payment page from an Egypt-capable gateway; webhook marks order paid **[F1 Payment]** | Removes COD friction/risk | Customer | FT-08, gateway account | High | No |
| FT-30 | **Arabic / RTL localisation** *(if confirmed)* | i18n routing, Arabic fonts, RTL | Market fit **[Open Question]** | Visitor | — | Medium–High | No |


**Why P1:** each increases conversion, trust or operations efficiency but the MVP still delivers its core value without it. FT-29 is P1 rather than P0 because it adds external accounts, webhooks and reconciliation risk; COD/manual confirmation can carry launch volume. **[Open Question]** if COD is not acceptable to the business, FT-29 moves to P0 and the MVP grows by roughly one phase.

---

## 5. P2 — Valuable improvements for future iterations

| ID | Feature | Description | Value | Actor | Depends on | Complexity |
|---|---|---|---|---|---|---|
| FT-31 | **Customer accounts** | Sign-up/login, saved addresses, order history **[F9, F10 "My Orders", "My Profile"]** | Repeat purchase, personalization base | Customer | **Real database recommended** | High |
| FT-32 | **Ratings & reviews** | Post-delivery rating of product/shop **[F12 "Rate Product or Shop", F7 ratings]** | Social proof | Customer | FT-31 | Medium |
| FT-33 | **Design Studio (editor)** | Template-based product customization with live preview, save/confirm **[F1, F3, F6]** | Differentiator ("Your Idea. Designed.") | Customer | FT-31, file storage, print specs | High |
| FT-34 | **Multi-shop cart & unified checkout** | Group by shop, split orders, one payment **[F8]** | Marketplace completeness | Customer | FT-22, FT-29, DB | High |
| FT-35 | **Shop Owner portal** | Storefront, product & retail orders, sales & payouts **[F18, F19]** | Scale supply without staff data entry | Shop owner | FT-31 (auth), DB | High |
| FT-36 | **Owner analytics dashboard** | GMV, orders, health, categories, governorates **[F14]** | Management visibility | Owner | DB/analytics | High |
| FT-37 | **Returns, disputes & "Request Change"** | **[F11 tile, F13]** | Customer care | Customer/Owner | FT-31 | Medium |
| FT-38 | **Customer Dashboard "For You" (rules-based)** | Favourites, recently viewed, orders, simple "similar items" **[F9, F10]** | Engagement | Customer | FT-31 | Medium–High |
| FT-39 | **Production request workflow** | Assign manufacturer, quotation, production updates **[F13, F16]** | Operational scale | Owner/Manufacturer | DB, FT-40 | High |

**Why P2:** they need authentication, relational data or multi-party workflows that exceed what Google Sheets handles safely (concurrent writes, joins, access control per row). They also assume proof of demand from the MVP.

---

## 6. P3 — Optional and long-term

| ID | Feature | Description | Source | Complexity |
|---|---|---|---|---|
| FT-40 | **Manufacturer portal** | Capabilities & capacity, production requests, manufacturing & quality | F18 | High |
| FT-41 | **AI-assisted design** | Prompt-to-design generation, moderation, cost control | F1, F2, F3 | High |
| FT-42 | **ML personalization** | Preference profile from browsing, favourites, purchases, search, AI designs → recommendations | F9, F17 | High |
| FT-43 | **Live delivery tracking (map)** | Courier integration, GPS/ETA | F11 | High |
| FT-44 | **Loyalty (levels/XP) & ZetaAxis Plus** | **[F9]** — rules unknown **[Open Question]** | F9 | Medium |
| FT-45 | **Supplier, Logistics, Designer portals** | Roles named in F15; no screens | F15 | High |
| FT-46 | **Marketing campaigns & AI insights for owner** | Campaign launcher, AI opportunities | F14 | High |
| FT-47 | **Quality-control workflow with photos** | "Quality passed?/Rework" loop and live production photos | F11, F12 | Medium–High |

**Why P3:** each one is either speculative, requires large new infrastructure, or lacks enough specification to build responsibly.

---

## 7. Technical enabler: when to leave Google Sheets **[Recommendation]**

Google Sheets/Drive are adequate for the MVP. Plan a migration of transactional data (Orders, Users, Events) to a managed relational database (e.g. PostgreSQL) **before** any of these triggers:

| Trigger | Why |
|---|---|
| Customer accounts / per-user data (FT-31) | Sheets has no row-level access control; Google quotas make per-user reads impractical |
| > ~300–500 orders/day, or bursty traffic with many concurrent writes | Sheets API quotas (per-minute read/write limits) and no transactions |
| Stock must be decremented atomically | No transactions; overselling risk |
| Multi-vendor payouts/ledger | Needs auditable, constrained data |
| Analytics beyond simple summaries | Sheets is not an analytics store |

The data-access layer in [04 §6](./04-MVP-Implementation-Plan.md) is a repository interface so the implementation can later be swapped without touching pages/components. Catalogue data and images can stay in Sheets/Drive longer than transactional data.

---

## 8. Traceability: source figures → features

| Figure | Requirement signalled | Feature(s) |
|---|---|---|
| F1 | End-to-end flow; six entry points; unified cart | FT-01…FT-11, FT-33, FT-34 |
| F2 | Homepage content, categories, banners, trending | FT-01, FT-15 |
| F3 | Customize → AI-assisted design → preview loop | FT-14 (MVP), FT-33, FT-41 |
| F4 | Header navigation, search | FT-06, FT-02, FT-22, FT-23 |
| F5, F6 | Store listing, filters, availability, notify, customization branch | FT-02, FT-03, FT-04, FT-13, FT-21, FT-26 |
| F7, F8 | Marketplace, ratings, grouping by shop, unified delivery | FT-22, FT-23, FT-34 |
| F9, F10, F17 | Personalized dashboard, favourites, interests, XP, coupons | FT-24, FT-25, FT-28, FT-31, FT-38, FT-42, FT-44 |
| F11, F12 | Tracking timeline, ETA, map, quality rework, rating | FT-10, FT-43, FT-47, FT-32, FT-37 |
| F13, F14 | Owner dashboard | FT-20 (minimal), FT-36, FT-39, FT-46 |
| F15, F16, F18, F19 | Role architecture, portals, messages | FT-35, FT-39, FT-40, FT-45 |

All 19 figures are represented. Every explicit page/role in the source has a priority assigned; none was dropped.

---

## 9. Release plan summary

| Release | Scope | Approx. timing |
|---|---|---|
| **MVP (R1)** | All P0 | Weeks 1–4 |
| **R2** | P1 trust & operations: FT-19, 20, 26, 27, 24, 25 + collections (FT-21) | Weeks 5–7 |
| **R3** | Commerce growth: FT-28 promo, FT-29 payments, FT-22/23 marketplace read-only | Weeks 8–10 |
| **R4+** | Platform expansion (P2): accounts + database migration first, then Design Studio, shop portal, analytics | After MVP validation |

---

## 10. Risks and open questions

| # | Risk / question | Effect on scope |
|---|---|---|
| 1 | Is COD / manual confirmation acceptable at launch? | If not, FT-29 becomes P0 |
| 2 | Who fulfils orders and how are statuses updated? (manual Sheet edits assumed) | Drives FT-10 data freshness; FT-20 priority |
| 3 | Real product catalogue size? (mock-up shows 328 official / 9,430 marketplace) | > ~2–3k products needs paging/caching strategy beyond MVP |
| 4 | Is Marketplace needed at launch? | If yes, FT-22 moves to P0 (read-only), still without seller tooling |
| 5 | Is the Design Studio the *core differentiator* of the business? | If yes, the MVP is not valuable without FT-33; budget re-plan |
| 6 | Shipping fees/zones, return policy, VAT | Needed to finish FT-08 |
| 7 | Arabic/RTL at launch? | Adds ~1–2 weeks across all P0 pages |
| 8 | Analytics tool (e.g. GA4) wanted at launch? | Low effort; not in source |
| 9 | Data protection obligations for storing customer PII in Sheets | Access restrictions, retention policy (see [04 §10](./04-MVP-Implementation-Plan.md)) |
