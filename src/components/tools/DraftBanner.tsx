"use client";

import { useEffect, useState } from "react";
import { FileClock } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { WORK_STARTED_EVENT } from "@/hooks/useUnsavedWarning";
import { useLocale } from "@/hooks/useLocale";
import { deleteDraft, findDraft, type Draft } from "@/lib/draft";

/** Mời mở lại việc đang làm dở ở lần trước (đóng tab, bấm Back, trình duyệt sập). */
export default function DraftBanner({
  slug,
  onRestore,
}: {
  slug: string;
  onRestore: (draft: Draft) => void;
}) {
  const isEn = useLocale() === "en";
  const [draft, setDraft] = useState<Draft | null>(null);

  useEffect(() => {
    let cancelled = false;
    const hide = () => {
      cancelled = true;
      setDraft(null);
    };
    // Đã bắt đầu việc mới thì bản nháp cũ sắp được thay, không mời mở lại nữa.
    window.addEventListener(WORK_STARTED_EVENT, hide);
    findDraft(slug).then((found) => {
      if (!cancelled) setDraft(found);
    });
    return () => {
      cancelled = true;
      window.removeEventListener(WORK_STARTED_EVENT, hide);
    };
  }, [slug]);

  if (!draft) return null;
  const names = draft.files.map((file) => file.name).join(", ");
  return (
    <div
      role="status"
      className="mb-4 flex flex-wrap items-center gap-3 rounded-2xl border border-blue-200 bg-primary-light px-4 py-3 text-sm dark:border-blue-900"
    >
      <FileClock size={18} className="shrink-0 text-primary" />
      <div className="min-w-0 flex-1 basis-56">
        <p className="truncate font-semibold text-slate-800 dark:text-slate-100">
          {isEn ? "Unfinished work:" : "Việc đang làm dở:"} {names}
        </p>
        <p className="text-xs text-slate-600 dark:text-slate-300">
          {isEn
            ? "Kept only on this device, for up to 24 hours. Starting another file here replaces it."
            : "Chỉ lưu trên máy này, tối đa 24 giờ. Làm file khác ở đây sẽ thay bản nháp này."}
        </p>
      </div>
      <Button
        size="sm"
        onClick={() => {
          setDraft(null);
          onRestore(draft);
        }}
      >
        {isEn ? "Continue" : "Làm tiếp"}
      </Button>
      <Button
        size="sm"
        variant="ghost"
        onClick={() => {
          deleteDraft(slug);
          setDraft(null);
        }}
      >
        {isEn ? "Delete draft" : "Xóa bản nháp"}
      </Button>
    </div>
  );
}
