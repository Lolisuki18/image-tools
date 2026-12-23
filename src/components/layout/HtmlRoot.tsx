"use client";

import { useLocale } from "@/hooks/useLocale";

/** Thẻ `<html>` lấy ngôn ngữ từ URL, nên HTML tĩnh của /en đã có sẵn lang="en". */
export default function HtmlRoot({
  className,
  children,
}: {
  className: string;
  children: React.ReactNode;
}) {
  return (
    <html lang={useLocale()} suppressHydrationWarning className={className}>
      {children}
    </html>
  );
}
