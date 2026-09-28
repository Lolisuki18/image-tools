"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { analyzeUpload } from "@/lib/imageAnalysis";
import { setPendingHandoff } from "@/lib/pendingHandoff";
import { consumeSharedUpload } from "@/lib/sharedUpload";
import { tools } from "@/lib/tools";
import type { SmartSuggestion } from "@/hooks/useSmartSuggestion";

const HEAVY_FILE_SUGGESTION = { slug: "compress-image", reason: "heavy-file" as const };
const SOLID_BACKGROUND_SUGGESTION = { slug: "remove-background", reason: "solid-background" as const };
// Ảnh chia sẻ vào không khớp tín hiệu nào (không nặng, không nền đơn sắc) —
// vẫn cần 1 gợi ý thay vì không hiện gì, vì người dùng đã chủ động share ảnh
// vào app này để làm gì đó với nó. Nén ảnh là tool "bắt tất cả" hợp lý nhất.
const FALLBACK_SUGGESTION = { slug: "compress-image", reason: "shared-generic" as const };

/** Glue riêng cho trang chủ (Phase 14.2) — khác useSmartSuggestion (bọc quanh
 * onFilesSelected của 1 tool cụ thể), hook này tự đọc file được chia sẻ qua
 * Web Share Target (lưu tạm ở IndexedDB bởi service worker) ngay khi trang
 * chủ mount, rồi chạy qua cùng pipeline phân tích + gợi ý của Phase 13. */
export function useSharedUploadSuggestion() {
  const router = useRouter();
  const [suggestion, setSuggestion] = useState<SmartSuggestion | null>(null);

  useEffect(() => {
    let cancelled = false;
    void consumeSharedUpload().then(async (file) => {
      if (!file || cancelled) return;

      const { isHeavy, hasSolidBackground } = await analyzeUpload(file);
      if (cancelled) return;

      const candidate = isHeavy
        ? HEAVY_FILE_SUGGESTION
        : hasSolidBackground
          ? SOLID_BACKGROUND_SUGGESTION
          : FALLBACK_SUGGESTION;

      const tool = tools.find((t) => t.slug === candidate.slug);
      if (!tool) return;

      setSuggestion({ toolSlug: tool.slug, toolName: tool.name, reason: candidate.reason, file });
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const accept = useCallback(() => {
    if (!suggestion) return;
    setPendingHandoff({ files: [suggestion.file], suggestedToolSlug: suggestion.toolSlug });
    setSuggestion(null);
    router.push(`/${suggestion.toolSlug}`);
  }, [suggestion, router]);

  const dismiss = useCallback(() => setSuggestion(null), []);

  return { suggestion, accept, dismiss };
}
