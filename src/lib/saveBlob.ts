import { downloadBlob } from "@/lib/download";
import { saveBlobToFolder, isFileSystemAccessSupported } from "@/lib/fsAccess";
import { idbGet, STORE_FS_HANDLES } from "@/lib/idb";
import { showToast } from "@/lib/toast";

type SaveBlobOptions = {
  /** Bỏ qua toast thành công — dùng khi UI gọi đã tự báo thành công riêng
   * (vd DownloadAllButton). */
  silent?: boolean;
};

/** Điểm gọi DUY NHẤT cho mọi export trong toàn bộ site (Phase 14.1). Tự quyết
 * định lưu thẳng vào thư mục đã kết nối hay fallback về tải xuống kiểu cũ —
 * không bao giờ để export thất bại thầm lặng. */
export async function saveBlob(blob: Blob, filename: string, opts?: SaveBlobOptions): Promise<void> {
  if (!isFileSystemAccessSupported()) {
    downloadBlob(blob, filename);
    return;
  }

  const hasHandle = Boolean(await idbGet(STORE_FS_HANDLES, "folder").catch(() => undefined));
  if (!hasHandle) {
    downloadBlob(blob, filename);
    return;
  }

  const saved = await saveBlobToFolder(blob, filename);
  if (saved) {
    if (!opts?.silent) showToast("success", `Đã lưu "${filename}" vào thư mục đã chọn`);
    return;
  }

  showToast(
    "warning",
    'Quyền truy cập thư mục đã hết hạn. Bấm biểu tượng thư mục trên thanh menu để cấp lại quyền.'
  );
  downloadBlob(blob, filename);
}
