"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useLocale } from "@/hooks/useLocale";

type PdfPageNavProps = {
  pageIndex: number;
  pageCount: number;
  onChange: (pageIndex: number) => void;
};

export default function PdfPageNav({ pageIndex, pageCount, onChange }: PdfPageNavProps) {
  const isEn = useLocale() === "en";
  if (pageCount < 2) return null;
  return (
    <div className="flex items-center justify-center gap-3">
      <Button
        variant="ghost"
        size="sm"
        aria-label={isEn ? "Previous page" : "Trang trước"}
        disabled={pageIndex === 0}
        onClick={() => onChange(pageIndex - 1)}
      >
        <ChevronLeft size={16} />
      </Button>
      <span className="text-xs font-medium text-slate-500">
        {isEn ? "Page" : "Trang"} {pageIndex + 1}/{pageCount}
      </span>
      <Button
        variant="ghost"
        size="sm"
        aria-label={isEn ? "Next page" : "Trang sau"}
        disabled={pageIndex === pageCount - 1}
        onClick={() => onChange(pageIndex + 1)}
      >
        <ChevronRight size={16} />
      </Button>
    </div>
  );
}
