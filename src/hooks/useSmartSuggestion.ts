"use client";

import { useCallback, useRef, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { analyzeUpload } from "@/lib/imageAnalysis";
import { setPendingHandoff } from "@/lib/pendingHandoff";
import { localizedPath, stripLocale } from "@/lib/localePath";
import { useLocale } from "@/hooks/useLocale";
import { tools } from "@/lib/tools";

export type SmartSuggestionReason = "heavy-file" | "solid-background" | "shared-generic";

export type SmartSuggestion = {
  toolSlug: string;
  toolName: string;
  reason: SmartSuggestionReason;
  file: File;
};

const HEAVY_FILE_SUGGESTION = { slug: "compress-image", reason: "heavy-file" as const };
const SOLID_BACKGROUND_SUGGESTION = {
  slug: "remove-background",
  reason: "solid-background" as const,
};

export function useSmartSuggestion(onFilesSelected: (files: File[]) => void) {
  const router = useRouter();
  const pathname = usePathname();
  const locale = useLocale();
  const [suggestion, setSuggestion] = useState<SmartSuggestion | null>(null);
  const requestIdRef = useRef(0);

  const handleFilesSelected = useCallback(
    (files: File[]) => {
      onFilesSelected(files);
      setSuggestion(null);

      const file = files[0];
      if (!file) return;

      const requestId = ++requestIdRef.current;
      void analyzeUpload(file).then(({ isHeavy, hasSolidBackground }) => {
        if (requestId !== requestIdRef.current) return;

        const candidate = isHeavy
          ? HEAVY_FILE_SUGGESTION
          : hasSolidBackground
            ? SOLID_BACKGROUND_SUGGESTION
            : null;
        if (!candidate) return;

        if (stripLocale(pathname) === `/${candidate.slug}`) return;

        const tool = tools.find((t) => t.slug === candidate.slug);
        if (!tool) return;

        setSuggestion({
          toolSlug: tool.slug,
          toolName: tool.name,
          reason: candidate.reason,
          file,
        });
      });
    },
    [onFilesSelected, pathname]
  );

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

  return { suggestion, handleFilesSelected, accept, dismiss };
}
