"use client";

import { Volume2, VolumeX } from "lucide-react";
import Tooltip from "@/components/ui/Tooltip";
import { useAudioEnabled, toggleAudioEnabled } from "@/lib/sound";

/** Bật/tắt âm thanh phản hồi cực nhẹ (hoàn tất batch, kéo slider...) — mặc
 * định tắt, người dùng tự bật nếu thích. */
export default function SoundToggle() {
  const enabled = useAudioEnabled();

  return (
    <Tooltip label={enabled ? "Tắt âm thanh phản hồi" : "Bật âm thanh phản hồi"}>
      <button
        type="button"
        onClick={() => toggleAudioEnabled()}
        aria-pressed={enabled}
        aria-label={enabled ? "Tắt âm thanh phản hồi" : "Bật âm thanh phản hồi"}
        className="group relative flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200/80 bg-white/80 text-slate-600 shadow-2xs backdrop-blur-sm transition-all duration-200 hover:border-slate-300 hover:bg-slate-100 hover:text-slate-900 dark:border-slate-800 dark:bg-slate-900/80 dark:text-slate-300 dark:hover:border-slate-700 dark:hover:bg-slate-800 dark:hover:text-white"
      >
        {enabled ? <Volume2 size={16} className="text-primary" /> : <VolumeX size={16} />}
      </button>
    </Tooltip>
  );
}
