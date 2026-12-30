import type { Category, Product, TimelineStep } from "@/lib/api/types";

export const categories: Category[] = [
  { id: "apparel", name: "Apparel", slug: "apparel", subtitle: "T-Shirts, Hoodies & More", sortOrder: 1, isActive: true },
  { id: "accessories", name: "Accessories", slug: "accessories", subtitle: "Caps, Bags & Extras", sortOrder: 2, isActive: true },
  { id: "drinkware", name: "Drinkware", slug: "drinkware", subtitle: "Mugs & Bottles", sortOrder: 3, isActive: true },
  { id: "bags", name: "Bags", slug: "bags", subtitle: "Totes & Slings", sortOrder: 4, isActive: true },
  { id: "tech", name: "Tech & Lifestyle", slug: "tech", subtitle: "Cases & Gear", sortOrder: 5, isActive: true },
  { id: "home", name: "Home & Decor", slug: "home", subtitle: "Prints & Living", sortOrder: 6, isActive: true },
  { id: "office", name: "Office & Stationery", slug: "office", subtitle: "Desk Essentials", sortOrder: 7, isActive: true },
  { id: "limited", name: "Limited Edition", slug: "limited", subtitle: "Small Drops, Big Ideas", sortOrder: 8, isActive: true },
];

function product(index: number, overrides: Partial<Product> = {}): Product {
  return {
    id: `fixture-product-${index}`,
    slug: `fixture-product-${index}`,
    name: `Fixture Product ${index}`,
    subtitle: "Fixture subtitle",
    description: "Fixture description",
    categoryId: "apparel",
    shopId: "zetaaxis",
    shopName: "ZetaAxis Official",
    designType: "originals",
    price: 200 + index * 50,
    sizes: ["S", "M", "L"],
    colors: [
      { name: "Black", hex: "#10102f" },
      { name: "White", hex: "#f7f6fb" },
    ],
    images: ["/hero/hoodie.jpg"],
    stockStatus: "in_stock",
    isCustomizable: true,
    isFeatured: true,
    isActive: true,
    tags: ["fixture"],
    createdAt: "2026-01-01",
    rating: 4.5,
    ratingCount: 12,
    ...overrides,
  };
}

export const products: Product[] = [
  product(1, {
    id: "zx-hoodie-001",
    slug: "zetaaxis-signature-hoodie",
    name: "ZetaAxis Signature Hoodie",
    price: 620,
  }),
  product(2),
  product(3),
  product(4),
  product(5),
  product(6),
  product(7),
  product(8),
];

export const trackingSteps: TimelineStep[] = [
  {
    key: "design_approved",
    label: "Design Approved",
    description: "Your design is confirmed.",
    at: "2026-01-01T10:00:00.000Z",
    state: "done",
  },
  {
    key: "in_production",
    label: "In Production",
    description: "Your product is being manufactured and customised.",
    at: "2026-01-02T10:00:00.000Z",
    state: "done",
  },
  {
    key: "quality_check",
    label: "Quality Check",
    description: "We are making sure everything meets our quality standards.",
    at: "2026-01-03T10:00:00.000Z",
    state: "current",
  },
  {
    key: "out_for_delivery",
    label: "Out for Delivery",
    description: "Preparing your package for delivery.",
    state: "upcoming",
  },
  {
    key: "delivered",
    label: "Delivered",
    description: "Arriving at your doorstep.",
    state: "upcoming",
  },
];
