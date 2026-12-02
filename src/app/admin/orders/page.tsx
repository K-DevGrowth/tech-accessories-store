"use client";

import { useId, useMemo, useState } from "react";
import Link from "next/link";
import PageHeader from "@/components/admin/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ORDER_STATUS_LABEL } from "@/db/schema/rules";
import { formatVnd } from "@/features/product/data/tech-products";
import { ORDER_STATUS_BADGE } from "@/features/order/order-helpers";
import type { OrderStatus } from "@/features/order/hooks/use-orders";

interface AdminOrderRow {
  code: string;
  recipientName: string;
  phone: string;
  createdDate: string;
  createdAtLabel: string;
  paymentMethod: "COD" | "Trực tuyến";
  total: number;
  status: OrderStatus;
}

const SAMPLE_ADMIN_ORDERS: AdminOrderRow[] = [
  {
    code: "DH-951204",
    recipientName: "Phạm Anh Khoa",
    phone: "0903456789",
    createdDate: "2026-02-27",
    createdAtLabel: "27/02/2026 10:15",
    paymentMethod: "COD",
    total: 1690000,
    status: "pending",
  },
  {
    code: "DH-948011",
    recipientName: "Nguyễn Thảo Vy",
    phone: "0918765432",
    createdDate: "2026-02-26",
    createdAtLabel: "26/02/2026 16:40",
    paymentMethod: "Trực tuyến",
    total: 1350000,
    status: "confirmed",
  },
  {
    code: "DH-942180",
    recipientName: "Nguyễn Minh Tuấn",
    phone: "0901234567",
    createdDate: "2026-02-26",
    createdAtLabel: "26/02/2026 09:15",
    paymentMethod: "COD",
    total: 1490000,
    status: "shipping",
  },
  {
    code: "DH-881034",
    recipientName: "Trần Hoàng Nam",
    phone: "0912345678",
    createdDate: "2026-02-18",
    createdAtLabel: "18/02/2026 14:20",
    paymentMethod: "Trực tuyến",
    total: 279000,
    status: "delivered",
  },
  {
    code: "DH-754912",
    recipientName: "Lê Gia Huy",
    phone: "0987654321",
    createdDate: "2026-02-10",
    createdAtLabel: "10/02/2026 10:05",
    paymentMethod: "COD",
    total: 790000,
    status: "cancelled",
  },
];

export default function AdminOrdersPage() {
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  const statusId = useId();
  const fromId = useId();
  const toId = useId();

  const filteredRows = useMemo(() => {
    return SAMPLE_ADMIN_ORDERS.filter((order) => {
      const matchesStatus =
        statusFilter === "all" || order.status === statusFilter;
      const matchesFrom = !fromDate || order.createdDate >= fromDate;
      const matchesTo = !toDate || order.createdDate <= toDate;
      return matchesStatus && matchesFrom && matchesTo;
    });
  }, [statusFilter, fromDate, toDate]);

  return (
    <>
      <PageHeader
        title="Đơn hàng"
        description="Theo dõi và lọc danh sách đơn hàng theo trạng thái, ngày tạo."
      />

      {/* Filter Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 rounded-lg border border-gray-200 bg-white p-3">
        <div className="space-y-1">
          <Label htmlFor={statusId} className="text-xs text-gray-600">
            Trạng thái
          </Label>
          <select
            id={statusId}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-9 w-full rounded-lg border border-input bg-white px-2.5 text-sm text-gray-700 outline-none focus-visible:border-ring"
          >
            <option value="all">Tất cả trạng thái</option>
            {(Object.keys(ORDER_STATUS_LABEL) as OrderStatus[]).map(
              (status) => (
                <option key={status} value={status}>
                  {ORDER_STATUS_LABEL[status]}
                </option>
              ),
            )}
          </select>
        </div>

        <div className="space-y-1">
          <Label htmlFor={fromId} className="text-xs text-gray-600">
            Từ ngày
          </Label>
          <Input
            id={fromId}
            type="date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            className="h-9"
          />
        </div>

        <div className="space-y-1">
          <Label htmlFor={toId} className="text-xs text-gray-600">
            Đến ngày
          </Label>
          <Input
            id={toId}
            type="date"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            className="h-9"
          />
        </div>
      </div>

      {/* Orders Table */}
      <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-gray-200 bg-gray-50 text-xs uppercase text-gray-600">
            <tr>
              <th className="px-4 py-2.5 font-medium">Mã đơn</th>
              <th className="px-4 py-2.5 font-medium">Khách hàng</th>
              <th className="px-4 py-2.5 font-medium">Ngày đặt</th>
              <th className="px-4 py-2.5 font-medium">Thanh toán</th>
              <th className="px-4 py-2.5 font-medium">Tổng tiền</th>
              <th className="px-4 py-2.5 font-medium">Trạng thái</th>
              <th className="px-4 py-2.5 text-right font-medium">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {filteredRows.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-gray-500">
                  Không có đơn hàng nào phù hợp.
                </td>
              </tr>
            ) : (
              filteredRows.map((order) => (
                <tr key={order.code} className="hover:bg-gray-50">
                  <td className="px-4 py-2.5 font-mono font-medium text-gray-900">
                    {order.code}
                  </td>
                  <td className="px-4 py-2.5 text-gray-700">
                    <div>{order.recipientName}</div>
                    <div className="text-xs text-gray-500">{order.phone}</div>
                  </td>
                  <td className="px-4 py-2.5 text-gray-600 tabular-nums text-xs">
                    {order.createdAtLabel}
                  </td>
                  <td className="px-4 py-2.5 text-gray-600 text-xs">
                    {order.paymentMethod}
                  </td>
                  <td className="px-4 py-2.5 font-semibold tabular-nums text-gray-900">
                    {formatVnd(order.total)}
                  </td>
                  <td className="px-4 py-2.5">
                    <Badge variant={ORDER_STATUS_BADGE[order.status]}>
                      {ORDER_STATUS_LABEL[order.status]}
                    </Badge>
                  </td>
                  <td className="px-4 py-2.5 text-right">
                    <Link href={`/admin/orders/${order.code}`}>
                      <Button
                        type="button"
                        size="xs"
                        variant="outline"
                        className="cursor-pointer"
                      >
                        Chi tiết
                      </Button>
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}
