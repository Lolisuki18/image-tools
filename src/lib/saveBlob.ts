import { downloadBlob } from "@/lib/download";
import { saveBlobToFolder, isFileSystemAccessSupported } from "@/lib/fsAccess";
import { idbGet, STORE_FS_HANDLES } from "@/lib/idb";
import { setLastOutput, toHandoffFile } from "@/lib/lastOutput";
import { showToast } from "@/lib/toast";

type SaveBlobOptions = {
  silent?: boolean;
};

export async function saveBlob(
  blob: Blob,
  filename: string,
  opts?: SaveBlobOptions
): Promise<void> {
  setLastOutput(toHandoffFile(blob, filename));

  if (!isFileSystemAccessSupported()) {
    downloadBlob(blob, filename);
    return;
  }

  const hasHandle = Boolean(
    await idbGet(STORE_FS_HANDLES, "folder").catch(() => undefined)
  );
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
    "Quyền truy cập thư mục đã hết hạn. Bấm biểu tượng thư mục trên thanh menu để cấp lại quyền."
  );
  downloadBlob(blob, filename);
}
