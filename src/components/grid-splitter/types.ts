export type GridPresetId = "1x3" | "3x1" | "2x2" | "3x3";

export type GridLayout = { cols: number; rows: number; labelVi: string; labelEn: string };

export const GRID_LAYOUTS: Record<GridPresetId, GridLayout> = {
  "1x3": { cols: 1, rows: 3, labelVi: "1×3 (dọc)", labelEn: "1×3 (vertical)" },
  "3x1": { cols: 3, rows: 1, labelVi: "3×1 (ngang)", labelEn: "3×1 (horizontal)" },
  "2x2": { cols: 2, rows: 2, labelVi: "2×2", labelEn: "2×2" },
  "3x3": { cols: 3, rows: 3, labelVi: "3×3", labelEn: "3×3" },
};
