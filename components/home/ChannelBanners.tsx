import Link from "next/link";
import { ArrowRight, BadgeCheck, Factory, Store } from "lucide-react";
import { buttonStyles } from "@/components/ui/button-styles";

const channels = [
  {
    title: "Our Store",
    description: "Official ZetaAxis products and exclusive collections.",
    cta: "Shop ZetaAxis",
    href: "/store",
    icon: BadgeCheck,
    className: "from-[#1a1240] via-[#241a52] to-[#3a2470]",
  },
  {
    title: "Partner Shops",
    description: "Discover unique products from independent brands and creators.",
    cta: "Explore Shops",
    href: "/shops",
    icon: Store,
    className: "from-[#241033] via-[#3b1450] to-[#65219a]",
  },
  {
    title: "Our Services",
    description: "Design, printing, embroidery and manufacturing solutions.",
    cta: "View Services",
    href: "/services",
    icon: Factory,
    className: "from-[#101a3f] via-[#152654] to-[#1f4a8f]",
  },
];

export function ChannelBanners() {
  return (
    <section aria-labelledby="channels-heading" className="bg-canvas">
      <div className="mx-auto w-full max-w-[1440px] px-4 pb-4 pt-2 sm:px-6 lg:px-8 lg:pb-6">
        <h2 id="channels-heading" className="sr-only">
          Explore the platform
        </h2>
        <div className="grid gap-4 md:grid-cols-3">
          {channels.map((channel) => {
            const Icon = channel.icon;
            return (
              <article
                key={channel.title}
                className={`relative isolate overflow-hidden rounded-3xl bg-gradient-to-br ${channel.className} p-6 text-white shadow-card`}
              >
                <span
                  aria-hidden
                  className="absolute -right-10 -top-10 size-40 rounded-full bg-white/10 blur-2xl"
                />
                <span
                  aria-hidden
                  className="absolute -bottom-14 -left-10 size-44 rounded-full bg-brand/30 blur-3xl"
                />
                <Icon className="size-7 text-white/85" aria-hidden />
                <h3 className="mt-4 text-xl font-bold tracking-tight">{channel.title}</h3>
                <p className="mt-1.5 max-w-[26ch] text-sm leading-6 text-white/75">
                  {channel.description}
                </p>
                <Link
                  href={channel.href}
                  className={buttonStyles("onDark", "sm", "mt-6 w-fit")}
                >
                  {channel.cta}
                  <ArrowRight className="size-4" aria-hidden />
                </Link>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
