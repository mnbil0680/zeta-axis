import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/app/services/actions", () => ({
  submitServiceRequest: vi.fn(),
}));

import { submitServiceRequest } from "@/app/services/actions";
import { ServiceRequestForm } from "@/components/services/ServiceRequestForm";
import { render } from "@testing-library/react";

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(submitServiceRequest).mockResolvedValue(undefined);
});

async function fillRequiredFields() {
  await userEvent.type(screen.getByLabelText(/Your name/), "Test Customer");
  await userEvent.type(screen.getByLabelText(/Mobile number/), "01000000000");
  await userEvent.type(
    screen.getByLabelText(/Tell us about your project/),
    "Twenty five shirts with a two colour front print.",
  );
}

describe("ServiceRequestForm", () => {
  it("renders service fields and hidden request metadata", async () => {
    const { container } = render(
      <ServiceRequestForm
        serviceId="printing"
        serviceName="Screen & DTG Printing"
        requestType="service"
      />,
    );

    expect(screen.getByLabelText(/Your name/)).toBeRequired();
    expect(screen.getByLabelText(/Mobile number/)).toBeRequired();
    expect(screen.getByLabelText(/Email/)).not.toBeRequired();
    expect(screen.getByLabelText(/Quantity/)).not.toBeRequired();
    expect(screen.getByLabelText(/Tell us about your project/)).toBeRequired();
    expect(container.querySelector('input[name="serviceId"]')).toHaveValue("printing");
    expect(container.querySelector('input[name="requestType"]')).toHaveValue("service");
    expect(screen.getByRole("button", { name: "Submit request" })).toBeEnabled();
    await waitFor(() =>
      expect(
        (container.querySelector('input[name="submissionId"]') as HTMLInputElement)
          .value,
      ).toMatch(/^[0-9a-f-]{36}$/),
    );
    expect(
      Number(
        (container.querySelector('input[name="openedAt"]') as HTMLInputElement).value,
      ),
    ).toBeGreaterThan(0);
  });

  it("renders the success panel with the reference", async () => {
    vi.mocked(submitServiceRequest).mockResolvedValue({
      status: "success",
      requestId: "REQ-TEST01",
    });
    render(
      <ServiceRequestForm
        serviceId="printing"
        serviceName="Screen & DTG Printing"
        requestType="service"
      />,
    );

    await fillRequiredFields();
    await userEvent.click(screen.getByRole("button", { name: "Submit request" }));

    await waitFor(() =>
      expect(screen.getByRole("heading", { name: "Request received" })).toBeInTheDocument(),
    );
    expect(screen.getByText("REQ-TEST01")).toBeInTheDocument();
    expect(screen.getByText("Screen & DTG Printing")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Browse other services" })).toHaveAttribute(
      "href",
      "/services",
    );
    expect(screen.getByRole("link", { name: "Continue shopping" })).toHaveAttribute(
      "href",
      "/store",
    );
  });

  it("renders server-side errors and field errors", async () => {
    vi.mocked(submitServiceRequest).mockResolvedValue({
      status: "error",
      message: "Please check the highlighted fields.",
      fieldErrors: { description: ["Tell us a little more"] },
    });
    render(
      <ServiceRequestForm
        serviceId="printing"
        serviceName="Screen & DTG Printing"
        requestType="custom_order"
      />,
    );

    await fillRequiredFields();
    await userEvent.click(screen.getByRole("button", { name: "Submit request" }));

    await waitFor(() =>
      expect(screen.getByText("Please check the highlighted fields.")).toBeInTheDocument(),
    );
    expect(screen.getByText("Tell us a little more")).toBeInTheDocument();
    expect(screen.getByLabelText(/Tell us about your project/)).toHaveAttribute(
      "aria-invalid",
      "true",
    );
  });

  it("shows a loading state while the action is pending", async () => {
    vi.mocked(submitServiceRequest).mockImplementation(
      () => new Promise(() => undefined),
    );
    render(
      <ServiceRequestForm
        serviceId="printing"
        serviceName="Screen & DTG Printing"
        requestType="service"
      />,
    );

    await fillRequiredFields();
    await userEvent.click(screen.getByRole("button", { name: "Submit request" }));

    const pending = screen.getByRole("button", { name: "Submit request" });
    expect(pending).toBeDisabled();
    expect(pending).toHaveAttribute("aria-busy", "true");
  });
});
