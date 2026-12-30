export type StockStatus = "in_stock" | "low" | "out";

export type DesignType = "originals" | "limited" | "community" | "basic";

export type ProductColor = {
  name: string;
  hex: string;
};

export type Product = {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  description: string;
  categoryId: string;
  shopId: string;
  shopName: string;
  designType: DesignType;
  price: number;
  compareAtPrice?: number;
  sizes: string[];
  colors: ProductColor[];
  /** Public paths or Drive file IDs. Drive IDs are served through /api/media. */
  images: string[];
  stockStatus: StockStatus;
  isCustomizable: boolean;
  isFeatured: boolean;
  isActive: boolean;
  tags: string[];
  createdAt: string;
  rating?: number;
  ratingCount?: number;
};

export type Category = {
  id: string;
  name: string;
  slug: string;
  subtitle: string;
  sortOrder: number;
  isActive: boolean;
};

export type Service = {
  id: string;
  slug: string;
  name: string;
  summary: string;
  description: string;
  startingPrice?: number;
  leadTimeDays?: number;
  features: string[];
  isActive: boolean;
};

export type ShippingRate = {
  governorate: string;
  fee: number;
  etaMinDays: number;
  etaMaxDays: number;
};

export type SiteSettings = {
  supportPhone: string;
  supportWhatsapp: string;
  supportEmail: string;
  freeShippingThreshold: number;
};

export type Catalog = {
  products: Product[];
  categories: Category[];
  services: Service[];
  shipping: ShippingRate[];
  settings: SiteSettings;
};

export type CartLineInput = {
  productId: string;
  size: string;
  color: string;
  qty: number;
};

export type PricedLine = CartLineInput & {
  name: string;
  slug: string;
  unitPrice: number;
  lineTotal: number;
};

export type PricedCart = {
  lines: PricedLine[];
  subtotal: number;
  shipping: number;
  total: number;
};
