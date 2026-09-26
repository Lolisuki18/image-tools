export type GridPresetId = "1x3" | "3x1" | "2x2" | "3x3";

export type GridLayout = { cols: number; rows: number; label: string };

export const GRID_LAYOUTS: Record<GridPresetId, GridLayout> = {
  "1x3": { cols: 1, rows: 3, label: "1×3 (dọc)" },
  "3x1": { cols: 3, rows: 1, label: "3×1 (ngang)" },
  "2x2": { cols: 2, rows: 2, label: "2×2" },
  "3x3": { cols: 3, rows: 3, label: "3×3" },
};
