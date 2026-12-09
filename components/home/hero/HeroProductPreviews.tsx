import Image from "next/image";
import { productPreviews } from "./hero-data";

const offsets = ["xl:-translate-x-0.5", "xl:translate-x-1.5", "xl:-translate-x-1"];

export function HeroProductPreviews() {
  return (
    <div className="hidden flex-col gap-3 xl:flex">
      {productPreviews.map(({ name, image, alt }, index) => (
        <div
          key={name}
          style={{ animationDelay: `${650 + index * 80}ms` }}
          className={[
            "hero-preview group rounded-2xl bg-white/95 p-2 shadow-[0_22px_48px_-30px_rgba(9,7,30,0.7)] ring-1 ring-white/60",
            "transition-[transform,box-shadow] duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_40px_-22px_rgba(24,18,55,0.45)]",
            offsets[index] ?? "",
          ].join(" ")}
        >
          <div className="relative aspect-square overflow-hidden rounded-xl bg-white">
            <Image
              src={image}
              alt={alt}
              fill
              sizes="105px"
              className="hero-preview-img object-cover"
            />
          </div>
          <p className="mt-1.5 text-center text-[11px] font-medium text-foreground/80">
            {name}
          </p>
        </div>
      ))}
    </div>
  );
}
