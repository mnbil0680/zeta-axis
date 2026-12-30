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

export const STATUSES = [
  "received",
  "confirmed",
  "design_approved",
  "in_production",
  "quality_check",
  "ready_for_shipment",
  "out_for_delivery",
  "delivered",
  "completed",
  "cancelled",
] as const;

export type OrderStatus = (typeof STATUSES)[number];

export type OrderType = "ready_made" | "custom";

export type StatusTone = "brand" | "success" | "info" | "warning" | "danger";

export type TimelineStep = {
  key: OrderStatus;
  label: string;
  description: string;
  at?: string;
  state: "done" | "current" | "upcoming";
};

export type OrderCustomer = {
  name: string;
  phone: string;
  email?: string;
};

export type OrderAddress = {
  governorate: string;
  city: string;
  line: string;
  notes?: string;
};

export type OrderLine = {
  productId: string;
  slug: string;
  name: string;
  unitPrice: number;
  qty: number;
  size: string;
  color: string;
  lineTotal: number;
};

export type TrackedOrder = {
  orderId: string;
  submissionId: string;
  createdAt: string;
  orderType: OrderType;
  customer: OrderCustomer;
  address: OrderAddress;
  paymentMethod: "cod";
  lines: OrderLine[];
  subtotal: number;
  shipping: number;
  total: number;
  itemsSummary: string;
  etaDate: string;
  status: OrderStatus;
  timestamps: Partial<Record<OrderStatus, string>>;
};

export type SortOption = "featured" | "newest" | "price-asc" | "price-desc";

export type ProductFilters = {
  category?: string;
  sizes: string[];
  colors: string[];
  designTypes: DesignType[];
  min?: number;
  max?: number;
  sort: SortOption;
  page: number;
  perPage: number;
};

export type FilterFacets = {
  categories: Record<string, number>;
  colors: Record<string, number>;
  sizes: Record<string, number>;
  designTypes: Record<string, number>;
  priceMin: number;
  priceMax: number;
};

export type StoreProductsResponse = {
  items: Product[];
  total: number;
  page: number;
  pageCount: number;
  facets: FilterFacets;
  filters: ProductFilters;
};

export type ProductPageResponse = {
  product: Product;
  category: Category | null;
  related: Product[];
};

export type StatusMeta = {
  label: string;
  description: string;
  tone: StatusTone;
};

export type OrderTrackingResponse = {
  order: TrackedOrder;
  trackingToken: string;
  timeline: TimelineStep[];
  statusMeta: StatusMeta;
};

export type OrderSubmissionResponse = {
  orderId: string;
  token: string;
};

export type ServiceRequestResponse = {
  requestId: string;
};

export type FormFieldErrors = Record<string, string[]>;

export const ROLES = [
  "SuperAdmin",
  "Admin",
  "Moderator",
  "Supplier",
  "PrintVendor",
  "Delivery",
  "User",
] as const;

export type Role = (typeof ROLES)[number];

export const REQUESTABLE_ROLES = [
  "Admin",
  "Moderator",
  "Supplier",
  "PrintVendor",
  "Delivery",
  "User",
] as const;

export type RequestableRole = (typeof REQUESTABLE_ROLES)[number];

export type Permission =
  | "dashboard:view"
  | "profile:manage"
  | "users:manage"
  | "account_requests:review"
  | "catalog:manage"
  | "catalog:moderate"
  | "orders:read"
  | "orders:read_all"
  | "orders:read_own"
  | "orders:update"
  | "orders:update_production"
  | "orders:update_delivery"
  | "service_requests:read"
  | "service_requests:read_all"
  | "service_requests:read_own"
  | "service_requests:update";

export type UserStatus = "active" | "suspended";

export type PublicUser = {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: Role;
  status: UserStatus;
  mustChangePassword: boolean;
  isFixedSuperAdmin: boolean;
  createdAt: string;
  updatedAt: string;
  organization?: string;
  sourceRequestId?: string;
};

export type AuthenticatedUser = PublicUser & {
  permissions: Permission[];
};

export type LoginResponse = {
  accessToken: string;
  user: AuthenticatedUser;
};

export type AccountRequestStatus = "pending" | "approved" | "rejected";

export type AccountRequest = {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  requestedRole: RequestableRole;
  organization?: string;
  reason: string;
  status: AccountRequestStatus;
  createdAt: string;
  reviewedAt?: string;
  reviewedBy?: string;
  reviewNote?: string;
  createdUserId?: string;
};

export type AccountRequestResponse = {
  requestId: string;
};

export type AccountRequestApprovalResponse = {
  request: AccountRequest;
  account: PublicUser;
  temporaryPassword: string;
};

export const SERVICE_REQUEST_STATUSES = [
  "new",
  "in_review",
  "contacted",
  "closed",
] as const;

export type ServiceRequestStatus = (typeof SERVICE_REQUEST_STATUSES)[number];

export type ServiceRequestRecord = {
  requestId: string;
  submissionId: string;
  createdAt: string;
  serviceId: string;
  requestType: "service" | "custom_order";
  name: string;
  phone: string;
  email?: string;
  quantity?: number;
  description: string;
  status: ServiceRequestStatus;
};

export type DashboardSummary = {
  orders: { total: number; active: number; delivered: number } | null;
  serviceRequests: { total: number; open: number } | null;
  users: {
    total: number;
    active: number;
    suspended: number;
    pendingRequests: number;
  } | null;
};
