import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { CartView } from "@/components/cart/CartView";
import { getSiteSettings } from "@/lib/data/catalog";

export const metadata: Metadata = {
  title: "Cart",
  description: "Review the items in your ZetaAxis cart before checkout.",
};

export default async function CartPage() {
  const settings = await getSiteSettings();

  return (
    <main id="main" className="flex-1 bg-canvas">
      <div className="mx-auto w-full max-w-[1200px] px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        <Breadcrumbs items={[{ label: "Cart" }]} />
        <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">Your cart</h1>
        <p className="mt-2 text-sm text-muted">
          Review your items, then continue to checkout. No account is needed.
        </p>
        <div className="mt-7">
          <CartView freeShippingThreshold={settings.freeShippingThreshold} />
        </div>
      </div>
    </main>
  );
}
