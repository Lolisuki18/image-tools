"use client";

import { useSharedUploadSuggestion } from "@/hooks/useSharedUploadSuggestion";
import SmartSuggestBanner from "@/components/upload/SmartSuggestBanner";

export default function SharedUploadBanner() {
  const { suggestion, accept, dismiss } = useSharedUploadSuggestion();

  if (!suggestion) return null;

  return (
    <SmartSuggestBanner suggestion={suggestion} onAccept={accept} onDismiss={dismiss} />
  );
}
