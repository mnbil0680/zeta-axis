import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  createFileServiceRequestRepository,
  type NewServiceRequest,
} from "../../src/requests/requests.repository.js";

let directory: string;
let storePath: string;

beforeEach(async () => {
  directory = await mkdtemp(path.join(tmpdir(), "zetaaxis-requests-"));
  storePath = path.join(directory, "requests.json");
});

afterEach(async () => {
  vi.restoreAllMocks();
  await rm(directory, { recursive: true, force: true });
});

function request(overrides: Partial<NewServiceRequest> = {}): NewServiceRequest {
  return {
    requestId: "REQ-TEST01",
    submissionId: "submission-1",
    createdAt: "2026-01-01T10:00:00.000Z",
    serviceId: "printing",
    requestType: "service",
    name: "Test Customer",
    phone: "01000000000",
    description: "A valid description for the request.",
    ...overrides,
  };
}

async function readStored(): Promise<NewServiceRequest[]> {
  return JSON.parse(await readFile(storePath, "utf8")) as NewServiceRequest[];
}

describe("createFileServiceRequestRepository", () => {
  it("creates and normalises a request", async () => {
    const repository = createFileServiceRequestRepository(storePath);

    await repository.create(request({ phone: "010 1234 5678" }));

    const [stored] = await readStored();
    expect(stored).toMatchObject({
      requestId: "REQ-TEST01",
      serviceId: "printing",
      requestType: "service",
      phone: "+201012345678",
    });
  });

  it("is idempotent for duplicate request IDs", async () => {
    const repository = createFileServiceRequestRepository(storePath);
    await repository.create(request({ name: "First" }));
    await repository.create(request({ name: "Second" }));

    const stored = await readStored();
    expect(stored).toHaveLength(1);
    expect(stored[0]?.name).toBe("First");
  });

  it("serialises concurrent creates", async () => {
    const repository = createFileServiceRequestRepository(storePath);

    await Promise.all(
      Array.from({ length: 6 }, (_, index) =>
        repository.create(request({ requestId: `REQ-CONCURRENT${index}` })),
      ),
    );

    expect(await readStored()).toHaveLength(6);
  });

  it("treats a corrupt store as empty and logs the read failure", async () => {
    await writeFile(storePath, "{not-json", "utf8");
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const repository = createFileServiceRequestRepository(storePath);

    await repository.create(request());

    expect(consoleError).toHaveBeenCalled();
    expect(await readStored()).toHaveLength(1);
  });
});
