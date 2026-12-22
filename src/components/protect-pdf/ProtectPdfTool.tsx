"use client";

import { useState } from "react";
import { Loader2, LockKeyhole, LockKeyholeOpen, RotateCcw } from "lucide-react";
import UploadZone from "@/components/upload/UploadZone";
import { Button } from "@/components/ui/Button";
import { useLocale } from "@/hooks/useLocale";
import { EncryptedPdfError } from "@/lib/pdf/errors";
import { getPdfPageCount } from "@/lib/pdf/getPageCount";
import { protectPdf, unlockPdf } from "@/lib/pdf/password";
import { saveBlob } from "@/lib/saveBlob";
import { showToast } from "@/lib/toast";

const ACCEPTED_TYPES = ["application/pdf"];

const T = {
  vi: {
    openFailed: "Không mở được file PDF này.",
    another: "Chọn file khác",
    locked: "File này đang có mật khẩu. Nhập đúng mật khẩu để tải về bản không khóa.",
    unlocked: "Đặt mật khẩu: ai mở file cũng sẽ phải nhập mật khẩu này.",
    password: "Mật khẩu",
    confirm: "Nhập lại mật khẩu",
    show: "Hiện mật khẩu",
    mismatch: "Hai mật khẩu chưa khớp.",
    warning:
      "Hãy ghi lại mật khẩu: file được mã hóa AES-256, quên mật khẩu thì không ai mở lại được.",
    wrong: "Mật khẩu không đúng, hoặc kiểu khóa của file chưa được hỗ trợ.",
    protectFailed: "Không đặt được mật khẩu cho file này.",
    protect: "Đặt mật khẩu & tải về",
    unlock: "Gỡ mật khẩu & tải về",
    protected: "Đã đặt mật khẩu cho file PDF",
    removed: "Đã gỡ mật khẩu file PDF",
  },
  en: {
    openFailed: "Couldn't open this PDF.",
    another: "Choose another file",
    locked: "This file has a password. Enter it to download an unlocked copy.",
    unlocked: "Set a password: anyone opening the file will have to enter it.",
    password: "Password",
    confirm: "Repeat password",
    show: "Show password",
    mismatch: "The passwords don't match.",
    warning:
      "Write the password down: the file is encrypted with AES-256, and nobody can open it without the password.",
    wrong: "Wrong password, or this file uses an unsupported type of lock.",
    protectFailed: "Couldn't set a password on this file.",
    protect: "Set password & download",
    unlock: "Remove password & download",
    protected: "Password set on your PDF",
    removed: "Password removed from your PDF",
  },
} as const;

const INPUT_CLASS =
  "mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100";
const LABEL_CLASS = "block text-sm font-semibold text-slate-700 dark:text-slate-200";

export default function ProtectPdfTool() {
  const locale = useLocale();
  const t = T[locale];
  const [pdf, setPdf] = useState<{
    name: string;
    bytes: ArrayBuffer;
    locked: boolean;
  } | null>(null);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const openFile = async ([file]: File[]) => {
    if (!file) return;
    setError(null);
    setPassword("");
    setConfirm("");
    try {
      const bytes = await file.arrayBuffer();
      const locked = await getPdfPageCount(bytes, file.name, locale).then(
        () => false,
        (err) => {
          if (err instanceof EncryptedPdfError) return true;
          throw err;
        }
      );
      setPdf({ name: file.name, bytes, locked });
    } catch {
      setError(t.openFailed);
    }
  };

  const errorText = error && (
    <p role="alert" className="text-sm text-red-600 dark:text-red-400">
      {error}
    </p>
  );

  if (!pdf) {
    return (
      <div className="space-y-4">
        <UploadZone
          onFilesSelected={openFile}
          acceptedTypes={ACCEPTED_TYPES}
          acceptedLabel="PDF"
        />
        {errorText}
      </div>
    );
  }

  const mismatch = !pdf.locked && confirm !== "" && confirm !== password;
  const canSubmit = password !== "" && !busy && (pdf.locked || confirm === password);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;
    setBusy(true);
    setError(null);
    try {
      const blob = await (pdf.locked ? unlockPdf : protectPdf)(pdf.bytes, password);
      const base = pdf.name.replace(/\.pdf$/i, "");
      await saveBlob(blob, `${base}-${pdf.locked ? "unlocked" : "protected"}.pdf`);
      showToast("success", pdf.locked ? t.removed : t.protected);
    } catch {
      setError(pdf.locked ? t.wrong : t.protectFailed);
    } finally {
      setBusy(false);
    }
  };

  const Icon = busy ? Loader2 : pdf.locked ? LockKeyholeOpen : LockKeyhole;

  return (
    <form
      onSubmit={submit}
      className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#111726]"
    >
      <div className="flex flex-wrap items-center gap-3">
        <span className="min-w-0 flex-1 truncate text-sm font-medium text-slate-700 dark:text-slate-200">
          {pdf.name}
        </span>
        <Button variant="ghost" size="sm" disabled={busy} onClick={() => setPdf(null)}>
          <RotateCcw size={14} />
          {t.another}
        </Button>
      </div>
      <p className="text-sm text-slate-600 dark:text-slate-400">
        {pdf.locked ? t.locked : t.unlocked}
      </p>
      <label className={LABEL_CLASS}>
        {t.password}
        <input
          type={visible ? "text" : "password"}
          autoComplete="off"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className={INPUT_CLASS}
        />
      </label>
      {!pdf.locked && (
        <label className={LABEL_CLASS}>
          {t.confirm}
          <input
            type={visible ? "text" : "password"}
            autoComplete="off"
            value={confirm}
            aria-invalid={mismatch}
            onChange={(e) => setConfirm(e.target.value)}
            className={INPUT_CLASS}
          />
        </label>
      )}
      <label className="flex w-fit items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
        <input
          type="checkbox"
          checked={visible}
          onChange={(e) => setVisible(e.target.checked)}
        />
        {t.show}
      </label>
      {mismatch && <p className="text-sm text-red-600 dark:text-red-400">{t.mismatch}</p>}
      {!pdf.locked && (
        <p className="rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-800 dark:bg-amber-950/40 dark:text-amber-300">
          {t.warning}
        </p>
      )}
      {errorText}
      <Button type="submit" size="lg" className="w-full" disabled={!canSubmit}>
        <Icon size={16} className={busy ? "animate-spin" : ""} />
        {pdf.locked ? t.unlock : t.protect}
      </Button>
    </form>
  );
}
