"use client";

import { useSyncExternalStore } from "react";
import { idbGet, idbSet, idbDelete, STORE_FS_HANDLES } from "@/lib/idb";

export type SaveFolderStatus =
  | { kind: "unsupported" }
  | { kind: "not-connected" }
  | { kind: "connected"; folderName: string }
  | { kind: "permission-lapsed"; folderName: string };

const HANDLE_KEY = "folder";

const UNSUPPORTED_STATUS: SaveFolderStatus = { kind: "unsupported" };

let status: SaveFolderStatus = UNSUPPORTED_STATUS;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((listener) => listener());
}

function setStatus(next: SaveFolderStatus) {
  status = next;
  emit();
}

export function isFileSystemAccessSupported(): boolean {
  return typeof window !== "undefined" && "showDirectoryPicker" in window;
}

async function getStoredHandle(): Promise<FileSystemDirectoryHandle | undefined> {
  return idbGet<FileSystemDirectoryHandle>(STORE_FS_HANDLES, HANDLE_KEY);
}

async function restoreStatus() {
  if (!isFileSystemAccessSupported()) {
    setStatus({ kind: "unsupported" });
    return;
  }
  const handle = await getStoredHandle().catch(() => undefined);
  if (!handle) {
    setStatus({ kind: "not-connected" });
    return;
  }
  const permission = await handle
    .queryPermission({ mode: "readwrite" })
    .catch(() => "denied");
  setStatus(
    permission === "granted"
      ? { kind: "connected", folderName: handle.name }
      : { kind: "permission-lapsed", folderName: handle.name }
  );
}

if (typeof window !== "undefined") {
  void restoreStatus();
}

export async function connectSaveFolder(): Promise<boolean> {
  if (!isFileSystemAccessSupported()) return false;
  try {
    const handle = await window.showDirectoryPicker({ mode: "readwrite" });
    const permission = await handle.requestPermission({ mode: "readwrite" });
    if (permission !== "granted") return false;
    await idbSet(STORE_FS_HANDLES, HANDLE_KEY, handle);
    setStatus({ kind: "connected", folderName: handle.name });
    return true;
  } catch {
    return false;
  }
}

export async function reconnectSaveFolder(): Promise<boolean> {
  const handle = await getStoredHandle().catch(() => undefined);
  if (!handle) return false;
  try {
    const permission = await handle.requestPermission({ mode: "readwrite" });
    if (permission !== "granted") return false;
    setStatus({ kind: "connected", folderName: handle.name });
    return true;
  } catch {
    return false;
  }
}

export function disconnectSaveFolder(): void {
  void idbDelete(STORE_FS_HANDLES, HANDLE_KEY);
  setStatus({ kind: "not-connected" });
}

export async function saveBlobToFolder(blob: Blob, filename: string): Promise<boolean> {
  const handle = await getStoredHandle().catch(() => undefined);
  if (!handle) return false;
  const permission = await handle
    .queryPermission({ mode: "readwrite" })
    .catch(() => "denied");
  if (permission !== "granted") {
    setStatus({ kind: "permission-lapsed", folderName: handle.name });
    return false;
  }
  try {
    const fileHandle = await handle.getFileHandle(filename, { create: true });
    const writable = await fileHandle.createWritable();
    await writable.write(blob);
    await writable.close();
    return true;
  } catch {
    return false;
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot() {
  return status;
}

function getServerSnapshot(): SaveFolderStatus {
  return UNSUPPORTED_STATUS;
}

export function useSaveFolderStatus(): SaveFolderStatus {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
