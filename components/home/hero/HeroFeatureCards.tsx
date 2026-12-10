import { featureCards } from "./hero-data";

export function HeroFeatureCards() {
  return (
    <div className="grid gap-3 sm:grid-cols-3 xl:flex xl:flex-col xl:gap-4">
      {featureCards.map(({ title, description, icon: Icon }, index) => (
        <article
          key={title}
          style={{ animationDelay: `${200 + index * 150}ms` }}
          className={[
            "hero-card flex items-start gap-3 rounded-[14px] bg-white/70 p-3 shadow-[0_18px_40px_-30px_rgba(9,7,30,0.55)] ring-1 ring-white/70 backdrop-blur",
            "transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-[0_16px_38px_-18px_rgba(24,18,55,0.3)]",
            "max-w-[200px]",
            index === 1 ? "xl:translate-x-2" : "",
          ].join(" ")}
        >
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-brand-100 text-brand">
            <Icon className="size-4" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h3 className="text-[14px] font-semibold leading-tight text-foreground">{title}</h3>
            <p className="mt-1 text-[12px] leading-snug text-muted">{description}</p>
          </div>
        </article>
      ))}
    </div>
  );
}
