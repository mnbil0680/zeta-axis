import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/app/dashboard/actions", () => ({
  changePasswordAction: vi.fn(),
}));

import { ChangePasswordForm } from "@/components/dashboard/ChangePasswordForm";
import { changePasswordAction } from "@/app/dashboard/actions";

beforeEach(() => {
  vi.clearAllMocks();
});

describe("ChangePasswordForm", () => {
  it("submits password fields and shows API errors", async () => {
    const user = userEvent.setup();
    vi.mocked(changePasswordAction).mockResolvedValue({
      status: "error",
      message: "Your current password is incorrect.",
      fieldErrors: { currentPassword: ["Your current password is incorrect."] },
    });

    render(<ChangePasswordForm />);
    await user.type(screen.getByLabelText(/^current password/i), "OldPass1");
    await user.type(screen.getByLabelText(/^new password/i), "NewStrongPass1");
    await user.type(screen.getByLabelText(/confirm new password/i), "NewStrongPass1");
    await user.click(screen.getByRole("button", { name: /update password/i }));

    await waitFor(() => {
      expect(screen.getAllByRole("alert")[0]).toHaveTextContent(
        "Your current password is incorrect.",
      );
    });
    expect(screen.getAllByText("Your current password is incorrect.").length).toBeGreaterThan(0);
    const data = vi.mocked(changePasswordAction).mock.calls[0]?.[1] as FormData;
    expect(data.get("newPassword")).toBe("NewStrongPass1");
  });

  it("shows a success confirmation", async () => {
    const user = userEvent.setup();
    vi.mocked(changePasswordAction).mockResolvedValue({
      status: "success",
      message: "Password updated. Your account is now secured.",
    });

    render(<ChangePasswordForm />);
    await user.type(screen.getByLabelText(/^current password/i), "OldPass1");
    await user.type(screen.getByLabelText(/^new password/i), "NewStrongPass1");
    await user.type(screen.getByLabelText(/confirm new password/i), "NewStrongPass1");
    await user.click(screen.getByRole("button", { name: /update password/i }));

    await waitFor(() => {
      expect(screen.getByRole("status")).toHaveTextContent(
        "Password updated. Your account is now secured.",
      );
    });
  });
});
