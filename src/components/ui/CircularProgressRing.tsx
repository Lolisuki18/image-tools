/** Vòng tròn SVG xoay bao quanh thumbnail vuông (kiểu vòng story Instagram) —
 * đặt trong 1 wrapper `relative` KHÔNG có overflow-hidden (khác với div chứa
 * <img> bên trong, vốn cần overflow-hidden để bo góc ảnh), vì vòng tròn cố
 * tình vẽ tràn ra ngoài rìa thumbnail vài pixel. */
export default function CircularProgressRing() {
  return (
    <svg
      aria-hidden
      className="pointer-events-none absolute -inset-1.5 h-[calc(100%+12px)] w-[calc(100%+12px)] animate-spin text-primary dark:text-blue-400"
      viewBox="0 0 40 40"
      fill="none"
    >
      <circle cx="20" cy="20" r="17" stroke="currentColor" strokeOpacity="0.15" strokeWidth="3" />
      <circle
        cx="20"
        cy="20"
        r="17"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        strokeDasharray="32 75"
      />
    </svg>
  );
}
