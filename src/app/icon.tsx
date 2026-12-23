import { renderAppIcon } from "@/lib/appIcon";

export const runtime = "nodejs";
export const size = { width: 48, height: 48 };
export const contentType = "image/png";

export default function Icon() {
  return renderAppIcon(size.width);
}
