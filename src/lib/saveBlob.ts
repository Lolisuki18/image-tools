import { fileNameForBlob } from "@/lib/async";
import { downloadBlob } from "@/lib/download";
import { saveBlobToFolder, isFileSystemAccessSupported } from "@/lib/fsAccess";
import { idbGet, STORE_FS_HANDLES } from "@/lib/idb";
import { setLastOutput, toHandoffFile } from "@/lib/lastOutput";
import { localeFromPath } from "@/lib/localePath";
import { showToast } from "@/lib/toast";

type SaveBlobOptions = {
  silent?: boolean;
};

export async function saveBlob(
  blob: Blob,
  filename: string,
  opts?: SaveBlobOptions
): Promise<void> {
  filename = fileNameForBlob(filename, blob);
  setLastOutput(toHandoffFile(blob, filename));
  const isEn = localeFromPath(window.location.pathname) === "en";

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
    if (!opts?.silent)
      showToast(
        "success",
        isEn
          ? `Saved "${filename}" to the chosen folder`
          : `Đã lưu "${filename}" vào thư mục đã chọn`
      );
    return;
  }

  showToast(
    "warning",
    isEn
      ? "Folder access has expired. Click the folder icon in the menu bar to grant it again."
      : "Quyền truy cập thư mục đã hết hạn. Bấm biểu tượng thư mục trên thanh menu để cấp lại quyền."
  );
  downloadBlob(blob, filename);
}
