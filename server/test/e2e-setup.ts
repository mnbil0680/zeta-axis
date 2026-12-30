import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

// Keep E2E authentication, account-request and order data out of the workspace.
process.env.ZETAAXIS_DATA_DIR = mkdtempSync(
  path.join(tmpdir(), "zetaaxis-e2e-"),
);
process.env.AUTH_JWT_SECRET = "zetaaxis-e2e-test-auth-secret";
