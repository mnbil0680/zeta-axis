import type {
  AccountRequest,
  AccountRequestApprovalResponse,
  AccountRequestResponse,
  AuthenticatedUser,
  Catalog,
  Category,
  DashboardSummary,
  FormFieldErrors,
  LoginResponse,
  OrderSubmissionResponse,
  OrderStatus,
  OrderTrackingResponse,
  Product,
  ProductPageResponse,
  PublicUser,
  Service,
  ServiceRequestRecord,
  ServiceRequestResponse,
  ServiceRequestStatus,
  ShippingRate,
  SiteSettings,
  StoreProductsResponse,
  TrackedOrder,
  UserStatus,
} from "./types";

const API_URL = (
  process.env.API_URL ??
  process.env.NEXT_PUBLIC_API_URL ??
  `http://localhost:${process.env.API_PORT ?? 3001}/api`
).replace(/\/$/, "");

export class ApiError extends Error {
  status: number;
  fieldErrors?: FormFieldErrors;

  constructor(message: string, status: number, fieldErrors?: FormFieldErrors) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

type QueryValue = string | string[] | undefined;

function extractMessage(payload: unknown, status: number): string {
  if (payload && typeof payload === "object" && "message" in payload) {
    const message = (payload as { message?: unknown }).message;
    if (typeof message === "string") return message;
    if (Array.isArray(message)) return message.join(", ");
  }
  return `Request failed with status ${status}`;
}

async function request<T>(
  path: string,
  init: RequestInit = {},
  token?: string,
): Promise<T> {
  const headers = new Headers(init.headers);
  headers.set("Accept", "application/json");
  if (init.body) headers.set("Content-Type", "application/json");
  if (token) headers.set("Authorization", `Bearer ${token}`);

  const response = await fetch(`${API_URL}${path}`, {
    ...init,
    headers,
    cache: "no-store",
  });

  if (!response.ok) {
    let payload: unknown;
    try {
      payload = await response.json();
    } catch {
      payload = undefined;
    }
    const fieldErrors =
      payload && typeof payload === "object" && "fieldErrors" in payload
        ? ((payload as { fieldErrors?: FormFieldErrors }).fieldErrors ?? undefined)
        : undefined;
    throw new ApiError(extractMessage(payload, response.status), response.status, fieldErrors);
  }

  return (await response.json()) as T;
}

async function requestOrNull<T>(path: string): Promise<T | null> {
  try {
    return await request<T>(path);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}

function toQueryString(searchParams: Record<string, QueryValue>): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(searchParams)) {
    if (value === undefined) continue;
    if (Array.isArray(value)) {
      for (const entry of value) params.append(key, entry);
    } else {
      params.set(key, value);
    }
  }
  const query = params.toString();
  return query ? `?${query}` : "";
}

export function getApiUrl(): string {
  return API_URL;
}

export function getCatalog(): Promise<Catalog> {
  return request<Catalog>("/catalog");
}

export function getCategories(): Promise<Category[]> {
  return request<Category[]>("/categories");
}

export function getServices(): Promise<Service[]> {
  return request<Service[]>("/services");
}

export function getFeaturedProducts(limit = 6): Promise<Product[]> {
  return request<Product[]>(`/products/featured?limit=${limit}`);
}

export function getCategoryBySlug(slug: string): Promise<Category | null> {
  return requestOrNull<Category>(`/categories/${encodeURIComponent(slug)}`);
}

export function getProductPage(slug: string): Promise<ProductPageResponse | null> {
  return requestOrNull<ProductPageResponse>(`/products/${encodeURIComponent(slug)}`);
}

export function getServiceBySlug(slug: string): Promise<Service | null> {
  return requestOrNull<Service>(`/services/${encodeURIComponent(slug)}`);
}

export function getShippingRates(): Promise<ShippingRate[]> {
  return request<ShippingRate[]>("/shipping-rates");
}

export function getSiteSettings(): Promise<SiteSettings> {
  return request<SiteSettings>("/settings");
}

export function searchProducts(query: string): Promise<Product[]> {
  return request<Product[]>(`/products/search?q=${encodeURIComponent(query)}`);
}

export function getStoreProducts(
  searchParams: Record<string, QueryValue>,
): Promise<StoreProductsResponse> {
  return request<StoreProductsResponse>(`/products${toQueryString(searchParams)}`);
}

export function createOrder(
  payload: Record<string, unknown>,
): Promise<OrderSubmissionResponse> {
  return request<OrderSubmissionResponse>("/orders", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function lookupOrder(
  payload: Record<string, unknown>,
): Promise<OrderSubmissionResponse> {
  return request<OrderSubmissionResponse>("/orders/lookup", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function createServiceRequest(
  payload: Record<string, unknown>,
): Promise<ServiceRequestResponse> {
  return request<ServiceRequestResponse>("/service-requests", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function getOrderTracking(
  orderId: string,
  token: string | undefined,
): Promise<OrderTrackingResponse | null> {
  const query = token ? `?token=${encodeURIComponent(token)}` : "";
  return requestOrNull<OrderTrackingResponse>(
    `/orders/${encodeURIComponent(orderId)}${query}`,
  );
}

export function login(payload: {
  email: string;
  password: string;
}): Promise<LoginResponse> {
  return request<LoginResponse>("/auth/login", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function getMe(token: string): Promise<AuthenticatedUser> {
  return request<AuthenticatedUser>("/auth/me", {}, token);
}

export function changePassword(
  payload: { currentPassword: string; newPassword: string },
  token: string,
): Promise<{ status: "ok" }> {
  return request<{ status: "ok" }>(
    "/auth/change-password",
    { method: "POST", body: JSON.stringify(payload) },
    token,
  );
}

export function submitAccountRequest(
  payload: Record<string, unknown>,
): Promise<AccountRequestResponse> {
  return request<AccountRequestResponse>("/account-requests", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function getAccountRequests(token: string): Promise<AccountRequest[]> {
  return request<AccountRequest[]>("/account-requests", {}, token);
}

export function approveAccountRequest(
  requestId: string,
  token: string,
): Promise<AccountRequestApprovalResponse> {
  return request<AccountRequestApprovalResponse>(
    `/account-requests/${encodeURIComponent(requestId)}/approve`,
    { method: "POST" },
    token,
  );
}

export function rejectAccountRequest(
  requestId: string,
  note: string,
  token: string,
): Promise<AccountRequest> {
  return request<AccountRequest>(
    `/account-requests/${encodeURIComponent(requestId)}/reject`,
    { method: "POST", body: JSON.stringify({ note }) },
    token,
  );
}

export function getUsers(token: string): Promise<PublicUser[]> {
  return request<PublicUser[]>("/users", {}, token);
}

export function createUser(
  payload: Record<string, unknown>,
  token: string,
): Promise<PublicUser> {
  return request<PublicUser>(
    "/users",
    { method: "POST", body: JSON.stringify(payload) },
    token,
  );
}

export function updateUserStatus(
  userId: string,
  status: UserStatus,
  token: string,
): Promise<PublicUser> {
  return request<PublicUser>(
    `/users/${encodeURIComponent(userId)}/status`,
    { method: "PATCH", body: JSON.stringify({ status }) },
    token,
  );
}

export function getOrders(token: string): Promise<TrackedOrder[]> {
  return request<TrackedOrder[]>("/orders", {}, token);
}

export function updateOrderStatus(
  orderId: string,
  status: OrderStatus,
  token: string,
): Promise<TrackedOrder> {
  return request<TrackedOrder>(
    `/orders/${encodeURIComponent(orderId)}/status`,
    { method: "PATCH", body: JSON.stringify({ status }) },
    token,
  );
}

export function getServiceRequests(token: string): Promise<ServiceRequestRecord[]> {
  return request<ServiceRequestRecord[]>("/service-requests", {}, token);
}

export function updateServiceRequestStatus(
  requestId: string,
  status: ServiceRequestStatus,
  token: string,
): Promise<ServiceRequestRecord> {
  return request<ServiceRequestRecord>(
    `/service-requests/${encodeURIComponent(requestId)}/status`,
    { method: "PATCH", body: JSON.stringify({ status }) },
    token,
  );
}

export function getDashboardSummary(token: string): Promise<DashboardSummary> {
  return request<DashboardSummary>("/dashboard/summary", {}, token);
}
