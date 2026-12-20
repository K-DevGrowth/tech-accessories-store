"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { submitProductReview } from "../review-actions";

interface ReviewableOrder {
  id: number;
  code: string;
}

export function ProductReviewForm({
  productId,
  slug,
  orders,
}: {
  productId: number;
  slug: string;
  orders: ReviewableOrder[];
}) {
  const [state, formAction, pending] = useActionState(
    submitProductReview,
    null,
  );
  const error = state && !state.success ? state.error : null;

  if (orders.length === 0) {
    return (
      <p className="text-sm text-text-muted">
        Đánh giá chỉ dành cho khách đã mua sản phẩm trong đơn hàng đã giao.
      </p>
    );
  }

  return (
    <form action={formAction} className="space-y-3 rounded-xl bg-surface-card p-4">
      <input type="hidden" name="productId" value={productId} />
      <input type="hidden" name="slug" value={slug} />
      <div className="space-y-1.5">
        <Label htmlFor={`review-order-${productId}`}>Đơn hàng đã giao</Label>
        <select
          id={`review-order-${productId}`}
          name="orderId"
          required
          className="h-9 w-full rounded-lg border border-input bg-white px-3 text-sm"
          defaultValue={String(orders[0].id)}
        >
          {orders.map((order) => (
            <option key={order.id} value={order.id}>
              {order.code}
            </option>
          ))}
        </select>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor={`review-rating-${productId}`}>Đánh giá</Label>
        <select
          id={`review-rating-${productId}`}
          name="rating"
          className="h-9 w-full rounded-lg border border-input bg-white px-3 text-sm"
          defaultValue="5"
        >
          <option value="5">5 sao - Rất hài lòng</option>
          <option value="4">4 sao - Hài lòng</option>
          <option value="3">3 sao - Bình thường</option>
          <option value="2">2 sao - Chưa hài lòng</option>
          <option value="1">1 sao - Không hài lòng</option>
        </select>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor={`review-comment-${productId}`}>Nhận xét</Label>
        <textarea
          id={`review-comment-${productId}`}
          name="comment"
          maxLength={1000}
          rows={3}
          placeholder="Chia sẻ trải nghiệm sử dụng"
          className="w-full rounded-lg border border-input bg-white px-3 py-2 text-sm"
        />
      </div>
      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}
      {state?.success && (
        <p role="status" className="text-sm text-emerald-700">
          Đánh giá đã được gửi.
        </p>
      )}
      <Button type="submit" disabled={pending}>
        {pending ? "Đang gửi..." : "Gửi đánh giá"}
      </Button>
    </form>
  );
}
