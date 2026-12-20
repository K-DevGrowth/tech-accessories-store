"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { VietQR } from "vietqr";
import { formatVnd } from "@/features/product/data/tech-products";

const ACCOUNT = {
  bank: process.env.NEXT_PUBLIC_VIETQR_BANK_BIN ?? "",
  bankName: process.env.NEXT_PUBLIC_VIETQR_BANK_NAME ?? "",
  accountName: process.env.NEXT_PUBLIC_VIETQR_ACCOUNT_NAME ?? "",
  accountNumber: process.env.NEXT_PUBLIC_VIETQR_ACCOUNT_NUMBER ?? "",
} as const;
const isAccountConfigured = Object.values(ACCOUNT).every(Boolean);

interface QrState {
  key: string;
  dataUrl: string | null;
  error: string | null;
}

export function OnlinePaymentQr({
  orderCode,
  amount,
  compact = false,
}: {
  orderCode: string;
  amount: number;
  compact?: boolean;
}) {
  const [qrState, setQrState] = useState<QrState | null>(null);
  const stateKey = `${orderCode}:${amount}`;
  const transferMemo = orderCode.replace(/[^A-Za-z0-9]/g, "");
  const currentQrState = qrState?.key === stateKey ? qrState : null;
  const imageSize = compact ? 216 : 256;

  useEffect(() => {
    let active = true;

    if (!isAccountConfigured) {
      setQrState({
        key: stateKey,
        dataUrl: null,
        error: "Thông tin nhận tiền chưa được cấu hình.",
      });
      return () => {
        active = false;
      };
    }

    void new VietQR()
      .genQRCodeBase64({
        bank: ACCOUNT.bank,
        accountName: ACCOUNT.accountName,
        accountNumber: ACCOUNT.accountNumber,
        amount: String(amount),
        memo: transferMemo,
        template: "qr_only",
        media: "png",
      })
      .then((result) => {
        if (result instanceof Error) throw result;
        if (result.data.code !== "00" || !result.data.data.qrDataURL) {
          throw new Error(result.data.desc);
        }
        if (active) {
          setQrState({
            key: stateKey,
            dataUrl: result.data.data.qrDataURL,
            error: null,
          });
        }
      })
      .catch((generationError: unknown) => {
        console.error(generationError);
        if (active) {
          setQrState({
            key: stateKey,
            dataUrl: null,
            error:
              "Không thể tạo mã QR. Vui lòng liên hệ cửa hàng để được hỗ trợ.",
          });
        }
      });

    return () => {
      active = false;
    };
  }, [amount, stateKey, transferMemo]);

  return (
    <section
      className={`rounded-2xl border border-tech-border bg-white ${
        compact ? "p-4" : "p-5"
      } space-y-4`}
    >
      <div>
        <h2 className="text-base font-bold text-brand-navy">
          Quét mã để chuyển khoản
        </h2>
        <p className="mt-1 text-xs text-text-muted">
          Mã QR được tạo ngay trên thiết bị, tự điền người nhận, số tiền và nội
          dung chuyển khoản.
        </p>
      </div>

      <div className="flex flex-col items-center gap-3">
        {currentQrState?.dataUrl ? (
          <Image
            src={currentQrState.dataUrl}
            alt={`Mã QR thanh toán đơn ${orderCode}`}
            width={imageSize}
            height={imageSize}
            unoptimized
            className="rounded-lg border border-gray-100"
          />
        ) : (
          <div
            role={currentQrState?.error ? "alert" : "status"}
            className={`flex ${
              compact ? "size-54" : "size-64"
            } items-center justify-center rounded-lg border border-dashed border-tech-border bg-surface-card px-6 text-center text-sm text-text-muted`}
          >
            {currentQrState?.error ?? "Đang tạo mã QR..."}
          </div>
        )}
      </div>

      {isAccountConfigured ? (
        <dl className="divide-y divide-tech-border-subtle rounded-xl bg-surface-card px-4 text-sm">
          <div className="flex justify-between gap-4 py-2.5">
            <dt className="text-text-muted">Ngân hàng</dt>
            <dd className="font-medium text-brand-navy">{ACCOUNT.bankName}</dd>
          </div>
          <div className="flex justify-between gap-4 py-2.5">
            <dt className="text-text-muted">Chủ tài khoản</dt>
            <dd className="text-right font-medium text-brand-navy">
              {ACCOUNT.accountName}
            </dd>
          </div>
          <div className="flex justify-between gap-4 py-2.5">
            <dt className="text-text-muted">Số tài khoản</dt>
            <dd className="font-mono font-semibold text-brand-navy">
              {ACCOUNT.accountNumber}
            </dd>
          </div>
          <div className="flex justify-between gap-4 py-2.5">
            <dt className="text-text-muted">Số tiền</dt>
            <dd className="font-semibold tabular-nums text-brand-navy">
              {formatVnd(amount)}
            </dd>
          </div>
          <div className="flex justify-between gap-4 py-2.5">
            <dt className="text-text-muted">Nội dung chuyển khoản</dt>
            <dd className="font-mono font-semibold text-brand-navy">
              {transferMemo}
            </dd>
          </div>
        </dl>
      ) : (
        <p
          role="alert"
          className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900"
        >
          Cửa hàng chưa cấu hình thông tin nhận tiền. Vui lòng liên hệ cửa hàng
          để được hỗ trợ thanh toán.
        </p>
      )}

      <p className="text-xs leading-relaxed text-amber-800">
        Đơn hàng sẽ được xác nhận thanh toán sau khi cửa hàng đối soát giao dịch
        trong tài khoản ngân hàng. Nội dung QR dùng mã đơn viết liền, không có
        dấu gạch nối.
      </p>
    </section>
  );
}
