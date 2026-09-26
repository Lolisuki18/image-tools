export type PaletteStatus = "idle" | "processing" | "done" | "error";

export type PaletteSwatch = {
  id: string;
  hex: string;
  rgb: { r: number; g: number; b: number };
  textColor: string;
};
