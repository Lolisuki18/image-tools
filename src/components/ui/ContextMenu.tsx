"use client";

import { useEffect, useRef, useState } from "react";
import type { LucideIcon } from "lucide-react";

export type ContextMenuItem = {
  label: string;
  icon: LucideIcon;
  onClick: () => void;
  danger?: boolean;
};

type ContextMenuProps = {
  position: { x: number; y: number };
  items: ContextMenuItem[];
  onClose: () => void;
};

/** Menu chuột phải tùy chỉnh (glassmorphism) thay cho menu mặc định của trình
 * duyệt trên ảnh kết quả — tự kẹp trong viewport, đóng khi click ra ngoài,
 * cuộn trang hoặc nhấn Escape. */
export default function ContextMenu({ position, items, onClose }: ContextMenuProps) {
  const menuRef = useRef<HTMLDivElement>(null);
  const [adjusted, setAdjusted] = useState(position);

  useEffect(() => {
    const menu = menuRef.current;
    if (!menu) return;
    const rect = menu.getBoundingClientRect();
    const maxX = window.innerWidth - rect.width - 8;
    const maxY = window.innerHeight - rect.height - 8;
    setAdjusted({
      x: Math.min(position.x, Math.max(8, maxX)),
      y: Math.min(position.y, Math.max(8, maxY)),
    });
  }, [position]);

  useEffect(() => {
    const handlePointerDown = (e: PointerEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) onClose();
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    // capture:true để bắt được cả cuộn bên trong container con (vd danh sách ảnh dài)
    window.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("scroll", onClose, true);
    return () => {
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("scroll", onClose, true);
    };
  }, [onClose]);

  return (
    <div
      ref={menuRef}
      role="menu"
      style={{ left: adjusted.x, top: adjusted.y }}
      className="fixed z-[110] min-w-[180px] overflow-hidden rounded-xl border border-white/40 bg-white/85 py-1.5 shadow-2xl backdrop-blur-xl ring-1 ring-slate-900/5 animate-in fade-in-50 zoom-in-95 duration-100 dark:border-white/10 dark:bg-slate-900/85 dark:ring-white/10"
    >
      {items.map((item) => (
        <button
          key={item.label}
          type="button"
          role="menuitem"
          onClick={() => {
            item.onClick();
            onClose();
          }}
          className={`flex w-full items-center gap-2.5 px-3.5 py-2 text-left text-xs font-medium transition-colors ${
            item.danger
              ? "text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40"
              : "text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
          }`}
        >
          <item.icon size={14} />
          {item.label}
        </button>
      ))}
    </div>
  );
}
