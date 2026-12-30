import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ApiError, getMe } from "@/lib/api/client";
import type { AuthenticatedUser, Permission } from "@/lib/api/types";

export const SESSION_COOKIE = "zetaaxis_session";
export const SESSION_MAX_AGE = 8 * 60 * 60;

export type AuthSession = {
  token: string;
  user: AuthenticatedUser;
};

export async function getSessionToken(): Promise<string | null> {
  const cookieStore = await cookies();
  return cookieStore.get(SESSION_COOKIE)?.value ?? null;
}

export async function createSession(token: string): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });
}

export async function clearSession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
}

export async function getAuthenticatedSession(): Promise<AuthSession | null> {
  const token = await getSessionToken();
  if (!token) return null;
  try {
    const user = await getMe(token);
    return { token, user };
  } catch (error) {
    if (error instanceof ApiError && (error.status === 401 || error.status === 403)) {
      return null;
    }
    throw error;
  }
}

export async function requireSession(nextPath = "/dashboard"): Promise<AuthSession> {
  const session = await getAuthenticatedSession();
  if (!session) {
    redirect(`/login?next=${encodeURIComponent(nextPath)}`);
  }
  return session;
}

export async function requirePermission(
  permission: Permission,
  nextPath = "/dashboard",
): Promise<AuthSession> {
  const session = await requireSession(nextPath);
  if (!session.user.permissions.includes(permission)) {
    redirect("/dashboard?forbidden=1");
  }
  return session;
}

export async function requireAnyPermission(
  permissions: readonly Permission[],
  nextPath = "/dashboard",
): Promise<AuthSession> {
  const session = await requireSession(nextPath);
  if (!permissions.some((permission) => session.user.permissions.includes(permission))) {
    redirect("/dashboard?forbidden=1");
  }
  return session;
}
