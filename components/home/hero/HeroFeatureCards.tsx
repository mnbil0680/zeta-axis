import { featureCards } from "./hero-data";

export function HeroFeatureCards() {
  return (
    <div className="grid gap-3 sm:grid-cols-3 xl:flex xl:flex-col xl:gap-4">
      {featureCards.map(({ title, description, icon: Icon }, index) => (
        <article
          key={title}
          style={{ animationDelay: `${200 + index * 150}ms` }}
          className={[
            "hero-card flex items-start gap-3 rounded-2xl bg-white/95 p-3.5 shadow-[0_22px_48px_-30px_rgba(9,7,30,0.7)] ring-1 ring-white/60",
            "transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-[0_16px_38px_-18px_rgba(24,18,55,0.35)]",
            index === 1 ? "xl:translate-x-2" : "",
          ].join(" ")}
        >
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-soft text-brand">
            <Icon className="size-5" aria-hidden="true" />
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
