import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Check, Clock, Sparkles } from "lucide-react";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { ServiceRequestForm } from "@/components/services/ServiceRequestForm";
import { getServiceBySlug, getServices } from "@/lib/data/catalog";
import { formatPrice } from "@/lib/utils";

export async function generateStaticParams() {
  const services = await getServices();
  return services.map((service) => ({ slug: service.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/services/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const service = await getServiceBySlug(slug);
  if (!service) return { title: "Service not found" };
  return { title: service.name, description: service.summary };
}

export default async function ServiceDetailPage({ params }: PageProps<"/services/[slug]">) {
  const { slug } = await params;
  const service = await getServiceBySlug(slug);
  if (!service) notFound();

  const requestType = service.slug === "custom-order" ? "custom_order" : "service";

  return (
    <main id="main" className="flex-1 bg-canvas">
      <div className="mx-auto w-full max-w-[1200px] px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        <Breadcrumbs
          items={[{ label: "Services", href: "/services" }, { label: service.name }]}
        />

        <div className="mt-6 grid items-start gap-8 lg:grid-cols-[1fr_420px] lg:gap-12">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-brand-soft px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-brand">
              <Sparkles className="size-3.5" aria-hidden />
              ZetaAxis services
            </p>
            <h1 className="mt-3 text-3xl font-bold tracking-[-0.03em] text-foreground sm:text-4xl">
              {service.name}
            </h1>
            <p className="mt-3 text-base leading-7 text-muted">{service.summary}</p>

            <div className="mt-5 flex flex-wrap gap-2.5 text-sm">
              {typeof service.startingPrice === "number" ? (
                <span className="rounded-full border border-border bg-white px-3 py-1.5 font-semibold text-foreground">
                  From {formatPrice(service.startingPrice)}
                </span>
              ) : null}
              {service.leadTimeDays ? (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-white px-3 py-1.5 font-medium text-muted">
                  <Clock className="size-3.5 text-brand" aria-hidden />
                  About {service.leadTimeDays} days
                </span>
              ) : null}
            </div>

            <div className="mt-8 rounded-3xl border border-border bg-white p-5 sm:p-6">
              <h2 className="text-lg font-bold tracking-tight">How it works</h2>
              <p className="mt-2 text-sm leading-6 text-muted">{service.description}</p>

              <ul className="mt-5 grid gap-2.5 sm:grid-cols-2">
                {service.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2 text-sm text-foreground">
                    <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-success-bg text-success">
                      <Check className="size-3" aria-hidden />
                    </span>
                    {feature}
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-6 rounded-3xl border border-border bg-white p-5 sm:p-6">
              <h2 className="text-lg font-bold tracking-tight">What happens next</h2>
              <ol className="mt-3 flex flex-col gap-3">
                {[
                  "Submit your request with a short brief.",
                  "We reply within one business day with questions or a quote.",
                  "Approve the quote and timeline; we start production.",
                  "Quality check, then delivery to your doorstep.",
                ].map((step, index) => (
                  <li key={step} className="flex gap-3 text-sm text-muted">
                    <span className="grid size-6 shrink-0 place-items-center rounded-full bg-brand-soft text-[11px] font-bold text-brand">
                      {index + 1}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </div>

            <p className="mt-6 text-sm text-muted">
              Prefer to shop ready-made products?{" "}
              <Link href="/store" className="font-semibold text-brand hover:text-brand-700">
                Visit the official store
              </Link>
              .
            </p>
          </div>

          <aside className="rounded-3xl border border-border bg-white p-5 shadow-card sm:p-6 lg:sticky lg:top-24">
            <h2 className="text-lg font-bold tracking-tight">Request this service</h2>
            <p className="mt-1 text-sm text-muted">
              Tell us what you need. No payment is taken now.
            </p>
            <div className="mt-5">
              <ServiceRequestForm
                serviceId={service.id}
                serviceName={service.name}
                requestType={requestType}
              />
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
