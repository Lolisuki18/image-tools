import { renderAppIcon } from "@/lib/appIcon";

export const runtime = "nodejs";

export function GET() {
  return renderAppIcon(192);
}
