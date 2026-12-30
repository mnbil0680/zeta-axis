import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/app/login/actions", () => ({
  loginAction: vi.fn(),
}));

import { LoginForm } from "@/components/auth/LoginForm";
import { loginAction } from "@/app/login/actions";

beforeEach(() => {
  vi.clearAllMocks();
});

describe("LoginForm", () => {
  it("renders login fields and links to account request", () => {
    render(<LoginForm />);

    expect(screen.getByLabelText(/email address/i)).toBeRequired();
    expect(screen.getByLabelText(/^password/i)).toBeRequired();
    expect(screen.getByRole("link", { name: /request access/i })).toHaveAttribute(
      "href",
      "/request-account",
    );
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("submits credentials with the next path and renders errors", async () => {
    const user = userEvent.setup();
    vi.mocked(loginAction).mockResolvedValue({
      status: "error",
      message: "Invalid email or password.",
      fieldErrors: { email: ["Enter a valid email"], password: ["Wrong password"] },
    });

    render(<LoginForm next="/dashboard/orders" />);
    await user.type(screen.getByLabelText(/email address/i), "mona@zetaaxis.com");
    await user.type(screen.getByLabelText(/^password/i), "WrongPass1");
    await user.click(screen.getByRole("button", { name: /sign in to dashboard/i }));

    await waitFor(() => {
      expect(screen.getByText("Invalid email or password.")).toBeInTheDocument();
    });
    expect(screen.getAllByRole("alert").length).toBeGreaterThan(0);
    expect(screen.getByText("Enter a valid email")).toBeInTheDocument();
    expect(screen.getByText("Wrong password")).toBeInTheDocument();
    expect(loginAction).toHaveBeenCalledTimes(1);
    const formData = vi.mocked(loginAction).mock.calls[0]?.[1] as FormData;
    expect(formData.get("email")).toBe("mona@zetaaxis.com");
    expect(formData.get("password")).toBe("WrongPass1");
    expect(formData.get("next")).toBe("/dashboard/orders");
  });
});
