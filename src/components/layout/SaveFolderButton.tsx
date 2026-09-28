"use client";

import { FolderCheck, FolderPlus, AlertTriangle, RefreshCw, FolderX } from "lucide-react";
import Tooltip from "@/components/ui/Tooltip";
import ContextMenu from "@/components/ui/ContextMenu";
import { useContextMenu } from "@/hooks/useContextMenu";
import { useLocale } from "@/hooks/useLocale";
import {
  useSaveFolderStatus,
  connectSaveFolder,
  reconnectSaveFolder,
  disconnectSaveFolder,
} from "@/lib/fsAccess";

/** Nút icon "thư mục lưu ảnh" trên Header (Phase 14.1) — chọn 1 thư mục 1 lần,
 * từ đó mọi export trong toàn site ghi thẳng vào đó qua saveBlob(), không cần
 * hộp thoại tải xuống của trình duyệt nữa. Tự ẩn ở trình duyệt không hỗ trợ
 * File System Access API (Firefox/Safari). */
export default function SaveFolderButton() {
  const locale = useLocale();
  const status = useSaveFolderStatus();
  const menu = useContextMenu();

  if (status.kind === "unsupported") return null;

  const handleClick = async (e: React.MouseEvent) => {
    if (status.kind === "not-connected") {
      await connectSaveFolder();
      return;
    }
    if (status.kind === "permission-lapsed") {
      const ok = await reconnectSaveFolder();
      if (!ok) await connectSaveFolder();
      return;
    }
    // connected → mở menu "Đổi thư mục khác" / "Ngắt kết nối"
    menu.open(e);
  };

  const tooltipLabel =
    locale === "en"
      ? status.kind === "not-connected"
        ? "Choose a save folder — skip the download dialog"
        : status.kind === "connected"
          ? `Saving to "${status.folderName}" — click to change/disconnect`
          : `Access to "${status.folderName}" has expired — click to reconnect`
      : status.kind === "not-connected"
        ? "Chọn thư mục lưu ảnh — bỏ qua hộp thoại tải xuống"
        : status.kind === "connected"
          ? `Đang lưu vào "${status.folderName}" — bấm để đổi/ngắt`
          : `Quyền truy cập "${status.folderName}" đã hết hạn — bấm để cấp lại`;

  return (
    <>
      <Tooltip label={tooltipLabel}>
        <button
          type="button"
          onClick={handleClick}
          aria-label={tooltipLabel}
          className={`group relative flex h-9 w-9 items-center justify-center rounded-xl border shadow-2xs backdrop-blur-sm transition-all duration-200 ${
            status.kind === "connected"
              ? "border-emerald-200/80 bg-emerald-50/80 text-emerald-600 hover:border-emerald-300 hover:bg-emerald-100 dark:border-emerald-800/80 dark:bg-emerald-950/40 dark:text-emerald-400"
              : "border-slate-200/80 bg-white/80 text-slate-600 hover:border-slate-300 hover:bg-slate-100 hover:text-slate-900 dark:border-slate-800 dark:bg-slate-900/80 dark:text-slate-300 dark:hover:border-slate-700 dark:hover:bg-slate-800 dark:hover:text-white"
          }`}
        >
          {status.kind === "connected" && <FolderCheck size={16} />}
          {status.kind === "not-connected" && <FolderPlus size={16} />}
          {status.kind === "permission-lapsed" && (
            <>
              <FolderCheck size={16} />
              <AlertTriangle
                size={11}
                className="absolute -right-1 -top-1 rounded-full bg-white text-amber-500 dark:bg-slate-900"
              />
            </>
          )}
        </button>
      </Tooltip>

      {menu.position && status.kind === "connected" && (
        <ContextMenu
          position={menu.position}
          onClose={menu.close}
          items={[
            {
              label: locale === "en" ? "Change folder" : "Đổi thư mục khác",
              icon: RefreshCw,
              onClick: () => void connectSaveFolder(),
            },
            {
              label: locale === "en" ? "Disconnect" : "Ngắt kết nối",
              icon: FolderX,
              onClick: disconnectSaveFolder,
              danger: true,
            },
          ]}
        />
      )}
    </>
  );
}
