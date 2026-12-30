import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/app/dashboard/account-requests/actions", () => ({
  approveAccountRequestAction: vi.fn(),
  rejectAccountRequestAction: vi.fn(),
}));

import { AccountRequestsManager } from "@/components/dashboard/AccountRequestsManager";
import {
  approveAccountRequestAction,
  rejectAccountRequestAction,
} from "@/app/dashboard/account-requests/actions";
import { accountRequest, publicUser } from "./dashboard-fixtures";

beforeEach(() => {
  vi.clearAllMocks();
});

describe("AccountRequestsManager", () => {
  it("renders tabs, filters requests and shows reviewed history", async () => {
    const user = userEvent.setup();
    render(
      <AccountRequestsManager
        requests={[
          accountRequest(),
          accountRequest({
            id: "req_2",
            fullName: "Omar Adel",
            email: "omar@zetaaxis.com",
            requestedRole: "Delivery",
            status: "approved",
            reviewedAt: "2026-01-02T10:00:00.000Z",
          }),
          accountRequest({
            id: "req_3",
            fullName: "Sara Samir",
            email: "sara@zetaaxis.com",
            requestedRole: "Moderator",
            status: "rejected",
            reviewedAt: "2026-01-03T10:00:00.000Z",
            reviewNote: "Incomplete details",
          }),
        ]}
      />,
    );

    expect(screen.getByText("Omar Adel")).toBeInTheDocument();
    expect(screen.getByText("Sara Samir")).toBeInTheDocument();
    expect(screen.getByText("Note: Incomplete details")).toBeInTheDocument();
    expect(screen.getAllByText(/Reviewed/).length).toBeGreaterThanOrEqual(2);

    await user.click(screen.getByRole("button", { name: /^Approved/ }));
    expect(screen.getByText("Omar Adel")).toBeInTheDocument();
    expect(screen.queryByText("Sara Samir")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /approve & create/i })).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /^All requests/ }));
    expect(screen.getByText("Mona Hassan")).toBeInTheDocument();
  });

  it("shows an empty state when there are no requests", () => {
    render(<AccountRequestsManager requests={[]} />);
    expect(screen.getByText("No account requests here")).toBeInTheDocument();
  });

  it("approves a request and reveals the one-time credentials with copy support", async () => {
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText },
      configurable: true,
    });
    vi.mocked(approveAccountRequestAction).mockResolvedValue({
      status: "success",
      message: "Account created.",
      account: { ...publicUser({ role: "Supplier", mustChangePassword: true }), phone: "01000000000" },
      temporaryPassword: "Za-abc123-A1!",
    });

    render(<AccountRequestsManager requests={[accountRequest()]} />);
    await user.click(screen.getByRole("button", { name: /approve & create account/i }));

    await waitFor(() => {
      expect(screen.getByText("Za-abc123-A1!")).toBeInTheDocument();
    });
    expect(screen.getByText("Account created")).toBeInTheDocument();
    expect(screen.getByText(/one-time credentials/i)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /copy/i }));
    expect(writeText).toHaveBeenCalledWith("Za-abc123-A1!");
    expect(screen.getByText("Copied")).toBeInTheDocument();
  });

  it("renders approval and rejection error messages", async () => {
    const user = userEvent.setup();
    vi.mocked(approveAccountRequestAction).mockResolvedValue({
      status: "error",
      message: "Request already reviewed.",
    });
    vi.mocked(rejectAccountRequestAction).mockResolvedValue({
      status: "error",
      message: "Could not reject request.",
    });

    render(
      <AccountRequestsManager
        requests={[
          accountRequest(),
          accountRequest({
            id: "req_2",
            fullName: "Omar Adel",
            email: "omar@zetaaxis.com",
          }),
        ]}
      />,
    );

    const firstCard = screen.getByText("mona@zetaaxis.com").closest("li") as HTMLElement;
    await user.click(within(firstCard).getByRole("button", { name: /approve & create account/i }));
    expect(await screen.findByText("Request already reviewed.")).toBeInTheDocument();

    const secondCard = screen.getByText("omar@zetaaxis.com").closest("li") as HTMLElement;
    await user.type(within(secondCard).getByPlaceholderText("Optional rejection note"), "No");
    await user.click(within(secondCard).getByRole("button", { name: /^Reject$/i }));
    expect(
      await within(secondCard).findByText("Could not reject request."),
    ).toBeInTheDocument();
  });

  it("shows rejection success feedback", async () => {
    const user = userEvent.setup();
    vi.mocked(rejectAccountRequestAction).mockResolvedValue({
      status: "success",
      message: "Request rejected.",
    });

    render(<AccountRequestsManager requests={[accountRequest()]} />);
    await user.click(screen.getByRole("button", { name: /^Reject$/i }));

    expect(await screen.findByText("Request rejected.")).toBeInTheDocument();
  });
});
