import "server-only";

import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { normalisePhone } from "@/lib/utils";

export type ServiceRequestType = "service" | "custom_order";

export type NewServiceRequest = {
  requestId: string;
  submissionId: string;
  createdAt: string;
  serviceId: string;
  requestType: ServiceRequestType;
  name: string;
  phone: string;
  email?: string;
  quantity?: number;
  description: string;
};

export interface ServiceRequestRepository {
  create(request: NewServiceRequest): Promise<void>;
}

const DEFAULT_STORE_PATH = path.resolve(
  process.env.ZETAAXIS_DATA_DIR ?? path.join(process.cwd(), ".data"),
  "requests.json",
);

async function readAll(storePath: string): Promise<NewServiceRequest[]> {
  try {
    const raw = await readFile(storePath, "utf8");
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as NewServiceRequest[]) : [];
  } catch (error) {
    if ((error as NodeJS.ErrnoException)?.code === "ENOENT") return [];
    console.error("[requests] could not read store:", error);
    return [];
  }
}

async function persist(storePath: string, requests: NewServiceRequest[]): Promise<void> {
  await mkdir(path.dirname(storePath), { recursive: true });
  const tempPath = `${storePath}.${process.pid}.tmp`;
  await writeFile(tempPath, JSON.stringify(requests, null, 2), "utf8");
  await rename(tempPath, storePath);
}

export function createFileServiceRequestRepository(
  storePath: string,
): ServiceRequestRepository {
  let writeQueue: Promise<unknown> = Promise.resolve();

  function serialise<T>(task: () => Promise<T>): Promise<T> {
    const run = writeQueue.then(task, task);
    writeQueue = run.catch(() => undefined);
    return run;
  }

  return {
    async create(request) {
      await serialise(async () => {
        const requests = await readAll(storePath);
        if (requests.some((entry) => entry.requestId === request.requestId)) return;
        requests.push({
          ...request,
          phone: normalisePhone(request.phone),
        });
        await persist(storePath, requests);
      });
    },
  };
}

export const localServiceRequestRepository =
  createFileServiceRequestRepository(DEFAULT_STORE_PATH);

export const serviceRequestRepository: ServiceRequestRepository =
  localServiceRequestRepository;
