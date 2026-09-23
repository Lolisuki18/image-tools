"use client";

import { useCallback, useEffect } from "react";
import { Loader2, TriangleAlert, ImageOff } from "lucide-react";
import UploadZone from "@/components/upload/UploadZone";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { Button } from "@/components/ui/Button";
import { useBackgroundRemover } from "./useBackgroundRemover";
import BgRemoveResultCard from "./BgRemoveResultCard";

const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const ACCEPTED_LABEL = "JPG, PNG, WebP";

export default function BgRemoveTool() {
  const { item, processFile, reset } = useBackgroundRemover();

  // Cleanup blob URLs khi component unmount
  useEffect(() => {
    return () => {
      reset();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleFilesSelected = useCallback(
    (files: File[]) => {
      if (files.length > 0) processFile(files[0]);
    },
    [processFile],
  );

  // Chưa có ảnh nào → hiển thị upload zone
  if (!item) {
    return (
      <UploadZone
        onFilesSelected={handleFilesSelected}
        acceptedTypes={ACCEPTED_TYPES}
        acceptedLabel={ACCEPTED_LABEL}
      />
    );
  }

  return (
    <div className="space-y-5">
      {/* Trạng thái: đang tải model */}
      {item.status === "loading-model" && (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="h-0.5 -mx-6 -mt-6 mb-5 bg-gradient-to-r from-primary to-violet-400" />
          <p className="text-sm font-semibold text-slate-700">
            Đang tải AI model lần đầu…
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Chỉ cần tải một lần (~12 MB). Từ lần sau sẽ xử lý ngay lập tức nhờ cache.
          </p>
          <ProgressBar
            value={item.modelProgress ?? 0}
            className="mt-4"
          />
          <p className="mt-2 text-right text-xs font-medium text-primary">
            {item.modelProgress ?? 0}%
          </p>
        </div>
      )}

      {/* Trạng thái: đang xử lý */}
      {item.status === "processing" && (
        <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-sm">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-light">
            <Loader2 size={20} className="animate-spin text-primary" />
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-700">Đang phân tích và xóa nền…</p>
            <p className="text-xs text-slate-400">Thời gian tuỳ thuộc vào độ phức tạp của ảnh.</p>
          </div>
        </div>
      )}

      {/* Trạng thái: lỗi */}
      {item.status === "error" && (
        <div className="space-y-4">
          <div className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 px-5 py-4">
            <TriangleAlert size={18} className="mt-0.5 shrink-0 text-red-500" />
            <div>
              <p className="text-sm font-semibold text-red-700">Xóa nền thất bại</p>
              <p className="mt-0.5 text-sm text-red-600">
                {item.errorMessage ?? "Lỗi không xác định."}
              </p>
            </div>
          </div>
          <div className="flex gap-3">
            <Button variant="primary" size="sm" onClick={() => processFile(item.file)}>
              Thử lại
            </Button>
            <Button variant="ghost" size="sm" onClick={reset}>
              Chọn ảnh khác
            </Button>
          </div>
        </div>
      )}

      {/* Trạng thái: hoàn thành */}
      {item.status === "done" &&
        item.resultUrl &&
        item.resultBlob &&
        item.resultSize !== undefined && (
          <BgRemoveResultCard
            item={{
              ...item,
              resultUrl: item.resultUrl,
              resultBlob: item.resultBlob,
              resultSize: item.resultSize,
            }}
            onReset={reset}
          />
        )}

      {/* Preview ảnh gốc khi đang loading (idle/loading-model/processing) */}
      {(item.status === "idle" ||
        item.status === "loading-model" ||
        item.status === "processing") && (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center gap-3 border-b border-slate-100 px-4 py-3">
            <ImageOff size={15} className="shrink-0 text-slate-400" />
            <p className="text-sm font-medium text-slate-600">
              Ảnh đang xử lý: <span className="font-semibold text-slate-800">{item.file.name}</span>
            </p>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element -- blob URL preview */}
          <img
            src={item.originalUrl}
            alt="Preview ảnh gốc"
            className="block max-h-64 w-full object-contain"
          />
        </div>
      )}
    </div>
  );
}
