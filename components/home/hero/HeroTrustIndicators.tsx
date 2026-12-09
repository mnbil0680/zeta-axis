import { trustItems } from "./hero-data";

export function HeroTrustIndicators() {
  return (
    <ul className="grid grid-cols-2 gap-x-4 gap-y-2 2xl:flex 2xl:flex-wrap 2xl:items-center 2xl:gap-x-3">
      {trustItems.map(({ label, icon: Icon }) => (
        <li
          key={label}
          className="flex items-center gap-1.5 text-[12.5px] font-medium text-foreground/75"
        >
          <Icon className="size-4 shrink-0 text-brand" aria-hidden="true" />
          {label}
        </li>
      ))}
    </ul>
  );
}
