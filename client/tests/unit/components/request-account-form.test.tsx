import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/app/request-account/actions", () => ({
  submitAccountRequestAction: vi.fn(),
}));

import { RequestAccountForm } from "@/components/auth/RequestAccountForm";
import { submitAccountRequestAction } from "@/app/request-account/actions";

async function fillForm(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText(/full name/i), "Mona Hassan");
  await user.type(screen.getByLabelText(/email address/i), "mona@zetaaxis.com");
  await user.type(screen.getByLabelText(/mobile number/i), "01000000000");
  await user.selectOptions(screen.getByLabelText(/account type/i), "PrintVendor");
  await user.type(screen.getByLabelText(/why do you need this account/i), "I manage print production for custom orders.");
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe("RequestAccountForm", () => {
  it("updates role guidance and submits the request payload", async () => {
    const user = userEvent.setup();
    render(<RequestAccountForm />);

    expect(screen.getByText(/Customer account:/)).toBeInTheDocument();
    await user.selectOptions(screen.getByLabelText(/account type/i), "PrintVendor");
    expect(screen.getByText(/Print vendor:/)).toBeInTheDocument();

    vi.mocked(submitAccountRequestAction).mockResolvedValue({
      status: "success",
      requestId: "req_123",
    });
    await fillForm(user);
    await user.click(screen.getByRole("button", { name: /submit account request/i }));

    await waitFor(() => {
      expect(screen.getByText("req_123")).toBeInTheDocument();
    });
    expect(screen.getByRole("link", { name: /go to sign in/i })).toHaveAttribute("href", "/login");
    expect(screen.getByRole("link", { name: /back to store/i })).toHaveAttribute("href", "/");
    const formData = vi.mocked(submitAccountRequestAction).mock.calls[0]?.[1] as FormData;
    expect(formData.get("requestedRole")).toBe("PrintVendor");
    expect(formData.get("fullName")).toBe("Mona Hassan");
  });

  it("renders API error messages and field errors", async () => {
    const user = userEvent.setup();
    vi.mocked(submitAccountRequestAction).mockResolvedValue({
      status: "error",
      message: "Please check the highlighted fields and try again.",
      fieldErrors: { email: ["An account with this email already exists."] },
    });
    render(<RequestAccountForm />);
    await fillForm(user);
    await user.click(screen.getByRole("button", { name: /submit account request/i }));

    await waitFor(() => {
      expect(
        screen.getByText("Please check the highlighted fields and try again."),
      ).toBeInTheDocument();
    });
    expect(screen.getAllByRole("alert").length).toBeGreaterThan(0);
    expect(screen.getByText("An account with this email already exists.")).toBeInTheDocument();
  });
});
