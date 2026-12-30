import { Flame, Gift, Layers, Sparkles, Tag, type LucideIcon } from "lucide-react";

export type MarketplaceItem = {
  label: string;
  href: string;
  description: string;
  icon: LucideIcon;
};

export type NavLinkItem = {
  kind: "link";
  label: string;
  href: string;
  icon?: LucideIcon;
};

export type NavMenuItem = {
  kind: "menu";
  label: string;
  href: string;
};

export type NavItem = NavLinkItem | NavMenuItem;

export const navItems: NavItem[] = [
  { kind: "link", label: "Home", href: "/" },
  { kind: "menu", label: "Marketplace", href: "/marketplace" },
  { kind: "link", label: "Design Studio", href: "/design-studio", icon: Sparkles },
  { kind: "link", label: "Services", href: "/services" },
  { kind: "link", label: "Our Store", href: "/store" },
  { kind: "link", label: "Shops", href: "/shops" },
];

export const marketplaceItems: MarketplaceItem[] = [
  {
    label: "New Arrivals",
    href: "/marketplace#new-arrivals",
    description: "Fresh drops from independent designers",
    icon: Sparkles,
  },
  {
    label: "Best Sellers",
    href: "/marketplace#best-sellers",
    description: "The community's most-loved picks",
    icon: Flame,
  },
  {
    label: "Deals & Offers",
    href: "/marketplace#deals",
    description: "Limited-time discounts and bundles",
    icon: Tag,
  },
  {
    label: "Collections",
    href: "/marketplace#collections",
    description: "Curated sets for every project",
    icon: Layers,
  },
  {
    label: "Gift Cards",
    href: "/marketplace#gift-cards",
    description: "Send a little inspiration",
    icon: Gift,
  },
];

export const CART_COUNT = 3;
