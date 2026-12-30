import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';
import type { RequestableRole } from '../auth/permissions.js';

export type AccountRequestStatus = 'pending' | 'approved' | 'rejected';

export type AccountRequestRecord = {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  requestedRole: RequestableRole;
  organization?: string;
  reason: string;
  status: AccountRequestStatus;
  createdAt: string;
  reviewedAt?: string;
  reviewedBy?: string;
  reviewNote?: string;
  createdUserId?: string;
};

export interface AccountRequestRepository {
  list(): Promise<AccountRequestRecord[]>;
  findById(id: string): Promise<AccountRequestRecord | null>;
  create(request: AccountRequestRecord): Promise<AccountRequestRecord>;
  update(
    id: string,
    patch: Partial<Omit<AccountRequestRecord, 'id' | 'createdAt'>>,
  ): Promise<AccountRequestRecord | null>;
}

function resolveStorePath(storePath?: string): string {
  if (storePath) return storePath;
  return path.resolve(
    process.env.ZETAAXIS_DATA_DIR ?? path.join(process.cwd(), '.data'),
    'account-requests.json',
  );
}

async function readAll(storePath: string): Promise<AccountRequestRecord[]> {
  try {
    const raw = await readFile(storePath, 'utf8');
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as AccountRequestRecord[]) : [];
  } catch (error) {
    if ((error as NodeJS.ErrnoException)?.code === 'ENOENT') return [];
    console.error('[account-requests] could not read store:', error);
    return [];
  }
}

async function persist(
  storePath: string,
  requests: AccountRequestRecord[],
): Promise<void> {
  await mkdir(path.dirname(storePath), { recursive: true });
  const tempPath = `${storePath}.${process.pid}.tmp`;
  await writeFile(tempPath, JSON.stringify(requests, null, 2), 'utf8');
  await rename(tempPath, storePath);
}

export function createFileAccountRequestRepository(
  storePath?: string,
): AccountRequestRepository {
  const pathFor = () => resolveStorePath(storePath);

  let writeQueue: Promise<unknown> = Promise.resolve();

  function serialise<T>(task: () => Promise<T>): Promise<T> {
    const run = writeQueue.then(task, task);
    writeQueue = run.catch(() => undefined);
    return run;
  }

  return {
    async list() {
      return readAll(pathFor());
    },

    async findById(id) {
      const requests = await readAll(pathFor());
      return requests.find((request) => request.id === id) ?? null;
    },

    async create(request) {
      return serialise(async () => {
        const store = pathFor();
        const requests = await readAll(store);
        requests.push(request);
        await persist(store, requests);
        return request;
      });
    },

    async update(id, patch) {
      return serialise(async () => {
        const store = pathFor();
        const requests = await readAll(store);
        const index = requests.findIndex((request) => request.id === id);
        if (index === -1) return null;
        const current = requests[index];
        const updated: AccountRequestRecord = {
          ...current,
          ...patch,
          id: current.id,
          createdAt: current.createdAt,
        };
        requests[index] = updated;
        await persist(store, requests);
        return updated;
      });
    },
  };
}

export const accountRequestRepository: AccountRequestRepository =
  createFileAccountRequestRepository();
