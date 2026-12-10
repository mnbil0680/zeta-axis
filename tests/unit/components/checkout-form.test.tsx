import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/app/checkout/actions", () => ({
  submitOrder: vi.fn(),
}));

import { submitOrder } from "@/app/checkout/actions";
import { CheckoutForm } from "@/components/checkout/CheckoutForm";
import { cartItem, renderWithProviders, seedCart } from "./test-utils";

const governorates = [
  { name: "Cairo", fee: 45, etaMinDays: 1, etaMaxDays: 2 },
  { name: "Giza", fee: 60, etaMinDays: 2, etaMaxDays: 4 },
];

function renderCheckout(items = [cartItem()]) {
  seedCart(items);
  return renderWithProviders(
    <CheckoutForm governorates={governorates} freeShippingThreshold={1500} />,
  );
}

async function fillRequiredFields() {
  await userEvent.type(screen.getByLabelText(/Full name/), "Test Shopper");
  await userEvent.type(screen.getByLabelText(/Mobile number/), "01000000000");
  await userEvent.type(screen.getByLabelText(/City \/ area/), "New Cairo");
  await userEvent.type(
    screen.getByLabelText(/Street address/),
    "12 Test Street, Building 4",
  );
}

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(submitOrder).mockResolvedValue(undefined);
});

describe("CheckoutForm", () => {
  it("shows the empty-cart state", async () => {
    renderCheckout([]);

    await waitFor(() =>
      expect(screen.getByRole("heading", { name: "Your cart is empty" })).toBeInTheDocument(),
    );
    expect(screen.getByRole("link", { name: "Browse the store" })).toHaveAttribute(
      "href",
      "/store",
    );
  });

  it("renders delivery fields, review lines, and stamped anti-bot inputs", async () => {
    const { container } = renderCheckout();
    await waitFor(() =>
      expect(screen.getByRole("heading", { name: "Order review" })).toBeInTheDocument(),
    );

    expect(screen.getByLabelText(/Full name/)).toBeRequired();
    expect(screen.getByLabelText(/Mobile number/)).toBeRequired();
    expect(screen.getByLabelText(/Governorate/)).toHaveValue("Cairo");
    expect(screen.getByLabelText(/City \/ area/)).toBeRequired();
    expect(screen.getByLabelText(/Street address/)).toBeRequired();
    expect(screen.getByRole("radio", { name: /Cash on delivery/ })).toBeChecked();
    expect(screen.getByText("ZetaAxis Signature Hoodie")).toBeInTheDocument();
    expect(screen.getByText("1 × EGP 620 · L, Black")).toBeInTheDocument();
    expect(screen.getAllByText("EGP 45").length).toBeGreaterThan(0);
    expect(screen.getAllByText("EGP 665").length).toBeGreaterThan(0);
    expect(screen.getByRole("link", { name: "Edit cart" })).toHaveAttribute(
      "href",
      "/cart",
    );

    const submissionId = container.querySelector(
      'input[name="submissionId"]',
    ) as HTMLInputElement;
    const openedAt = container.querySelector('input[name="openedAt"]') as HTMLInputElement;
    expect(submissionId.value).toMatch(/^[0-9a-f-]{36}$/);
    expect(Number(openedAt.value)).toBeGreaterThan(0);
  });

  it("recalculates shipping when the governorate changes", async () => {
    renderCheckout();
    await waitFor(() =>
      expect(screen.getByRole("heading", { name: "Order review" })).toBeInTheDocument(),
    );

    await userEvent.selectOptions(screen.getByLabelText(/Governorate/), "Giza");

    expect(screen.getAllByText("EGP 60").length).toBeGreaterThan(0);
    expect(screen.getAllByText("EGP 680").length).toBeGreaterThan(0);
    expect(screen.getByText(/Delivery to Giza in 2–4 days/)).toBeInTheDocument();
  });

  it("waives shipping above the free-delivery threshold", async () => {
    renderCheckout([cartItem({ qty: 3 })]);
    await waitFor(() =>
      expect(screen.getByRole("heading", { name: "Order review" })).toBeInTheDocument(),
    );

    expect(screen.getByText("Free")).toBeInTheDocument();
    expect(screen.getAllByText("EGP 1,860").length).toBeGreaterThan(0);
  });

  it("submits the form and renders server-side errors", async () => {
    vi.mocked(submitOrder).mockResolvedValue({
      status: "error",
      message: "Please check the highlighted fields.",
      fieldErrors: { name: ["Enter your full name"] },
    });
    renderCheckout();
    await waitFor(() =>
      expect(screen.getByRole("heading", { name: "Order review" })).toBeInTheDocument(),
    );

    await fillRequiredFields();
    await userEvent.click(screen.getByRole("button", { name: "Place order" }));

    await waitFor(() =>
      expect(screen.getByText("Please check the highlighted fields.")).toBeInTheDocument(),
    );
    expect(screen.getAllByRole("alert").length).toBeGreaterThan(0);
    expect(submitOrder).toHaveBeenCalledTimes(1);
    expect(screen.getByText("Enter your full name")).toBeInTheDocument();
  });

  it("links to terms and privacy", async () => {
    renderCheckout();
    await waitFor(() =>
      expect(screen.getByRole("heading", { name: "Order review" })).toBeInTheDocument(),
    );

    expect(screen.getByRole("link", { name: "terms" })).toHaveAttribute(
      "href",
      "/terms",
    );
    expect(screen.getByRole("link", { name: "privacy policy" })).toHaveAttribute(
      "href",
      "/privacy",
    );
  });
});
