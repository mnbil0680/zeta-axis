import Link from "next/link";
import { Eye, Headset, MessageCircle, PackageSearch } from "lucide-react";
import type { SiteSettings } from "@/lib/data/types";
import type { TrackedOrder } from "@/lib/data/orders";

export function SupportTiles({
  order,
  settings,
}: {
  order: TrackedOrder;
  settings: SiteSettings;
}) {
  const whatsappHref = `https://wa.me/${settings.supportWhatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(
    `Hello ZetaAxis, I have a question about order ${order.orderId}.`,
  )}`;
  const firstLine = order.lines[0];
  const tiles = [
    {
      label: "Order details",
      description: "Review items, totals and delivery address",
      href: "#order-summary-heading",
      icon: PackageSearch,
    },
    ...(firstLine
      ? [
          {
            label: "Product preview",
            description: firstLine.name,
            href: `/products/${firstLine.slug}`,
            icon: Eye,
          },
        ]
      : []),
    {
      label: "Contact support",
      description: "Chat with us on WhatsApp",
      href: whatsappHref,
      icon: Headset,
    },
    {
      label: "Request a change",
      description: "Update or cancel before production",
      href: `mailto:${settings.supportEmail}?subject=${encodeURIComponent(`Change request for order ${order.orderId}`)}`,
      icon: MessageCircle,
    },
  ];

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {tiles.map((tile) => {
        const Icon = tile.icon;
        const external = tile.href.startsWith("http") || tile.href.startsWith("mailto");
        return (
          <Link
            key={tile.label}
            href={tile.href}
            {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
            className="flex items-center gap-3 rounded-2xl border border-border bg-white p-4 transition-colors hover:border-brand/30 hover:bg-brand-soft/40"
          >
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-soft text-brand">
              <Icon className="size-5" aria-hidden />
            </span>
            <span className="min-w-0">
              <span className="block text-sm font-semibold text-foreground">{tile.label}</span>
              <span className="block truncate text-[12px] text-muted">{tile.description}</span>
            </span>
          </Link>
        );
      })}
    </div>
  );
}
