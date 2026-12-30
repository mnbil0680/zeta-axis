import type { Role } from './permissions.js';
import type { Permission } from './permissions.js';
import type { PublicUser } from '../users/users.repository.js';

export type JwtPayload = {
  sub: string;
  email: string;
  role: Role;
};

export type AuthenticatedUser = PublicUser & {
  permissions: Permission[];
};
