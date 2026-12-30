export const ROLES = [
  'SuperAdmin',
  'Admin',
  'Moderator',
  'Supplier',
  'PrintVendor',
  'Delivery',
  'User',
] as const;

export type Role = (typeof ROLES)[number];

export const REQUESTABLE_ROLES = [
  'Admin',
  'Moderator',
  'Supplier',
  'PrintVendor',
  'Delivery',
  'User',
] as const;

export type RequestableRole = (typeof REQUESTABLE_ROLES)[number];

export const PERMISSIONS = [
  'dashboard:view',
  'profile:manage',
  'users:manage',
  'account_requests:review',
  'catalog:manage',
  'catalog:moderate',
  'orders:read',
  'orders:read_all',
  'orders:read_own',
  'orders:update',
  'orders:update_production',
  'orders:update_delivery',
  'service_requests:read',
  'service_requests:read_all',
  'service_requests:read_own',
  'service_requests:update',
] as const;

export type Permission = (typeof PERMISSIONS)[number];

const ROLE_PERMISSIONS: Record<Exclude<Role, 'SuperAdmin'>, readonly Permission[]> = {
  Admin: [
    'dashboard:view',
    'profile:manage',
    'catalog:manage',
    'orders:read',
    'orders:read_all',
    'orders:update',
    'service_requests:read',
    'service_requests:read_all',
    'service_requests:update',
  ],
  Moderator: [
    'dashboard:view',
    'profile:manage',
    'catalog:moderate',
    'orders:read',
    'orders:read_all',
    'service_requests:read',
    'service_requests:read_all',
    'service_requests:update',
  ],
  Supplier: [
    'dashboard:view',
    'profile:manage',
    'orders:read',
    'orders:read_all',
  ],
  PrintVendor: [
    'dashboard:view',
    'profile:manage',
    'orders:read',
    'orders:read_all',
    'orders:update_production',
  ],
  Delivery: [
    'dashboard:view',
    'profile:manage',
    'orders:read',
    'orders:read_all',
    'orders:update_delivery',
  ],
  User: [
    'dashboard:view',
    'profile:manage',
    'orders:read',
    'orders:read_own',
    'service_requests:read',
    'service_requests:read_own',
  ],
};

export function permissionsForRole(role: Role): Permission[] {
  if (role === 'SuperAdmin') return [...PERMISSIONS];
  return [...ROLE_PERMISSIONS[role]];
}

export function hasPermission(role: Role, permission: Permission): boolean {
  return role === 'SuperAdmin' || ROLE_PERMISSIONS[role].includes(permission);
}

export function hasAnyPermission(role: Role, permissions: readonly Permission[]): boolean {
  return permissions.some((permission) => hasPermission(role, permission));
}

export function isRequestableRole(value: unknown): value is RequestableRole {
  return typeof value === 'string' && (REQUESTABLE_ROLES as readonly string[]).includes(value);
}
