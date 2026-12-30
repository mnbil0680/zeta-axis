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
            "hero-preview group relative size-[94px] overflow-hidden rounded-[14px] bg-white/95 p-1 shadow-[0_18px_38px_-28px_rgba(9,7,30,0.7)] ring-1 ring-white/60",
            "transition-[transform,box-shadow] duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_40px_-22px_rgba(24,18,55,0.45)]",
            offsets[index] ?? "",
          ].join(" ")}
        >
          <div className="relative h-full w-full overflow-hidden rounded-[10px] bg-white">
            <Image
              src={image}
              alt={alt}
              fill
              sizes="94px"
              className="hero-preview-img object-cover"
            />
            <span className="absolute inset-x-1 bottom-1 rounded-md bg-white/85 px-1.5 py-0.5 text-center text-[10px] font-semibold leading-3 text-ink-950 backdrop-blur">
              {name}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}
