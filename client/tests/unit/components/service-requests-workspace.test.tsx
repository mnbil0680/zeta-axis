import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/app/dashboard/service-requests/actions", () => ({
  updateServiceRequestStatusAction: vi.fn(),
}));

import { ServiceRequestsWorkspace } from "@/components/dashboard/ServiceRequestsWorkspace";
import { updateServiceRequestStatusAction } from "@/app/dashboard/service-requests/actions";
import { serviceRequest } from "./dashboard-fixtures";

const requests = [
  serviceRequest(),
  serviceRequest({
    requestId: "REQ-CLOSED",
    status: "closed",
    name: "Omar Adel",
    email: "omar@example.com",
    description: "Closed embroidery job",
  }),
];

beforeEach(() => {
  vi.clearAllMocks();
});

describe("ServiceRequestsWorkspace", () => {
  it("shows stats, filters requests, searches and renders an empty state", async () => {
    const user = userEvent.setup();
    render(<ServiceRequestsWorkspace requests={requests} canUpdate={false} />);

    expect(screen.getByText("Total requests")).toBeInTheDocument();
    expect(screen.getByText("Open requests")).toBeInTheDocument();
    expect(screen.getByText("New / unreviewed")).toBeInTheDocument();
    expect(screen.getByText("REQ-1A2B3C4D")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Closed" }));
    expect(screen.getByText("REQ-CLOSED")).toBeInTheDocument();
    expect(screen.queryByText("REQ-1A2B3C4D")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "All" }));
    await user.type(screen.getByPlaceholderText(/search reference, customer or brief/i), "missing");
    expect(screen.getByText("No service requests to show")).toBeInTheDocument();
  });

  it("updates a service request status and shows success", async () => {
    const user = userEvent.setup();
    vi.mocked(updateServiceRequestStatusAction).mockResolvedValue({
      status: "success",
      message: "Request REQ-1A2B3C4D updated to in review.",
    });

    render(<ServiceRequestsWorkspace requests={[serviceRequest()]} canUpdate />);
    const select = screen.getByLabelText("Review status");
    const save = screen.getByRole("button", { name: /save status/i });
    expect(save).toBeDisabled();
    await user.selectOptions(select, "in_review");
    expect(save).toBeEnabled();
    await user.click(save);

    await waitFor(() => {
      expect(screen.getByRole("status")).toHaveTextContent("updated to in review");
    });
    const data = vi.mocked(updateServiceRequestStatusAction).mock.calls[0]?.[1] as FormData;
    expect(data.get("requestId")).toBe("REQ-1A2B3C4D");
    expect(data.get("status")).toBe("in_review");
  });

  it("shows update errors", async () => {
    const user = userEvent.setup();
    vi.mocked(updateServiceRequestStatusAction).mockResolvedValue({
      status: "error",
      message: "Service request not found.",
    });

    render(<ServiceRequestsWorkspace requests={[serviceRequest()]} canUpdate />);
    await user.selectOptions(screen.getByLabelText("Review status"), "contacted");
    await user.click(screen.getByRole("button", { name: /save status/i }));

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent("Service request not found.");
    });
  });

  it("shows empty state for no requests and hides forms when read-only", () => {
    render(<ServiceRequestsWorkspace requests={[]} canUpdate={false} />);
    expect(screen.getByText("No service requests to show")).toBeInTheDocument();
    expect(screen.queryByLabelText("Review status")).not.toBeInTheDocument();
  });
});
