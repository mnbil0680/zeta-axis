import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  ApiError,
  approveAccountRequest,
  changePassword,
  createOrder,
  createServiceRequest,
  createUser,
  getAccountRequests,
  getApiUrl,
  getCatalog,
  getCategories,
  getCategoryBySlug,
  getDashboardSummary,
  getFeaturedProducts,
  getMe,
  getOrderTracking,
  getOrders,
  getProductPage,
  getServiceBySlug,
  getServices,
  getServiceRequests,
  getShippingRates,
  getSiteSettings,
  getStoreProducts,
  getUsers,
  login,
  lookupOrder,
  rejectAccountRequest,
  searchProducts,
  submitAccountRequest,
  updateOrderStatus,
  updateServiceRequestStatus,
  updateUserStatus,
} from "@/lib/api/client";

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

describe("api client", () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    fetchMock.mockReset();
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("uses the configured API base url", () => {
    expect(getApiUrl()).toBe("http://localhost:3001/api");
  });

  it("reads every catalog resource", async () => {
    fetchMock.mockImplementation(() => Promise.resolve(jsonResponse({ ok: true })));

    await getCatalog();
    await getCategories();
    await getServices();
    await getFeaturedProducts(4);
    await getCategoryBySlug("apparel");
    await getProductPage("hoodie");
    await getServiceBySlug("printing");
    await getShippingRates();
    await getSiteSettings();
    await searchProducts("cotton hoodie");

    const urls = fetchMock.mock.calls.map((call) => call[0]);
    expect(urls).toEqual([
      "http://localhost:3001/api/catalog",
      "http://localhost:3001/api/categories",
      "http://localhost:3001/api/services",
      "http://localhost:3001/api/products/featured?limit=4",
      "http://localhost:3001/api/categories/apparel",
      "http://localhost:3001/api/products/hoodie",
      "http://localhost:3001/api/services/printing",
      "http://localhost:3001/api/shipping-rates",
      "http://localhost:3001/api/settings",
      "http://localhost:3001/api/products/search?q=cotton%20hoodie",
    ]);
  });

  it("serialises store query values including repeats and skips undefined", async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse({ items: [] }));

    await getStoreProducts({
      category: "apparel",
      color: ["Black", "White"],
      sort: "newest",
      page: undefined,
    });

    expect(fetchMock).toHaveBeenCalledWith(
      "http://localhost:3001/api/products?category=apparel&color=Black&color=White&sort=newest",
      expect.objectContaining({ cache: "no-store" }),
    );

    fetchMock.mockResolvedValueOnce(jsonResponse({ items: [] }));
    await getStoreProducts({});
    expect(fetchMock).toHaveBeenLastCalledWith(
      "http://localhost:3001/api/products",
      expect.any(Object),
    );
  });

  it("posts order, lookup, and service request payloads", async () => {
    fetchMock.mockImplementation(() => Promise.resolve(jsonResponse({ ok: true })));

    await createOrder({ name: "Shopper" });
    await lookupOrder({ orderId: "ZA-7K2M9Q4T" });
    await createServiceRequest({ serviceId: "printing" });

    expect(fetchMock.mock.calls[0]).toEqual([
      "http://localhost:3001/api/orders",
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({ name: "Shopper" }),
      }),
    ]);
    expect(fetchMock.mock.calls[1]).toEqual([
      "http://localhost:3001/api/orders/lookup",
      expect.objectContaining({ method: "POST" }),
    ]);
    expect(fetchMock.mock.calls[2]).toEqual([
      "http://localhost:3001/api/service-requests",
      expect.objectContaining({ method: "POST" }),
    ]);
  });

  it("fetches tracking with and without a token", async () => {
    fetchMock.mockImplementation(() => Promise.resolve(jsonResponse({ order: {} })));

    await getOrderTracking("ZA-7K2M9Q4T", "signed-token");
    await getOrderTracking("ZA-7K2M9Q4T", undefined);

    expect(fetchMock.mock.calls[0]?.[0]).toBe(
      "http://localhost:3001/api/orders/ZA-7K2M9Q4T?token=signed-token",
    );
    expect(fetchMock.mock.calls[1]?.[0]).toBe(
      "http://localhost:3001/api/orders/ZA-7K2M9Q4T",
    );
  });

  it("returns null for 404 responses and rethrows other failures", async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse({ message: "Order not found" }, 404));
    await expect(getOrderTracking("missing", undefined)).resolves.toBeNull();

    fetchMock.mockResolvedValueOnce(jsonResponse({ message: "Boom" }, 500));
    await expect(getCatalog()).rejects.toMatchObject({ status: 500, message: "Boom" });
  });

  it("maps API error payloads including field errors and array messages", async () => {
    fetchMock
      .mockResolvedValueOnce(
        jsonResponse(
          { message: "Please check the fields", fieldErrors: { name: ["Required"] } },
          400,
        ),
      )
      .mockResolvedValueOnce(jsonResponse({ message: ["First", "Second"] }, 422))
      .mockResolvedValueOnce(
        new Response("not json", { status: 503, headers: { "Content-Type": "text/plain" } }),
      );

    const validation = await createOrder({}).catch((error: unknown) => error);
    expect(validation).toBeInstanceOf(ApiError);
    expect(validation).toMatchObject({
      status: 400,
      message: "Please check the fields",
      fieldErrors: { name: ["Required"] },
    });

    const array = await createOrder({}).catch((error: unknown) => error);
    expect(array).toMatchObject({ status: 422, message: "First, Second" });

    const fallback = await createOrder({}).catch((error: unknown) => error);
    expect(fallback).toMatchObject({
      status: 503,
      message: "Request failed with status 503",
    });
  });

  it("calls auth, account request, user, order and dashboard endpoints", async () => {
    fetchMock.mockImplementation(() => Promise.resolve(jsonResponse({ ok: true })));

    await login({ email: "a@b.com", password: "secret" });
    await getMe("jwt-token");
    await changePassword({ currentPassword: "old", newPassword: "new" }, "jwt-token");
    await submitAccountRequest({ email: "new@b.com" });
    await getAccountRequests("jwt-token");
    await approveAccountRequest("req_1", "jwt-token");
    await rejectAccountRequest("req_1", "Not eligible", "jwt-token");
    await getUsers("jwt-token");
    await createUser({ name: "Mona" }, "jwt-token");
    await updateUserStatus("usr_1", "suspended", "jwt-token");
    await getOrders("jwt-token");
    await updateOrderStatus("ZA-1", "in_production", "jwt-token");
    await getServiceRequests("jwt-token");
    await updateServiceRequestStatus("REQ-1", "in_review", "jwt-token");
    await getDashboardSummary("jwt-token");

    const urls = fetchMock.mock.calls.map((call) => call[0]);
    expect(urls).toEqual([
      "http://localhost:3001/api/auth/login",
      "http://localhost:3001/api/auth/me",
      "http://localhost:3001/api/auth/change-password",
      "http://localhost:3001/api/account-requests",
      "http://localhost:3001/api/account-requests",
      "http://localhost:3001/api/account-requests/req_1/approve",
      "http://localhost:3001/api/account-requests/req_1/reject",
      "http://localhost:3001/api/users",
      "http://localhost:3001/api/users",
      "http://localhost:3001/api/users/usr_1/status",
      "http://localhost:3001/api/orders",
      "http://localhost:3001/api/orders/ZA-1/status",
      "http://localhost:3001/api/service-requests",
      "http://localhost:3001/api/service-requests/REQ-1/status",
      "http://localhost:3001/api/dashboard/summary",
    ]);

    const authMeCall = fetchMock.mock.calls[1] as [string, RequestInit];
    const authMeHeaders = new Headers(authMeCall[1].headers);
    expect(authMeHeaders.get("Authorization")).toBe("Bearer jwt-token");
    expect(fetchMock.mock.calls[0]?.[1]).toEqual(
      expect.objectContaining({ method: "POST" }),
    );
    expect(fetchMock.mock.calls[5]?.[1]).toEqual(expect.objectContaining({ method: "POST" }));
    expect(fetchMock.mock.calls[6]?.[1]).toEqual(
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({ note: "Not eligible" }),
      }),
    );
    expect(fetchMock.mock.calls[9]?.[1]).toEqual(
      expect.objectContaining({
        method: "PATCH",
        body: JSON.stringify({ status: "suspended" }),
      }),
    );
    expect(fetchMock.mock.calls[11]?.[1]).toEqual(
      expect.objectContaining({
        method: "PATCH",
        body: JSON.stringify({ status: "in_production" }),
      }),
    );
    expect(fetchMock.mock.calls[13]?.[1]).toEqual(
      expect.objectContaining({
        method: "PATCH",
        body: JSON.stringify({ status: "in_review" }),
      }),
    );
  });
});
