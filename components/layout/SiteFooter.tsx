import Link from "next/link";
import { Camera, Globe, Mail, MessageCircle, Phone } from "lucide-react";
import type { SiteSettings } from "@/lib/data/types";
import { CopyrightYear } from "./CopyrightYear";

const columns = [
  {
    title: "Shop",
    links: [
      { label: "Our Store", href: "/store" },
      { label: "Marketplace", href: "/marketplace" },
      { label: "Partner Shops", href: "/shops" },
      { label: "Services", href: "/services" },
    ],
  },
  {
    title: "Services",
    links: [
      { label: "Printing", href: "/services/printing" },
      { label: "Embroidery", href: "/services/embroidery" },
      { label: "Custom Manufacturing", href: "/services/custom-order" },
      { label: "Design Support", href: "/services/design-help" },
    ],
  },
  {
    title: "Support",
    links: [
      { label: "Track an order", href: "/track" },
      { label: "How it works", href: "/how-it-works" },
      { label: "Shipping & delivery", href: "/shipping" },
      { label: "Returns", href: "/returns" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "Privacy", href: "/privacy" },
      { label: "Terms", href: "/terms" },
      { label: "Contact", href: "/contact" },
      { label: "Cart", href: "/cart" },
    ],
  },
];

export function SiteFooter({ settings }: { settings: SiteSettings }) {
  return (
    <footer className="mt-auto border-t border-border bg-white">
      <div className="mx-auto w-full max-w-[1440px] px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[1.4fr_repeat(4,1fr)]">
          <div className="max-w-sm">
            <p className="text-lg font-bold tracking-[-0.02em] text-foreground">ZetaAxis</p>
            <p className="mt-3 text-sm leading-6 text-muted">
              Design, customize, manufacture and deliver. One platform for creator-led products,
              made in Egypt and shipped to your doorstep.
            </p>
            <div className="mt-5 flex flex-col gap-2 text-sm">
              <a
                href={`tel:${settings.supportPhone.replace(/\s/g, "")}`}
                className="inline-flex items-center gap-2 text-muted transition-colors hover:text-brand"
              >
                <Phone className="size-4 text-brand" aria-hidden />
                {settings.supportPhone}
              </a>
              <a
                href={`https://wa.me/${settings.supportWhatsapp.replace(/\D/g, "")}`}
                className="inline-flex items-center gap-2 text-muted transition-colors hover:text-brand"
              >
                <MessageCircle className="size-4 text-brand" aria-hidden />
                WhatsApp support
              </a>
              <a
                href={`mailto:${settings.supportEmail}`}
                className="inline-flex items-center gap-2 text-muted transition-colors hover:text-brand"
              >
                <Mail className="size-4 text-brand" aria-hidden />
                {settings.supportEmail}
              </a>
            </div>
            <div className="mt-5 flex items-center gap-2">
              <a
                href="https://instagram.com"
                aria-label="ZetaAxis on Instagram"
                className="grid size-9 place-items-center rounded-full border border-border text-muted transition-colors hover:border-brand/30 hover:text-brand"
              >
                <Camera className="size-4" aria-hidden />
              </a>
              <a
                href="https://facebook.com"
                aria-label="ZetaAxis on Facebook"
                className="grid size-9 place-items-center rounded-full border border-border text-muted transition-colors hover:border-brand/30 hover:text-brand"
              >
                <Globe className="size-4" aria-hidden />
              </a>
            </div>
          </div>

          {columns.map((column) => (
            <nav key={column.title} aria-label={column.title}>
              <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-foreground">
                {column.title}
              </h2>
              <ul className="mt-4 flex flex-col gap-2.5">
                {column.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-sm text-muted transition-colors hover:text-brand"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-border pt-6 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            © <CopyrightYear /> ZetaAxis. All rights reserved.
          </p>
          <p>Delivery across Egypt · Prices in EGP</p>
        </div>
      </div>
    </footer>
  );
}
