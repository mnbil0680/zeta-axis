import { heroHeading } from "./hero-data";

export function HeroHeading() {
  return (
    <h1
      id="hero-heading"
      className="max-w-[540px] text-[clamp(2.5rem,4.4vw,3.375rem)] font-bold leading-[1.04] tracking-[-0.042em] text-foreground"
    >
      {heroHeading.lead}{" "}
      <span className="inline-block whitespace-nowrap">
        {heroHeading.tail}{" "}
        <span className="relative inline-block bg-[linear-gradient(100deg,#7118E8_0%,#8B2BEF_46%,#4F7CF7_100%)] bg-clip-text text-transparent">
          {heroHeading.accent}
          <svg
            viewBox="0 0 148 12"
            fill="none"
            aria-hidden="true"
            preserveAspectRatio="none"
            className="absolute -bottom-2 left-0 h-2.5 w-full text-brand"
          >
            <path
              d="M3 8.5C35 3.5 90 2.5 145 7.5"
              stroke="currentColor"
              strokeWidth="4"
              strokeLinecap="round"
            />
          </svg>
        </span>
      </span>
    </h1>
  );
}
