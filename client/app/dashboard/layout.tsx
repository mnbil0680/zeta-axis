import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { getAuthenticatedSession } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Dashboard — ZetaAxis",
  description: "Role-based ZetaAxis operations workspace.",
};

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getAuthenticatedSession();
  if (!session) redirect("/login?next=/dashboard");

  return <DashboardShell user={session.user}>{children}</DashboardShell>;
}
