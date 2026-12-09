# 04 — MVP Implementation Plan

**Related:** [01 UI/UX and Design System](./01-UI-UX-and-Design-System.md) · [02 Pages and Components](./02-Pages-and-Components.md) · [03 Features and MVP Prioritization](./03-Features-and-MVP-Prioritization.md)

Tags: **[Source]** · **[Interpretation]** · **[Recommendation]** · **[Open Question]**. Figure IDs (**F1–F19**) are defined in [01 §0.1](./01-UI-UX-and-Design-System.md); feature IDs (**FT-xx**) in [03](./03-Features-and-MVP-Prioritization.md).

> **Version note:** Package versions, Next.js file conventions (e.g. `middleware.ts` vs `proxy.ts`, caching APIs) and Google quota numbers change over time. Commands below use `@latest`; before building, confirm against the installed Next.js docs and the Google Cloud Console quotas page. Items that depend on this are marked ⚠.

---

## 1. Recommended technical architecture

### 1.1 Scope **[Recommendation]**
Build the **MVP defined in [03 §2](./03-Features-and-MVP-Prioritization.md)**: Official Store catalogue + cart + order *request* + order tracking + service/custom requests. Marketplace, Design Studio, AI, accounts, payments and role portals are out of scope but the structure leaves room for them.

### 1.2 Diagram

```
 Browser ──► Next.js (App Router, Node runtime)
              ├─ Server Components  → lib/data (repositories) → cached reads ─┐
              ├─ Server Actions     → validate (Zod) → price-check → append ──┤──► Google Sheets API
              ├─ Route Handlers     → /api/media/[fileId] (image proxy)  ─────┼──► Google Drive API
              │                     → /api/revalidate (webhook, secret)       │
              └─ next/image optimizer ◄── /api/media/... (cached at CDN) ─────┘
 Service-account credentials exist ONLY in server env vars; the browser never talks to Google.
 Staff ──► Google Sheets / Drive UI (edit products, update order status) ──► optional Apps Script → /api/revalidate
```

### 1.3 Key architectural decisions

| # | Decision | Rationale |
|---|---|---|
| A1 | **All Google calls are server-side** through one module (`lib/google/*`). | Keeps the service-account key private; allows caching, validation and quota control. |
| A2 | **Two spreadsheets**: *Catalog* (public data) and *Operations* (orders, requests, customer PII). | Different sharing lists; a mistake in one doesn't expose the other. |
| A3 | **Repository interfaces** (`ProductRepository`, `OrderRepository`…) with Sheets implementations. | Lets the business later swap transactional data to PostgreSQL without touching pages ([03 §7](./03-Features-and-MVP-Prioritization.md)). |
| A4 | **Catalogue read path is cache-first** (in-memory/Next data cache + ISR). Sheets is *not* hit per page view. | Sheets API per-minute quotas cannot support per-request reads. |
| A5 | **Images served via a Drive proxy route + `next/image`**, referencing Drive *file IDs*. | Reliable, private-by-default, optimised and CDN-cacheable (see §8). |
| A6 | **Cart is client-side**; **prices are always recomputed on the server**. | No accounts/database needed; client prices are untrusted. |
| A7 | **Guest checkout, no payment gateway in MVP** (COD / confirmation by phone). | Smallest viable path to revenue; gateway is FT-29 (P1) **[Open Question: confirm]**. |
| A8 | **Server Actions for forms; Route Handlers for non-form endpoints** (media, webhooks). | Idiomatic App Router; Server Actions get CSRF origin checks and progressive enhancement. |
| A9 | **No extra infrastructure** (no Redis, queue, DB, search engine) in MVP. | Only add when a measured trigger occurs (rate limiting, scale; see §11/§15). |

### 1.4 What Sheets/Drive **cannot** do (design constraints) **[Recommendation]**
No transactions → no atomic stock decrement (stock is *advisory*; staff confirm availability). No row-level security → private data lives in a private spreadsheet only the service account and staff can open. No joins/queries → filtering is done in app memory over the cached catalogue. Rate limits → cache and batch. Eventual consistency of caches → staff edits appear within the revalidation window or on webhook. No push → status changes are pulled by the page, not pushed.

---

## 2. Technology stack and justification

| Layer | Choice | Why |
|---|---|---|
| Framework | **Next.js (App Router)**, React, TypeScript (strict) | Required; SSR/ISR for SEO, Server Actions, Route Handlers |
| Runtime / package manager | **Bun** (install, scripts, `bun test`) | Required. ⚠ Production runtime: run Next.js on **Node** unless your host explicitly supports Bun for Next.js; Bun as package manager/dev runner is safe. |
| Styling | **Tailwind CSS v4** + tokens ([01 §10](./01-UI-UX-and-Design-System.md)) | Fast, token-driven, small CSS |
| UI primitives | Radix UI (dialog, slider, dropdown), `lucide-react`, `class-variance-authority`, `clsx` | Accessible widgets without a heavy UI kit |
| Validation | **Zod** | One schema for client + server |
| Google | `google-auth-library`, `@googleapis/sheets`, `@googleapis/drive` | Lighter than the monolithic `googleapis` package (smaller cold starts) |
| Forms | Native `<form>` + Server Actions + `useActionState`; light client validation | Minimal JS |
| State | React context for the cart; URL for filters | No state library needed |
| Testing | `bun test` (unit), **Playwright** (e2e + axe a11y) | Fast unit loop; real-browser critical path |
| Hosting | **Vercel** (or any Node host) | Best Next.js fit; managed CDN for images ⚠ confirm Bun support |
| Optional (only if needed) | Cloudflare Turnstile (spam), Upstash Redis (rate limiting), Sentry (errors), Resend/other (email, FT-19) | Added only with a justification (§10, §11) |

---

## 3. Project initialization and setup (Bun)

```bash
# 0. Prerequisites: Bun >= 1.1, Git. (Install: https://bun.sh)
bun --version

# 1. Create the app (TypeScript, App Router, Tailwind, ESLint, src dir, @/* alias)
bun create next-app@latest zetaaxis --ts --app --tailwind --eslint --src-dir --import-alias "@/*" --use-bun
cd zetaaxis

# 2. Runtime dependencies
bun add zod google-auth-library @googleapis/sheets @googleapis/drive \
        lucide-react class-variance-authority clsx tailwind-merge \
        @radix-ui/react-dialog @radix-ui/react-slider @radix-ui/react-dropdown-menu \
        server-only

# 3. Dev dependencies
bun add -d @playwright/test @axe-core/playwright prettier prettier-plugin-tailwindcss @types/node
bunx playwright install --with-deps chromium

# 4. Scripts (package.json)
#   "dev":   "next dev",             # use "bun --bun next dev" to run on the Bun runtime if desired
#   "build": "next build",
#   "start": "next start",
#   "lint":  "next lint",            # ⚠ command differs by Next.js version (eslint CLI in newer versions)
#   "test":  "bun test",
#   "e2e":   "playwright test",
#   "typecheck": "tsc --noEmit"
```

**Fonts and tokens (`src/app/layout.tsx`, `globals.css`)** — see tokens in [01 §10](./01-UI-UX-and-Design-System.md).

```tsx
// src/app/layout.tsx
import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/components/cart/CartProvider";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";

const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-jakarta", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL!),
  title: { default: "ZetaAxis", template: "%s · ZetaAxis" },
  description: "Design, customize, manufacture, deliver.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={jakarta.variable}>
      <body className="bg-canvas font-sans text-ink-700 antialiased">
        <CartProvider>
          <SiteHeader />
          <main id="main">{children}</main>
          <SiteFooter />
        </CartProvider>
      </body>
    </html>
  );
}
```

`next.config.ts`:

```ts
import type { NextConfig } from "next";

const config: NextConfig = {
  images: {
    // Product images come from our own proxy route (see §8)
    localPatterns: [{ pathname: "/api/media/**" }],
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 60 * 60 * 24, // 1 day
    // Fallback option only (public Drive thumbnails):
    // remotePatterns: [{ protocol: "https", hostname: "lh3.googleusercontent.com" }],
  },
  async headers() {
    return [{
      source: "/(.*)",
      headers: [
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "X-Frame-Options", value: "DENY" },
        { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
      ],
    }];
  },
};
export default config;
```

---

## 4. Suggested project folder structure

```
zetaaxis/
├── documentation/                       # these four files
├── public/                              # static brand art (journey illustrations, logo)
├── src/
│   ├── app/
│   │   ├── layout.tsx  globals.css  not-found.tsx  error.tsx  sitemap.ts  robots.ts
│   │   ├── (store)/
│   │   │   ├── layout.tsx
│   │   │   ├── page.tsx                           # Home
│   │   │   ├── store/page.tsx   store/[category]/page.tsx   loading.tsx
│   │   │   ├── products/[slug]/page.tsx
│   │   │   ├── search/page.tsx
│   │   │   ├── cart/page.tsx
│   │   │   ├── checkout/page.tsx   checkout/actions.ts
│   │   │   ├── order/confirmation/[orderId]/page.tsx
│   │   │   ├── track/page.tsx   track/actions.ts   track/[orderId]/page.tsx
│   │   │   ├── services/page.tsx   services/[slug]/page.tsx   services/actions.ts
│   │   │   └── (content)/how-it-works|shipping|privacy|terms/page.tsx
│   │   └── api/
│   │       ├── media/[fileId]/route.ts            # Drive image proxy
│   │       ├── revalidate/route.ts                # secret-protected cache bust
│   │       └── health/route.ts
│   ├── components/ (ui | layout | home | catalog | product | cart | checkout | tracking | services)  # see 02 §5
│   ├── lib/
│   │   ├── env.ts                                 # validated env (server)
│   │   ├── google/  auth.ts  sheets.ts  drive.ts  # only place Google SDKs are imported
│   │   ├── data/
│   │   │   ├── types.ts                           # domain types
│   │   │   ├── mappers.ts                         # row → domain (Zod)
│   │   │   ├── catalog.ts                         # cached product/category reads
│   │   │   ├── orders.ts                          # OrderRepository (Sheets impl)
│   │   │   └── requests.ts                        # service/notify requests
│   │   ├── domain/ pricing.ts  status.ts  ids.ts  tokens.ts  filters.ts
│   │   ├── validation/ checkout.ts  service.ts  lookup.ts
│   │   └── utils.ts
│   └── tests/ (unit) …
├── e2e/                                           # Playwright specs
├── .env.example   next.config.ts   tsconfig.json   bun.lock
```

---

## 5. Environment variables and Google Cloud configuration

### 5.1 `.env.example`

```bash
# --- Public (safe in browser) ---
NEXT_PUBLIC_SITE_URL=https://www.example.com

# --- Server only: Google ---
GOOGLE_SERVICE_ACCOUNT_EMAIL=zetaaxis-app@your-project.iam.gserviceaccount.com
# Paste the key with real newlines escaped as \n (Vercel: store as-is, code normalises)
GOOGLE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
GOOGLE_CATALOG_SHEET_ID=1AbC...            # public-ish catalogue data
GOOGLE_OPS_SHEET_ID=1XyZ...                # orders, requests, PII (private)
GOOGLE_DRIVE_PRODUCTS_FOLDER_ID=1Fold...   # optional: restrict proxy to this folder tree

# --- Server only: app secrets ---
ORDER_TOKEN_SECRET=change-me-32+random-bytes   # HMAC for order-access tokens
REVALIDATE_SECRET=change-me-another-random     # protects /api/revalidate
SUPPORT_WHATSAPP=+20XXXXXXXXXX                 # contact links [Open Question]
```

**Rules:** never prefix secrets with `NEXT_PUBLIC_`; never commit `.env*`; rotate keys on suspected exposure; use distinct values per environment (dev / preview / production) and a **separate staging spreadsheet pair** for non-production.

```ts
// src/lib/env.ts
import "server-only";
import { z } from "zod";

const schema = z.object({
  GOOGLE_SERVICE_ACCOUNT_EMAIL: z.string().email(),
  GOOGLE_PRIVATE_KEY: z.string().min(100).transform((k) => k.replace(/\\n/g, "\n")),
  GOOGLE_CATALOG_SHEET_ID: z.string().min(10),
  GOOGLE_OPS_SHEET_ID: z.string().min(10),
  GOOGLE_DRIVE_PRODUCTS_FOLDER_ID: z.string().optional(),
  ORDER_TOKEN_SECRET: z.string().min(32),
  REVALIDATE_SECRET: z.string().min(16),
});
export const env = schema.parse(process.env); // fails fast at boot with a clear error
```

### 5.2 Google Cloud setup (one-time)

1. **Create a project** at console.cloud.google.com (e.g. `zetaaxis-prod`; create a second for staging if desired).
2. **Enable APIs:** *Google Sheets API* and *Google Drive API* (APIs & Services → Library).
3. **Create a service account** (IAM & Admin → Service Accounts) named `zetaaxis-app`. No project roles are needed for Sheets/Drive access.
4. **Create a JSON key** (Keys → Add key). Copy `client_email` and `private_key` into the env vars; delete the downloaded file from disk. (If your organisation forbids long-lived keys, use workload identity federation — more setup; not needed for MVP.)
5. **Create the spreadsheets** (§7) and **share each** with the service-account email: *Catalog* → **Viewer** (read-only is enough; least privilege) · *Operations* → **Editor**.
6. **Create the Drive folder** `ZetaAxis/Products` and share it with the service account as **Viewer**. Do **not** need "Anyone with the link" if you use the proxy (§8). Product images may be organised in sub-folders by category.
7. **Scopes used:** `https://www.googleapis.com/auth/spreadsheets` and `https://www.googleapis.com/auth/drive.readonly` (add `drive.file` + Editor access only when FT-27 attachments are built).
8. **Quotas & alerts:** open *APIs & Services → Quotas* for the Sheets API; set an alert at ~70 % of per-minute limits. ⚠ Defaults at time of writing are on the order of **300 read and 300 write requests per minute per project (60 per user per project)**; confirm in the console.
9. **Billing:** Sheets/Drive APIs are free within quotas; no billing account is required for the MVP.

---

## 6. Server-side data access layer

### 6.1 Google clients (single place for SDK usage)

```ts
// src/lib/google/auth.ts
import "server-only";
import { JWT } from "google-auth-library";
import { env } from "@/lib/env";

let jwt: JWT | undefined;
export const googleAuth = () =>
  (jwt ??= new JWT({
    email: env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
    key: env.GOOGLE_PRIVATE_KEY,
    scopes: [
      "https://www.googleapis.com/auth/spreadsheets",
      "https://www.googleapis.com/auth/drive.readonly",
    ],
  }));
```

```ts
// src/lib/google/sheets.ts
import "server-only";
import { sheets } from "@googleapis/sheets";
import { googleAuth } from "./auth";

const client = () => sheets({ version: "v4", auth: googleAuth() });
export type Row = Record<string, string>;

/** Read a whole tab as objects keyed by the header row (robust to column re-ordering). */
export async function readTable(spreadsheetId: string, tab: string): Promise<Row[]> {
  const res = await withRetry(() =>
    client().spreadsheets.values.get({
      spreadsheetId,
      range: `${tab}!A1:AZ`,
      valueRenderOption: "UNFORMATTED_VALUE",
    }),
  );
  const [header = [], ...rows] = (res.data.values ?? []) as unknown[][];
  const keys = header.map((h) => String(h).trim());
  return rows
    .filter((r) => r.some((c) => c !== "" && c != null))
    .map((r) => Object.fromEntries(keys.map((k, i) => [k, r[i] == null ? "" : String(r[i])])));
}

/** Read several tabs in ONE API call (saves quota). */
export async function readTables(spreadsheetId: string, tabs: string[]): Promise<Record<string, Row[]>> {
  const res = await withRetry(() =>
    client().spreadsheets.values.batchGet({
      spreadsheetId,
      ranges: tabs.map((t) => `${t}!A1:AZ`),
      valueRenderOption: "UNFORMATTED_VALUE",
    }),
  );
  const out: Record<string, Row[]> = {};
  res.data.valueRanges?.forEach((vr, i) => {
    const [header = [], ...rows] = (vr.values ?? []) as unknown[][];
    const keys = header.map((h) => String(h).trim());
    out[tabs[i]] = rows
      .filter((r) => r.some((c) => c !== "" && c != null))
      .map((r) => Object.fromEntries(keys.map((k, j) => [k, r[j] == null ? "" : String(r[j])])));
  });
  return out;
}

/** Append one row, mapping object keys onto the live header order. */
export async function appendRow(spreadsheetId: string, tab: string, data: Row) {
  const head = await withRetry(() =>
    client().spreadsheets.values.get({ spreadsheetId, range: `${tab}!1:1` }),
  );
  const keys = ((head.data.values?.[0] ?? []) as string[]).map((h) => String(h).trim());
  const values = [keys.map((k) => neutralise(data[k] ?? ""))];
  await withRetry(() =>
    client().spreadsheets.values.append({
      spreadsheetId,
      range: `${tab}!A1`,
      valueInputOption: "RAW",          // never let Sheets parse user input as formulas
      insertDataOption: "INSERT_ROWS",
      requestBody: { values },
    }),
  );
}

/** Spreadsheet-injection guard for later CSV/Excel export. */
const neutralise = (v: string) => (/^[=+\-@\t\r]/.test(v) ? `'${v}` : v);

/** Retry 429/5xx with exponential backoff + jitter. */
async function withRetry<T>(fn: () => Promise<T>, tries = 4): Promise<T> {
  for (let i = 0; ; i++) {
    try { return await fn(); }
    catch (e: any) {
      const status = e?.code ?? e?.response?.status;
      if (i >= tries - 1 || ![429, 500, 502, 503, 504].includes(status)) throw e;
      await new Promise((r) => setTimeout(r, 2 ** i * 400 + Math.random() * 250));
    }
  }
}
```

### 6.2 Mapping rows to typed domain objects (Zod)

```ts
// src/lib/data/mappers.ts
import { z } from "zod";
import type { Row } from "@/lib/google/sheets";

const bool = z.preprocess((v) => ["true", "1", "yes"].includes(String(v).toLowerCase()), z.boolean());
const list = (sep = "|") => z.preprocess((v) => String(v ?? "").split(sep).map((s) => s.trim()).filter(Boolean), z.array(z.string()));

export const ProductSchema = z.object({
  product_id: z.string().min(1),
  slug: z.string().regex(/^[a-z0-9-]+$/),
  name: z.string().min(1),
  subtitle: z.string().optional().default(""),
  description: z.string().optional().default(""),
  category_id: z.string().min(1),
  shop_id: z.string().optional().default("zetaaxis"),
  design_type: z.string().optional().default(""),
  price_egp: z.coerce.number().nonnegative(),
  compare_at_price_egp: z.coerce.number().optional(),
  sizes: list(),
  colors: list(),                      // "Black:#000000|White:#FFFFFF"
  image_file_ids: list(),              // Drive file IDs or URLs (normalised later)
  stock_status: z.enum(["in_stock", "low", "out"]).default("in_stock"),
  is_customizable: bool, is_featured: bool, is_active: bool,
  tags: list(),
  created_at: z.string().optional().default(""),
}).transform((p) => ({
  id: p.product_id, slug: p.slug, name: p.name, subtitle: p.subtitle, description: p.description,
  categoryId: p.category_id, shopId: p.shop_id, designType: p.design_type,
  price: p.price_egp, compareAtPrice: p.compare_at_price_egp,
  sizes: p.sizes,
  colors: p.colors.map((c) => { const [name, hex] = c.split(":"); return { name, hex: hex ?? "" }; }),
  imageFileIds: p.image_file_ids.map(extractDriveFileId),
  stockStatus: p.stock_status, isCustomizable: p.is_customizable, isFeatured: p.is_featured,
  isActive: p.is_active, tags: p.tags, createdAt: p.created_at,
}));
export type Product = z.infer<typeof ProductSchema>;

/** Accepts a bare file ID or any common Drive URL form. */
export function extractDriveFileId(input: string): string {
  const m = input.match(/\/d\/([A-Za-z0-9_-]{10,})/) ?? input.match(/[?&]id=([A-Za-z0-9_-]{10,})/);
  return m ? m[1] : input.trim();
}

/** Parse rows; invalid rows are skipped and logged, never crash the page. */
export function parseRows<T>(schema: z.ZodType<T, any, any>, rows: Row[], label: string): T[] {
  return rows.flatMap((r, i) => {
    const res = schema.safeParse(r);
    if (res.success) return [res.data];
    console.error(`[data] ${label} row ${i + 2} skipped:`, res.error.issues.map((x) => x.path.join(".") + " " + x.message).join("; "));
    return [];
  });
}
```

### 6.3 Cached catalogue access (the only read path for pages)

```ts
// src/lib/data/catalog.ts
import "server-only";
import { unstable_cache } from "next/cache";   // ⚠ swap for the "use cache" directive if enabled in your Next.js version; keep the API of this file unchanged
import { env } from "@/lib/env";
import { readTables } from "@/lib/google/sheets";
import { ProductSchema, parseRows } from "./mappers";
import { CategorySchema } from "./mappers";   // defined next to ProductSchema (same pattern; omitted here for brevity)

export const CATALOG_TAG = "catalog";

const load = unstable_cache(
  async () => {
    const t = await readTables(env.GOOGLE_CATALOG_SHEET_ID, ["Products", "Categories", "Settings", "ShippingRates", "Services"]);
    return {
      products: parseRows(ProductSchema, t.Products, "Products").filter((p) => p.isActive),
      categories: parseRows(CategorySchema, t.Categories, "Categories"),
      settings: Object.fromEntries(t.Settings.map((r) => [r.key, r.value])),
      shipping: t.ShippingRates,
      services: t.Services,
    };
  },
  ["catalog-v1"],
  { revalidate: 300, tags: [CATALOG_TAG] },   // 5 min TTL + on-demand bust
);

export const getCatalog = () => load();
/** Set of every Drive file ID referenced by products/categories/services (used by the media proxy allow-list). */
export const getKnownFileIds = async () => {
  const c = await load();
  return new Set([...c.products.flatMap((p) => p.imageFileIds), ...c.categories.map((x) => x.imageFileId).filter(Boolean)]);
};
export const getProductBySlug = async (slug: string) => (await load()).products.find((p) => p.slug === slug);
export const getFeatured = async (n = 6) => (await load()).products.filter((p) => p.isFeatured).slice(0, n);
```

### 6.4 Repository interface (migration seam)

```ts
// src/lib/data/orders.ts
export interface OrderRepository {
  exists(orderId: string): Promise<boolean>;
  create(order: NewOrder): Promise<void>;
  findForTracking(orderId: string): Promise<TrackedOrder | null>;
}
export const orderRepository: OrderRepository = sheetsOrderRepository; // swap for Postgres later
```

---

## 7. Data models and Google Sheets structure

### 7.1 Spreadsheet layout

| Spreadsheet | Tab | Written by | Read by | MVP |
|---|---|---|---|---|
| **ZetaAxis Catalog** | `Products` | Staff | App (cached) | ✅ |
| | `Categories` | Staff | App | ✅ |
| | `Services` | Staff | App | ✅ |
| | `ShippingRates` | Staff | App | ✅ |
| | `Settings` (key/value: hero copy, support phone, banners on/off) | Staff | App | ✅ |
| | `Collections`, `Shops`, `Promotions` | Staff | App | P1 |
| **ZetaAxis Operations** (private) | `Orders` | App (append), Staff (status columns) | App | ✅ |
| | `ServiceRequests` | App | Staff | ✅ |
| | `NotifyRequests` | App | Staff | P1 |

Conventions: row 1 = header (snake_case, never renamed once live); no merged cells, no blank header cells, no data above the header; freeze row 1; format number columns as *plain number* (no currency symbols); use **Data validation** drop-downs for enums (`stock_status`, `status`); protect header rows and the app-written columns; one fact per cell; IDs are lowercase `kebab-case`; the sheet limit is 10 million cells per spreadsheet — ample for MVP.

### 7.2 `Products` (Catalog)

| Column | Type | Example | Notes |
|---|---|---|---|
| `product_id` | string (unique) | `zx-hoodie-001` | Immutable |
| `slug` | string (unique) | `zetaaxis-hoodie` | URL, `[a-z0-9-]` |
| `name` | string | `ZetaAxis Hoodie` | |
| `subtitle` | string | `Premium Cotton` | Shown on cards **[F5]** |
| `description` | text | | |
| `category_id` | FK → Categories | `apparel` | |
| `shop_id` | string | `zetaaxis` | Always `zetaaxis` in MVP; supports marketplace later |
| `design_type` | enum | `originals` | `originals\|limited\|community\|basic` **[F5]** |
| `price_egp` | number | `620` | |
| `compare_at_price_egp` | number? | `750` | Strike-through |
| `sizes` | list `\|` | `S\|M\|L\|XL` | Empty = one-size |
| `colors` | list `\|` | `Black:#000000\|White:#FFFFFF` | |
| `image_file_ids` | list `\|` | `1AbC…\|1DeF…` | First = primary; URLs accepted |
| `stock_status` | enum | `in_stock` | `in_stock\|low\|out` |
| `is_customizable` | bool | `FALSE` | |
| `is_featured` | bool | `TRUE` | Drives "Trending Now" |
| `is_active` | bool | `TRUE` | Soft delete |
| `tags` | list `\|` | `hoodie\|streetwear` | Search |
| `created_at` | ISO date | `2026-11-02` | "Newest" sort |

### 7.3 `Categories`, `Services`, `ShippingRates`, `Settings`

| Tab | Columns |
|---|---|
| `Categories` | `category_id`, `name`, `slug`, `icon`, `image_file_id`, `sort_order`, `subtitle` (e.g. "T-Shirts, Hoodies, …" **[F2]**), `is_active` |
| `Services` | `service_id`, `slug`, `name`, `summary`, `description`, `image_file_id`, `starting_price_egp?`, `lead_time_days?`, `is_active` |
| `ShippingRates` | `governorate`, `fee_egp`, `eta_min_days`, `eta_max_days` |
| `Settings` | `key`, `value` — e.g. `support_phone`, `support_whatsapp`, `free_shipping_threshold_egp`, `show_marketplace` |

### 7.4 `Orders` (Operations) — one row per order

| Column | Type | Written by | Notes |
|---|---|---|---|
| `order_id` | string | App | `ZA-` + 8-char Crockford base32, derived from the submission ID (idempotent) |
| `created_at` | ISO datetime | App | UTC |
| `status` | enum | **Staff** | see 7.6 |
| `order_type` | enum | App | `ready_made` \| `custom` |
| `customer_name`, `phone`, `email` | string | App | `phone` normalised to `+20…` |
| `governorate`, `city`, `address`, `notes` | string | App | |
| `payment_method` | enum | App | `cod` (MVP) |
| `subtotal_egp`, `shipping_fee_egp`, `total_egp` | number | App | Server-computed |
| `items_summary` | text | App | Human-readable: `2× ZetaAxis Hoodie (L, Black)` |
| `items_json` | JSON text | App | Authoritative line items snapshot: `[{"id","name","unitPrice","qty","size","color"}]` |
| `eta_date` | date | Staff (optional) | Else computed from `ShippingRates` |
| `ts_received`, `ts_confirmed`, `ts_design_approved`, `ts_in_production`, `ts_quality_check`, `ts_out_for_delivery`, `ts_delivered` | datetime | Staff (App sets `ts_received`) | Drive the dates on the timeline **[F11]** |
| `staff_notes` | text | Staff | Never shown to customers |
| `submission_id` | string | App | Idempotency |

*Why a single row with `items_json`:* one `append` call = one atomic write; two tabs would require two non-transactional writes and a possible half-written order. Normalise to an `OrderItems` tab/table only when reporting needs it.

### 7.5 `ServiceRequests`, `NotifyRequests`

`ServiceRequests`: `request_id`, `created_at`, `status` (`new|contacted|quoted|accepted|rejected|done`), `service_id`, `request_type` (`service|custom_order`), `name`, `phone`, `email`, `quantity`, `description`, `attachment_urls` (P1), `staff_notes`, `submission_id`.
`NotifyRequests` (P1): `created_at`, `product_id`, `contact`, `notified_at`.

### 7.6 Status model **[Interpretation of F11 + F12]**

```ts
// src/lib/domain/status.ts
export const STATUSES = ["received","confirmed","design_approved","in_production","quality_check",
  "ready_for_shipment","out_for_delivery","delivered","completed","cancelled"] as const;
export type Status = (typeof STATUSES)[number];

/** Customer-facing steps per order type. F11 shows the custom flow; ready-made orders skip design/production. */
export const FLOW = {
  custom:     ["design_approved","in_production","quality_check","out_for_delivery","delivered"],
  ready_made: ["received","confirmed","out_for_delivery","delivered"],
} as const;
// "Rework" in F12 is an internal loop → customer still sees "quality_check". "completed" = delivery confirmed + rated (post-MVP).
```
**[Open Question]** Confirm the labels and whether ready-made orders should show the production steps.

---

## 8. Product retrieval and rendering with Google Drive images

### 8.1 Options and recommendation

| Option | URL form | Pros | Cons |
|---|---|---|---|
| **A — Server proxy (recommended)** | `/api/media/{fileId}` → Drive API `files.get?alt=media` with service account | Files stay **private**; one stable URL; CDN-cacheable; allows allow-listing, size/format control; unaffected by Drive hot-link throttling | Counts toward Drive API quota on cache *misses* only; needs a Node route |
| B — Public file + Drive thumbnail URL | `https://drive.google.com/thumbnail?id={id}&sz=w1000` or `https://lh3.googleusercontent.com/d/{id}=w1000` | Zero server code | ⚠ Not a documented/supported hot-link API; can return 429/interstitials under load; requires "Anyone with the link"; no SLA |
| C — `drive.google.com/uc?export=view&id=` | — | — | **Avoid**: throttled, may serve HTML interstitials |

**Use A.** Keep B only as a documented emergency fallback (`remotePatterns` for `lh3.googleusercontent.com`). If Sheets contain Drive *URLs*, `extractDriveFileId()` (§6.2) normalises them to IDs, so either input style works. **Staff conventions:** upload images as JPEG/PNG/WebP, ≥ 1200 px on the long edge, < 5 MB, file names `product-slug_1.jpg`; keep folder shared with the service account.

### 8.2 Media route

```ts
// src/app/api/media/[fileId]/route.ts
import { Readable } from "node:stream";
import { drive } from "@googleapis/drive";
import { googleAuth } from "@/lib/google/auth";
import { getKnownFileIds } from "@/lib/data/catalog";

export const runtime = "nodejs";

const ID = /^[A-Za-z0-9_-]{10,80}$/;

export async function GET(_req: Request, { params }: { params: Promise<{ fileId: string }> }) {
  const { fileId } = await params;
  if (!ID.test(fileId)) return new Response("Bad request", { status: 400 });

  // Only serve files referenced by the catalogue → the proxy can't be abused to read arbitrary Drive files.
  if (!(await getKnownFileIds()).has(fileId)) return new Response("Not found", { status: 404 });

  const api = drive({ version: "v3", auth: googleAuth() });
  try {
    const meta = await api.files.get({ fileId, fields: "mimeType,size" });
    const mime = meta.data.mimeType ?? "";
    if (!/^image\/(jpeg|png|webp|gif|avif)$/.test(mime)) return new Response("Unsupported", { status: 415 });

    const file = await api.files.get({ fileId, alt: "media" }, { responseType: "stream" });
    return new Response(Readable.toWeb(file.data as Readable) as ReadableStream, {
      headers: {
        "Content-Type": mime,
        // CDN keeps it 1 day, serves stale for a week while revalidating; browser 1 hour.
        "Cache-Control": "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (e: any) {
    const status = e?.code === 404 ? 404 : e?.code === 429 ? 503 : 502;
    return new Response("Image unavailable", { status, headers: { "Retry-After": "30" } });
  }
}
```

`getKnownFileIds()` is derived from the cached catalogue (product, category, service image IDs). Because the optimiser and CDN cache the result, Drive is only called on a cache miss.

### 8.3 Rendering component

```tsx
// src/components/catalog/ProductImage.tsx
import Image from "next/image";

export function ProductImage({ fileId, alt, sizes, priority = false }: {
  fileId?: string; alt: string; sizes: string; priority?: boolean;
}) {
  if (!fileId) return <div className="aspect-square rounded-lg bg-brand-50" role="img" aria-label={alt} />;
  return (
    <Image
      src={`/api/media/${fileId}`}
      alt={alt}
      width={800} height={800}
      sizes={sizes}                    // e.g. "(min-width:1280px) 18vw, (min-width:768px) 30vw, 46vw"
      priority={priority}              // only for above-the-fold hero/first row
      className="aspect-square h-auto w-full object-contain"
    />
  );
}
```

**Image performance rules:** `sizes` on every image; `priority` only on LCP images; fixed aspect ratio to prevent layout shift; AVIF/WebP via the optimiser; ≤ 24 products per listing page; lazy-load below the fold; show a neutral placeholder if an image fails.

### 8.4 Listing and product page data flow

```tsx
// src/app/(store)/store/page.tsx  (Server Component)
import { getCatalog } from "@/lib/data/catalog";
import { applyFilters, parseFilters } from "@/lib/domain/filters";

export default async function StorePage({ searchParams }: { searchParams: Promise<Record<string, string | string[]>> }) {
  const [{ products, categories }, sp] = await Promise.all([getCatalog(), searchParams]);
  const filters = parseFilters(sp);                    // Zod-validated, defaults applied
  const { items, facets, pageCount } = applyFilters(products, filters);   // pure, in-memory
  return /* <StoreHero/> <CategoryTabs/> <FilterPanel facets={facets}/> <ProductGrid products={items}/> <Pagination/> */ null;
}
```
```tsx
// src/app/(store)/products/[slug]/page.tsx
export const revalidate = 300;
export async function generateStaticParams() {
  return (await getCatalog()).products.map((p) => ({ slug: p.slug }));
}
export async function generateMetadata({ params }) { /* name, description, og:image=/api/media/<primary> */ }
```

---

## 9. Request submission: orders and service requests

### 9.1 Server Actions vs Route Handlers

| Need | Mechanism | Why |
|---|---|---|
| Checkout, service request, order lookup, notify me | **Server Action** (`"use server"`) | Form-bound, progressive enhancement, built-in Origin check; typed return for `useActionState` |
| Image proxy, cache revalidation, health, future payment webhook | **Route Handler** | Needs raw HTTP semantics, streaming, external callers |
| Reading data for pages | Server Components → `lib/data` | No client fetch; no API surface |

> Server Actions are **public POST endpoints**. Treat every action as an untrusted API: validate input, never trust client-computed values, rate-limit, don't leak internals.

### 9.2 Validation schema

```ts
// src/lib/validation/checkout.ts
import { z } from "zod";

export const EG_MOBILE = /^(?:\+?20|0)?1[0125]\d{8}$/;   // ⚠ assumption: Egyptian mobiles only [Open Question]

export const CheckoutSchema = z.object({
  submissionId: z.string().uuid(),
  name: z.string().trim().min(2).max(80),
  phone: z.string().trim().regex(EG_MOBILE, "Enter a valid Egyptian mobile number"),
  email: z.string().trim().email().max(120).optional().or(z.literal("")),
  governorate: z.string().min(2).max(40),
  city: z.string().trim().min(2).max(60),
  address: z.string().trim().min(8).max(240),
  notes: z.string().trim().max(500).optional().default(""),
  paymentMethod: z.enum(["cod"]),
  honeypot: z.string().max(0),                       // must stay empty
  openedAt: z.coerce.number(),                       // ms epoch when the form mounted (min-time check)
  items: z.array(z.object({
    productId: z.string().min(1).max(60),
    size: z.string().max(10).optional().default(""),
    color: z.string().max(30).optional().default(""),
    qty: z.coerce.number().int().min(1).max(20),
  })).min(1).max(30),
});
```

### 9.3 Server-side pricing (never trust the client)

```ts
// src/lib/domain/pricing.ts
export function priceCart(items: CartInput[], catalog: Catalog, governorate: string) {
  const lines = items.map((i) => {
    const p = catalog.products.find((x) => x.id === i.productId);
    if (!p) throw new OrderError("ITEM_UNAVAILABLE", `Unknown product ${i.productId}`);
    if (p.stockStatus === "out") throw new OrderError("OUT_OF_STOCK", p.name);
    if (p.sizes.length && !p.sizes.includes(i.size)) throw new OrderError("INVALID_VARIANT", p.name);
    if (p.colors.length && !p.colors.some((c) => c.name === i.color)) throw new OrderError("INVALID_VARIANT", p.name);
    return { id: p.id, name: p.name, unitPrice: p.price, qty: i.qty, size: i.size, color: i.color, lineTotal: p.price * i.qty };
  });
  const subtotal = lines.reduce((s, l) => s + l.lineTotal, 0);
  const rate = catalog.shipping.find((r) => r.governorate === governorate);
  if (!rate) throw new OrderError("NO_SHIPPING_RATE", governorate);
  return { lines, subtotal, shipping: Number(rate.fee_egp), total: subtotal + Number(rate.fee_egp) };
}
```

### 9.4 Checkout Server Action

```ts
// src/app/(store)/checkout/actions.ts
"use server";
import { redirect } from "next/navigation";
import { CheckoutSchema } from "@/lib/validation/checkout";
import { getCatalog } from "@/lib/data/catalog";
import { priceCart } from "@/lib/domain/pricing";
import { orderIdFromSubmission } from "@/lib/domain/ids";
import { signOrderToken } from "@/lib/domain/tokens";
import { orderRepository } from "@/lib/data/orders";
import { normalisePhone } from "@/lib/utils";

export type CheckoutState = { ok: false; fieldErrors?: Record<string, string[]>; message?: string } | undefined;

export async function submitOrder(_prev: CheckoutState, formData: FormData): Promise<CheckoutState> {
  const raw = Object.fromEntries(formData);
  const parsed = CheckoutSchema.safeParse({ ...raw, items: JSON.parse(String(raw.items ?? "[]")) });
  if (!parsed.success) return { ok: false, fieldErrors: parsed.error.flatten().fieldErrors };

  const d = parsed.data;
  if (Date.now() - d.openedAt < 3000) return { ok: false, message: "Please try again." };   // bot heuristic

  let orderId: string;
  try {
    const catalog = await getCatalog();
    const priced = priceCart(d.items, catalog, d.governorate);
    orderId = orderIdFromSubmission(d.submissionId);

    if (!(await orderRepository.exists(orderId))) {            // idempotent retry
      await orderRepository.create({
        orderId, submissionId: d.submissionId, createdAt: new Date().toISOString(),
        customer: { name: d.name, phone: normalisePhone(d.phone), email: d.email },
        address: { governorate: d.governorate, city: d.city, line: d.address, notes: d.notes },
        paymentMethod: d.paymentMethod, ...priced,
      });
    }
  } catch (e) {
    if (e instanceof OrderError) return { ok: false, message: friendlyMessage(e) };
    console.error("[submitOrder]", e);                          // log details server-side only
    return { ok: false, message: "We couldn't place your order right now. Please try again in a moment." };
  }
  redirect(`/order/confirmation/${orderId}?t=${signOrderToken(orderId)}`);   // redirect() throws → keep outside try/catch
}
```

*Order IDs & tokens:*

```ts
// src/lib/domain/ids.ts
import { createHash } from "node:crypto";
const ALPHABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ"; // Crockford base32 (no I L O U)
export const orderIdFromSubmission = (submissionId: string) => {
  const h = createHash("sha256").update(submissionId).digest();
  return "ZA-" + Array.from(h.subarray(0, 8), (b) => ALPHABET[b % 32]).join("");
};
// src/lib/domain/tokens.ts
import { createHmac, timingSafeEqual } from "node:crypto";
import { env } from "@/lib/env";
export const signOrderToken = (id: string) => createHmac("sha256", env.ORDER_TOKEN_SECRET).update(id).digest("base64url").slice(0, 22);
export const verifyOrderToken = (id: string, t: string) => {
  const a = Buffer.from(signOrderToken(id)), b = Buffer.from(t ?? "");
  return a.length === b.length && timingSafeEqual(a, b);
};
```
The confirmation and tracking pages call `verifyOrderToken` and show `notFound()` otherwise. Tracking lookup (`/track`) verifies `orderId + phone`, then redirects to the tokenised URL.

### 9.5 Service request action (same pattern)
`submitServiceRequest`: Zod (`serviceId`, `name`, `phone`, `description` ≤ 1,000, `quantity?`, `honeypot`, `submissionId`) → `appendRow(OPS, "ServiceRequests", …)` → success state with `request_id`. Attachments are P1 (FT-27): server action receives `File`, enforces type/size (≤ 5 MB; PDF/PNG/JPG/AI/SVG as decided), uploads to a Drive folder via `drive.files.create` (needs Editor on that folder + `drive.file` scope), stores the resulting URL.

### 9.6 Cache revalidation endpoint

```ts
// src/app/api/revalidate/route.ts
import { revalidateTag } from "next/cache";
import { env } from "@/lib/env";
import { CATALOG_TAG } from "@/lib/data/catalog";

export async function POST(req: Request) {
  if (req.headers.get("x-revalidate-secret") !== env.REVALIDATE_SECRET) return new Response("Unauthorized", { status: 401 });
  revalidateTag(CATALOG_TAG /* ⚠ some Next.js versions require a second profile argument */);
  return Response.json({ revalidated: true, at: Date.now() });
}
```
**Optional Apps Script** bound to the Catalog spreadsheet: an installable `onEdit` trigger calls `UrlFetchApp.fetch(".../api/revalidate", {method:"post", headers:{"x-revalidate-secret": …}})` (debounced) so edits go live in seconds. Without it, edits propagate within the 5-minute TTL.

### 9.7 Error handling policy

| Layer | Behaviour |
|---|---|
| Validation failure | Return field errors (no throw); form keeps entered values |
| Business rule (out of stock, bad variant, no shipping rate) | Typed `OrderError` → friendly message, cart flagged |
| Google 429/5xx | `withRetry` (exp. backoff, 4 tries) → else generic "try again" + log with request ID |
| Google 403/404 (config) | Log high-severity; show generic error; `/api/health` fails |
| Page data read fails | `error.tsx` boundary; **stale-if-error**: serve last cached catalogue if available |
| Unexpected | Never show stack traces/IDs of Sheets; log server-side (add Sentry optionally) |

---

## 10. Authentication, authorization and security

### 10.1 Auth requirements from the documented workflows
**[Source]** The prototype has *Customer Login* (F10), role-based portals (F15) and owner/shop dashboards (F19). **[Recommendation]** For the MVP:
- **Customers:** **no accounts**. Guest checkout; order access through `orderId + phone` lookup and HMAC-signed URL token (§9.4).
- **Staff:** work in Google Sheets under Google's own access control (Editors list on the Operations spreadsheet). **No admin web app** in MVP.
- **P1 admin (`/admin`, FT-20):** Auth.js (NextAuth) with the **Google provider** and an `ADMIN_EMAILS` allow-list; protect via middleware/proxy (⚠ `middleware.ts`, renamed `proxy.ts` in Next.js 16 — use what your version documents) **and** re-check the session inside each admin Server Action (middleware alone is not sufficient).
- **P2:** customer accounts require a real database ([03 §7](./03-Features-and-MVP-Prioritization.md)); do not implement passwords on top of Sheets.

### 10.2 Security checklist

| Area | Control |
|---|---|
| Secrets | Service-account key only in server env; `import "server-only"` in all `lib/google/*`; never log the key; Git secret scanning on |
| Least privilege | Catalog sheet **Viewer**; Operations **Editor**; Drive **Viewer**; separate service accounts per environment |
| PII | Orders contain names/phones/addresses → Operations spreadsheet shared with named staff only (no link sharing); keep access list reviewed; retention policy (e.g. archive orders > 24 months) **[Open Question: legal/retention requirements]**; privacy page (FT-15) |
| Input | Zod on every action; length limits; reject unknown fields; trim/normalise phone |
| Sheet injection | `valueInputOption: "RAW"` and leading `= + - @` neutralised (§6.1) |
| Spam/abuse | Honeypot + min-fill-time + host-level rate limiting; add Cloudflare Turnstile if spam appears; per-IP in-memory limiter is only best-effort on serverless (instances don't share memory) → use Upstash Redis *only if* abuse justifies |
| Enumeration | Random order IDs; generic "not found"; HMAC token on order pages; phone required for lookup |
| Price tampering | Server re-prices from the catalogue (§9.3) |
| Transport/headers | HTTPS only; security headers (§3); CSP (nonce-based) added in Phase 5 |
| CSRF | Server Actions enforce Origin/Host matching; Route Handlers that mutate require secret header |
| Dependency hygiene | `bun audit`/Dependabot; pin major versions |
| Image proxy | Allow-list file IDs from catalogue; MIME allow-list; no user-controlled URLs (no SSRF) |

---

## 11. Caching, performance, quotas and data consistency

### 11.1 Quota-aware read strategy
Budget: if the Sheets limit is ~300 reads/min/project, one catalogue refresh (`batchGet` of 5 tabs = **1 request**) every 5 minutes is ≈ 0.2 req/min — three orders of magnitude of headroom. Order submission = 1 read (`Orders!A:A` existence check) + 1 header read + 1 append ≈ 3 requests → comfortably supports ~50 orders/min. ⚠ Confirm current quotas.

### 11.2 Layers

| Layer | What | TTL |
|---|---|---|
| Next data cache (`unstable_cache`/`use cache`) | Whole catalogue (§6.3) | 300 s + tag bust |
| ISR | Product pages, home, store shell | 300 s (`revalidate`) |
| Image optimiser + CDN | `/api/media` and `/_next/image` | 1 day (stale-while-revalidate 7 d) |
| Browser | Static assets, images | Immutable hashed assets; 1 h for media |
| Orders (tracking) | **Not cached long**: `revalidate: 30` or `no-store` | Status must be fresh |

### 11.3 Consistency rules
- **Catalogue:** eventually consistent (≤ 5 min or immediate with webhook). Acceptable.
- **Stock:** advisory only. Order confirmation by staff handles oversell; show "Low stock" from `stock_status`. If oversell becomes a problem → database migration trigger.
- **Orders:** idempotent create; append-only from the app; staff edit only status/timestamp/notes columns (protected ranges).
- **Concurrent edits:** staff and app write different columns/rows; Sheets "last write wins" per cell. Never let the app rewrite existing rows.
- **Backups:** nightly Apps Script copy of both spreadsheets (or Google Takeout); Drive folder versioning.

### 11.4 Performance budget **[Recommendation]**
LCP ≤ 2.5 s (4G mobile), CLS ≤ 0.1, INP ≤ 200 ms; JS per route < 150 kB gz; client components only where listed in [02 §5](./02-Pages-and-Components.md). Fonts via `next/font` (no layout shift). No blocking third-party scripts.

---

## 12. Testing strategy

| Level | Tool | Scope | Examples |
|---|---|---|---|
| Unit | `bun test` | Pure logic | `extractDriveFileId`, row→Product mapping (bad rows skipped), `priceCart` (tampered price, bad variant, missing shipping rate), `applyFilters`, `orderIdFromSubmission` determinism, token verify, phone normaliser, formula-neutraliser |
| Contract | `bun test` + fake `OrderRepository` | Actions | `submitOrder` returns field errors; idempotent retry creates one row; Google failure → friendly error |
| Integration (staging Google) | Script/`bun test` against **staging spreadsheets** | Real API | read catalogue; append test order; media route returns image/jpeg; header-mismatch detection |
| E2E | Playwright | Critical paths | Home → Store → filter → product → add to cart → checkout → confirmation → tracking lookup; service request; out-of-stock disabled; empty cart |
| Accessibility | `@axe-core/playwright` | Every P0 page | No critical/serious violations; keyboard-only checkout |
| Responsive/visual | Playwright projects (375, 768, 1280) | Layout regression | Filter drawer on mobile |
| Performance | Lighthouse CI | Home, Store, Product | LCP/CLS budgets |
| Resilience | Manual/test hooks | Failure modes | Simulate 429 from Sheets (stale catalogue still served); revoked key → health fails |
| Security | Manual + checklist | §10.2 | No secrets in client bundle (`grep` build output), token tampering, honeypot |

CI (GitHub Actions): `bun install --frozen-lockfile` → `typecheck` → `lint` → `bun test` → `next build` → Playwright (against staging Sheets via secrets).

---

## 13. Deployment and production configuration

1. **Hosting:** Vercel project connected to Git. Build command `bun run build`; install `bun install` (detected from `bun.lock`). ⚠ Verify the platform's current Bun support for *runtime*; default to Node for serverless functions.
2. **Environments:** Preview (staging spreadsheets) · Production (production spreadsheets). Env vars set per environment (§5.1). Rotate `ORDER_TOKEN_SECRET` only with a plan (it invalidates old links).
3. **Domain & TLS:** custom domain, HTTPS redirect, HSTS.
4. **Region:** place functions near users/Google (e.g. a European region close to Egypt) ⚠ choose per host availability.
5. **Observability:** platform logs + uptime check on `/api/health` (does a 1-cell Sheets read + Drive `about.get`); optional Sentry; alert on Google 403/429 spikes.
6. **Quota alerts** in Google Cloud (§5.2).
7. **Runbooks (for staff):** how to add/update a product; how to upload an image; how to update an order status/timestamps; how to bust the cache; what to do if the site shows "temporarily unavailable".
8. **Launch checklist:** staging UAT; real catalogue loaded; ≥ 3 test orders end-to-end; legal pages; robots/sitemap; 404/500 pages; analytics (if chosen); backup job live; credentials rotated after testing.
9. **Alternative (self-hosted):** a container running `next start` behind a CDN; the same env vars; images must still sit behind a CDN because Drive is not a CDN.

---

## 14. Implementation phases

Estimates assume one experienced full-stack developer; "d" = working days.

### Phase 0 — Foundations and design system (≈ 3 d)
1. **Objective:** A deployable skeleton with the visual language in place.
2. **Features:** FT-18 (responsive shell) groundwork, FT-15 shells, FT-16 baseline.
3. **Files/components:** project scaffold (§3); `globals.css` tokens; `components/ui/*` (Button, Input, Select, Checkbox, Chip/Badge, Skeleton, Toast, Dialog, Price); `SiteHeader`, `SiteFooter`, `MobileNav`, `Breadcrumbs`; `not-found.tsx`, `error.tsx`; `.env.example`; CI workflow.
4. **Steps:** init with Bun → install deps → configure Tailwind tokens ([01 §10](./01-UI-UX-and-Design-System.md)) → build primitives with all states ([01 §7](./01-UI-UX-and-Design-System.md)) → layout shell (header/footer, responsive nav) → connect repo to hosting → first deploy.
5. **Expected outcome:** A styled, responsive empty site live on a preview URL; a Storybook-less "kitchen sink" page (`/dev/ui`, excluded from production) to review components.
6. **Acceptance criteria:** Lighthouse a11y ≥ 95 on the shell; keyboard navigation through header/menu; tokens used (no raw HEX in components); CI green.
7. **Dependencies/challenges:** Logo/brand assets and fonts needed ([01 §11 Q1](./01-UI-UX-and-Design-System.md)); no mobile designs supplied → derive from system.

### Phase 1 — Google integration and data layer (≈ 4 d)
1. **Objective:** Safe, cached, typed server-side access to Sheets and Drive.
2. **Features:** FT-12, FT-05 (foundation), data parts of FT-17.
3. **Files:** `lib/env.ts`; `lib/google/{auth,sheets,drive}.ts`; `lib/data/{types,mappers,catalog,orders,requests}.ts`; `app/api/media/[fileId]/route.ts`; `app/api/revalidate/route.ts`; `app/api/health/route.ts`; unit tests; **the two spreadsheets and Drive folder** with sample data (20–30 products).
4. **Steps:** Google Cloud setup (§5.2) → create spreadsheets with header rows and data validation (§7) → implement clients with retry → mappers with Zod and row-skip logging → cached `getCatalog` → media proxy with ID allow-list → health endpoint → unit tests on mappers/ID extraction → staging smoke test.
5. **Expected outcome:** `getCatalog()` returns typed products; `/api/media/<id>` returns an optimised-ready image; `/api/health` is green.
6. **Acceptance criteria:** invalid rows are skipped with a log (no crash); a renamed/missing header is reported clearly; 100 consecutive catalogue reads trigger **one** Sheets request (verified by logs); no Google package appears in the client bundle; key never logged.
7. **Dependencies/challenges:** Google Cloud access/ownership; ⚠ Drive file-sharing mistakes (403); header drift when staff edit sheets → protect header row; large images (reject/resize guidance); verify Drive streaming works on the chosen host runtime.

### Phase 2 — Catalogue: Home, Store, Product, Search (≈ 6 d)
1. **Objective:** Visitors can browse and find products.
2. **Features:** FT-01, FT-02, FT-03, FT-04, FT-06, FT-13, FT-05 (rendering).
3. **Files:** `app/(store)/{page,store/page,store/[category]/page,products/[slug]/page,search/page}.tsx`; `components/home/*`, `components/catalog/*` (ProductCard, ProductImage, ProductGrid, FilterPanel, CategoryTabs, SortSelect, Pagination), `components/product/*` (Gallery, VariantPicker, QuantityStepper, StockNotice); `lib/domain/filters.ts`; `loading.tsx` files; `sitemap.ts`, `robots.ts`.
4. **Steps:** implement pure `applyFilters` (+tests) → listing page driven by URL params → filter panel (drawer on mobile) → product page with `generateStaticParams`/metadata/JSON-LD → search → home sections hiding unavailable channels → skeletons/empty/error states → image `sizes` tuning.
5. **Expected outcome:** Fully browsable store matching F2/F5 visual language, with data live from Sheets and images from Drive.
6. **Acceptance criteria:** filters/sort/pagination reflect in the URL and survive refresh; category counts computed from data; out-of-stock disables Add-to-Cart; LCP ≤ 2.5 s on Home/Store (mobile throttled); axe: no serious issues; an edit in the Sheet appears within 5 min (or seconds with webhook).
7. **Dependencies/challenges:** Phase 1; real product content and photos; deciding "apply on click" vs live filtering (F5 shows an *Apply Filters* button); keeping client components small.

### Phase 3 — Cart and checkout → order request (≈ 6 d)
1. **Objective:** A visitor can place an order that lands safely in Sheets.
2. **Features:** FT-07, FT-08, FT-09, FT-17 (validation/idempotency/spam).
3. **Files:** `components/cart/{CartProvider,CartLine,CartSummary,CartButton}.tsx`; `components/product/AddToCart.tsx`; `app/(store)/cart/page.tsx`; `app/(store)/checkout/{page,actions}.tsx`; `components/checkout/*`; `lib/validation/checkout.ts`; `lib/domain/{pricing,ids,tokens}.ts`; `lib/data/orders.ts`; confirmation page.
4. **Steps:** cart context + `localStorage` persistence (IDs only) → cart page (re-validated against the latest catalogue; flags removed/out-of-stock items) → checkout form with `useActionState` → `submitOrder` per §9.4 → append via `OrderRepository` → confirmation page with signed token → clear cart on success → unit/contract tests → e2e happy path.
5. **Expected outcome:** End-to-end purchase request; staff see a new row with readable `items_summary`.
6. **Acceptance criteria:** tampered prices/variants rejected; double-click and refresh create exactly **one** row; honeypot/too-fast submissions rejected; Google failure shows a friendly message and keeps form data; order ID shown + token link works; cart survives reload; no PII in logs.
7. **Dependencies/challenges:** shipping rates and delivery zones (**[Open Question]**); payment method decision (COD vs gateway); concurrency of two simultaneous identical submissions (rare; documented); phone/address format rules.

### Phase 4 — Order tracking and services (≈ 5 d)
1. **Objective:** Customers can follow an order; visitors can request services/custom items.
2. **Features:** FT-10, FT-11, FT-14.
3. **Files:** `app/(store)/track/{page,actions}.tsx`, `track/[orderId]/page.tsx`; `components/tracking/*` (OrderLookupForm, OrderSummaryCard, StatusTimeline, JourneyTrack, LiveUpdateCard, EtaCard, SupportTiles); `lib/domain/status.ts`; `app/(store)/services/*`; `components/services/*`; `lib/data/requests.ts`.
4. **Steps:** status model + FLOW config (§7.6) → `findForTracking` (reads Orders, no long cache) → timeline using `ts_*` columns → ETA from `eta_date`/ShippingRates → masked order summary → support links → lookup action (order ID + phone → tokenised redirect) → services list/detail → service request form + action → "custom order" variant.
5. **Expected outcome:** Tracking page resembling F11 (without live map/photos); requests stored in `ServiceRequests`.
6. **Acceptance criteria:** wrong ID/phone → generic not-found; token tampering → 404; timeline correctly shows done/current/upcoming from staff-entered timestamps; mobile layout stacks; service requests append once per submission; staff runbook for status updates written and tested.
7. **Dependencies/challenges:** manual status updating discipline (data freshness depends on staff); F11 vs F12 label differences **[Open Question]**; illustration assets for `JourneyTrack` (design); privacy of order data.

### Phase 5 — Hardening, content and launch (≈ 5 d)
1. **Objective:** Production-ready, observable, secure launch.
2. **Features:** FT-15, FT-16, FT-18 completion, remaining FT-17.
3. **Files:** static pages (how-it-works, shipping, privacy, terms, contact); metadata/OG images; CSP headers; Playwright suites; Lighthouse CI config; runbook docs; backup Apps Script; optional Turnstile.
4. **Steps:** content entry → SEO (sitemap, JSON-LD, canonical URLs) → CSP + headers review → full a11y pass → responsive QA (375/768/1280) → performance tuning (image sizes, JS split) → resilience tests (429, stale catalogue) → monitoring/alerts → UAT on staging → production cutover → post-launch checklist.
5. **Expected outcome:** Live MVP on the production domain with monitoring and a documented operations process.
6. **Acceptance criteria:** all P0 features in [03 §3](./03-Features-and-MVP-Prioritization.md) pass UAT; Lighthouse ≥ 90 (Performance/Best Practices/SEO), ≥ 95 (Accessibility) on key pages; no secrets in client bundle; backup job verified by restore test; staff can add a product and see it live without a developer.
7. **Dependencies/challenges:** legal text; domain/DNS; content readiness; load behaviour under launch spikes (cache warms first — consider pre-warming by requesting top pages after deploy).

### Phase 6 (post-MVP R2, not part of MVP) — outline only
FT-19 notifications, FT-20 minimal admin (Auth.js + allow-list), FT-24/25/26 local favourites/recently viewed/notify, FT-21 collections, FT-27 attachments. Then evaluate the database migration before accounts/payments/marketplace ([03 §7](./03-Features-and-MVP-Prioritization.md)).

**Indicative total:** ≈ 29 working days (~6 weeks calendar for one developer including review/rework; ≈ 3–4 weeks with two developers parallelising Phases 2–4).

---

## 15. Risks and mitigations

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| Sheets quota exceeded | Low (with cache) | High | Cache-first, batchGet, alerts, stale-if-error |
| Staff break header/columns | Medium | High | Protected header row, validation, clear error + row-skip log, health check |
| Orders lost/duplicated | Low | High | Idempotent IDs; append-only; backups; alert on failed writes |
| Drive image 403/429 | Medium | Medium | Proxy + CDN cache; placeholder; fallback option B |
| PII exposure via sharing mistake | Low | Very high | Separate Operations sheet; named-user sharing; periodic access review |
| Oversell (no stock atomicity) | Medium | Medium | Order = request; staff confirm; migrate when frequent |
| Scope creep toward Design Studio/AI/marketplace | High | High | MVP boundary in [03 §2](./03-Features-and-MVP-Prioritization.md); change control |
| Bun/host runtime incompatibilities | Low–Medium | Medium | Use Bun for tooling; run Node in production unless verified |

---

## 16. Final review (completeness check)

- **Figures considered:** F1–F19 all analysed (F13 was too low-resolution to read reliably; its node labels were read at best effort and cross-checked against F14's sidebar, which lists the same four groups).
- **Consistency:** routes ([02 §1.2](./02-Pages-and-Components.md)) ↔ phases (§14) ↔ features ([03](./03-Features-and-MVP-Prioritization.md)) ↔ data model (§7) align; status model in §7.6 backs the timeline in [02 §3.7](./02-Pages-and-Components.md).
- **Sheets/Drive limits respected:** cache-first reads, append-only writes, private PII sheet, no stock atomicity assumed, proxy for images.
- **Not specified in the source (needs clarification before/within Phase 0–3):**
  1. Payment methods & gateway; COD acceptance.
  2. Shipping zones, fees, delivery SLAs, return policy.
  3. Arabic / RTL requirement; language of the UI.
  4. Real catalogue size and image assets; brand files and fonts.
  5. Whether Marketplace and Design Studio are launch-critical (changes MVP scope materially).
  6. Footer content, legal text, support channels (WhatsApp/phone/email).
  7. Status labels for ready-made vs custom orders (F11 vs F12).
  8. Roles: Designer/Supplier/Logistics Partner responsibilities and whether they need logins.
  9. Data-protection and retention obligations for customer data.
  10. Analytics/monitoring preferences.
