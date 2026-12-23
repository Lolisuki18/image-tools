"use client";

import { useState, type MouseEvent } from "react";
import { PackageOpen, Check } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useLocale } from "@/hooks/useLocale";
import { burstConfetti } from "@/lib/confetti";

type DownloadAllButtonProps = {
  onDownload: () => void | Promise<void>;
  label?: string;
};

const SUCCESS_DURATION_MS = 3000;

export default function DownloadAllButton({ onDownload, label }: DownloadAllButtonProps) {
  const isEn = useLocale() === "en";
  const [justDownloaded, setJustDownloaded] = useState(false);

  const handleClick = async (e: MouseEvent<HTMLButtonElement>) => {
    const { clientX, clientY } = e;
    await onDownload();
    setJustDownloaded(true);
    burstConfetti(clientX, clientY);
    setTimeout(() => setJustDownloaded(false), SUCCESS_DURATION_MS);
  };

  return (
    <Button variant="secondary" size="sm" onClick={handleClick} disabled={justDownloaded}>
      {justDownloaded ? (
        <>
          <Check size={15} className="text-emerald-600" />
          {isEn ? "Downloaded" : "Đã tải"}
        </>
      ) : (
        <>
          <PackageOpen size={15} />
          {label ?? (isEn ? "Download all (.zip)" : "Tải tất cả (.zip)")}
        </>
      )}
    </Button>
  );
}
