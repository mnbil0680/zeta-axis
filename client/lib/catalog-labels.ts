import type { DesignType, ProductColor } from "@/lib/api/types";

export const designTypeLabels: Record<DesignType, string> = {
  originals: "ZetaAxis Originals",
  limited: "Limited Edition",
  community: "Community Collection",
  basic: "Basic Essentials",
};

export const colorSwatches: ProductColor[] = [
  { name: "Black", hex: "#10102f" },
  { name: "White", hex: "#f7f6fb" },
  { name: "Grey", hex: "#9a9aad" },
  { name: "Blue", hex: "#3b82f6" },
  { name: "Lavender", hex: "#c9b4f7" },
  { name: "Red", hex: "#dc2f3f" },
  { name: "Sand", hex: "#d9c7a7" },
];
