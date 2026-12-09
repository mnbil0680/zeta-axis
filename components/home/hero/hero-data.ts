import {
  BadgeCheck,
  Boxes,
  Factory,
  ShieldCheck,
  Sparkles,
  Truck,
  type LucideIcon,
} from "lucide-react";

export type HeroTrustItem = {
  label: string;
  icon: LucideIcon;
};

export type HeroFeatureCard = {
  title: string;
  description: string;
  icon: LucideIcon;
};

export type HeroProductPreview = {
  name: string;
  image: string;
  alt: string;
};

export const heroEyebrow = ["Design", "Customize", "Manufacture", "Deliver"] as const;

export const heroHeading = {
  lead: "Your Idea. Designed.",
  tail: "Made",
  accent: "Real.",
} as const;

export const heroDescription =
  "Create custom products with AI, shop unique designs from our store and partner shops, or bring your own idea to life with our manufacturing services.";

export const heroActions = {
  primary: { label: "Start Designing with AI", href: "/design-studio" },
  secondary: { label: "Shop Now", href: "/marketplace" },
  video: { label: "How It Works" },
} as const;

export const trustItems: HeroTrustItem[] = [
  { label: "Custom & Ready Products", icon: Boxes },
  { label: "Verified Shops", icon: BadgeCheck },
  { label: "Production to Delivery", icon: Truck },
  { label: "Secure Payment", icon: ShieldCheck },
];

export const featureCards: HeroFeatureCard[] = [
  {
    title: "AI Design",
    description: "Turn your idea into a design in seconds.",
    icon: Sparkles,
  },
  {
    title: "Manufacturing",
    description: "We produce it with trusted partners.",
    icon: Factory,
  },
  {
    title: "Delivery",
    description: "Get it to your doorstep.",
    icon: Truck,
  },
];

export const productPreviews: HeroProductPreview[] = [
  {
    name: "Hoodie",
    image: "/hero/hoodie.jpg",
    alt: "Black oversized ZetaAxis hoodie",
  },
  {
    name: "T-Shirt",
    image: "/hero/tee.jpg",
    alt: "Black cotton t-shirt",
  },
  {
    name: "Cap",
    image: "/hero/cap.jpg",
    alt: "Washed black baseball cap",
  },
];

export const heroVisual = {
  src: "/hero/model.png",
  alt: "Model wearing an oversized black ZetaAxis hoodie",
} as const;

export const howItWorksSteps = [
  {
    title: "Pick your product",
    description: "Start from a blank canvas or one of our ready-to-customize pieces.",
  },
  {
    title: "Design with AI",
    description: "Describe your idea and let the studio turn it into a print-ready design.",
  },
  {
    title: "We manufacture",
    description: "Trusted partners produce your piece with premium materials.",
  },
  {
    title: "Delivered to you",
    description: "Track every order from the production floor to your doorstep.",
  },
] as const;
