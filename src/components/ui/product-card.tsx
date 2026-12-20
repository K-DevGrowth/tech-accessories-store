import React from "react";
import Image from "next/image";
import Link from "next/link";
import { Check, Plus } from "lucide-react";

export interface ProductCardProps {
  href?: string;
  title: string;
  categoryLabel?: string;
  brandLabel?: string;
  image?: string;
  imageAlt?: string;
  specLine?: string;
  price: string;
  inStock?: boolean;
  eager?: boolean;
  inCartQuantity?: number;
  onAddToCart?: () => void;
}

export function ProductCard({
  href,
  title,
  categoryLabel,
  brandLabel,
  image,
  imageAlt,
  specLine,
  price,
  inStock = true,
  eager = false,
  inCartQuantity = 0,
  onAddToCart,
}: ProductCardProps) {
  const imageStage = (
    <div className="relative aspect-[4/3] w-full overflow-hidden bg-surface-subtle">
      {image ? (
        <Image
          src={image}
          alt={imageAlt ?? title}
          fill
          loading={eager ? "eager" : undefined}
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
        />
      ) : (
        <div className="w-full h-full flex items-center justify-center bg-brand-navy text-white font-mono text-xs tracking-widest">
          TECHGEAR
        </div>
      )}
    </div>
  );

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-tech-border/70 bg-white transition-all duration-300 hover:-translate-y-0.5 hover:border-tech-border-strong hover:shadow-tech-hover">
      {href ? (
        <Link href={href} className="block">
          {imageStage}
        </Link>
      ) : (
        imageStage
      )}

      <div className="flex flex-1 flex-col p-3.5 sm:p-4">
        {(categoryLabel || brandLabel) && (
          <div className="mb-1.5 flex items-center justify-between gap-2 text-[10px]">
            <span className="truncate font-semibold uppercase tracking-[0.1em] text-brand-primary">
              {categoryLabel}
            </span>
            {brandLabel && (
              <span className="shrink-0 text-text-subtle">{brandLabel}</span>
            )}
          </div>
        )}

        <h3 className="line-clamp-2 min-h-10 text-sm font-semibold leading-5 text-brand-navy">
          {href ? (
            <Link
              href={href}
              className="hover:text-brand-primary transition-colors"
            >
              {title}
            </Link>
          ) : (
            title
          )}
        </h3>

        {specLine && (
          <p className="text-xs text-text-muted mt-1 mb-2 truncate">
            {specLine}
          </p>
        )}

        <div className="mt-auto flex items-center justify-between gap-2 border-t border-tech-border-subtle pt-3">
          <span className="text-sm font-bold tabular-nums text-brand-navy sm:text-base">
            {price}
          </span>

          {onAddToCart && (
            <button
              type="button"
              disabled={!inStock}
              onClick={onAddToCart}
              aria-label={`Thêm ${title} vào giỏ hàng`}
              className={`inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full px-3 text-xs font-semibold transition-colors ${
                !inStock
                  ? "cursor-not-allowed bg-surface-subtle text-text-subtle"
                  : inCartQuantity > 0
                    ? "cursor-pointer bg-brand-indigo-light text-brand-primary"
                    : "cursor-pointer bg-brand-navy text-white hover:bg-brand-primary"
              }`}
            >
              {!inStock ? (
                <span>Hết hàng</span>
              ) : inCartQuantity > 0 ? (
                <>
                  <Check className="size-3.5" />
                  <span className="tabular-nums">{inCartQuantity}</span>
                </>
              ) : (
                <>
                  <Plus className="size-3.5" />
                  <span>Thêm</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
