"use client";

import { useState } from "react";
import { ProductImage } from "@/components/catalog/ProductImage";
import { cn } from "@/lib/utils";

export function Gallery({
  images,
  name,
  categoryId,
}: {
  images: string[];
  name: string;
  categoryId: string;
}) {
  const [active, setActive] = useState(0);
  const primary = images[active];

  return (
    <div className="flex flex-col gap-3">
      <div className="relative aspect-square overflow-hidden rounded-3xl border border-border bg-surface">
        <ProductImage
          src={primary}
          alt={name}
          name={name}
          categoryId={categoryId}
          sizes="(min-width: 1024px) 44vw, 92vw"
          priority
        />
      </div>

      {images.length > 1 ? (
        <div className="flex gap-2" role="group" aria-label="Product images">
          {images.map((image, index) => (
            <button
              key={`${image}-${index}`}
              type="button"
              onClick={() => setActive(index)}
              aria-label={`Show image ${index + 1}`}
              aria-pressed={index === active}
              className={cn(
                "relative size-16 overflow-hidden rounded-xl border bg-surface transition",
                index === active
                  ? "border-brand ring-2 ring-brand/25"
                  : "border-border hover:border-brand/40",
              )}
            >
              <ProductImage
                src={image}
                alt=""
                name={name}
                categoryId={categoryId}
                sizes="64px"
              />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
