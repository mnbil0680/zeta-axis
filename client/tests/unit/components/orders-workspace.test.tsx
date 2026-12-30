import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/app/dashboard/orders/actions", () => ({
  updateOrderStatusAction: vi.fn(),
}));

import { OrdersWorkspace } from "@/components/dashboard/OrdersWorkspace";
import { updateOrderStatusAction } from "@/app/dashboard/orders/actions";
import { demoOrder } from "./dashboard-fixtures";

const orders = [
  demoOrder(),
  demoOrder({
    orderId: "ZA-DELIVERED",
    status: "delivered",
    itemsSummary: "2× Embroidered Cap",
    customer: { name: "Omar Adel", phone: "01100000000", email: "omar@example.com" },
  }),
];

beforeEach(() => {
  vi.clearAllMocks();
});

describe("OrdersWorkspace", () => {
  it("shows stats, filters orders and renders the empty state", async () => {
    const user = userEvent.setup();
    render(
      <OrdersWorkspace
        orders={orders}
        allowedStatuses={["design_approved", "in_production", "quality_check"]}
      />,
    );

    expect(screen.getByText("Total orders")).toBeInTheDocument();
    expect(screen.getByText("Active orders")).toBeInTheDocument();
    expect(screen.getAllByText("Delivered").length).toBeGreaterThanOrEqual(2);

    await user.click(screen.getByRole("button", { name: "Active" }));
    expect(screen.getByText("ZA-7K2M9Q4T")).toBeInTheDocument();
    expect(screen.queryByText("ZA-DELIVERED")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Completed" }));
    expect(screen.getByText("ZA-DELIVERED")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "All" }));
    const search = screen.getByPlaceholderText(/search order, customer or item/i);
    await user.type(search, "missing");
    expect(screen.getByText("No orders to show")).toBeInTheDocument();
  });

  it("updates an order status and shows success", async () => {
    const user = userEvent.setup();
    vi.mocked(updateOrderStatusAction).mockResolvedValue({
      status: "success",
      message: "Order ZA-7K2M9Q4T moved to quality check.",
    });

    render(
      <OrdersWorkspace
        orders={[demoOrder()]}
        allowedStatuses={["design_approved", "in_production", "quality_check"]}
      />,
    );

    const select = screen.getByLabelText("Update status");
    await user.selectOptions(select, "quality_check");
    await user.click(screen.getByRole("button", { name: /save status/i }));

    await waitFor(() => {
      expect(screen.getByRole("status")).toHaveTextContent("moved to quality check");
    });
    const data = vi.mocked(updateOrderStatusAction).mock.calls[0]?.[1] as FormData;
    expect(data.get("orderId")).toBe("ZA-7K2M9Q4T");
    expect(data.get("status")).toBe("quality_check");
  });

  it("shows update errors and disables save until a status is chosen", async () => {
    const user = userEvent.setup();
    vi.mocked(updateOrderStatusAction).mockResolvedValue({
      status: "error",
      message: "Your role cannot set this order status.",
    });

    render(
      <OrdersWorkspace
        orders={[demoOrder()]}
        allowedStatuses={["design_approved", "quality_check"]}
      />,
    );

    const save = screen.getByRole("button", { name: /save status/i });
    expect(save).toBeDisabled();
    await user.selectOptions(screen.getByLabelText("Update status"), "quality_check");
    expect(save).toBeEnabled();
    await user.click(save);

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(
        "Your role cannot set this order status.",
      );
    });
  });

  it("renders a read-only order list when no update permissions exist", () => {
    render(<OrdersWorkspace orders={[demoOrder()]} allowedStatuses={[]} />);
    expect(screen.queryByRole("combobox")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /save status/i })).not.toBeInTheDocument();
  });

  it("shows the empty state for an empty order list", () => {
    render(<OrdersWorkspace orders={[]} allowedStatuses={[]} />);
    expect(screen.getByText("No orders to show")).toBeInTheDocument();
  });
});
