import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';
import type { Role } from '../auth/permissions.js';

export type UserStatus = 'active' | 'suspended';

export type UserRecord = {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: Role;
  status: UserStatus;
  passwordHash: string;
  mustChangePassword: boolean;
  isFixedSuperAdmin: boolean;
  createdAt: string;
  updatedAt: string;
  organization?: string;
  sourceRequestId?: string;
};

export type PublicUser = Omit<UserRecord, 'passwordHash' | 'mustChangePassword'> & {
  mustChangePassword: boolean;
};

export class UserEmailTakenError extends Error {
  constructor(email: string) {
    super(`An account with the email ${email} already exists.`);
    this.name = 'UserEmailTakenError';
  }
}

export type SuperAdminSeed = {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
};

export interface UsersRepository {
  list(): Promise<UserRecord[]>;
  findById(id: string): Promise<UserRecord | null>;
  findByEmail(email: string): Promise<UserRecord | null>;
  create(user: UserRecord): Promise<UserRecord>;
  update(
    id: string,
    patch: Partial<Omit<UserRecord, 'id' | 'createdAt'>>,
  ): Promise<UserRecord | null>;
  ensureSuperAdmin(seed: SuperAdminSeed): Promise<UserRecord>;
}

function resolveStorePath(storePath?: string): string {
  if (storePath) return storePath;
  return path.resolve(
    process.env.ZETAAXIS_DATA_DIR ?? path.join(process.cwd(), '.data'),
    'users.json',
  );
}

async function readAll(storePath: string): Promise<UserRecord[]> {
  try {
    const raw = await readFile(storePath, 'utf8');
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as UserRecord[]) : [];
  } catch (error) {
    if ((error as NodeJS.ErrnoException)?.code === 'ENOENT') return [];
    console.error('[users] could not read store:', error);
    return [];
  }
}

async function persist(storePath: string, users: UserRecord[]): Promise<void> {
  await mkdir(path.dirname(storePath), { recursive: true });
  const tempPath = `${storePath}.${process.pid}.tmp`;
  await writeFile(tempPath, JSON.stringify(users, null, 2), 'utf8');
  await rename(tempPath, storePath);
}

export function toPublicUser(user: UserRecord): PublicUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    ...(user.phone ? { phone: user.phone } : {}),
    role: user.role,
    status: user.status,
    mustChangePassword: user.mustChangePassword,
    isFixedSuperAdmin: user.isFixedSuperAdmin || user.role === 'SuperAdmin',
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
    ...(user.organization ? { organization: user.organization } : {}),
    ...(user.sourceRequestId ? { sourceRequestId: user.sourceRequestId } : {}),
  };
}

export function createFileUserRepository(storePath?: string): UsersRepository {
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
      const users = await readAll(pathFor());
      return users.find((user) => user.id === id) ?? null;
    },

    async findByEmail(email) {
      const users = await readAll(pathFor());
      const normalised = email.trim().toLowerCase();
      return users.find((user) => user.email.toLowerCase() === normalised) ?? null;
    },

    async create(user) {
      return serialise(async () => {
        const storePath = pathFor();
        const users = await readAll(storePath);
        const normalised = user.email.trim().toLowerCase();
        if (users.some((entry) => entry.email.toLowerCase() === normalised)) {
          throw new UserEmailTakenError(normalised);
        }
        const record: UserRecord = {
          ...user,
          email: normalised,
          isFixedSuperAdmin: user.role === 'SuperAdmin',
        };
        users.push(record);
        await persist(storePath, users);
        return record;
      });
    },

    async update(id, patch) {
      return serialise(async () => {
        const storePath = pathFor();
        const users = await readAll(storePath);
        const index = users.findIndex((user) => user.id === id);
        if (index === -1) return null;
        const current = users[index];
        const nextEmail = patch.email?.trim().toLowerCase() ?? current.email;
        if (
          users.some(
            (user, candidateIndex) =>
              candidateIndex !== index && user.email.toLowerCase() === nextEmail,
          )
        ) {
          throw new UserEmailTakenError(nextEmail);
        }
        const updated: UserRecord = {
          ...current,
          ...patch,
          id: current.id,
          createdAt: current.createdAt,
          email: nextEmail,
        };
        users[index] = updated;
        await persist(storePath, users);
        return updated;
      });
    },

    async ensureSuperAdmin(seed) {
      return serialise(async () => {
        const storePath = pathFor();
        const users = await readAll(storePath);
        const normalisedEmail = seed.email.trim().toLowerCase();
        const existing = users.find((user) => user.id === seed.id);
        const now = new Date().toISOString();
        const canonical: UserRecord = {
          id: seed.id,
          name: seed.name,
          email: normalisedEmail,
          role: 'SuperAdmin',
          status: 'active',
          passwordHash: seed.passwordHash,
          mustChangePassword: false,
          isFixedSuperAdmin: true,
          createdAt: existing?.createdAt ?? now,
          updatedAt: now,
        };
        const others = users.filter(
          (user) =>
            user.id !== seed.id &&
            user.role !== 'SuperAdmin' &&
            user.email.toLowerCase() !== normalisedEmail,
        );
        await persist(storePath, [canonical, ...others]);
        return canonical;
      });
    },
  };
}

export const userRepository: UsersRepository = createFileUserRepository();
