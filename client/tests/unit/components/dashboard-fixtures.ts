import type {
  AccountRequest,
  AuthenticatedUser,
  PublicUser,
  ServiceRequestRecord,
  SiteSettings,
  TrackedOrder,
} from "@/lib/api/types";

export const siteSettings: SiteSettings = {
  supportPhone: "+20 100 000 0000",
  supportWhatsapp: "+20 100 000 0000",
  supportEmail: "support@zetaaxis.com",
  freeShippingThreshold: 1500,
};

export const superAdmin: AuthenticatedUser = {
  id: "usr_superadmin",
  name: "SuperAdmin",
  email: "superadminanas@zetaaxis.com",
  role: "SuperAdmin",
  status: "active",
  mustChangePassword: false,
  isFixedSuperAdmin: true,
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z",
  permissions: [
    "dashboard:view",
    "profile:manage",
    "users:manage",
    "account_requests:review",
    "catalog:manage",
    "catalog:moderate",
    "orders:read",
    "orders:read_all",
    "orders:read_own",
    "orders:update",
    "orders:update_production",
    "orders:update_delivery",
    "service_requests:read",
    "service_requests:read_all",
    "service_requests:read_own",
    "service_requests:update",
  ],
};

export const printVendor: AuthenticatedUser = {
  id: "usr_print",
  name: "Mona Hassan",
  email: "mona@zetaaxis.com",
  phone: "01000000000",
  role: "PrintVendor",
  status: "active",
  mustChangePassword: false,
  isFixedSuperAdmin: false,
  organization: "Mona Prints",
  createdAt: "2026-01-02T00:00:00.000Z",
  updatedAt: "2026-01-02T00:00:00.000Z",
  permissions: [
    "dashboard:view",
    "profile:manage",
    "orders:read",
    "orders:read_all",
    "orders:update_production",
  ],
};

export const regularUser: AuthenticatedUser = {
  ...printVendor,
  id: "usr_1",
  name: "Nour Ali",
  email: "nour@example.com",
  role: "User",
  organization: undefined,
  permissions: [
    "dashboard:view",
    "profile:manage",
    "orders:read",
    "orders:read_own",
    "service_requests:read",
    "service_requests:read_own",
  ],
};

export const demoOrder = (overrides: Partial<TrackedOrder> = {}): TrackedOrder => ({
  orderId: "ZA-7K2M9Q4T",
  submissionId: "submission-1",
  createdAt: "2026-01-01T10:00:00.000Z",
  orderType: "ready_made",
  customer: {
    name: "Nour Ali",
    phone: "+201000000000",
    email: "nour@example.com",
  },
  address: {
    governorate: "Cairo",
    city: "New Cairo",
    line: "12 Test Street",
  },
  paymentMethod: "cod",
  lines: [
    {
      productId: "zx-hoodie-001",
      slug: "zetaaxis-signature-hoodie",
      name: "ZetaAxis Signature Hoodie",
      unitPrice: 620,
      qty: 1,
      size: "L",
      color: "Black",
      lineTotal: 620,
    },
  ],
  subtotal: 620,
  shipping: 45,
  total: 665,
  itemsSummary: "1× ZetaAxis Signature Hoodie (L, Black)",
  etaDate: "2026-01-06T10:00:00.000Z",
  status: "in_production",
  timestamps: { received: "2026-01-01T10:00:00.000Z" },
  ...overrides,
});

export const publicUser = (overrides: Partial<PublicUser> = {}): PublicUser => ({
  id: "usr_2",
  name: "Mona Hassan",
  email: "mona@zetaaxis.com",
  phone: "01000000000",
  role: "Admin",
  status: "active",
  mustChangePassword: false,
  isFixedSuperAdmin: false,
  createdAt: "2026-01-02T00:00:00.000Z",
  updatedAt: "2026-01-02T00:00:00.000Z",
  organization: "Mona Studio",
  ...overrides,
});

export const accountRequest = (overrides: Partial<AccountRequest> = {}): AccountRequest => ({
  id: "req_1",
  fullName: "Mona Hassan",
  email: "mona@zetaaxis.com",
  phone: "01000000000",
  requestedRole: "Supplier",
  organization: "Mona Prints",
  reason: "I supply custom blanks for the production team.",
  status: "pending",
  createdAt: "2026-01-01T10:00:00.000Z",
  ...overrides,
});

export const serviceRequest = (
  overrides: Partial<ServiceRequestRecord> = {},
): ServiceRequestRecord => ({
  requestId: "REQ-1A2B3C4D",
  submissionId: "submission-1",
  createdAt: "2026-01-01T10:00:00.000Z",
  serviceId: "printing",
  requestType: "service",
  name: "Nour Ali",
  phone: "01000000000",
  email: "nour@example.com",
  quantity: 25,
  description: "Twenty five shirts with a two colour front print.",
  status: "new",
  ...overrides,
});
