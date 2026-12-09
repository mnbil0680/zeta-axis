import Image from "next/image";
import { heroVisual } from "./hero-data";

export function HeroVisual() {
  return (
    <div className="relative h-[430px] w-full overflow-hidden rounded-[2rem] bg-[linear-gradient(160deg,#2A1C5C_0%,#1D1745_58%,#12102C_100%)] sm:h-[480px] md:h-full md:min-h-full xl:overflow-visible xl:rounded-none xl:bg-none">
      <div
        aria-hidden="true"
        className="absolute left-1/2 top-[26%] size-[26rem] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(137,67,255,0.4)_0%,rgba(112,37,232,0.16)_45%,transparent_76%)] blur-[50px] lg:size-[28rem] xl:top-[16%] xl:size-[34rem]"
      />
      <div
        aria-hidden="true"
        className="absolute left-1/2 top-[8%] size-[18rem] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(140,56,245,0.32)_0%,transparent_74%)] blur-[40px] xl:size-[22rem]"
      />

      <Image
        src={heroVisual.src}
        alt={heroVisual.alt}
        fill
        priority
        sizes="(min-width: 1280px) 34vw, (min-width: 768px) 42vw, 92vw"
        className="hero-model object-cover object-top [mask-image:linear-gradient(to_bottom,black_74%,transparent_99%)] [-webkit-mask-image:linear-gradient(to_bottom,black_74%,transparent_99%)]"
      />

      <span className="absolute bottom-5 left-1/2 hidden -translate-x-1/2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-[11px] font-medium uppercase tracking-[0.16em] text-white/80 backdrop-blur xl:inline-flex">
        ZetaAxis Studio
      </span>
    </div>
  );
}
