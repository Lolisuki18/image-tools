import type { PointerEvent as ReactPointerEvent } from "react";

/** Theo dõi thao tác kéo từ pointerdown tới khi thả; độ lệch tính theo tỉ lệ của `container`. */
export function dragWithin(
  event: ReactPointerEvent<HTMLElement>,
  container: HTMLElement,
  onMove: (dx: number, dy: number) => void
) {
  const { currentTarget: target, clientX, clientY, pointerId } = event;
  const { width, height } = container.getBoundingClientRect();
  target.setPointerCapture(pointerId);
  const move = (e: PointerEvent) =>
    onMove((e.clientX - clientX) / width, (e.clientY - clientY) / height);
  const end = () => {
    target.removeEventListener("pointermove", move);
    target.removeEventListener("pointerup", end);
    target.removeEventListener("pointercancel", end);
  };
  target.addEventListener("pointermove", move);
  target.addEventListener("pointerup", end);
  target.addEventListener("pointercancel", end);
}
