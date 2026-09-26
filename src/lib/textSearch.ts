export function normalizeVietnamese(str: string): string {
  return str
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/g, "d")
    .trim();
}

/** Dùng chung bởi ToolDirectory (trang chủ) và CommandPalette (Ctrl/Cmd+K) để
 * đảm bảo 2 nơi tìm kiếm luôn khớp cùng 1 cách. */
export function toolMatchesQuery(
  tool: { name: string; shortDescription: string; slug: string },
  query: string
): boolean {
  const normQuery = normalizeVietnamese(query);
  if (!normQuery) return true;

  const normName = normalizeVietnamese(tool.name);
  const normDesc = normalizeVietnamese(tool.shortDescription);
  const normSlug = normalizeVietnamese(tool.slug);

  return (
    normName.includes(normQuery) ||
    normDesc.includes(normQuery) ||
    normSlug.includes(normQuery)
  );
}
