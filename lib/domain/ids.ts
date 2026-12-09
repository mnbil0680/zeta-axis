import { createHash, randomUUID } from "node:crypto";

const ALPHABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ"; // Crockford base32 (no I L O U)

/** Deterministic order ID derived from a submission ID (idempotent retries). */
export function orderIdFromSubmission(submissionId: string): string {
  const hash = createHash("sha256").update(submissionId).digest();
  return `ZA-${Array.from(hash.subarray(0, 8), (byte) => ALPHABET[byte % 32]).join("")}`;
}

export function requestIdFromSubmission(submissionId: string): string {
  const hash = createHash("sha256").update(submissionId).digest();
  return `REQ-${Array.from(hash.subarray(0, 6), (byte) => ALPHABET[byte % 32]).join("")}`;
}

export function newSubmissionId(): string {
  return randomUUID();
}
