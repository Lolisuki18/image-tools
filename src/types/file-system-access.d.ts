// TypeScript's bundled lib.dom.d.ts has most of the File System Access API
// (FileSystemDirectoryHandle.getFileHandle, FileSystemFileHandle.createWritable,
// FileSystemWritableFileStream...) but is still missing the permission methods
// and the `showDirectoryPicker` entry point — augment them here instead of
// pulling in a new @types dependency for a handful of declarations.

type FileSystemPermissionMode = "read" | "readwrite";

interface FileSystemHandlePermissionDescriptor {
  mode?: FileSystemPermissionMode;
}

interface FileSystemHandle {
  queryPermission(descriptor?: FileSystemHandlePermissionDescriptor): Promise<PermissionState>;
  requestPermission(descriptor?: FileSystemHandlePermissionDescriptor): Promise<PermissionState>;
}

interface DirectoryPickerOptions {
  id?: string;
  mode?: FileSystemPermissionMode;
  startIn?: FileSystemHandle | string;
}

interface Window {
  showDirectoryPicker(options?: DirectoryPickerOptions): Promise<FileSystemDirectoryHandle>;
}
