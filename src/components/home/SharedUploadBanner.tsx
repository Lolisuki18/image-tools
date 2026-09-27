"use client";

import { useSharedUploadSuggestion } from "@/hooks/useSharedUploadSuggestion";
import SmartSuggestBanner from "@/components/upload/SmartSuggestBanner";

/** Hiện banner gợi ý tool ngay khi trang chủ nhận được 1 ảnh chia sẻ từ hệ
 * điều hành qua Web Share Target (Phase 14.2) — chỉ render khi thực sự có ảnh
 * đang chờ xử lý. */
export default function SharedUploadBanner() {
  const { suggestion, accept, dismiss } = useSharedUploadSuggestion();

  if (!suggestion) return null;

  return <SmartSuggestBanner suggestion={suggestion} onAccept={accept} onDismiss={dismiss} />;
}
