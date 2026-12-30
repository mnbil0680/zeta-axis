import { trustItems } from "./hero-data";

export function HeroTrustIndicators() {
  return (
    <ul className="grid grid-cols-2 gap-x-4 gap-y-2 md:flex md:flex-wrap md:items-center md:gap-x-6 md:gap-y-2">
      {trustItems.map(({ label, icon: Icon }) => (
        <li
          key={label}
          className="flex items-center gap-1.5 text-[13px] font-semibold text-ink-700"
        >
          <Icon className="size-[18px] shrink-0 text-brand" aria-hidden="true" />
          {label}
        </li>
      ))}
    </ul>
  );
}
