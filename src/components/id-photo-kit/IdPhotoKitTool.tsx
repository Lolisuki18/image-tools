"use client";

import { useEffect, useMemo, useState } from "react";
import { CheckCircle2, PlayCircle, RefreshCw, ShieldOff, Sparkles, Stamp, TriangleAlert, ImageDown } from "lucide-react";
import UploadZone from "@/components/upload/UploadZone";
import { usePipelineRunner, type AnyPipelineNodeInstance } from "@/components/pipeline-builder/usePipelineRunner";
import { useLocale } from "@/hooks/useLocale";

const DEFAULT_QUALITY = 82;

/**
 * "Bộ ảnh hồ sơ/CCCD" — preset cố định của Quy trình ảnh (usePipelineRunner),
 * KHÔNG viết lại logic xử lý: chỉ ghép sẵn 2-3 bước có sẵn (nén, xóa metadata,
 * watermark tùy chọn) thành 1 luồng 1-click cho đúng nhu cầu "chuẩn bị ảnh nộp
 * hồ sơ/CCCD" thay vì bắt người dùng tự kéo-thả như Quy trình ảnh gốc.
 */
export default function IdPhotoKitTool() {
  const locale = useLocale();
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [quality, setQuality] = useState(DEFAULT_QUALITY);
  const [watermarkEnabled, setWatermarkEnabled] = useState(false);
  const [watermarkText, setWatermarkText] = useState("");
  const { run, statuses, isRunning, errorMessage } = usePipelineRunner();

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- chỉ chạy khi unmount hẳn, không phải mỗi lần previewUrl đổi
  }, []);

  // instanceId cố định (không random như PipelineBuilderTool) vì bộ bước ở
  // đây luôn tối đa 1 lần mỗi loại — nhờ vậy statuses giữ nguyên qua các lần
  // render thay vì bị coi là node mới mỗi khi quality/watermark đổi.
  const order = useMemo<AnyPipelineNodeInstance[]>(() => {
    const steps: AnyPipelineNodeInstance[] = [
      { instanceId: "compress", defId: "compress", config: { quality } },
      { instanceId: "strip-metadata", defId: "strip-metadata", config: {} },
    ];
    if (watermarkEnabled && watermarkText.trim()) {
      steps.push({
        instanceId: "watermark",
        defId: "watermark",
        config: {
          mode: "text",
          position: "bottom-right",
          opacity: 55,
          text: watermarkText.trim(),
          color: "#ffffff",
          fontSizePercent: 4,
        },
      });
    }
    return steps;
  }, [quality, watermarkEnabled, watermarkText]);

  const allDone = !isRunning && order.every((step) => statuses[step.instanceId] === "done") && order.length > 0 &&
    Object.keys(statuses).length === order.length;
  const canRun = Boolean(sourceFile) && !isRunning && (!watermarkEnabled || watermarkText.trim().length > 0);

  function handleSelectFile(files: File[]) {
    const file = files[0];
    if (!file) return;
    setPreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return URL.createObjectURL(file);
    });
    setSourceFile(file);
  }

  function handleReset() {
    setPreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
    setSourceFile(null);
  }

  if (!sourceFile) {
    return <UploadZone onFilesSelected={handleSelectFile} />;
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-[#111726]">
        {previewUrl && (
          // eslint-disable-next-line @next/next/no-img-element -- ảnh nguồn từ blob URL cục bộ
          <img src={previewUrl} alt="" className="h-12 w-12 shrink-0 rounded-lg object-cover" />
        )}
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-slate-800 dark:text-slate-100">{sourceFile.name}</p>
          <p className="text-xs text-slate-400">{(sourceFile.size / 1024).toFixed(0)} KB</p>
        </div>
        <button
          type="button"
          onClick={handleReset}
          className="flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          <RefreshCw size={12} />
          {locale === "en" ? "Change image" : "Đổi ảnh khác"}
        </button>
      </div>

      <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#111726]">
        {/* 2 bước luôn áp dụng — không cho tắt vì đó là giá trị cốt lõi của bộ này */}
        <div className="space-y-2.5">
          <div className="flex items-center gap-2.5 rounded-xl bg-emerald-50 px-3 py-2.5 text-xs font-medium text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300">
            <ImageDown size={16} className="shrink-0" />
            {locale === "en" ? "Compress to a smaller file size" : "Nén ảnh để giảm dung lượng file"}
          </div>
          <div className="flex items-center gap-2.5 rounded-xl bg-emerald-50 px-3 py-2.5 text-xs font-medium text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300">
            <ShieldOff size={16} className="shrink-0" />
            {locale === "en"
              ? "Strip hidden GPS/device metadata before you submit it"
              : "Xóa metadata GPS/thiết bị ẩn trước khi nộp hồ sơ"}
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-sm font-semibold text-slate-700 dark:text-slate-200">
            {locale === "en" ? `Compression quality: ${quality}%` : `Chất lượng nén: ${quality}%`}
          </label>
          <input
            type="range"
            min={50}
            max={95}
            value={quality}
            disabled={isRunning}
            onChange={(e) => setQuality(Number(e.target.value))}
            className="w-full"
          />
          <p className="text-xs text-slate-400">
            {locale === "en"
              ? "Lower = smaller file, useful for portals with a strict upload size limit."
              : "Càng thấp thì file càng nhẹ — phù hợp với cổng nộp hồ sơ giới hạn dung lượng đính kèm."}
          </p>
        </div>

        <div className="space-y-2.5 border-t border-slate-100 pt-4 dark:border-slate-800">
          <label className="flex items-center gap-2.5 text-sm font-semibold text-slate-700 dark:text-slate-200">
            <input
              type="checkbox"
              checked={watermarkEnabled}
              disabled={isRunning}
              onChange={(e) => setWatermarkEnabled(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-primary focus:ring-primary/30"
            />
            <Stamp size={15} className="text-slate-400" />
            {locale === "en" ? "Stamp a note on the photo (optional)" : "Đóng dấu ghi chú lên ảnh (tùy chọn)"}
          </label>
          {watermarkEnabled && (
            <input
              type="text"
              value={watermarkText}
              disabled={isRunning}
              onChange={(e) => setWatermarkText(e.target.value)}
              placeholder={locale === "en" ? "e.g. Job application - Nguyen Van A" : "VD: Hồ sơ ứng tuyển - Nguyễn Văn A"}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 dark:border-slate-700 dark:bg-slate-900"
            />
          )}
        </div>
      </div>

      <button
        type="button"
        onClick={() => sourceFile && run(sourceFile, order)}
        disabled={!canRun}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-bold text-white shadow-sm transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isRunning ? <Sparkles size={16} className="animate-pulse" /> : <PlayCircle size={16} />}
        {isRunning
          ? locale === "en"
            ? "Processing..."
            : "Đang xử lý..."
          : locale === "en"
            ? "Process & download"
            : "Xử lý & tải xuống"}
      </button>

      {allDone && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700 dark:border-emerald-900/50 dark:bg-emerald-950/30 dark:text-emerald-300">
          <CheckCircle2 size={16} className="shrink-0" />
          {locale === "en" ? "Done — the file has been saved/downloaded." : "Xong — file đã được lưu/tải về."}
        </div>
      )}

      {errorMessage && (
        <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300">
          <TriangleAlert size={16} className="mt-0.5 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}
    </div>
  );
}
