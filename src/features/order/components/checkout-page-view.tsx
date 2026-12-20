"use client";

import { useEffect, useId, useMemo, useState } from "react";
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
import { StorefrontShell } from "@/components/ui/storefront-shell";
import {
  getSavedAddresses,
  type SavedAddress,
} from "@/features/address/address-queries";
import { useCart } from "@/features/cart/hooks/use-cart";
import {
  formatVnd,
  getPrimaryImage,
  type ProductWithDetails,
} from "@/features/product/data/tech-products";
import { authClient } from "@/lib/auth/auth-client";
import { VIETNAM_PROVINCES } from "@/lib/vietnam-provinces";
import { createOrder } from "@/features/order/order-actions";
import { OnlinePaymentQr } from "./online-payment-qr";
import type { PaymentMethod } from "@/features/order/order-types";
import {
  collectCheckoutStockIssues,
  type CheckoutStockIssue,
} from "../order-helpers";

interface CheckoutPageViewProps {
  catalog?: ProductWithDetails[];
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

export default function CheckoutPageView({
  catalog = [],
}: CheckoutPageViewProps) {
  const cart = useCart(catalog);
  const { data: session, isPending: isSessionPending } =
    authClient.useSession();

  const [recipientName, setRecipientName] = useState("");
  const [phone, setPhone] = useState("");
  const [province, setProvince] = useState<string>(VIETNAM_PROVINCES[0]);
  const [addressLine, setAddressLine] = useState("");
  const [savedAddresses, setSavedAddresses] = useState<SavedAddress[]>([]);
  const [addressOwnerId, setAddressOwnerId] = useState<string | null>(null);
  const [selectedAddressId, setSelectedAddressId] = useState("");
  const [addressNotice, setAddressNotice] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("cod");
  const [stockIssues, setStockIssues] = useState<CheckoutStockIssue[]>([]);
  const [confirmedOrder, setConfirmedOrder] =
    useState<ConfirmedOrderSummary | null>(null);
  const [orderError, setOrderError] = useState<string | null>(null);
  const [isSubmittingOrder, setIsSubmittingOrder] = useState(false);
  const [phoneTouched, setPhoneTouched] = useState(false);

  const nameId = useId();
  const phoneId = useId();
  const phoneError =
    phoneTouched && phone.length !== 10
      ? "Số điện thoại phải gồm đúng 10 chữ số."
      : null;
  const provinceId = useId();
  const addressId = useId();
  const noteId = useId();
  const userId = session?.user.id;

  useEffect(() => {
    let cancelled = false;

    if (isSessionPending || !userId) return;

    void getSavedAddresses()
      .then((result) => {
        if (cancelled) return;
        setAddressOwnerId(userId);
        if (!result.success) {
          setSavedAddresses([]);
          setSelectedAddressId("");
          setAddressNotice(result.error);
          return;
        }

        setSavedAddresses(result.data);
        setAddressNotice(null);
        const address =
          result.data.find((item) => item.isDefault) ?? result.data[0];
        if (address) {
          setSelectedAddressId(String(address.id));
          setRecipientName(address.recipientName);
          setPhone(address.phone);
          setProvince(address.province);
          setAddressLine(address.addressLine);
        } else {
          setSelectedAddressId("");
        }
      })
      .catch((error: unknown) => {
        console.error(error);
        if (!cancelled) {
          setAddressOwnerId(userId);
          setSavedAddresses([]);
          setSelectedAddressId("");
          setAddressNotice("Không thể tải địa chỉ đã lưu.");
        }
      });

    return () => {
      cancelled = true;
    };
  }, [isSessionPending, userId]);

  const currentAddresses = addressOwnerId === userId ? savedAddresses : [];

  const selectSavedAddress = (value: string) => {
    setSelectedAddressId(value);
    const address = savedAddresses.find((item) => String(item.id) === value);
    if (!address) return;

    setRecipientName(address.recipientName);
    setPhone(address.phone);
    setProvince(address.province);
    setAddressLine(address.addressLine);
  };

  const rawSubtotal = useMemo(() => cart.subtotal, [cart.subtotal]);

  const shippingFee = useMemo(
    () => (rawSubtotal > 0 ? calcShippingFee(rawSubtotal) : 0),
    [rawSubtotal],
  );

  const total = rawSubtotal + shippingFee;

  const handleConfirm = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (cart.items.length === 0 || isSubmittingOrder) return;

    const issues = collectCheckoutStockIssues(cart.items);
    if (issues.length > 0) {
      setStockIssues(issues);
      return;
    }

    setStockIssues([]);
    setOrderError(null);
    setIsSubmittingOrder(true);

    try {
      const result = await createOrder({
        paymentMethod,
        recipientName,
        phone,
        province,
        addressLine,
        note,
      });

      if (!result.success) {
        setOrderError(result.error);
        return;
      }

      const order = result.data;
      setConfirmedOrder({
        code: order.code,
        recipientName: order.recipientName,
        phone: order.phone,
        province: order.province,
        addressLine: order.addressLine,
        note: order.note ?? "",
        paymentMethod: order.paymentMethod,
        items: order.items,
        subtotal: order.subtotal,
        shippingFee: order.shippingFee,
        total: order.total,
      });
      await cart.clearCart();
    } catch (error) {
      console.error(error);
      setOrderError("Không thể kết nối để đặt hàng. Vui lòng thử lại.");
    } finally {
      setIsSubmittingOrder(false);
    }
  };

  return (
    <StorefrontShell activePage="checkout" cartCount={cart.totalCount}>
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
                    {confirmedOrder.paymentMethod === "online"
                      ? "Đã tạo đơn hàng"
                      : "Đặt hàng thành công"}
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
                      : "Chuyển khoản QR (chờ đối soát)"}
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

              {confirmedOrder.paymentMethod === "online" && (
                <OnlinePaymentQr
                  orderCode={confirmedOrder.code}
                  amount={confirmedOrder.total}
                />
              )}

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

              {orderError && (
                <p
                  role="alert"
                  className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
                >
                  {orderError}
                </p>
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

                    {session && (
                      <div className="space-y-1">
                        <Label
                          htmlFor="saved-address-select"
                          className="text-xs"
                        >
                          Chọn địa chỉ đã lưu
                        </Label>
                        {userId && addressOwnerId !== userId ? (
                          <p role="status" className="text-xs text-text-muted">
                            Đang tải địa chỉ...
                          </p>
                        ) : currentAddresses.length > 0 ? (
                          <select
                            id="saved-address-select"
                            value={selectedAddressId}
                            onChange={(event) =>
                              selectSavedAddress(event.target.value)
                            }
                            className="h-9 w-full rounded-lg border border-input bg-white px-2.5 text-sm text-brand-navy outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 cursor-pointer"
                          >
                            <option value="">Tự nhập địa chỉ</option>
                            {currentAddresses.map((address) => (
                              <option key={address.id} value={address.id}>
                                {address.recipientName} · {address.phone} ·{" "}
                                {address.addressLine}, {address.province}
                                {address.isDefault ? " (Mặc định)" : ""}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <p className="text-xs text-text-muted">
                            Chưa có địa chỉ đã lưu.{" "}
                            <Link
                              href="/profile"
                              className="font-medium text-brand-primary underline"
                            >
                              Thêm trong hồ sơ
                            </Link>
                          </p>
                        )}
                        {addressNotice && (
                          <p role="status" className="text-xs text-rose-700">
                            {addressNotice}
                          </p>
                        )}
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div className="space-y-1">
                        <Label htmlFor={nameId} className="text-xs">
                          Họ và tên người nhận
                        </Label>
                        <Input
                          id={nameId}
                          type="text"
                          value={recipientName}
                          onValueChange={(value) => {
                            setSelectedAddressId("");
                            setRecipientName(value);
                          }}
                          placeholder="Nguyễn Văn A"
                          required
                          maxLength={100}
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
                          inputMode="numeric"
                          value={phone}
                          onValueChange={(value) => {
                            setSelectedAddressId("");
                            setPhone(value.replace(/\D/g, "").slice(0, 10));
                          }}
                          placeholder="0901234567"
                          required
                          minLength={10}
                          maxLength={10}
                          pattern="[0-9]{10}"
                          title="Số điện thoại phải gồm đúng 10 chữ số."
                          aria-invalid={Boolean(phoneError)}
                          aria-describedby={
                            phoneError ? `${phoneId}-error` : undefined
                          }
                          onBlur={() => setPhoneTouched(true)}
                          onInvalid={(event) => {
                            event.preventDefault();
                            setPhoneTouched(true);
                          }}
                          className="h-9"
                        />
                        {phoneError && (
                          <p
                            id={`${phoneId}-error`}
                            role="alert"
                            className="text-xs text-rose-700"
                          >
                            {phoneError}
                          </p>
                        )}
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
                          onChange={(e) => {
                            setSelectedAddressId("");
                            setProvince(e.target.value);
                          }}
                          className="h-9 w-full rounded-lg border border-input bg-white px-2.5 text-sm text-brand-navy outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 cursor-pointer"
                        >
                          {VIETNAM_PROVINCES.map((p) => (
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
                          onValueChange={setNote}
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
                        onValueChange={(value) => {
                          setSelectedAddressId("");
                          setAddressLine(value);
                        }}
                        placeholder="Số nhà, tên đường, phường/xã"
                        required
                        maxLength={300}
                        className="h-9"
                      />
                    </div>
                  </section>

                  <section className="rounded-2xl border border-tech-border bg-white p-4 sm:p-5 space-y-3">
                    <h2 className="text-base font-bold text-brand-navy">
                      Phương thức thanh toán
                    </h2>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <label className="flex cursor-pointer gap-3 rounded-xl border border-tech-border p-4 has-[:checked]:border-brand-primary has-[:checked]:bg-brand-indigo-light/50">
                        <input
                          type="radio"
                          name="paymentMethod"
                          value="cod"
                          checked={paymentMethod === "cod"}
                          onChange={() => setPaymentMethod("cod")}
                          className="mt-1 accent-brand-primary"
                        />
                        <span>
                          <span className="block text-sm font-semibold text-brand-navy">
                            Thanh toán khi nhận hàng
                          </span>
                          <span className="mt-1 block text-xs text-text-muted">
                            Trả tiền trực tiếp cho đơn vị giao hàng.
                          </span>
                        </span>
                      </label>
                      <label className="flex cursor-pointer gap-3 rounded-xl border border-tech-border p-4 has-[:checked]:border-brand-primary has-[:checked]:bg-brand-indigo-light/50">
                        <input
                          type="radio"
                          name="paymentMethod"
                          value="online"
                          checked={paymentMethod === "online"}
                          onChange={() => setPaymentMethod("online")}
                          className="mt-1 accent-brand-primary"
                        />
                        <span>
                          <span className="block text-sm font-semibold text-brand-navy">
                            Chuyển khoản bằng QR
                          </span>
                          <span className="mt-1 block text-xs text-text-muted">
                            Quét mã VietQR sau khi tạo đơn; đơn được xác nhận
                            sau khi cửa hàng đối soát.
                          </span>
                        </span>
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
                      disabled={isSubmittingOrder}
                      className="w-full h-11 rounded-lg font-semibold cursor-pointer"
                    >
                      {isSubmittingOrder
                        ? "Đang tạo đơn..."
                        : "Xác nhận đặt hàng"}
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
    </StorefrontShell>
  );
}
