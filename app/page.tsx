import { HeroSection } from "@/components/home/hero/HeroSection";
import { CategoryStrip } from "@/components/home/CategoryStrip";
import { ChannelBanners } from "@/components/home/ChannelBanners";
import { TrendingSection } from "@/components/home/TrendingSection";
import { JourneyBand } from "@/components/home/JourneyBand";
import { getCategories, getFeaturedProducts } from "@/lib/data/catalog";

export default async function Home() {
  const [categories, featured] = await Promise.all([
    getCategories(),
    getFeaturedProducts(8),
  ]);

  return (
    <main id="main" className="flex flex-1 flex-col">
      <HeroSection />
      <CategoryStrip categories={categories} />
      <ChannelBanners />
      <TrendingSection products={featured} />
      <JourneyBand />
    </main>
  );
}
