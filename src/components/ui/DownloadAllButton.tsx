"use client";

import { useState, type MouseEvent } from "react";
import { PackageOpen, Check } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { burstConfetti } from "@/lib/confetti";

type DownloadAllButtonProps = {
  onDownload: () => void | Promise<void>;
  label?: string;
};

const SUCCESS_DURATION_MS = 3000;

/** Nút "Tải tất cả (.zip)" dùng chung cho 4 tool xử lý hàng loạt — sau khi
 * tải xong, đổi sang trạng thái "Đã tải" trong 3 giây kèm pháo hoa nhẹ bắn từ
 * đúng vị trí con trỏ vừa bấm. */
export default function DownloadAllButton({
  onDownload,
  label = "Tải tất cả (.zip)",
}: DownloadAllButtonProps) {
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
          Đã tải
        </>
      ) : (
        <>
          <PackageOpen size={15} />
          {label}
        </>
      )}
    </Button>
  );
}
