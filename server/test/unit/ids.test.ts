import { describe, expect, it } from "vitest";
import {
  newSubmissionId,
  orderIdFromSubmission,
  requestIdFromSubmission,
} from "../../src/common/ids.js";

describe("deterministic IDs", () => {
  it("creates stable order IDs from a submission ID", () => {
    const first = orderIdFromSubmission("submission-123");
    const second = orderIdFromSubmission("submission-123");

    expect(first).toBe(second);
    expect(first).toMatch(/^ZA-[0-9A-HJKMNP-TV-Z]{8}$/);
    expect(first).not.toMatch(/[ILOU]/);
  });

  it("creates stable request IDs from a submission ID", () => {
    const first = requestIdFromSubmission("submission-123");
    const second = requestIdFromSubmission("submission-123");

    expect(first).toBe(second);
    expect(first).toMatch(/^REQ-[0-9A-HJKMNP-TV-Z]{6}$/);
    expect(first).not.toMatch(/[ILOU]/);
  });

  it("changes IDs when the submission changes", () => {
    expect(orderIdFromSubmission("a")).not.toBe(orderIdFromSubmission("b"));
    expect(requestIdFromSubmission("a")).not.toBe(requestIdFromSubmission("b"));
  });
});

describe("newSubmissionId", () => {
  it("creates UUIDs", () => {
    const first = newSubmissionId();
    const second = newSubmissionId();

    expect(first).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i,
    );
    expect(first).not.toBe(second);
  });
});
