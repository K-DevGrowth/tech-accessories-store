"use client";

import { Suspense, useId, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import PageHeader from "@/components/admin/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ORDER_STATUS_LABEL, canTransition } from "@/db/schema/rules";
import { formatVnd } from "@/features/product/data/tech-products";
import { ORDER_STATUS_BADGE, formatOrderDate } from "@/features/order/order-helpers";
import type { OrderStatus } from "@/features/order/hooks/use-orders";

interface SampleAdminOrderDetail {
  code: string;
  status: OrderStatus;
  recipientName: string;
  phone: string;
  address: string;
  paymentLabel: string;
  subtotal: number;
  shippingFee: number;
  total: number;
  items: Array<{
    productName: string;
    variantLabel: string;
    sku: string;
    unitPrice: number;
    quantity: number;
  }>;
  events: Array<{
    createdAt: string;
    fromStatus: OrderStatus | null;
    toStatus: OrderStatus;
    actor: string;
    note?: string;
  }>;
}

const SAMPLE_DETAILS: Record<string, SampleAdminOrderDetail> = {
  "DH-951204": {
    code: "DH-951204",
    status: "pending",
    recipientName: "Phạm Anh Khoa",
    phone: "0903456789",
    address: "88 Lê Lợi, Quận 1, TP. Hồ Chí Minh",
    paymentLabel: "COD (Chưa thu tiền)",
    subtotal: 1690000,
    shippingFee: 0,
    total: 1690000,
    items: [
      {
        productName: "Pin sạc dự phòng Blade HD 100W Siêu mỏng",
        variantLabel: "20.000mAh · 100W",
        sku: "TG-BLADE100-BLK",
        unitPrice: 1690000,
        quantity: 1,
      },
    ],
    events: [
      {
        createdAt: "2026-02-27T10:15:00.000Z",
        fromStatus: null,
        toStatus: "pending",
        actor: "Khách hàng",
        note: "Tạo đơn hàng mới",
      },
    ],
  },
  "DH-948011": {
    code: "DH-948011",
    status: "confirmed",
    recipientName: "Nguyễn Thảo Vy",
    phone: "0918765432",
    address: "15 Nguyễn Văn Linh, Hải Châu, Đà Nẵng",
    paymentLabel: "Trực tuyến (Đã thanh toán)",
    subtotal: 1350000,
    shippingFee: 0,
    total: 1350000,
    items: [
      {
        productName: "Tai nghe chống ồn chủ động ANC Bowie H1 Pro",
        variantLabel: "ANC -48dB · Pin 80H",
        sku: "TG-H1PRO-BLK",
        unitPrice: 1350000,
        quantity: 1,
      },
    ],
    events: [
      {
        createdAt: "2026-02-26T16:40:00.000Z",
        fromStatus: null,
        toStatus: "pending",
        actor: "Khách hàng",
        note: "Tạo đơn hàng mới",
      },
      {
        createdAt: "2026-02-26T17:10:00.000Z",
        fromStatus: "pending",
        toStatus: "confirmed",
        actor: "Admin",
        note: "Đã kiểm tra kho và đóng gói",
      },
    ],
  },
  "DH-942180": {
    code: "DH-942180",
    status: "shipping",
    recipientName: "Nguyễn Minh Tuấn",
    phone: "0901234567",
    address: "120 Nguyễn Thị Minh Khai, Quận 3, TP. Hồ Chí Minh",
    paymentLabel: "COD (Chưa thu tiền)",
    subtotal: 1490000,
    shippingFee: 0,
    total: 1490000,
    items: [
      {
        productName: "Củ sạc GaN6 Pro 140W 4 Cổng",
        variantLabel: "140W PD 3.1 · Đen",
        sku: "TG-GAN140-BLK",
        unitPrice: 1490000,
        quantity: 1,
      },
    ],
    events: [
      {
        createdAt: "2026-02-26T09:15:00.000Z",
        fromStatus: null,
        toStatus: "pending",
        actor: "Khách hàng",
      },
      {
        createdAt: "2026-02-26T10:00:00.000Z",
        fromStatus: "pending",
        toStatus: "confirmed",
        actor: "Admin",
      },
      {
        createdAt: "2026-02-26T14:30:00.000Z",
        fromStatus: "confirmed",
        toStatus: "shipping",
        actor: "Admin",
        note: "Bàn giao đơn vị vận chuyển",
      },
    ],
  },
  "DH-881034": {
    code: "DH-881034",
    status: "delivered",
    recipientName: "Trần Hoàng Nam",
    phone: "0912345678",
    address: "45 Thái Hà, Đống Đa, Hà Nội",
    paymentLabel: "Trực tuyến (Đã thanh toán)",
    subtotal: 249000,
    shippingFee: 30000,
    total: 279000,
    items: [
      {
        productName: "Cáp sạc USB-C to USB-C 240W bọc sợi Kevlar 2m",
        variantLabel: "240W PD 3.1 · 2.0m",
        sku: "TG-CBL240-2M",
        unitPrice: 249000,
        quantity: 1,
      },
    ],
    events: [
      {
        createdAt: "2026-02-18T14:20:00.000Z",
        fromStatus: null,
        toStatus: "pending",
        actor: "Khách hàng",
      },
      {
        createdAt: "2026-02-18T15:00:00.000Z",
        fromStatus: "pending",
        toStatus: "confirmed",
        actor: "Admin",
      },
      {
        createdAt: "2026-02-19T08:10:00.000Z",
        fromStatus: "confirmed",
        toStatus: "shipping",
        actor: "Admin",
      },
      {
        createdAt: "2026-02-19T16:45:00.000Z",
        fromStatus: "shipping",
        toStatus: "delivered",
        actor: "Admin",
        note: "Khách đã nhận hàng",
      },
    ],
  },
  "DH-754912": {
    code: "DH-754912",
    status: "cancelled",
    recipientName: "Lê Gia Huy",
    phone: "0987654321",
    address: "18 Bạch Đằng, Hải Châu, Đà Nẵng",
    paymentLabel: "COD",
    subtotal: 790000,
    shippingFee: 0,
    total: 790000,
    items: [
      {
        productName: "Pin sạc dự phòng MagSafe Magnetic Mini 10.000mAh",
        variantLabel: "10.000mAh · 15W MagSafe",
        sku: "TG-MAGMINI-10K",
        unitPrice: 790000,
        quantity: 1,
      },
    ],
    events: [
      {
        createdAt: "2026-02-10T10:05:00.000Z",
        fromStatus: null,
        toStatus: "pending",
        actor: "Khách hàng",
      },
      {
        createdAt: "2026-02-10T10:30:00.000Z",
        fromStatus: "pending",
        toStatus: "cancelled",
        actor: "Khách hàng",
        note: "Đổi sang mẫu dung lượng cao hơn",
      },
    ],
  },
};

const ALL_STATUSES = Object.keys(ORDER_STATUS_LABEL) as OrderStatus[];

function AdminOrderDetailContent() {
  const params = useParams<{ code: string }>();
  const code = params.code ?? "DH-951204";
  const initial = SAMPLE_DETAILS[code] ?? SAMPLE_DETAILS["DH-951204"];

  const [currentStatus, setCurrentStatus] = useState<OrderStatus>(
    initial.status,
  );
  const [events, setEvents] = useState(initial.events);
  const [nextStatus, setNextStatus] = useState<string>("");
  const [note, setNote] = useState("");
  const [notice, setNotice] = useState<string | null>(null);

  const nextStatusId = useId();
  const noteId = useId();

  const allowedTransitions = ALL_STATUSES.filter((target) =>
    canTransition(currentStatus, target, "admin"),
  );

  return (
    <>
      <PageHeader
        title={`Chi tiết đơn hàng ${code}`}
        description="Xem thông tin đơn và cập nhật trạng thái theo BR-13, BR-14."
        action={
          <Link href="/admin/orders">
            <Button variant="outline">Quay lại</Button>
          </Link>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Left: Items & Status Events */}
        <div className="lg:col-span-8 space-y-4">
          {/* Order Items Table */}
          <section className="rounded-lg border border-gray-200 bg-white overflow-hidden">
            <div className="px-4 py-2.5 border-b border-gray-200">
              <h2 className="text-sm font-semibold text-gray-900">
                Sản phẩm trong đơn (Snapshot)
              </h2>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="border-b border-gray-200 bg-gray-50 text-xs uppercase text-gray-600">
                  <tr>
                    <th className="px-4 py-2.5 font-medium">Sản phẩm</th>
                    <th className="px-4 py-2.5 font-medium">Biến thể</th>
                    <th className="px-4 py-2.5 font-medium">SKU</th>
                    <th className="px-4 py-2.5 font-medium">Đơn giá</th>
                    <th className="px-4 py-2.5 font-medium">SL</th>
                    <th className="px-4 py-2.5 text-right font-medium">
                      Thành tiền
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {initial.items.map((item) => (
                    <tr key={item.sku}>
                      <td className="px-4 py-2.5 font-medium text-gray-900">
                        {item.productName}
                      </td>
                      <td className="px-4 py-2.5 text-gray-600">
                        {item.variantLabel}
                      </td>
                      <td className="px-4 py-2.5 font-mono text-xs text-gray-500">
                        {item.sku}
                      </td>
                      <td className="px-4 py-2.5 tabular-nums text-gray-600">
                        {formatVnd(item.unitPrice)}
                      </td>
                      <td className="px-4 py-2.5 tabular-nums text-gray-900">
                        {item.quantity}
                      </td>
                      <td className="px-4 py-2.5 text-right font-semibold tabular-nums text-gray-900">
                        {formatVnd(item.unitPrice * item.quantity)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Status Events Log */}
          <section className="rounded-lg border border-gray-200 bg-white overflow-hidden">
            <div className="px-4 py-2.5 border-b border-gray-200">
              <h2 className="text-sm font-semibold text-gray-900">
                Nhật ký trạng thái
              </h2>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="border-b border-gray-200 bg-gray-50 text-xs uppercase text-gray-600">
                  <tr>
                    <th className="px-4 py-2.5 font-medium">Thời gian</th>
                    <th className="px-4 py-2.5 font-medium">Từ trạng thái</th>
                    <th className="px-4 py-2.5 font-medium">Sang trạng thái</th>
                    <th className="px-4 py-2.5 font-medium">Người thực hiện</th>
                    <th className="px-4 py-2.5 font-medium">Ghi chú</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {events.map((ev, idx) => (
                    <tr key={`${ev.createdAt}-${idx}`}>
                      <td className="px-4 py-2.5 text-xs text-gray-600 tabular-nums">
                        {formatOrderDate(ev.createdAt)}
                      </td>
                      <td className="px-4 py-2.5 text-xs text-gray-500">
                        {ev.fromStatus
                          ? ORDER_STATUS_LABEL[ev.fromStatus]
                          : "Khởi tạo"}
                      </td>
                      <td className="px-4 py-2.5">
                        <Badge variant={ORDER_STATUS_BADGE[ev.toStatus]}>
                          {ORDER_STATUS_LABEL[ev.toStatus]}
                        </Badge>
                      </td>
                      <td className="px-4 py-2.5 text-xs text-gray-700">
                        {ev.actor}
                      </td>
                      <td className="px-4 py-2.5 text-xs text-gray-600">
                        {ev.note ?? "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>

        {/* Right: Customer Info & Status Transition Form */}
        <div className="lg:col-span-4 space-y-4">
          <section className="rounded-lg border border-gray-200 bg-white p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-gray-900">
                Cập nhật trạng thái
              </h2>
              <Badge variant={ORDER_STATUS_BADGE[currentStatus]}>
                {ORDER_STATUS_LABEL[currentStatus]}
              </Badge>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!nextStatus) return;
                const target = nextStatus as OrderStatus;
                if (!canTransition(currentStatus, target, "admin")) return;

                setEvents((prev) => [
                  ...prev,
                  {
                    createdAt: new Date().toISOString(),
                    fromStatus: currentStatus,
                    toStatus: target,
                    actor: "Admin",
                    note: note.trim() || undefined,
                  },
                ]);
                setCurrentStatus(target);
                setNextStatus("");
                setNote("");
                setNotice(
                  `Đã chuyển trạng thái sang "${ORDER_STATUS_LABEL[target]}" (dữ liệu mẫu cục bộ).`,
                );
              }}
              className="space-y-3"
            >
              <div className="space-y-1.5">
                <Label htmlFor={nextStatusId} className="text-xs">
                  Chuyển sang trạng thái (BR-13, BR-14)
                </Label>
                <select
                  id={nextStatusId}
                  value={nextStatus}
                  onChange={(e) => setNextStatus(e.target.value)}
                  disabled={allowedTransitions.length === 0}
                  required
                  className="h-9 w-full rounded-lg border border-input bg-white px-2.5 text-sm text-gray-700 outline-none focus-visible:border-ring disabled:opacity-50"
                >
                  <option value="" disabled>
                    {allowedTransitions.length === 0
                      ? "Đơn đã ở trạng thái cuối"
                      : "Chọn trạng thái tiếp theo"}
                  </option>
                  {allowedTransitions.map((target) => (
                    <option key={target} value={target}>
                      {ORDER_STATUS_LABEL[target]}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor={noteId} className="text-xs">
                  Ghi chú chuyển trạng thái
                </Label>
                <Input
                  id={noteId}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  disabled={allowedTransitions.length === 0}
                  placeholder="Lý do hủy hoặc ghi chú xử lý..."
                  className="h-9"
                />
              </div>

              {notice && (
                <p className="text-xs text-brand-primary bg-brand-indigo-light border border-brand-indigo-border rounded-lg px-3 py-2">
                  {notice}
                </p>
              )}

              <Button
                type="submit"
                variant="primary"
                disabled={allowedTransitions.length === 0}
                className="w-full cursor-pointer"
              >
                Cập nhật trạng thái
              </Button>
            </form>
          </section>

          <section className="rounded-lg border border-gray-200 bg-white p-4 space-y-2.5 text-xs">
            <h2 className="text-sm font-semibold text-gray-900">
              Thông tin nhận hàng &amp; thanh toán
            </h2>
            <dl className="space-y-2 text-gray-600">
              <div className="flex justify-between gap-3">
                <dt>Người nhận</dt>
                <dd className="font-medium text-gray-900">
                  {initial.recipientName}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt>Số điện thoại</dt>
                <dd className="text-gray-900">{initial.phone}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt>Địa chỉ</dt>
                <dd className="text-gray-900 text-right">{initial.address}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt>Thanh toán</dt>
                <dd className="text-gray-900">{initial.paymentLabel}</dd>
              </div>
              <div className="flex justify-between gap-3 pt-2 border-t border-gray-100">
                <dt>Tạm tính</dt>
                <dd className="tabular-nums text-gray-900">
                  {formatVnd(initial.subtotal)}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt>Phí vận chuyển</dt>
                <dd className="tabular-nums text-gray-900">
                  {initial.shippingFee === 0
                    ? "Miễn phí"
                    : formatVnd(initial.shippingFee)}
                </dd>
              </div>
              <div className="flex justify-between gap-3 font-semibold text-gray-900 text-sm">
                <dt>Tổng cộng</dt>
                <dd className="tabular-nums">{formatVnd(initial.total)}</dd>
              </div>
            </dl>
          </section>
        </div>
      </div>
    </>
  );
}

export default function AdminOrderDetailPage() {
  return (
    <Suspense>
      <AdminOrderDetailContent />
    </Suspense>
  );
}
