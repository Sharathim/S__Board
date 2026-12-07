import { useState } from "react";
import {
  Power,
  ChevronUp,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Play,
  Pause,
} from "lucide-react";

function RemoteHiveMark({ className = "w-4 h-4" }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <polygon
        points="12,2 21,7 21,17 12,22 3,17 3,7"
        fill="#1E2024"
        stroke="#F59E0B"
        strokeWidth="2"
      />
      <polygon points="12,6.5 17,9.5 17,14.5 12,17.5 7,14.5 7,9.5" fill="#F97316" />
    </svg>
  );
}

/**
 * Foreshortened 3D angled charcoal remote resting flat on the foreground oak desk
 * cleanly below the TV (zero overlap with TV channel buttons or rotary knob).
 */
export default function HiveTvRemote({
  isPoweredOn = true,
  isAutoPlaying = false,
  onTogglePower,
  onPrevSlide,
  onNextSlide,
  onPrevChannel,
  onNextChannel,
  onOpenDetail,
  onToggleAutoPlay,
}) {
  const [pressedKey, setPressedKey] = useState(null);

  const fire = (key, callback) => {
    setPressedKey(key);
    callback?.();
    setTimeout(() => setPressedKey(null), 160);
  };

  return (
    <div className="relative select-none">
      {/* Grounding Contact Shadow on Oak Desk */}
      <div
        aria-hidden="true"
        className="absolute -bottom-1.5 inset-x-0 h-6 rounded-full opacity-75 blur-[3px]"
        style={{
          background: "radial-gradient(ellipse, rgba(16, 7, 1, 0.9) 0%, transparent 72%)",
        }}
      />

      {/* Foreshortened 3D Angled Remote Body */}
      <div
        className="relative w-[136px] rounded-[24px] px-3 py-2.5 text-white transition-transform duration-300 hover:-translate-y-0.5"
        style={{
          transform: "perspective(360px) rotateX(40deg) rotateZ(-26deg)",
          background:
            "linear-gradient(155deg, #40444E 0%, #24262D 45%, #121317 100%)",
          boxShadow:
            "10px 16px 24px rgba(14, 7, 2, 0.72), 0 8px 0 #0B0C0F, inset 0 1px 1.5px rgba(255,255,255,0.28)",
          border: "1px solid rgba(255,255,255,0.12)",
        }}
      >
        {/* Top Row: Red Power + Auto Pill */}
        <div className="flex items-center justify-between mb-1.5 px-0.5">
          <button
            type="button"
            onClick={() => fire("power", onTogglePower)}
            aria-label={isPoweredOn ? "Power Off TV" : "Power On TV"}
            title={isPoweredOn ? "Standby (P)" : "Power On (P)"}
            className={`w-6 h-6 rounded-full flex items-center justify-center transition-all shadow-[0_2px_0_#4C0519] active:translate-y-0.5 ${
              isPoweredOn
                ? "bg-gradient-to-b from-rose-500 to-rose-700 text-white"
                : "bg-gradient-to-b from-emerald-400 to-emerald-600 text-slate-950"
            }`}
          >
            <Power className="w-3 h-3" />
          </button>

          <button
            type="button"
            onClick={() => fire("auto", onToggleAutoPlay)}
            aria-label={isAutoPlaying ? "Pause auto slide" : "Start auto slide"}
            title={isAutoPlaying ? "Pause Auto-Play" : "Auto-Play Slides"}
            className={`px-2 py-0.5 rounded-full text-[8px] font-bold flex items-center gap-1 border transition-all active:translate-y-0.5 ${
              isAutoPlaying
                ? "bg-emerald-500/25 border-emerald-400/60 text-emerald-300"
                : "bg-white/5 border-white/10 text-stone-300 hover:bg-white/10"
            }`}
          >
            {isAutoPlaying ? <Pause className="w-2 h-2" /> : <Play className="w-2 h-2" />}
            AUTO
          </button>
        </div>

        {/* 4-Way D-Pad + Green OK */}
        <div className="relative w-[92px] h-[84px] mx-auto rounded-full bg-[#17191E] border border-white/[0.08] shadow-[inset_0_3px_8px_rgba(0,0,0,0.88)] grid grid-cols-3 grid-rows-3 place-items-center p-1">
          <button
            type="button"
            onClick={() => fire("up", onPrevChannel)}
            aria-label="Previous channel"
            title="Previous Channel (↑)"
            className={`col-start-2 row-start-1 w-6 h-6 rounded-lg flex items-center justify-center text-stone-200 hover:text-white hover:bg-white/10 active:scale-90 transition-all ${
              pressedKey === "up" ? "bg-emerald-500/30 text-emerald-300 scale-90" : ""
            }`}
          >
            <ChevronUp className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() => fire("left", onPrevSlide)}
            aria-label="Previous announcement"
            title="Previous Announcement (←)"
            className={`col-start-1 row-start-2 w-6 h-6 rounded-lg flex items-center justify-center text-stone-200 hover:text-white hover:bg-white/10 active:scale-90 transition-all ${
              pressedKey === "left" ? "bg-emerald-500/30 text-emerald-300 scale-90" : ""
            }`}
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() => fire("ok", onOpenDetail)}
            aria-label="OK — Open announcement details"
            title="Open Details (Enter)"
            className={`col-start-2 row-start-2 w-9 h-7 rounded-full flex items-center justify-center font-black text-[10px] text-white transition-all active:scale-90 ${
              pressedKey === "ok" ? "scale-90 brightness-110" : ""
            }`}
            style={{
              background:
                "radial-gradient(circle at 35% 30%, #86EFAC 0%, #22C55E 65%, #15803D 100%)",
              boxShadow:
                "0 0 12px rgba(74, 222, 128, 0.65), 0 2px 0 #14532D",
            }}
          >
            OK
          </button>

          <button
            type="button"
            onClick={() => fire("right", onNextSlide)}
            aria-label="Next announcement"
            title="Next Announcement (→)"
            className={`col-start-3 row-start-2 w-6 h-6 rounded-lg flex items-center justify-center text-stone-200 hover:text-white hover:bg-white/10 active:scale-90 transition-all ${
              pressedKey === "right" ? "bg-emerald-500/30 text-emerald-300 scale-90" : ""
            }`}
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() => fire("down", onNextChannel)}
            aria-label="Next channel"
            title="Next Channel (↓)"
            className={`col-start-2 row-start-3 w-6 h-6 rounded-lg flex items-center justify-center text-stone-200 hover:text-white hover:bg-white/10 active:scale-90 transition-all ${
              pressedKey === "down" ? "bg-emerald-500/30 text-emerald-300 scale-90" : ""
            }`}
          >
            <ChevronDown className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Lower Channel Keys + Hive Emblem */}
        <div className="flex items-center justify-between gap-1.5 mt-1.5 px-1">
          <button
            type="button"
            onClick={() => fire("down", onNextChannel)}
            aria-label="Channel plus"
            className="flex-1 py-0.5 rounded-md bg-[#2F323A] hover:bg-[#3C404A] text-[8.5px] font-bold text-stone-200 border border-white/10 shadow-[0_2px_0_#0E0F12] active:translate-y-0.5"
          >
            CH +
          </button>
          <button
            type="button"
            onClick={() => fire("up", onPrevChannel)}
            aria-label="Channel minus"
            className="flex-1 py-0.5 rounded-md bg-[#2F323A] hover:bg-[#3C404A] text-[8.5px] font-bold text-stone-200 border border-white/10 shadow-[0_2px_0_#0E0F12] active:translate-y-0.5"
          >
            CH -
          </button>
        </div>

        <div className="flex items-center justify-center mt-1.5 pt-1 border-t border-white/[0.06]">
          <RemoteHiveMark className="w-3.5 h-3.5" />
        </div>
      </div>
    </div>
  );
}
