import { StubPage } from "@/app/ui/stub-page";

export const metadata = {
  title: "Favorites · Zeta Axis",
  description: "Products and designs you have saved.",
};

export default function FavoritesPage() {
  return (
    <StubPage
      eyebrow="Favorites"
      title="Saved for later."
      description="Everything you heart lands here so you can compare, share and come back to it. Sign-in is required to sync favorites across devices."
    />
  );
}
