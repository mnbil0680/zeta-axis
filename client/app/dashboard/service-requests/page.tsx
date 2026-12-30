import type { Metadata } from "next";
import { ServiceRequestsWorkspace } from "@/components/dashboard/ServiceRequestsWorkspace";
import { getServiceRequests } from "@/lib/api/client";
import { hasPermission } from "@/lib/auth/roles";
import { requirePermission } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Service Requests — ZetaAxis",
};

export default async function ServiceRequestsPage() {
  const session = await requirePermission(
    "service_requests:read",
    "/dashboard/service-requests",
  );
  const requests = await getServiceRequests(session.token);
  const canUpdate = hasPermission(session.user, "service_requests:update");

  return (
    <div className="flex flex-col gap-6">
      <header className="rounded-[28px] border border-border bg-white p-6 shadow-card sm:p-8">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-brand">
          Service pipeline
        </p>
        <h1 className="mt-2 text-2xl font-bold tracking-[-0.03em] sm:text-3xl">
          Service requests
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-muted">
          {session.user.role === "User"
            ? "Only service requests submitted with your account email are shown here."
            : canUpdate
              ? "Review incoming print, embroidery and custom manufacturing briefs, then update their review status as your team follows up."
              : "View incoming service requests shared with your role."}
        </p>
      </header>

      <ServiceRequestsWorkspace requests={requests} canUpdate={canUpdate} />
    </div>
  );
}
