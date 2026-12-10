import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ToastProvider, useToast } from "@/components/ui/Toast";

function Trigger({ count = 1 }: { count?: number }) {
  const { toast } = useToast();
  return (
    <button
      type="button"
      onClick={() => {
        for (let index = 0; index < count; index += 1) {
          toast({ title: `Notice ${index + 1}`, description: "Details", tone: "info" });
        }
      }}
    >
      Notify
    </button>
  );
}

afterEach(() => {
  vi.useRealTimers();
});

describe("ToastProvider", () => {
  it("shows and manually dismisses a toast", async () => {
    render(
      <ToastProvider>
        <Trigger />
      </ToastProvider>,
    );

    await userEvent.click(screen.getByRole("button", { name: "Notify" }));
    expect(screen.getByText("Notice 1")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Dismiss notification" }));
    expect(screen.queryByText("Notice 1")).not.toBeInTheDocument();
  });

  it("keeps at most three toasts", async () => {
    render(
      <ToastProvider>
        <Trigger count={5} />
      </ToastProvider>,
    );

    await userEvent.click(screen.getByRole("button", { name: "Notify" }));
    expect(screen.getAllByRole("status")).toHaveLength(3);
    expect(screen.queryByText("Notice 2")).not.toBeInTheDocument();
    expect(screen.getByText("Notice 5")).toBeInTheDocument();
  });

  it("auto-dismisses after the tone delay", () => {
    vi.useFakeTimers();
    render(
      <ToastProvider>
        <Trigger />
      </ToastProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Notify" }));
    expect(screen.getByText("Notice 1")).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(4500);
    });

    expect(screen.queryByText("Notice 1")).not.toBeInTheDocument();
  });
});
