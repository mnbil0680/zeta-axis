import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/app/dashboard/users/actions", () => ({
  createUserAction: vi.fn(),
  updateUserStatusAction: vi.fn(),
}));

import { UsersManager } from "@/components/dashboard/UsersManager";
import { createUserAction, updateUserStatusAction } from "@/app/dashboard/users/actions";
import { publicUser } from "./dashboard-fixtures";

const superAdminUser = publicUser({
  id: "usr_superadmin",
  name: "SuperAdmin",
  email: "superadminanas@zetaaxis.com",
  role: "SuperAdmin",
  isFixedSuperAdmin: true,
});

const adminUser = publicUser();

const suspendedUser = publicUser({
  id: "usr_3",
  name: "Omar Adel",
  email: "omar@zetaaxis.com",
  role: "Supplier",
  status: "suspended",
});

beforeEach(() => {
  vi.clearAllMocks();
});

describe("UsersManager", () => {
  it("renders account stats, protected SuperAdmin label and role badges", () => {
    render(<UsersManager users={[superAdminUser, adminUser, suspendedUser]} />);

    expect(screen.getByText("Protected account")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^Suspend$/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^Reactivate$/i })).toBeInTheDocument();
    expect(screen.getByText("3")).toBeInTheDocument();
    expect(screen.getByText("Omar Adel")).toBeInTheDocument();
  });

  it("filters accounts by search and shows an empty state", async () => {
    const user = userEvent.setup();
    render(<UsersManager users={[superAdminUser, adminUser, suspendedUser]} />);

    const search = screen.getByPlaceholderText(/search name, email or role/i);
    await user.type(search, "Omar");
    expect(screen.getByText("Omar Adel")).toBeInTheDocument();
    expect(screen.queryByText("Mona Hassan")).not.toBeInTheDocument();

    await user.clear(search);
    await user.type(search, "no-such-user");
    expect(screen.getByText("No matching accounts")).toBeInTheDocument();
  });

  it("submits the manual creation form and shows success", async () => {
    const user = userEvent.setup();
    vi.mocked(createUserAction).mockResolvedValue({
      status: "success",
      message: "Account created for Mona Hassan (mona@zetaaxis.com) as Admin.",
      user: adminUser,
    });

    render(<UsersManager users={[superAdminUser]} />);
    await user.type(screen.getByLabelText(/full name/i), "Mona Hassan");
    await user.type(screen.getByLabelText(/email address/i), "mona@zetaaxis.com");
    await user.type(screen.getByLabelText(/mobile number \(optional\)/i), "01000000000");
    await user.selectOptions(screen.getByLabelText(/^role/i), "Admin");
    await user.type(screen.getByLabelText(/initial password/i), "StrongPass1");
    await user.click(screen.getByRole("button", { name: /create account/i }));

    await waitFor(() => {
      expect(screen.getByRole("status")).toHaveTextContent("Account created for Mona Hassan");
    });
    const data = vi.mocked(createUserAction).mock.calls[0]?.[1] as FormData;
    expect(data.get("role")).toBe("Admin");
    expect(data.get("password")).toBe("StrongPass1");
  });

  it("shows creation API and field errors", async () => {
    const user = userEvent.setup();
    vi.mocked(createUserAction).mockResolvedValue({
      status: "error",
      message: "An account with this email already exists.",
      fieldErrors: { email: ["Email already in use"] },
    });

    render(<UsersManager users={[superAdminUser]} />);
    await user.type(screen.getByLabelText(/full name/i), "Mona Hassan");
    await user.type(screen.getByLabelText(/email address/i), "mona@zetaaxis.com");
    await user.type(screen.getByLabelText(/initial password/i), "StrongPass1");
    await user.click(screen.getByRole("button", { name: /create account/i }));

    await waitFor(() => {
      expect(
        screen.getByText("An account with this email already exists."),
      ).toBeInTheDocument();
    });
    expect(screen.getAllByRole("alert").length).toBeGreaterThan(0);
    expect(screen.getByText("Email already in use")).toBeInTheDocument();
  });

  it("suspends and reactivates accounts with feedback", async () => {
    const user = userEvent.setup();
    vi.mocked(updateUserStatusAction).mockResolvedValueOnce({
      status: "success",
      message: "Mona Hassan's account has been suspended.",
    });
    vi.mocked(updateUserStatusAction).mockResolvedValueOnce({
      status: "error",
      message: "Could not update account.",
    });

    render(<UsersManager users={[adminUser, suspendedUser]} />);
    await user.click(screen.getByRole("button", { name: /^Suspend$/i }));
    await waitFor(() => {
      expect(screen.getByRole("status")).toHaveTextContent("has been suspended");
    });

    await user.click(screen.getByRole("button", { name: /^Reactivate$/i }));
    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent("Could not update account.");
    });

    const firstCallData = vi.mocked(updateUserStatusAction).mock.calls[0]?.[1] as FormData;
    expect(firstCallData.get("status")).toBe("suspended");
  });
});
