import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BadgeCheck, RotateCcw, ShieldCheck, Truck } from "lucide-react";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { ProductGrid } from "@/components/catalog/ProductGrid";
import { Gallery } from "@/components/product/Gallery";
import { ProductPurchasePanel } from "@/components/product/ProductPurchasePanel";
import { Badge } from "@/components/ui/Badge";
import { Price } from "@/components/ui/Price";
import { Rating } from "@/components/ui/Rating";
import {
  getCategories,
  getProductBySlug,
  getProducts,
  getRelatedProducts,
} from "@/lib/data/catalog";
import { designTypeLabels } from "@/lib/data/catalog-data";
import { formatPrice } from "@/lib/utils";

export async function generateStaticParams() {
  const products = await getProducts();
  return products.map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/products/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Product not found" };

  return {
    title: product.name,
    description: product.description.slice(0, 160),
    openGraph: {
      title: product.name,
      description: product.subtitle,
      type: "website",
    },
  };
}

export default async function ProductPage({ params }: PageProps<"/products/[slug]">) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const [categories, related] = await Promise.all([
    getCategories(),
    getRelatedProducts(product, 4),
  ]);
  const category = categories.find((entry) => entry.id === product.categoryId);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    brand: { "@type": "Brand", name: product.shopName },
    ...(product.rating
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: product.rating,
            reviewCount: product.ratingCount ?? 0,
          },
        }
      : {}),
    offers: {
      "@type": "Offer",
      priceCurrency: "EGP",
      price: product.price,
      availability:
        product.stockStatus === "out"
          ? "https://schema.org/OutOfStock"
          : "https://schema.org/InStock",
    },
  };

  return (
    <main id="main" className="flex-1 bg-canvas">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="mx-auto w-full max-w-[1280px] px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        <Breadcrumbs
          items={[
            { label: "Our Store", href: "/store" },
            ...(category
              ? [{ label: category.name, href: `/store?category=${category.id}` }]
              : []),
            { label: product.name },
          ]}
        />

        <div className="mt-6 grid gap-8 lg:grid-cols-2 lg:gap-12">
          <Gallery
            images={product.images}
            name={product.name}
            categoryId={product.categoryId}
          />

          <div className="lg:pt-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="brand">
                <BadgeCheck className="size-3.5" aria-hidden />
                {product.shopName}
              </Badge>
              <Badge tone="success">{designTypeLabels[product.designType]}</Badge>
              {product.stockStatus === "out" ? (
                <Badge tone="danger">Out of stock</Badge>
              ) : product.stockStatus === "low" ? (
                <Badge tone="warning">Low stock</Badge>
              ) : (
                <Badge tone="success">In stock</Badge>
              )}
            </div>

            <h1 className="mt-3 text-3xl font-bold tracking-[-0.03em] text-foreground sm:text-4xl">
              {product.name}
            </h1>
            <p className="mt-1.5 text-sm text-muted">{product.subtitle}</p>

            {product.rating ? (
              <div className="mt-3">
                <Rating value={product.rating} count={product.ratingCount} />
              </div>
            ) : null}

            <div className="mt-4">
              <Price amount={product.price} compareAt={product.compareAtPrice} size="lg" />
              <p className="mt-1 text-xs text-muted">Tax included. Shipping calculated at checkout.</p>
            </div>

            <p className="mt-5 max-w-prose text-sm leading-6 text-ink-700">
              {product.description}
            </p>

            <ProductPurchasePanel
              product={{
                id: product.id,
                slug: product.slug,
                name: product.name,
                price: product.price,
                image: product.images[0],
                sizes: product.sizes,
                colors: product.colors,
                stockStatus: product.stockStatus,
              }}
            />

            <ul className="mt-6 grid gap-2 border-t border-border pt-5 text-[13px] text-muted sm:grid-cols-2">
              <li className="flex items-center gap-2">
                <Truck className="size-4 text-brand" aria-hidden />
                Delivery across Egypt — from {formatPrice(45)}
              </li>
              <li className="flex items-center gap-2">
                <ShieldCheck className="size-4 text-brand" aria-hidden />
                Quality checked before shipping
              </li>
              <li className="flex items-center gap-2">
                <RotateCcw className="size-4 text-brand" aria-hidden />
                Easy returns within 14 days
              </li>
              <li className="flex items-center gap-2">
                <BadgeCheck className="size-4 text-brand" aria-hidden />
                Official ZetaAxis product
              </li>
            </ul>

            <div className="mt-6 flex flex-col divide-y divide-border rounded-2xl border border-border bg-background">
              {[
                { title: "Details & materials", body: product.subtitle ?? product.description },
                {
                  title: "Care",
                  body: "Machine wash cold, inside out. Do not bleach. Tumble dry low. Warm iron if needed, avoiding any printed area.",
                },
                {
                  title: "Shipping & returns",
                  body: "Orders are delivered within 1–7 days depending on governorate. Cash on delivery is available. Returns accepted within 14 days for unused items in original packaging.",
                },
              ].map((section) => (
                <details key={section.title} className="group px-4 py-3">
                  <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-semibold text-foreground [&::-webkit-details-marker]:hidden">
                    {section.title}
                    <span className="text-muted transition-transform group-open:rotate-45" aria-hidden>
                      +
                    </span>
                  </summary>
                  <p className="mt-2 text-[13px] leading-6 text-muted">{section.body}</p>
                </details>
              ))}
            </div>

            <p className="mt-5 text-[13px] text-muted">
              Need a different colour, size or a bulk order?{" "}
              <Link href="/services/custom-order" className="font-semibold text-brand hover:text-brand-700">
                Request a custom order
              </Link>
              .
            </p>
          </div>
        </div>

        {related.length ? (
          <section aria-labelledby="related-heading" className="mt-14">
            <div className="flex items-end justify-between gap-3">
              <h2 id="related-heading" className="text-2xl font-bold tracking-tight">
                You may also like
              </h2>
              <Link href="/store" className="text-sm font-semibold text-brand hover:text-brand-700">
                View all →
              </Link>
            </div>
            <div className="mt-5">
              <ProductGrid products={related} columns={4} showRating />
            </div>
          </section>
        ) : null}
      </div>
    </main>
  );
}
