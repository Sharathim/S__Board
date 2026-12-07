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
 * Thick-walled 3D-molded charcoal remote lying cleanly on the oak tabletop
 * with raised tactile dome keypad, glowing emerald OK, and realistic wood shadow.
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
      {/* Grounding Tabletop Drop Shadow */}
      <div
        aria-hidden="true"
        className="absolute -bottom-3 -left-3 right-0 h-9 rounded-full opacity-85 blur-[6px]"
        style={{
          background:
            "radial-gradient(ellipse, rgba(16, 7, 1, 0.94) 0%, rgba(28, 12, 2, 0.45) 55%, transparent 76%)",
        }}
      />

      {/* 3D Thick-Extruded Remote Body */}
      <div
        className="relative w-[136px] rounded-[26px] px-3 py-2.5 text-white transition-transform duration-300 hover:-translate-y-0.5"
        style={{
          transform: "perspective(480px) rotateX(46deg) rotateZ(-30deg)",
          background:
            "linear-gradient(155deg, #4E5360 0%, #2D3039 42%, #191B20 100%)",
          boxShadow:
            "-2px 5px 0 #1B1C22, -4px 10px 0 #121317, -6px 15px 0 #090A0D, -10px 22px 28px rgba(14, 7, 2, 0.8), inset 0 2px 2px rgba(255,255,255,0.36)",
          border: "1px solid rgba(255,255,255,0.16)",
        }}
      >
        {/* Top Row: Red Power + Auto Play */}
        <div className="flex items-center justify-between mb-1.5 px-0.5">
          <button
            type="button"
            onClick={() => fire("power", onTogglePower)}
            aria-label={isPoweredOn ? "Power Off TV" : "Power On TV"}
            title={isPoweredOn ? "Standby (P)" : "Power On (P)"}
            className={`w-6 h-6 rounded-full flex items-center justify-center transition-all active:translate-y-0.5 ${
              isPoweredOn
                ? "bg-gradient-to-b from-rose-400 via-rose-500 to-rose-700 text-white shadow-[0_2px_0_#4C0519,inset_0_1px_1px_rgba(255,255,255,0.5)]"
                : "bg-gradient-to-b from-emerald-400 to-emerald-600 text-slate-950 shadow-[0_2px_0_#14532D]"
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
                ? "bg-emerald-500/30 border-emerald-400/60 text-emerald-200"
                : "bg-white/10 border-white/15 text-stone-200 hover:bg-white/15"
            }`}
          >
            {isAutoPlaying ? <Pause className="w-2 h-2" /> : <Play className="w-2 h-2" />}
            AUTO
          </button>
        </div>

        {/* Sculpted D-Pad Ring + Illuminated Green OK */}
        <div className="relative w-[96px] h-[82px] mx-auto rounded-full bg-[#191B20] border border-white/[0.12] shadow-[inset_0_3px_8px_rgba(0,0,0,0.9),0_1px_0_rgba(255,255,255,0.1)] grid grid-cols-3 grid-rows-3 place-items-center p-1">
          <button
            type="button"
            onClick={() => fire("up", onPrevChannel)}
            aria-label="Previous channel"
            title="Previous Channel (↑)"
            className={`col-start-2 row-start-1 px-1.5 py-0.5 rounded-full bg-[#323640] shadow-[0_2px_0_#0D0E12] flex items-center justify-center text-white hover:bg-[#3F4452] active:scale-90 transition-all ${
              pressedKey === "up" ? "bg-emerald-500/40 scale-90" : ""
            }`}
          >
            <ChevronUp className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() => fire("left", onPrevSlide)}
            aria-label="Previous announcement"
            title="Previous Announcement (←)"
            className={`col-start-1 row-start-2 w-6 h-6 rounded-full bg-[#323640] shadow-[0_2px_0_#0D0E12] flex items-center justify-center text-white hover:bg-[#3F4452] active:scale-90 transition-all ${
              pressedKey === "left" ? "bg-emerald-500/40 scale-90" : ""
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
                "radial-gradient(circle at 35% 28%, #86EFAC 0%, #22C55E 62%, #15803D 100%)",
              boxShadow:
                "0 0 14px rgba(74, 222, 128, 0.72), 0 2.5px 0 #14532D, inset 0 1px 1px rgba(255,255,255,0.5)",
            }}
          >
            OK
          </button>

          <button
            type="button"
            onClick={() => fire("right", onNextSlide)}
            aria-label="Next announcement"
            title="Next Announcement (→)"
            className={`col-start-3 row-start-2 w-6 h-6 rounded-full bg-[#323640] shadow-[0_2px_0_#0D0E12] flex items-center justify-center text-white hover:bg-[#3F4452] active:scale-90 transition-all ${
              pressedKey === "right" ? "bg-emerald-500/40 scale-90" : ""
            }`}
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() => fire("down", onNextChannel)}
            aria-label="Next channel"
            title="Next Channel (↓)"
            className={`col-start-2 row-start-3 px-1.5 py-0.5 rounded-full bg-[#323640] shadow-[0_2px_0_#0D0E12] flex items-center justify-center text-white hover:bg-[#3F4452] active:scale-90 transition-all ${
              pressedKey === "down" ? "bg-emerald-500/40 scale-90" : ""
            }`}
          >
            <ChevronDown className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Lower Tactile Keypad Cluster */}
        <div className="grid grid-cols-2 gap-1.5 mt-1.5 px-1">
          <button
            type="button"
            onClick={() => fire("down", onNextChannel)}
            aria-label="Channel plus"
            className="py-1 rounded-lg bg-[#2F323C] hover:bg-[#3D414E] text-[8.5px] font-bold text-stone-200 border border-white/10 shadow-[0_2px_0_#0D0E12] active:translate-y-0.5"
          >
            CH +
          </button>
          <button
            type="button"
            onClick={() => fire("up", onPrevChannel)}
            aria-label="Channel minus"
            className="py-1 rounded-lg bg-[#2F323C] hover:bg-[#3D414E] text-[8.5px] font-bold text-stone-200 border border-white/10 shadow-[0_2px_0_#0D0E12] active:translate-y-0.5"
          >
            CH -
          </button>
        </div>

        {/* Hive Palm Emblem */}
        <div className="flex items-center justify-center mt-1.5 pt-1 border-t border-white/[0.08]">
          <RemoteHiveMark className="w-4 h-4" />
        </div>
      </div>
    </div>
  );
}
