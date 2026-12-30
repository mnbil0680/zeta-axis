import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/app/track/actions", () => ({
  lookupOrder: vi.fn(),
}));

import { lookupOrder } from "@/app/track/actions";
import { OrderLookupForm } from "@/components/tracking/OrderLookupForm";

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(lookupOrder).mockResolvedValue(undefined);
});

describe("OrderLookupForm", () => {
  it("renders order and phone fields with the demo hint", () => {
    render(<OrderLookupForm />);

    expect(screen.getByLabelText(/Order ID/)).toBeRequired();
    expect(screen.getByLabelText(/Order ID/)).toHaveAttribute(
      "placeholder",
      "ZA-7K2M9Q4T",
    );
    expect(screen.getByLabelText(/Mobile number/)).toBeRequired();
    expect(screen.getByRole("button", { name: "Track my order" })).toBeEnabled();
    expect(screen.getByText("ZA-7K2M9Q4T")).toBeInTheDocument();
    expect(screen.getByText("01000000000")).toBeInTheDocument();
  });

  it("renders lookup errors", async () => {
    vi.mocked(lookupOrder).mockResolvedValue({
      status: "error",
      message: "We could not find that order. Check the ID and phone number.",
    });
    render(<OrderLookupForm />);

    await userEvent.type(screen.getByLabelText(/Order ID/), "ZA-7K2M9Q4T");
    await userEvent.type(screen.getByLabelText(/Mobile number/), "01000000000");
    await userEvent.click(screen.getByRole("button", { name: "Track my order" }));

    await waitFor(() =>
      expect(screen.getByRole("alert")).toHaveTextContent(
        "We could not find that order.",
      ),
    );
    expect(lookupOrder).toHaveBeenCalledTimes(1);
  });
});
