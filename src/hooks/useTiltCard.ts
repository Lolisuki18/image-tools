"use client";

import { useEffect, useRef } from "react";

const MAX_TILT_DEG = 8;

/** Hiệu ứng nghiêng 3D + glare cầu vồng theo chuột cho ToolCard (Phase 15.1).
 * Ghi thẳng vào inline style qua ref trên mỗi lần mousemove — KHÔNG dùng
 * setState — để tránh re-render toàn bộ lưới tool theo từng pixel chuột di
 * chuyển. Chỉ kích hoạt trên desktop có chuột thật; bỏ qua hoàn toàn trên
 * touch/coarse-pointer và khi prefers-reduced-motion. */
export function useTiltCard<T extends HTMLElement>() {
  const cardRef = useRef<T>(null);
  const glareRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const card = cardRef.current;
    if (!card) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const hasFinePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (reduceMotion || !hasFinePointer) return;

    const handleMouseMove = (e: MouseEvent) => {
      const rect = card.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width;
      const py = (e.clientY - rect.top) / rect.height;

      const rotateY = (px - 0.5) * MAX_TILT_DEG * 2;
      const rotateX = (0.5 - py) * MAX_TILT_DEG * 2;

      // translateY(-6px) tương đương hover:-translate-y-1.5 (Tailwind) —
      // inline style ghi đè hoàn toàn class :hover nên phải giữ lại thủ công.
      card.style.transform = `perspective(800px) translateY(-6px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;

      const glare = glareRef.current;
      if (glare) {
        glare.style.setProperty("--glare-x", `${px * 100}%`);
        glare.style.setProperty("--glare-y", `${py * 100}%`);
      }
    };

    const handleMouseEnter = () => {
      card.style.transition = "transform 0.05s linear";
    };

    const handleMouseLeave = () => {
      card.style.transition = "transform 0.4s cubic-bezier(0.22, 1, 0.36, 1)";
      card.style.transform = "";
    };

    card.addEventListener("mousemove", handleMouseMove);
    card.addEventListener("mouseenter", handleMouseEnter);
    card.addEventListener("mouseleave", handleMouseLeave);

    return () => {
      card.removeEventListener("mousemove", handleMouseMove);
      card.removeEventListener("mouseenter", handleMouseEnter);
      card.removeEventListener("mouseleave", handleMouseLeave);
    };
  }, []);

  return { cardRef, glareRef };
}
