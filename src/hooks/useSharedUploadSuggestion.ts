"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { analyzeUpload } from "@/lib/imageAnalysis";
import { setPendingHandoff } from "@/lib/pendingHandoff";
import { consumeSharedUpload } from "@/lib/sharedUpload";
import { localizedPath } from "@/lib/localePath";
import { useLocale } from "@/hooks/useLocale";
import { tools } from "@/lib/tools";
import type { SmartSuggestion } from "@/hooks/useSmartSuggestion";

const HEAVY_FILE_SUGGESTION = { slug: "compress-image", reason: "heavy-file" as const };
const SOLID_BACKGROUND_SUGGESTION = {
  slug: "remove-background",
  reason: "solid-background" as const,
};

const FALLBACK_SUGGESTION = { slug: "compress-image", reason: "shared-generic" as const };

export function useSharedUploadSuggestion() {
  const router = useRouter();
  const locale = useLocale();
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

      setSuggestion({
        toolSlug: tool.slug,
        toolName: tool.name,
        reason: candidate.reason,
        file,
      });
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const accept = useCallback(() => {
    if (!suggestion) return;
    setPendingHandoff({
      files: [suggestion.file],
      suggestedToolSlug: suggestion.toolSlug,
    });
    setSuggestion(null);
    router.push(localizedPath(`/${suggestion.toolSlug}`, locale));
  }, [suggestion, router, locale]);

  const dismiss = useCallback(() => setSuggestion(null), []);

  return { suggestion, accept, dismiss };
}
