"use client";

import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast-provider";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  formatVnd,
  getPrimaryImage,
  getVariantLabel,
} from "../../product/data/tech-products";
import type { CartEntry } from "../hooks/use-cart";

interface CartDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  items: CartEntry[];
  totalCount: number;
  subtotal: number;
  onUpdateQuantity: (variantId: number, delta: number) => Promise<boolean>;
  onRemoveItem: (variantId: number) => Promise<boolean>;
}

export function CartDrawer({
  open,
  onOpenChange,
  items,
  totalCount,
  subtotal,
  onUpdateQuantity,
  onRemoveItem,
}: CartDrawerProps) {
  const notify = useToast();

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full sm:max-w-md p-0 gap-0">
        <SheetHeader className="px-6 py-5 border-b border-tech-border">
          <SheetTitle className="text-base font-bold text-brand-navy flex items-center gap-2">
            <ShoppingBag className="size-4 text-brand-primary" />
            <span>Giỏ hàng ({totalCount})</span>
          </SheetTitle>
          <SheetDescription className="text-xs text-text-muted">
            Xem nhanh các phụ kiện đã chọn.
          </SheetDescription>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto px-6 py-4">
          {items.length === 0 ? (
            <div className="h-full min-h-56 flex flex-col items-center justify-center text-center py-10">
              <div className="size-12 rounded-2xl bg-brand-indigo-light text-brand-primary flex items-center justify-center mb-3">
                <ShoppingBag className="size-5" />
              </div>
              <p className="text-sm font-semibold text-brand-navy">
                Giỏ hàng đang trống
              </p>
              <p className="text-xs text-text-muted mt-1 max-w-56">
                Chọn củ sạc GaN, pin dự phòng hoặc tai nghe để thêm vào giỏ.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-tech-border-subtle">
              {items.map(
                ({
                  product,
                  variant,
                  quantity,
                  priceAtAdd,
                  maxAllowed,
                  isHidden,
                  isOutOfStock,
                  priceChanged,
                }) => {
                  const img = getPrimaryImage(product);
                  const thumbUrl = variant.imageUrl ?? img.url;
                  const attrSummary = getVariantLabel(variant);
                  const disabled = isHidden || isOutOfStock;

                  return (
                    <div
                      key={variant.id}
                      className="py-4 flex gap-3.5 items-start"
                    >
                      <div className="relative size-16 rounded-xl overflow-hidden bg-surface-card border border-tech-border shrink-0">
                        {thumbUrl ? (
                          <Image
                            src={thumbUrl}
                            alt={img.alt}
                            fill
                            sizes="64px"
                            className="object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-brand-navy text-white text-[10px] font-mono">
                            TG
                          </div>
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-brand-navy line-clamp-2 leading-snug">
                          {product.name}
                        </p>
                        {attrSummary && (
                          <p className="text-[11px] text-text-muted mt-0.5 truncate">
                            {attrSummary}
                          </p>
                        )}
                        <p className="text-xs font-bold text-brand-primary tabular-nums mt-1">
                          {formatVnd(variant.price)}
                          {priceChanged && (
                            <span className="ml-1.5 text-[11px] font-normal text-text-subtle line-through">
                              {formatVnd(priceAtAdd)}
                            </span>
                          )}
                        </p>

                        {(isHidden || isOutOfStock || priceChanged) && (
                          <p className="text-[11px] text-amber-700 mt-1">
                            {isHidden
                              ? "Sản phẩm đã ngừng kinh doanh."
                              : isOutOfStock
                                ? "Sản phẩm hiện đã hết hàng."
                                : "Giá sản phẩm vừa được cập nhật."}
                          </p>
                        )}

                        <div className="flex items-center justify-between mt-2.5">
                          <div className="inline-flex items-center rounded-lg border border-tech-border bg-surface-card">
                            <button
                              type="button"
                              disabled={disabled}
                              onClick={() => onUpdateQuantity(variant.id, -1)}
                              aria-label={`Giảm số lượng ${product.name}`}
                              className="size-7 inline-flex items-center justify-center text-text-secondary hover:text-brand-navy disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                            >
                              <Minus className="size-3" />
                            </button>
                            <span className="px-2.5 text-xs font-semibold tabular-nums text-brand-navy">
                              {quantity}
                            </span>
                            <button
                              type="button"
                              disabled={disabled || quantity >= maxAllowed}
                              onClick={() => onUpdateQuantity(variant.id, 1)}
                              aria-label={`Tăng số lượng ${product.name}`}
                              className="size-7 inline-flex items-center justify-center text-text-secondary hover:text-brand-navy disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                            >
                              <Plus className="size-3" />
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => {
                              void onRemoveItem(variant.id).then((removed) => {
                                if (removed) {
                                  notify(
                                    `Đã xóa ${product.name} khỏi giỏ hàng.`,
                                  );
                                }
                              });
                            }}
                            aria-label={`Xóa ${product.name}`}
                            className="p-1.5 text-text-subtle hover:text-tech-red transition-colors cursor-pointer"
                          >
                            <Trash2 className="size-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                },
              )}
            </div>
          )}
        </div>

        <SheetFooter className="px-6 py-5 border-t border-tech-border bg-surface-card/60 gap-3">
          <div className="flex items-center justify-between text-sm">
            <span className="text-text-secondary font-medium">
              Tổng tạm tính
            </span>
            <span className="text-lg font-extrabold text-brand-navy tabular-nums">
              {formatVnd(subtotal)}
            </span>
          </div>

          <Link href="/cart" onClick={() => onOpenChange(false)}>
            <Button
              type="button"
              variant="primary"
              className="w-full h-10 rounded-lg font-semibold cursor-pointer"
            >
              Xem trang giỏ hàng
            </Button>
          </Link>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
