import type { Metadata } from "next";
import { getDashboardSummary, getOrders } from "@/lib/api/client";
import { requireSession } from "@/lib/auth/session";
import type { DashboardSummary, TrackedOrder } from "@/lib/api/types";
import { OverviewDashboard } from "./_components/OverviewDashboard";
import {
  DeliveryTemplate,
  PrintVendorTemplate,
  SupplierTemplate,
} from "./_components/RoleTemplates";

export const metadata: Metadata = {
  title: "Overview — ZetaAxis",
};

const EMPTY_SUMMARY: DashboardSummary = {
  orders: null,
  serviceRequests: null,
  users: null,
};

export default async function DashboardPage({ searchParams }: PageProps<"/dashboard">) {
  const session = await requireSession("/dashboard");
  const params = await searchParams;
  const forbidden = params.forbidden === "1";

  let summary: DashboardSummary;
  try {
    summary = await getDashboardSummary(session.token);
  } catch (error) {
    console.error("[dashboard] summary", error);
    summary = EMPTY_SUMMARY;
  }

  if (
    session.user.role === "Supplier" ||
    session.user.role === "PrintVendor" ||
    session.user.role === "Delivery"
  ) {
    let orders: TrackedOrder[] = [];
    try {
      orders = await getOrders(session.token);
    } catch (error) {
      console.error("[dashboard] orders", error);
    }

    const template =
      session.user.role === "Supplier" ? (
        <SupplierTemplate user={session.user} summary={summary} orders={orders} />
      ) : session.user.role === "PrintVendor" ? (
        <PrintVendorTemplate user={session.user} summary={summary} orders={orders} />
      ) : (
        <DeliveryTemplate user={session.user} summary={summary} orders={orders} />
      );

    return (
      <div className="flex flex-col gap-6">
        {forbidden ? (
          <p
            role="alert"
            className="rounded-2xl border border-warning/30 bg-warning-bg px-4 py-3 text-sm font-medium text-warning-strong"
          >
            Your role does not have access to that page. Choose an available module below.
          </p>
        ) : null}
        {template}
      </div>
    );
  }

  return <OverviewDashboard user={session.user} summary={summary} forbidden={forbidden} />;
}
