import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { CheckoutForm } from "@/components/checkout/CheckoutForm";
import { getShippingRates, getSiteSettings } from "@/lib/data/catalog";

export const metadata: Metadata = {
  title: "Checkout",
  description: "Enter your delivery details to place your ZetaAxis order.",
};

export default async function CheckoutPage() {
  const [rates, settings] = await Promise.all([getShippingRates(), getSiteSettings()]);

  return (
    <main id="main" className="flex-1 bg-canvas">
      <div className="mx-auto w-full max-w-[1200px] px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        <Breadcrumbs items={[{ label: "Cart", href: "/cart" }, { label: "Checkout" }]} />
        <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">Checkout</h1>
        <p className="mt-2 max-w-xl text-sm text-muted">
          Enter your delivery details and we will confirm the order by phone. No online payment is
          needed — pay cash on delivery.
        </p>

        <div className="mt-7">
          <CheckoutForm
            governorates={rates.map((rate) => ({
              name: rate.governorate,
              fee: rate.fee,
              etaMinDays: rate.etaMinDays,
              etaMaxDays: rate.etaMaxDays,
            }))}
            freeShippingThreshold={settings.freeShippingThreshold}
          />
        </div>
      </div>
    </main>
  );
}
