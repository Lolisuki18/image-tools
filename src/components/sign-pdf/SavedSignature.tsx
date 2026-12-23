"use client";

import { useState } from "react";
import { Save, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useLocale } from "@/hooks/useLocale";
import {
  deleteSavedSignature,
  loadSavedSignature,
  saveSignature,
  signatureToFile,
} from "@/lib/savedSignature";
import { showToast } from "@/lib/toast";

type SavedSignatureProps = {
  signatureFile: File | null;
  onUse: (file: File) => void;
  disabled?: boolean;
};

/** Lưu chữ ký trên máy này để dùng lại; chỉ lưu khi người dùng tự bấm. */
export default function SavedSignature({
  signatureFile,
  onUse,
  disabled,
}: SavedSignatureProps) {
  const isEn = useLocale() === "en";
  const [saved, setSaved] = useState(loadSavedSignature);

  const save = async (file: File) => {
    try {
      setSaved(await saveSignature(file));
      showToast("success", isEn ? "Signature saved" : "Đã lưu chữ ký");
    } catch {
      showToast("error", isEn ? "Couldn't save the signature" : "Không lưu được chữ ký");
    }
  };

  if (!saved && !signatureFile) return null;
  return (
    <div className="space-y-2 rounded-lg border border-slate-200 p-3 dark:border-slate-700">
      {saved && (
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={disabled}
            onClick={() => onUse(signatureToFile(saved))}
            className="flex min-w-0 flex-1 items-center gap-3 rounded-lg px-2 py-1 text-left text-sm font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- data URL trong máy */}
            <img
              src={saved}
              alt=""
              className="h-9 w-20 rounded bg-white object-contain"
            />
            {isEn ? "Use saved signature" : "Dùng chữ ký đã lưu"}
          </button>
          <Button
            variant="ghost"
            size="sm"
            aria-label={isEn ? "Delete saved signature" : "Xóa chữ ký đã lưu"}
            title={isEn ? "Delete saved signature" : "Xóa chữ ký đã lưu"}
            onClick={() => {
              deleteSavedSignature();
              setSaved(null);
            }}
          >
            <Trash2 size={14} />
          </Button>
        </div>
      )}
      {signatureFile && (
        <Button
          variant="secondary"
          size="sm"
          className="w-full"
          disabled={disabled}
          onClick={() => save(signatureFile)}
        >
          <Save size={14} />
          {isEn ? "Save this signature for next time" : "Lưu chữ ký này để dùng lại"}
        </Button>
      )}
      <p className="text-xs text-slate-500 dark:text-slate-400">
        {isEn
          ? "Stored only in this browser. Don't save it on a shared computer."
          : "Chỉ lưu trong trình duyệt này. Đừng lưu trên máy dùng chung."}
      </p>
    </div>
  );
}
