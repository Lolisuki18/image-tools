"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { useLocale } from "@/hooks/useLocale";
import {
  loadPdfDocument,
  renderPageThumbnail,
  type LoadedPdfDocument,
} from "@/lib/pdf/thumbnail";

const RENDER_MAX_DIMENSION = 1600;

type PdfPageImageProps = { bytes: ArrayBuffer; name: string; pageIndex: number };

/** Ảnh một trang PDF, phủ kín phần tử cha. */
export default function PdfPageImage({ bytes, name, pageIndex }: PdfPageImageProps) {
  const locale = useLocale();
  const [doc, setDoc] = useState<LoadedPdfDocument | null>(null);
  const [image, setImage] = useState<{ pageIndex: number; url: string } | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let loaded: LoadedPdfDocument | null = null;
    let cancelled = false;
    loadPdfDocument(bytes, name, locale).then(
      (result) => {
        loaded = result;
        if (cancelled) void result.destroy();
        else setDoc(result);
      },
      () => setFailed(true)
    );
    return () => {
      cancelled = true;
      void loaded?.destroy();
    };
  }, [bytes, name, locale]);

  useEffect(() => {
    if (!doc) return;
    let cancelled = false;
    renderPageThumbnail(doc.doc, pageIndex + 1, 0, RENDER_MAX_DIMENSION).then(
      ({ dataUrl }) => {
        if (!cancelled) setImage({ pageIndex, url: dataUrl });
      },
      () => {
        if (!cancelled) setFailed(true);
      }
    );
    return () => {
      cancelled = true;
    };
  }, [doc, pageIndex]);

  return image?.pageIndex === pageIndex ? (
    // eslint-disable-next-line @next/next/no-img-element -- data URL từ pdf.js
    <img src={image.url} alt="" draggable={false} className="h-full w-full" />
  ) : (
    <div className="flex h-full items-center justify-center text-sm text-slate-500">
      {failed ? (
        locale === "en" ? (
          "Couldn't open this PDF."
        ) : (
          "Không mở được file PDF này."
        )
      ) : (
        <Loader2 className="animate-spin" />
      )}
    </div>
  );
}
