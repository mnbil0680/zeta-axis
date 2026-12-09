import { heroDescription, heroEyebrow } from "./hero-data";
import { HeroActions } from "./HeroActions";
import { HeroHeading } from "./HeroHeading";

export function HeroContent() {
  return (
    <div className="flex flex-col gap-5 lg:gap-6">
      <p className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[15px] font-medium text-foreground/70">
        {heroEyebrow.map((item, index) => (
          <span key={item} className="flex items-center gap-2.5">
            {index > 0 ? (
              <span aria-hidden="true" className="size-1 rounded-full bg-brand/50" />
            ) : null}
            {item}
          </span>
        ))}
      </p>

      <HeroHeading />

      <p className="max-w-[500px] text-[17px] leading-[1.55] text-foreground/75 lg:text-[18px]">
        {heroDescription}
      </p>

      <div className="pt-1">
        <HeroActions />
      </div>
    </div>
  );
}
