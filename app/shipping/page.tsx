import type { Metadata } from "next";
import Link from "next/link";
import { ProsePage, ProseSection } from "@/components/layout/ProsePage";
import { getShippingRates, getSiteSettings } from "@/lib/data/catalog";
import { formatPrice } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Shipping & delivery",
  description: "Delivery zones, fees and timelines for ZetaAxis orders across Egypt.",
};

export default async function ShippingPage() {
  const [rates, settings] = await Promise.all([getShippingRates(), getSiteSettings()]);

  return (
    <ProsePage
      breadcrumb="Shipping & delivery"
      eyebrow="Delivery"
      title="Shipping across Egypt"
      description="We deliver to every governorate. Fees and estimated timelines are shown below; free delivery applies to orders above the threshold."
    >
      <ProseSection title="Delivery promise">
        <p>
          Orders are dispatched within 1–3 business days. Ready-made items usually arrive within
          1–7 days depending on your governorate. Custom and bulk orders have their own production
          timeline, agreed before the order starts.
        </p>
        <p>
          Free delivery on orders above{" "}
          <strong className="text-foreground">{formatPrice(settings.freeShippingThreshold)}</strong>.
        </p>
      </ProseSection>

      <section className="overflow-hidden rounded-3xl border border-border bg-white">
        <div className="border-b border-border px-5 py-4">
          <h2 className="text-lg font-bold tracking-tight">Fees by governorate</h2>
          <p className="mt-1 text-sm text-muted">Fees are added at checkout.</p>
        </div>
        <div
          role="region"
          aria-label="Shipping fees by governorate"
          tabIndex={0}
          className="max-h-[420px] overflow-y-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand/40"
        >
          <table className="w-full text-left text-sm">
            <thead className="sticky top-0 bg-surface text-xs uppercase tracking-wide text-muted">
              <tr>
                <th scope="col" className="px-5 py-2.5 font-semibold">Governorate</th>
                <th scope="col" className="px-5 py-2.5 font-semibold">Fee</th>
                <th scope="col" className="px-5 py-2.5 font-semibold">Estimated days</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {rates.map((rate) => (
                <tr key={rate.governorate}>
                  <td className="px-5 py-2.5 font-medium text-foreground">{rate.governorate}</td>
                  <td className="px-5 py-2.5 text-muted">
                    {rate.fee === 0 ? "Free" : formatPrice(rate.fee)}
                  </td>
                  <td className="px-5 py-2.5 text-muted">
                    {rate.etaMinDays}–{rate.etaMaxDays} days
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <ProseSection title="Tracking your order">
        <p>
          You can follow every order from the{" "}
          <Link href="/track" className="font-semibold text-brand hover:text-brand-700">
            tracking page
          </Link>{" "}
          using your order ID and phone number.
        </p>
      </ProseSection>
    </ProsePage>
  );
}
