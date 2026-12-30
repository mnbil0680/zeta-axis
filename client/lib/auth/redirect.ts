export function safeNextPath(raw: string | undefined): string {
  if (!raw) return "/dashboard";
  if (!raw.startsWith("/") || raw.startsWith("//")) return "/dashboard";
  if (
    raw.startsWith("/login") ||
    raw.startsWith("/request-account") ||
    raw.startsWith("/api/")
  ) {
    return "/dashboard";
  }
  return raw;
}
