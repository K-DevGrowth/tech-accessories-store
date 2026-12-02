"use client";

import { useId, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  ShoppingBag,
} from "lucide-react";
import { FREE_SHIP_FROM, calcShippingFee } from "@/db/schema/rules";
import { Badge } from "@/components/ui/badge";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Navbar } from "@/components/ui/navbar";
import { useCart } from "@/features/product/hooks/use-cart";
import { useOrders } from "@/features/order/hooks/use-orders";
import {
  TECH_PRODUCTS,
  formatVnd,
  getPrimaryImage,
  type ProductWithDetails,
} from "@/features/product/data/tech-products";

interface CheckoutPageViewProps {
  catalog?: ProductWithDetails[];
}

type PaymentMethod = "cod" | "online";

interface StockIssue {
  variantId: number;
  productName: string;
  variantLabel: string;
  requested: number;
  available: number;
  reason: "hidden" | "out_of_stock" | "insufficient_stock";
}

interface ConfirmedOrderSummary {
  code: string;
  recipientName: string;
  phone: string;
  province: string;
  addressLine: string;
  note: string;
  paymentMethod: PaymentMethod;
  items: Array<{
    variantId: number;
    productName: string;
    variantLabel: string;
    quantity: number;
    unitPrice: number;
  }>;
  subtotal: number;
  shippingFee: number;
  total: number;
}

const PROVINCES = [
  "TP. Hồ Chí Minh",
  "Hà Nội",
  "Đà Nẵng",
  "Hải Phòng",
  "Cần Thơ",
  "Bình Dương",
  "Đồng Nai",
  "Khánh Hòa",
  "Thừa Thiên Huế",
  "Khác",
] as const;

export default function CheckoutPageView({
  catalog = TECH_PRODUCTS,
}: CheckoutPageViewProps) {
  const cart = useCart(catalog);
  const { addOrder } = useOrders();

  const [recipientName, setRecipientName] = useState("");
  const [phone, setPhone] = useState("");
  const [province, setProvince] = useState<string>(PROVINCES[0]);
  const [addressLine, setAddressLine] = useState("");
  const [note, setNote] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("cod");
  const [stockIssues, setStockIssues] = useState<StockIssue[]>([]);
  const [confirmedOrder, setConfirmedOrder] =
    useState<ConfirmedOrderSummary | null>(null);

  const nameId = useId();
  const phoneId = useId();
  const provinceId = useId();
  const addressId = useId();
  const noteId = useId();

  const rawSubtotal = useMemo(
    () =>
      cart.items.reduce(
        (sum, item) => sum + item.variant.price * item.quantity,
        0,
      ),
    [cart.items],
  );

  const shippingFee = useMemo(
    () => (rawSubtotal > 0 ? calcShippingFee(rawSubtotal) : 0),
    [rawSubtotal],
  );

  const total = rawSubtotal + shippingFee;

  const collectStockIssues = (): StockIssue[] => {
    const issues: StockIssue[] = [];
    for (const item of cart.items) {
      const variantLabel =
        Object.values(item.variant.attributes).join(" · ") || item.variant.sku;

      if (item.isHidden) {
        issues.push({
          variantId: item.variant.id,
          productName: item.product.name,
          variantLabel,
          requested: item.quantity,
          available: 0,
          reason: "hidden",
        });
      } else if (item.variant.stock <= 0) {
        issues.push({
          variantId: item.variant.id,
          productName: item.product.name,
          variantLabel,
          requested: item.quantity,
          available: 0,
          reason: "out_of_stock",
        });
      } else if (item.quantity > item.variant.stock) {
        issues.push({
          variantId: item.variant.id,
          productName: item.product.name,
          variantLabel,
          requested: item.quantity,
          available: item.variant.stock,
          reason: "insufficient_stock",
        });
      }
    }
    return issues;
  };

  const handleConfirm = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (cart.items.length === 0) return;

    const issues = collectStockIssues();
    if (issues.length > 0) {
      setStockIssues(issues);
      return;
    }

    setStockIssues([]);
    const now = new Date();
    const code = `DH-${String(now.getTime()).slice(-6)}`;
    const items = cart.items.map((item) => {
      const img = getPrimaryImage(item.product);
      return {
        variantId: item.variant.id,
        productName: item.product.name,
        variantLabel:
          Object.values(item.variant.attributes).join(" · ") ||
          item.variant.sku,
        sku: item.variant.sku,
        imageUrl: item.variant.imageUrl ?? img.url ?? null,
        quantity: item.quantity,
        unitPrice: item.variant.price,
      };
    });

    addOrder({
      code,
      status: "pending",
      paymentMethod,
      paymentStatus: "unpaid",
      subtotal: rawSubtotal,
      shippingFee,
      total,
      recipientName: recipientName.trim(),
      phone: phone.trim(),
      province,
      addressLine: addressLine.trim(),
      note: note.trim() || undefined,
      createdAt: now.toISOString(),
      items,
      events: [
        {
          fromStatus: null,
          toStatus: "pending",
          note: "Đơn hàng được tạo",
          createdAt: now.toISOString(),
        },
      ],
    });

    setConfirmedOrder({
      code,
      recipientName: recipientName.trim(),
      phone: phone.trim(),
      province,
      addressLine: addressLine.trim(),
      note: note.trim(),
      paymentMethod,
      items,
      subtotal: rawSubtotal,
      shippingFee,
      total,
    });
    cart.clearCart();
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface-canvas text-text-main selection:bg-brand-primary selection:text-white font-sans antialiased">
      <Navbar activePage="checkout" cartCount={cart.totalCount} />

      <main className="flex-1 py-5 sm:py-7">
        <Container>
          <Breadcrumb className="mb-4">
            <BreadcrumbList className="text-xs text-text-muted">
              <BreadcrumbItem>
                <BreadcrumbLink render={<Link href="/" />}>
                  Trang chủ
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbLink render={<Link href="/cart" />}>
                  Giỏ hàng
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage className="text-brand-navy font-medium">
                  Đặt hàng
                </BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>

          {confirmedOrder ? (
            <div className="max-w-lg mx-auto rounded-2xl border border-tech-border bg-white p-6 sm:p-8 shadow-tech-card space-y-5">
              <div className="flex items-center gap-3">
                <div className="size-11 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center shrink-0">
                  <CheckCircle2 className="size-6" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-brand-navy">
                    Đặt hàng thành công
                  </h1>
                  <p className="text-xs text-text-muted mt-0.5">
                    Mã đơn:{" "}
                    <span className="font-mono font-semibold text-brand-navy">
                      {confirmedOrder.code}
                    </span>
                  </p>
                </div>
              </div>

              <dl className="rounded-xl bg-surface-card border border-tech-border p-4 space-y-2.5 text-xs">
                <div className="flex justify-between gap-4">
                  <dt className="text-text-muted">Người nhận</dt>
                  <dd className="font-medium text-brand-navy text-right">
                    {confirmedOrder.recipientName} · {confirmedOrder.phone}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-text-muted">Địa chỉ</dt>
                  <dd className="font-medium text-brand-navy text-right">
                    {confirmedOrder.addressLine}, {confirmedOrder.province}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-text-muted">Thanh toán</dt>
                  <dd className="font-medium text-brand-navy text-right">
                    {confirmedOrder.paymentMethod === "cod"
                      ? "Thanh toán khi nhận hàng (COD)"
                      : "Thanh toán trực tuyến"}
                  </dd>
                </div>
                {confirmedOrder.note && (
                  <div className="flex justify-between gap-4">
                    <dt className="text-text-muted">Ghi chú</dt>
                    <dd className="text-text-secondary text-right">
                      {confirmedOrder.note}
                    </dd>
                  </div>
                )}

                <div className="pt-2.5 border-t border-tech-border-subtle space-y-1.5">
                  {confirmedOrder.items.map((item) => (
                    <div
                      key={item.variantId}
                      className="flex justify-between gap-3 text-text-secondary"
                    >
                      <span className="line-clamp-1">
                        {item.productName} × {item.quantity}
                      </span>
                      <span className="tabular-nums shrink-0">
                        {formatVnd(item.unitPrice * item.quantity)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="pt-2.5 border-t border-tech-border-subtle space-y-1.5">
                  <div className="flex justify-between gap-4 text-text-secondary">
                    <dt>Tạm tính</dt>
                    <dd className="tabular-nums">
                      {formatVnd(confirmedOrder.subtotal)}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4 text-text-secondary">
                    <dt>Phí vận chuyển</dt>
                    <dd className="tabular-nums">
                      {confirmedOrder.shippingFee === 0
                        ? "Miễn phí"
                        : formatVnd(confirmedOrder.shippingFee)}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4 pt-1">
                    <dt className="font-semibold text-brand-navy">Tổng cộng</dt>
                    <dd className="text-base font-extrabold text-brand-navy tabular-nums">
                      {formatVnd(confirmedOrder.total)}
                    </dd>
                  </div>
                </div>
              </dl>

              <div className="flex flex-wrap gap-3">
                <Link href="/orders" className="flex-1">
                  <Button
                    type="button"
                    variant="primary"
                    className="w-full h-10 rounded-lg font-semibold cursor-pointer"
                  >
                    Xem lịch sử đơn hàng
                  </Button>
                </Link>
                <Link href="/products">
                  <Button
                    type="button"
                    variant="outline"
                    className="h-10 px-4 rounded-lg font-medium cursor-pointer"
                  >
                    Tiếp tục mua sắm
                  </Button>
                </Link>
              </div>
            </div>
          ) : cart.items.length === 0 ? (
            <div className="rounded-2xl border border-tech-border bg-white py-16 px-6 text-center">
              <div className="size-12 rounded-2xl bg-brand-indigo-light text-brand-primary flex items-center justify-center mx-auto mb-3">
                <ShoppingBag className="size-5" />
              </div>
              <p className="text-base font-semibold text-brand-navy">
                Giỏ hàng đang trống
              </p>
              <p className="text-xs sm:text-sm text-text-muted mt-1 max-w-sm mx-auto">
                Vui lòng chọn phụ kiện vào giỏ hàng trước khi đặt hàng.
              </p>
              <div className="mt-5 flex items-center justify-center gap-3">
                <Link href="/products">
                  <Button
                    type="button"
                    variant="primary"
                    className="h-10 px-5 rounded-lg font-semibold cursor-pointer"
                  >
                    Xem sản phẩm
                  </Button>
                </Link>
                <Link href="/cart">
                  <Button
                    type="button"
                    variant="outline"
                    className="h-10 px-4 rounded-lg font-medium cursor-pointer"
                  >
                    Về giỏ hàng
                  </Button>
                </Link>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              {stockIssues.length > 0 && (
                <div
                  role="alert"
                  className="rounded-2xl border border-rose-200 bg-rose-50 p-5 space-y-3"
                >
                  <div className="flex items-start gap-2.5 text-rose-900">
                    <AlertCircle className="size-5 text-rose-600 shrink-0 mt-0.5" />
                    <div>
                      <h2 className="text-sm font-bold">
                        Không thể đặt hàng do sản phẩm thiếu tồn kho
                      </h2>
                      <p className="text-xs text-rose-700 mt-0.5">
                        Vui lòng điều chỉnh số lượng hoặc xóa các sản phẩm sau
                        trong giỏ hàng:
                      </p>
                    </div>
                  </div>

                  <ul className="space-y-1.5 pl-7 text-xs text-rose-900 list-disc">
                    {stockIssues.map((issue) => (
                      <li key={issue.variantId}>
                        <span className="font-semibold">
                          {issue.productName}
                        </span>{" "}
                        <span className="text-rose-700">
                          ({issue.variantLabel})
                        </span>
                        :{" "}
                        {issue.reason === "hidden"
                          ? "Sản phẩm hiện đã ngừng kinh doanh."
                          : issue.reason === "out_of_stock"
                            ? "Hiện đã hết hàng (còn 0)."
                            : `Đặt ${issue.requested}, kho chỉ còn ${issue.available}.`}
                      </li>
                    ))}
                  </ul>

                  <div className="pl-7">
                    <Link href="/cart">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="rounded-lg border-rose-300 bg-white text-rose-800 hover:bg-rose-100 cursor-pointer"
                      >
                        Quay lại giỏ hàng để chỉnh sửa
                      </Button>
                    </Link>
                  </div>
                </div>
              )}

              <form
                onSubmit={handleConfirm}
                className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
              >
                {/* Left: Address & Payment Method */}
                <div className="lg:col-span-7 space-y-4">
                  <section className="rounded-2xl border border-tech-border bg-white p-4 sm:p-5 space-y-3.5">
                    <h1 className="text-base font-bold text-brand-navy">
                      Địa chỉ nhận hàng
                    </h1>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div className="space-y-1">
                        <Label htmlFor={nameId} className="text-xs">
                          Họ và tên người nhận
                        </Label>
                        <Input
                          id={nameId}
                          type="text"
                          value={recipientName}
                          onChange={(e) => setRecipientName(e.target.value)}
                          placeholder="Nguyễn Văn A"
                          required
                          className="h-9"
                        />
                      </div>

                      <div className="space-y-1">
                        <Label htmlFor={phoneId} className="text-xs">
                          Số điện thoại
                        </Label>
                        <Input
                          id={phoneId}
                          type="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="0901234567"
                          required
                          className="h-9"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div className="space-y-1">
                        <Label htmlFor={provinceId} className="text-xs">
                          Tỉnh / Thành phố
                        </Label>
                        <select
                          id={provinceId}
                          value={province}
                          onChange={(e) => setProvince(e.target.value)}
                          className="h-9 w-full rounded-lg border border-input bg-white px-2.5 text-sm text-brand-navy outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 cursor-pointer"
                        >
                          {PROVINCES.map((p) => (
                            <option key={p} value={p}>
                              {p}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="space-y-1">
                        <Label htmlFor={noteId} className="text-xs">
                          Ghi chú (tuỳ chọn)
                        </Label>
                        <Input
                          id={noteId}
                          type="text"
                          value={note}
                          onChange={(e) => setNote(e.target.value)}
                          placeholder="Giao giờ hành chính..."
                          className="h-9"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <Label htmlFor={addressId} className="text-xs">
                        Địa chỉ chi tiết
                      </Label>
                      <Input
                        id={addressId}
                        type="text"
                        value={addressLine}
                        onChange={(e) => setAddressLine(e.target.value)}
                        placeholder="Số nhà, tên đường, phường/xã"
                        required
                        className="h-9"
                      />
                    </div>
                  </section>

                  <section className="rounded-2xl border border-tech-border bg-white p-4 sm:p-5 space-y-3">
                    <h2 className="text-base font-bold text-brand-navy">
                      Phương thức thanh toán
                    </h2>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <label
                        className={`flex items-start gap-2.5 rounded-xl border p-3.5 cursor-pointer transition-colors ${
                          paymentMethod === "cod"
                            ? "border-brand-primary bg-brand-indigo-light/50"
                            : "border-tech-border hover:border-tech-border-strong"
                        }`}
                      >
                        <input
                          type="radio"
                          name="paymentMethod"
                          value="cod"
                          checked={paymentMethod === "cod"}
                          onChange={() => setPaymentMethod("cod")}
                          className="mt-1 accent-brand-primary"
                        />
                        <div>
                          <div className="text-xs sm:text-sm font-semibold text-brand-navy">
                            Thanh toán khi nhận hàng (COD)
                          </div>
                          <p className="text-[11px] text-text-muted mt-0.5">
                            Trả tiền mặt trực tiếp khi nhận hàng.
                          </p>
                        </div>
                      </label>

                      <label
                        className={`flex items-start gap-2.5 rounded-xl border p-3.5 cursor-pointer transition-colors ${
                          paymentMethod === "online"
                            ? "border-brand-primary bg-brand-indigo-light/50"
                            : "border-tech-border hover:border-tech-border-strong"
                        }`}
                      >
                        <input
                          type="radio"
                          name="paymentMethod"
                          value="online"
                          checked={paymentMethod === "online"}
                          onChange={() => setPaymentMethod("online")}
                          className="mt-1 accent-brand-primary"
                        />
                        <div>
                          <div className="text-xs sm:text-sm font-semibold text-brand-navy">
                            Thanh toán trực tuyến
                          </div>
                          <p className="text-[11px] text-text-muted mt-0.5">
                            Chưa tích hợp cổng thanh toán.
                          </p>
                        </div>
                      </label>
                    </div>
                  </section>
                </div>

                {/* Right: Order Summary & BR-10 Shipping */}
                <aside className="lg:col-span-5 rounded-2xl border border-tech-border bg-surface-card p-5 space-y-4">
                  <h2 className="text-base font-bold text-brand-navy">
                    Đơn hàng ({cart.totalCount} sản phẩm)
                  </h2>

                  <div className="divide-y divide-tech-border-subtle">
                    {cart.items.map(
                      ({
                        product,
                        variant,
                        quantity,
                        isHidden,
                        isOutOfStock,
                        exceedsStock,
                      }) => {
                        const img = getPrimaryImage(product);
                        const thumbUrl = variant.imageUrl ?? img.url;
                        const hasStockIssue =
                          isHidden ||
                          isOutOfStock ||
                          exceedsStock ||
                          quantity > variant.stock;

                        return (
                          <div
                            key={variant.id}
                            className="py-3 flex items-center gap-3"
                          >
                            <div className="relative size-12 rounded-lg overflow-hidden bg-white border border-tech-border shrink-0">
                              {thumbUrl ? (
                                <Image
                                  src={thumbUrl}
                                  alt={img.alt}
                                  fill
                                  sizes="48px"
                                  className="object-cover"
                                />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center bg-brand-navy text-white text-[10px] font-mono">
                                  TG
                                </div>
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-xs font-semibold text-brand-navy line-clamp-1">
                                {product.name}
                              </p>
                              <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                                <span className="text-[11px] text-text-muted">
                                  SL: {quantity}
                                </span>
                                {hasStockIssue && (
                                  <Badge variant="red">
                                    {isHidden
                                      ? "Đã ẩn"
                                      : isOutOfStock
                                        ? "Hết hàng"
                                        : `Chỉ còn ${variant.stock}`}
                                  </Badge>
                                )}
                              </div>
                            </div>
                            <span className="text-xs font-bold text-brand-navy tabular-nums shrink-0">
                              {formatVnd(variant.price * quantity)}
                            </span>
                          </div>
                        );
                      },
                    )}
                  </div>

                  <div className="space-y-2.5 text-sm border-y border-tech-border py-4">
                    <div className="flex items-center justify-between text-text-secondary">
                      <span>Tạm tính</span>
                      <span className="font-medium text-brand-navy tabular-nums">
                        {formatVnd(rawSubtotal)}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-text-secondary">
                      <span>Phí vận chuyển</span>
                      <span className="font-medium text-brand-navy tabular-nums">
                        {shippingFee === 0
                          ? "Miễn phí"
                          : formatVnd(shippingFee)}
                      </span>
                    </div>

                    <p className="text-[11px] text-text-muted">
                      Miễn phí vận chuyển cho đơn từ {formatVnd(FREE_SHIP_FROM)}
                      .
                    </p>

                    <div className="flex items-center justify-between pt-2 border-t border-tech-border-subtle">
                      <span className="font-semibold text-brand-navy">
                        Tổng cộng
                      </span>
                      <span className="text-xl font-extrabold text-brand-navy tabular-nums">
                        {formatVnd(total)}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <Button
                      type="submit"
                      variant="primary"
                      size="lg"
                      className="w-full h-11 rounded-lg font-semibold cursor-pointer"
                    >
                      Xác nhận đặt hàng
                    </Button>

                    <Link
                      href="/cart"
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-text-muted hover:text-brand-navy transition-colors"
                    >
                      <ArrowLeft className="size-3.5" />
                      <span>Quay lại giỏ hàng</span>
                    </Link>
                  </div>
                </aside>
              </form>
            </div>
          )}
        </Container>
      </main>

      <footer className="py-5 border-t border-tech-border bg-white text-xs text-text-muted">
        <Container className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <span>
            <strong className="font-bold text-brand-navy">TECHGEAR</strong> ·
            Phụ kiện công nghệ
          </span>
          <div className="flex items-center gap-5">
            <Link href="/" className="hover:text-brand-navy transition-colors">
              Trang chủ
            </Link>
            <Link
              href="/products"
              className="hover:text-brand-navy transition-colors"
            >
              Trang sản phẩm
            </Link>
            <Link
              href="/admin"
              className="hover:text-brand-navy transition-colors"
            >
              Admin dashboard
            </Link>
            <span>© 2026</span>
          </div>
        </Container>
      </footer>
    </div>
  );
}
