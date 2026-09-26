"use client";

import { useEffect, useState } from "react";
import { Heart, X, Copy, Check } from "lucide-react";

const BANK_ID = process.env.NEXT_PUBLIC_DONATE_BANK_ID;
const ACCOUNT_NO = process.env.NEXT_PUBLIC_DONATE_ACCOUNT_NO;
const ACCOUNT_NAME = process.env.NEXT_PUBLIC_DONATE_ACCOUNT_NAME;

type DonateButtonProps = {
  /** "link" = văn bản đơn giản (mặc định, dùng trong Footer/Header desktop).
   * "prominent" = nút CTA nổi bật hơn, dùng cho drawer mobile. */
  variant?: "link" | "prominent";
};

export default function DonateButton({ variant = "link" }: DonateButtonProps) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  // Donate feature isn't configured yet (no bank info set in .env.local) —
  // hide the button rather than show a broken/empty QR to real users.
  if (!BANK_ID || !ACCOUNT_NO || !ACCOUNT_NAME) return null;

  const qrUrl = `https://img.vietqr.io/image/${BANK_ID}-${ACCOUNT_NO}-compact2.png?accountName=${encodeURIComponent(
    ACCOUNT_NAME
  )}`;

  const copyAccountNo = async () => {
    try {
      await navigator.clipboard.writeText(ACCOUNT_NO);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API unavailable (e.g. insecure context) — the number is
      // already visible on screen for the user to copy manually.
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={
          variant === "prominent"
            ? "flex w-full items-center justify-center gap-1.5 rounded-xl border border-amber-200/70 bg-amber-50/70 px-3 py-2.5 text-sm font-semibold text-amber-700 transition-colors hover:bg-amber-100 dark:border-amber-800/40 dark:bg-amber-950/30 dark:text-amber-300 dark:hover:bg-amber-950/50"
            : "inline-flex items-center gap-1.5 transition-colors hover:text-primary"
        }
      >
        <Heart size={variant === "prominent" ? 16 : 14} />
        {variant === "prominent" ? "Ủng hộ Hub Xử Lý Ảnh" : "Ủng hộ"}
      </button>

      {open && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/50 p-4"
          onClick={() => setOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Ủng hộ"
            onClick={(event) => event.stopPropagation()}
            className="w-full max-w-xs rounded-2xl bg-white p-5 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-1.5 font-bold text-slate-900">
                <Heart size={16} className="text-primary" />
                Ủng hộ Hub Xử Lý Ảnh
              </h2>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Đóng"
                title="Đóng"
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X size={18} />
              </button>
            </div>

            <p className="mt-2 text-sm text-slate-500">
              Quét mã QR bằng app ngân hàng để ủng hộ, giúp mình duy trì và
              phát triển thêm công cụ mới. Cảm ơn bạn!
            </p>

            {/* eslint-disable-next-line @next/next/no-img-element -- external QR image from img.vietqr.io, not a local/optimizable asset */}
            <img
              src={qrUrl}
              alt={`Mã QR chuyển khoản tới ${ACCOUNT_NAME}`}
              className="mt-4 w-full rounded-xl border border-slate-200"
            />

            <button
              type="button"
              onClick={copyAccountNo}
              className="mt-4 flex w-full items-center justify-center gap-1.5 rounded-lg bg-primary-light px-3 py-2 text-sm font-medium text-primary transition-colors hover:bg-primary/20"
            >
              {copied ? <Check size={14} /> : <Copy size={14} />}
              {copied ? "Đã sao chép" : `Sao chép số TK: ${ACCOUNT_NO}`}
            </button>
          </div>
        </div>
      )}
    </>
  );
}
