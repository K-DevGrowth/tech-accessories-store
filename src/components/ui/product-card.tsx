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
    <div className="relative aspect-[16/10] w-full bg-surface-card overflow-hidden">
      {image ? (
        <Image
          src={image}
          alt={imageAlt ?? title}
          fill
          loading={eager ? "eager" : undefined}
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          className="object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
        />
      ) : (
        <div className="w-full h-full flex items-center justify-center bg-brand-navy text-white font-mono text-xs tracking-widest">
          TECHGEAR
        </div>
      )}
    </div>
  );

  return (
    <article className="group flex flex-col h-full bg-white rounded-2xl border border-tech-border hover:border-tech-border-strong transition-all duration-200 hover:shadow-tech-card overflow-hidden">
      {href ? (
        <Link href={href} className="block">
          {imageStage}
        </Link>
      ) : (
        imageStage
      )}

      <div className="p-3.5 flex flex-col flex-1">
        {(categoryLabel || brandLabel) && (
          <div className="flex items-center justify-between gap-2 text-[11px] mb-1">
            <span className="font-medium text-brand-primary truncate">
              {categoryLabel}
            </span>
            {brandLabel && (
              <span className="text-text-subtle shrink-0">{brandLabel}</span>
            )}
          </div>
        )}

        <h3 className="font-semibold text-brand-navy text-sm leading-snug line-clamp-2">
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

        <div className="mt-auto pt-2.5 border-t border-tech-border-subtle flex items-center justify-between gap-2">
          <span className="text-sm sm:text-base font-bold text-brand-navy tabular-nums">
            {price}
          </span>

          {onAddToCart && (
            <button
              type="button"
              disabled={!inStock}
              onClick={onAddToCart}
              aria-label={`Thêm ${title} vào giỏ hàng`}
              className={`inline-flex items-center gap-1 h-8 px-2.5 rounded-lg text-xs font-medium border transition-colors shrink-0 ${
                !inStock
                  ? "bg-surface-card border-tech-border text-text-subtle cursor-not-allowed"
                  : inCartQuantity > 0
                    ? "bg-brand-indigo-light border-brand-indigo-border text-brand-primary cursor-pointer"
                    : "bg-white border-tech-border text-brand-navy hover:border-brand-navy hover:bg-surface-card cursor-pointer"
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
