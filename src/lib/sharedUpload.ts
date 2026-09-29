import { idbGet, idbDelete, STORE_SHARED_UPLOADS } from "@/lib/idb";

const SHARED_UPLOAD_KEY = "latest";

export async function consumeSharedUpload(): Promise<File | null> {
  const record = await idbGet<{ file: File }>(
    STORE_SHARED_UPLOADS,
    SHARED_UPLOAD_KEY
  ).catch(() => undefined);
  if (!record?.file) return null;
  await idbDelete(STORE_SHARED_UPLOADS, SHARED_UPLOAD_KEY).catch(() => undefined);
  return record.file;
}
