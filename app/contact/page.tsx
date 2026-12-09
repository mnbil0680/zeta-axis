import type { Metadata } from "next";
import Link from "next/link";
import { Mail, MessageCircle, Phone } from "lucide-react";
import { ProsePage, ProseSection } from "@/components/layout/ProsePage";
import { getSiteSettings } from "@/lib/data/catalog";

export const metadata: Metadata = {
  title: "Contact",
  description: "Contact the ZetaAxis team about an order, a product or a custom request.",
};

export default async function ContactPage() {
  const settings = await getSiteSettings();

  return (
    <ProsePage
      breadcrumb="Contact"
      eyebrow="Support"
      title="Talk to us"
      description="Questions about an order, a product or a custom project? We reply within one business day."
    >
      <div className="grid gap-3 sm:grid-cols-3">
        <a
          href={`https://wa.me/${settings.supportWhatsapp.replace(/\D/g, "")}`}
          className="flex flex-col gap-2 rounded-3xl border border-border bg-white p-5 transition-colors hover:border-brand/30 hover:bg-brand-soft/40"
        >
          <MessageCircle className="size-6 text-brand" aria-hidden />
          <span className="text-sm font-bold text-foreground">WhatsApp</span>
          <span className="text-[13px] text-muted">Fastest for order updates</span>
        </a>
        <a
          href={`tel:${settings.supportPhone.replace(/\s/g, "")}`}
          className="flex flex-col gap-2 rounded-3xl border border-border bg-white p-5 transition-colors hover:border-brand/30 hover:bg-brand-soft/40"
        >
          <Phone className="size-6 text-brand" aria-hidden />
          <span className="text-sm font-bold text-foreground">{settings.supportPhone}</span>
          <span className="text-[13px] text-muted">Sun–Thu, 10:00–18:00</span>
        </a>
        <a
          href={`mailto:${settings.supportEmail}`}
          className="flex flex-col gap-2 rounded-3xl border border-border bg-white p-5 transition-colors hover:border-brand/30 hover:bg-brand-soft/40"
        >
          <Mail className="size-6 text-brand" aria-hidden />
          <span className="text-sm font-bold text-foreground">Email</span>
          <span className="text-[13px] text-muted">{settings.supportEmail}</span>
        </a>
      </div>

      <ProseSection title="Already have an order?">
        <p>
          Track it any time from the{" "}
          <Link href="/track" className="font-semibold text-brand hover:text-brand-700">
            order tracking page
          </Link>{" "}
          using your order ID and phone number. It is the fastest way to see the current status.
        </p>
      </ProseSection>

      <ProseSection title="Custom & bulk projects">
        <p>
          Send a brief through the{" "}
          <Link href="/services/custom-order" className="font-semibold text-brand hover:text-brand-700">
            custom order form
          </Link>{" "}
          and we will come back with questions, a quote and a timeline.
        </p>
      </ProseSection>
    </ProsePage>
  );
}
