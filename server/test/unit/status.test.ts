import { describe, expect, it } from "vitest";
import {
  FLOW,
  STATUSES,
  STATUS_META,
  buildTimeline,
  type OrderStatus,
} from "../../src/common/status.js";

describe("status metadata", () => {
  it("defines a label, description, and tone for every status", () => {
    expect(STATUSES).toHaveLength(10);
    for (const status of STATUSES) {
      expect(STATUS_META[status].label).toBeTruthy();
      expect(STATUS_META[status].description).toBeTruthy();
      expect(STATUS_META[status].tone).toBeTruthy();
    }
  });

  it("defines customer-facing flows for both order types", () => {
    expect(FLOW.ready_made).toEqual([
      "received",
      "confirmed",
      "out_for_delivery",
      "delivered",
    ]);
    expect(FLOW.custom).toEqual([
      "design_approved",
      "in_production",
      "quality_check",
      "out_for_delivery",
      "delivered",
    ]);
  });
});

describe("buildTimeline", () => {
  it("marks the current ready-made step and earlier steps done", () => {
    const steps = buildTimeline("ready_made", "confirmed", {
      received: "2026-01-01T10:00:00Z",
      confirmed: "2026-01-02T10:00:00Z",
    });

    expect(steps.map((step) => step.key)).toEqual(FLOW.ready_made);
    expect(steps.map((step) => step.state)).toEqual([
      "done",
      "current",
      "upcoming",
      "upcoming",
    ]);
    expect(steps[1]?.at).toBe("2026-01-02T10:00:00Z");
  });

  it("marks custom production steps correctly", () => {
    const steps = buildTimeline("custom", "quality_check", {
      design_approved: "2026-01-01T10:00:00Z",
      in_production: "2026-01-02T10:00:00Z",
      quality_check: "2026-01-03T10:00:00Z",
    });

    expect(steps.map((step) => step.state)).toEqual([
      "done",
      "done",
      "current",
      "upcoming",
      "upcoming",
    ]);
  });

  it("uses the furthest timestamp when it is ahead of the status", () => {
    const steps = buildTimeline("ready_made", "received", {
      received: "2026-01-01T10:00:00Z",
      confirmed: "2026-01-02T10:00:00Z",
      out_for_delivery: "2026-01-03T10:00:00Z",
    });

    expect(steps.map((step) => step.state)).toEqual([
      "done",
      "done",
      "current",
      "upcoming",
    ]);
  });

  it("marks all steps done when delivered or completed", () => {
    for (const status of ["delivered", "completed"] as OrderStatus[]) {
      const steps = buildTimeline("ready_made", status, {
        received: "2026-01-01T10:00:00Z",
        confirmed: "2026-01-02T10:00:00Z",
        out_for_delivery: "2026-01-03T10:00:00Z",
        delivered: "2026-01-04T10:00:00Z",
      });
      expect(steps.every((step) => step.state === "done")).toBe(true);
    }
  });

  it("keeps a custom order with only a received status upcoming", () => {
    const steps = buildTimeline("custom", "received", {});

    expect(steps.every((step) => step.state === "upcoming")).toBe(true);
  });

  it("handles cancelled orders using the latest recorded timestamp", () => {
    const steps = buildTimeline("ready_made", "cancelled", {
      received: "2026-01-01T10:00:00Z",
      confirmed: "2026-01-02T10:00:00Z",
    });

    expect(steps[1]?.state).toBe("current");
  });
});
