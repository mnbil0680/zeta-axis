import { heroHeading } from "./hero-data";

export function HeroHeading() {
  return (
    <h1
      id="hero-heading"
      className="max-w-[540px] text-[clamp(2.5rem,3.6vw,3.125rem)] font-extrabold leading-[1.04] tracking-[-0.025em] text-ink-950"
    >
      {heroHeading.lead}{" "}
      <span className="inline-block whitespace-nowrap">
        {heroHeading.tail}{" "}
        <span className="relative inline-block bg-[linear-gradient(90deg,#4C2BEA_0%,#9B3CF5_100%)] bg-clip-text text-transparent">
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
