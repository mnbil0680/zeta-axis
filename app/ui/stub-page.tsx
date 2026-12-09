import Link from "next/link";

type StubPageProps = {
  eyebrow?: string;
  title: string;
  description: string;
};

export function StubPage({ eyebrow = "Coming soon", title, description }: StubPageProps) {
  return (
    <main id="main" className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center px-6 py-20 sm:py-28">
      <p className="text-xs font-semibold uppercase tracking-[0.22em] text-brand">{eyebrow}</p>
      <h1 className="mt-4 text-4xl font-semibold tracking-tight sm:text-5xl">{title}</h1>
      <p className="mt-5 max-w-xl text-lg leading-8 text-muted">{description}</p>
      <div className="mt-10">
        <Link
          href="/"
          className="inline-flex h-11 items-center rounded-full bg-foreground px-6 text-sm font-medium text-background transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
        >
          Back to home
        </Link>
      </div>
    </main>
  );
}
