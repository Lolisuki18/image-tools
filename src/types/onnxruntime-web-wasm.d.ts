// onnxruntime-web's package.json "exports" map declares a "types" condition
// only implicitly via its root types.d.ts, which itself isn't wired into the
// exports map's typesVersions — so TypeScript can't resolve types for
// "onnxruntime-web" or its "/wasm" subpath (the smaller CPU-only bundle we
// import at runtime in src/lib/ai/migan.ts) even though the real .d.ts
// content exists in node_modules/onnxruntime-web/types.d.ts. Mirror that
// same file's declarations here so both module specifiers resolve.
declare module "onnxruntime-web" {
  export * from "onnxruntime-common";
}
declare module "onnxruntime-web/wasm" {
  export * from "onnxruntime-web";
}
