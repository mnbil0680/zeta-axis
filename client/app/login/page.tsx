import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthShell } from "@/app/_components/AuthShell";
import { LoginForm } from "@/components/auth/LoginForm";
import { getAuthenticatedSession } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Sign in — ZetaAxis",
  description: "Sign in to the ZetaAxis operations dashboard.",
};

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const session = await getAuthenticatedSession();
  if (session) redirect("/dashboard");

  const params = await searchParams;
  const next = typeof params.next === "string" ? params.next : undefined;

  return (
    <AuthShell
      eyebrow="Operations dashboard"
      title="Run ZetaAxis operations from one clear workspace."
      description="Role-based access keeps every account focused on the work it needs, from account approvals to production and delivery."
      highlights={[
        "SuperAdmin approves account requests and manages users.",
        "Admin and Moderator coordinate orders and service requests.",
        "Suppliers, print vendors and delivery partners get dedicated workspaces.",
      ]}
    >
      <div className="w-full">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-brand">
          Welcome back
        </p>
        <h2 className="mt-2 text-3xl font-bold tracking-[-0.03em] text-foreground">
          Sign in to your account
        </h2>
        <p className="mt-2 text-sm leading-6 text-muted">
          Use the email and password created for your role.
        </p>
        <div className="mt-7">
          <LoginForm next={next} />
        </div>
      </div>
    </AuthShell>
  );
}
