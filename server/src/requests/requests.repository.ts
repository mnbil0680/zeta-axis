import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { normalisePhone } from '../common/phone.js';

export type ServiceRequestType = "service" | "custom_order";

export const SERVICE_REQUEST_STATUSES = [
  "new",
  "in_review",
  "contacted",
  "closed",
] as const;

export type ServiceRequestStatus = (typeof SERVICE_REQUEST_STATUSES)[number];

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
  status?: ServiceRequestStatus;
};

export type ServiceRequestRecord = Omit<NewServiceRequest, "status"> & {
  status: ServiceRequestStatus;
};

export interface ServiceRequestRepository {
  create(request: NewServiceRequest): Promise<void>;
  list(): Promise<ServiceRequestRecord[]>;
  updateStatus(
    requestId: string,
    status: ServiceRequestStatus,
  ): Promise<ServiceRequestRecord | null>;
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
          status: request.status ?? "new",
        });
        await persist(storePath, requests);
      });
    },

    async list() {
      const requests = await readAll(storePath);
      return requests
        .map((request) => ({
          ...request,
          status: request.status ?? "new",
        }))
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    },

    async updateStatus(requestId, status) {
      return serialise(async () => {
        const requests = await readAll(storePath);
        const index = requests.findIndex((entry) => entry.requestId === requestId);
        if (index === -1) return null;
        const updated = { ...requests[index], status };
        requests[index] = updated;
        await persist(storePath, requests);
        return { ...updated, status } as ServiceRequestRecord;
      });
    },
  };
}

export const localServiceRequestRepository =
  createFileServiceRequestRepository(DEFAULT_STORE_PATH);

export const serviceRequestRepository: ServiceRequestRepository =
  localServiceRequestRepository;
