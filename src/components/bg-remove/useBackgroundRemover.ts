"use client";

import { createId, withExtension } from "@/lib/async";
import { useCallback, useEffect, useRef, useState } from "react";
import { useLocale } from "@/hooks/useLocale";
import {
  backgroundRemovalError,
  removeImageBackground,
} from "@/lib/removeImageBackground";
import type { BgRemoveItem } from "./types";

function revokeItemUrls(target: BgRemoveItem) {
  URL.revokeObjectURL(target.originalUrl);
  if (target.resultUrl) URL.revokeObjectURL(target.resultUrl);
}

export function useBackgroundRemover() {
  const locale = useLocale();
  const [item, setItem] = useState<BgRemoveItem | null>(null);
  const removedRef = useRef(false);
  // Bản sao mới nhất của `item` để revoke URL bên ngoài updater của setState
  // (updater phải thuần — StrictMode gọi nó 2 lần) và khi unmount.
  const itemRef = useRef<BgRemoveItem | null>(null);

  useEffect(() => {
    itemRef.current = item;
  }, [item]);

  useEffect(() => {
    return () => {
      removedRef.current = true;
      if (itemRef.current) revokeItemUrls(itemRef.current);
    };
  }, []);

  const processFile = useCallback(
    async (file: File) => {
      if (itemRef.current) revokeItemUrls(itemRef.current);
      setItem(null);

      const id = createId();
      removedRef.current = false;
      const originalUrl = URL.createObjectURL(file);

      setItem({
        id,
        file,
        originalUrl,
        originalSize: file.size,
        status: "processing",
      });

      try {
        const resultBlob = await removeImageBackground(file, (modelProgress) => {
          if (removedRef.current) return;
          setItem((prev) =>
            prev?.id === id
              ? modelProgress === null
                ? { ...prev, status: "processing" }
                : { ...prev, status: "loading-model", modelProgress }
              : prev
          );
        });

        // Kết quả cũ (user đã reset): chưa có URL nào được tạo cho blob này nên
        // chỉ cần bỏ qua, blob sẽ được GC.
        if (removedRef.current) return;

        const resultUrl = URL.createObjectURL(resultBlob);
        const outputFileName = withExtension(file.name, "png");

        setItem((prev) =>
          prev?.id === id
            ? ({
                ...prev,
                status: "done",
                resultBlob,
                resultUrl,
                resultSize: resultBlob.size,
                outputFileName,
              } as BgRemoveItem & { outputFileName: string })
            : prev
        );
      } catch (err) {
        if (removedRef.current) return;

        setItem((prev) =>
          prev?.id === id
            ? {
                ...prev,
                status: "error",
                errorMessage: backgroundRemovalError(err, locale),
              }
            : prev
        );
      }
    },
    [locale]
  );

  /**
   * Reset về trạng thái ban đầu + revoke blob URLs để giải phóng RAM.
   * Bắt buộc gọi khi user nhấn "Thử ảnh khác".
   */
  const reset = useCallback(() => {
    removedRef.current = true;
    if (itemRef.current) revokeItemUrls(itemRef.current);
    setItem(null);
  }, []);

  return { item, processFile, reset };
}
