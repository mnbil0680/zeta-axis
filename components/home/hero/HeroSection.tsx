import { HeroBackground } from "./HeroBackground";
import { HeroContent } from "./HeroContent";
import { HeroFeatureCards } from "./HeroFeatureCards";
import { HeroProductPreviews } from "./HeroProductPreviews";
import { HeroTrustIndicators } from "./HeroTrustIndicators";
import { HeroVisual } from "./HeroVisual";

export function HeroSection() {
  return (
    <section
      aria-labelledby="hero-heading"
      className="relative isolate w-full overflow-hidden bg-[linear-gradient(100deg,#F6F6FE_0%,#EFE9FE_55%,#7B52F0_100%)]"
    >
      <HeroBackground />

      <div className="relative mx-auto grid w-full max-w-[1536px] grid-cols-1 gap-y-9 px-4 py-8 sm:px-6 md:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] md:items-start md:gap-x-6 md:gap-y-7 md:py-9 lg:gap-x-8 lg:px-8 xl:min-h-[358px] xl:grid-cols-[minmax(0,5fr)_minmax(0,4fr)_minmax(0,2.3fr)_121px] xl:items-stretch xl:gap-x-6 xl:gap-y-0 xl:py-8 2xl:gap-x-8">
        <div className="hero-rise relative md:col-start-1 md:row-start-1 xl:col-start-1 xl:self-center xl:pr-2">
          <HeroContent />
        </div>

        <div className="relative md:col-start-2 md:row-span-2 md:row-start-1 md:h-full xl:col-start-2 xl:row-span-2 xl:row-start-1">
          <HeroVisual />
        </div>

        <div className="relative md:col-span-2 md:row-start-3 md:mt-1 xl:col-span-1 xl:col-start-3 xl:row-span-2 xl:row-start-1 xl:mt-0 xl:self-center">
          <HeroFeatureCards />
        </div>

        <div className="hidden xl:col-span-1 xl:col-start-4 xl:row-span-2 xl:row-start-1 xl:block xl:self-start xl:pt-8">
          <HeroProductPreviews />
        </div>

        <div
          className="hero-rise relative md:col-start-1 md:row-start-2 md:mt-2 xl:col-start-1 xl:row-start-2 xl:mt-0 xl:self-start xl:pt-8"
          style={{ animationDelay: "280ms" }}
        >
          <HeroTrustIndicators />
        </div>
      </div>
    </section>
  );
}
