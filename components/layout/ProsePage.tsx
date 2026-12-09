import { Breadcrumbs } from "./Breadcrumbs";

export function ProsePage({
  eyebrow,
  title,
  description,
  breadcrumb,
  children,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  breadcrumb: string;
  children: React.ReactNode;
}) {
  return (
    <main id="main" className="flex-1 bg-canvas">
      <div className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6 lg:py-12">
        <Breadcrumbs items={[{ label: breadcrumb }]} />
        <header className="mt-5">
          {eyebrow ? (
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand">{eyebrow}</p>
          ) : null}
          <h1 className="mt-2 text-3xl font-bold tracking-[-0.03em] sm:text-4xl">{title}</h1>
          {description ? (
            <p className="mt-3 text-base leading-7 text-muted">{description}</p>
          ) : null}
        </header>
        <div className="mt-8 flex flex-col gap-6">{children}</div>
      </div>
    </main>
  );
}

export function ProseSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-3xl border border-border bg-white p-5 sm:p-6">
      <h2 className="text-lg font-bold tracking-tight text-foreground">{title}</h2>
      <div className="mt-2.5 flex flex-col gap-2.5 text-sm leading-6 text-muted">{children}</div>
    </section>
  );
}
