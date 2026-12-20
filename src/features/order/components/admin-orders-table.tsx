"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ORDER_STATUS_LABEL } from "@/db/schema/rules";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import type { OrderRecord, OrderStatus } from "../order-types";
import { ORDER_STATUS_BADGE, formatOrderDate } from "../order-helpers";

type StatusFilter = "all" | OrderStatus;

export function AdminOrdersTable({ orders }: { orders: OrderRecord[] }) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<StatusFilter>("all");
  const filteredOrders = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return orders.filter(
      (order) =>
        (status === "all" || order.status === status) &&
        (!normalizedQuery ||
          order.code.toLowerCase().includes(normalizedQuery) ||
          order.recipientName.toLowerCase().includes(normalizedQuery) ||
          order.phone.includes(normalizedQuery)),
    );
  }, [orders, query, status]);

  return (
    <section className="overflow-hidden rounded-xl border border-gray-200 bg-white">
      <div className="flex flex-col gap-3 border-b border-gray-200 p-4 sm:flex-row">
        <Input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Tìm mã đơn, người nhận, số điện thoại"
          aria-label="Tìm đơn hàng"
          className="max-w-md"
        />
        <select
          aria-label="Lọc trạng thái đơn hàng"
          value={status}
          onChange={(event) => setStatus(event.target.value as StatusFilter)}
          className="h-9 rounded-lg border border-input bg-white px-3 text-sm"
        >
          <option value="all">Tất cả trạng thái</option>
          {(Object.keys(ORDER_STATUS_LABEL) as OrderStatus[]).map((value) => (
            <option key={value} value={value}>
              {ORDER_STATUS_LABEL[value]}
            </option>
          ))}
        </select>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="bg-gray-50 text-xs uppercase text-gray-600">
            <tr>
              <th className="px-4 py-3 font-medium">Mã đơn</th>
              <th className="px-4 py-3 font-medium">Người nhận</th>
              <th className="px-4 py-3 font-medium">Ngày đặt</th>
              <th className="px-4 py-3 font-medium">Trạng thái</th>
              <th className="px-4 py-3 text-right font-medium">Tổng tiền</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {filteredOrders.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center text-gray-500">
                  Không tìm thấy đơn hàng.
                </td>
              </tr>
            ) : (
              filteredOrders.map((order) => (
                <tr key={order.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-mono">
                    <Link
                      className="font-semibold text-blue-700 hover:underline"
                      href={`/admin/orders/${encodeURIComponent(order.code)}`}
                    >
                      {order.code}
                    </Link>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium">{order.recipientName}</p>
                    <p className="text-xs text-gray-500">{order.phone}</p>
                  </td>
                  <td className="px-4 py-3 text-gray-600">
                    {formatOrderDate(order.createdAt)}
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={ORDER_STATUS_BADGE[order.status]}>
                      {ORDER_STATUS_LABEL[order.status]}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-right font-semibold tabular-nums">
                    {new Intl.NumberFormat("vi-VN").format(order.total)} ₫
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
