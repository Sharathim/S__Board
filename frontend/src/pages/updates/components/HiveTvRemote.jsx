import { useState } from "react";
import {
  Power,
  ChevronUp,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Play,
  Pause,
  Tv,
} from "lucide-react";
import { Logo } from "../../../components/ui/Logo";

/**
 * Interactive retro 3D-styled remote controller + sticky note hint.
 * Desktop renders angled on the wooden desk; Mobile renders cleanly below the TV.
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
  compact = false,
}) {
  const [pressedKey, setPressedKey] = useState(null);
  const [irFlash, setIrFlash] = useState(false);

  const fire = (key, callback) => {
    setPressedKey(key);
    setIrFlash(true);
    callback?.();
    setTimeout(() => setPressedKey(null), 160);
    setTimeout(() => setIrFlash(false), 260);
  };

  if (compact) {
    // ── Mobile Touch-Friendly Sleek Remote Deck ──
    return (
      <div className="w-full rounded-3xl p-3.5 bg-gradient-to-b from-[#2E3138] via-[#22242A] to-[#17181C] border border-white/10 shadow-[0_14px_28px_-8px_rgba(0,0,0,0.55)] text-white">
        <div className="flex items-center justify-between gap-2 mb-2.5 px-1">
          <div className="flex items-center gap-2">
            <Logo variant="icon" className="w-4 h-4" />
            <span className="text-[11px] font-extrabold tracking-wider uppercase text-white/80">
              Hive Remote
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => fire("auto", onToggleAutoPlay)}
              aria-label={isAutoPlaying ? "Pause slideshow" : "Auto-play slides"}
              className={`min-h-[36px] px-2.5 rounded-full text-[10px] font-bold flex items-center gap-1 border transition-all active:scale-95 ${
                isAutoPlaying
                  ? "bg-emerald-500/20 border-emerald-400/50 text-emerald-300"
                  : "bg-white/5 border-white/10 text-white/70"
              }`}
            >
              {isAutoPlaying ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
              {isAutoPlaying ? "Auto" : "Auto"}
            </button>
            <button
              type="button"
              onClick={() => fire("power", onTogglePower)}
              aria-label={isPoweredOn ? "Turn TV off" : "Turn TV on"}
              className={`w-9 h-9 rounded-full flex items-center justify-center border transition-all active:scale-90 ${
                isPoweredOn
                  ? "bg-rose-600 border-rose-400/60 text-white shadow-[0_0_12px_rgba(225,29,72,0.5)]"
                  : "bg-emerald-600 border-emerald-400/60 text-white shadow-[0_0_12px_rgba(16,185,129,0.5)]"
              }`}
            >
              <Power className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Ergonomic Touch D-Pad + Channel Controls */}
        <div className="grid grid-cols-5 gap-2 items-center">
          <button
            type="button"
            onClick={() => fire("left", onPrevSlide)}
            aria-label="Previous announcement"
            className={`min-h-[46px] rounded-2xl bg-[#383B43] hover:bg-[#454952] border border-white/10 flex items-center justify-center shadow-[0_4px_0_#101114] active:translate-y-0.5 transition-all ${
              pressedKey === "left" ? "translate-y-0.5 bg-emerald-500/25" : ""
            }`}
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={() => fire("up", onPrevChannel)}
            aria-label="Previous channel"
            className={`min-h-[46px] rounded-2xl bg-[#383B43] hover:bg-[#454952] border border-white/10 flex flex-col items-center justify-center shadow-[0_4px_0_#101114] active:translate-y-0.5 transition-all ${
              pressedKey === "up" ? "translate-y-0.5 bg-emerald-500/25" : ""
            }`}
          >
            <ChevronUp className="w-4 h-4" />
            <span className="text-[9px] font-bold text-white/60 leading-none">CH-</span>
          </button>

          <button
            type="button"
            onClick={() => fire("ok", onOpenDetail)}
            aria-label="Open selected announcement details"
            className={`min-h-[50px] rounded-2xl bg-gradient-to-b from-[#4ADE80] to-[#16A34A] text-slate-950 font-black text-sm border border-emerald-200/70 shadow-[0_4px_0_#14532D,0_0_16px_rgba(74,222,128,0.4)] active:translate-y-0.5 transition-all ${
              pressedKey === "ok" ? "translate-y-0.5 scale-95" : ""
            }`}
          >
            OK
          </button>

          <button
            type="button"
            onClick={() => fire("down", onNextChannel)}
            aria-label="Next channel"
            className={`min-h-[46px] rounded-2xl bg-[#383B43] hover:bg-[#454952] border border-white/10 flex flex-col items-center justify-center shadow-[0_4px_0_#101114] active:translate-y-0.5 transition-all ${
              pressedKey === "down" ? "translate-y-0.5 bg-emerald-500/25" : ""
            }`}
          >
            <ChevronDown className="w-4 h-4" />
            <span className="text-[9px] font-bold text-white/60 leading-none">CH+</span>
          </button>

          <button
            type="button"
            onClick={() => fire("right", onNextSlide)}
            aria-label="Next announcement"
            className={`min-h-[46px] rounded-2xl bg-[#383B43] hover:bg-[#454952] border border-white/10 flex items-center justify-center shadow-[0_4px_0_#101114] active:translate-y-0.5 transition-all ${
              pressedKey === "right" ? "translate-y-0.5 bg-emerald-500/25" : ""
            }`}
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    );
  }

  // ── Desktop Desk-Mounted 3D Remote + Sticky Note ──
  return (
    <div className="relative flex items-end justify-end gap-4 sm:gap-5 select-none">
      {/* Remote Control Body */}
      <div className="relative">
        {/* Green IR Signal Arcs flashing toward TV */}
        <svg
          aria-hidden="true"
          viewBox="0 0 48 36"
          className={`pointer-events-none absolute -top-5 -left-5 w-11 h-9 transition-opacity duration-200 ${
            irFlash ? "opacity-100 scale-110" : "opacity-35"
          }`}
        >
          <path
            d="M 18 28 Q 10 18, 22 10"
            fill="none"
            stroke="#4ADE80"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <path
            d="M 12 31 Q 2 16, 17 5"
            fill="none"
            stroke="#86EFAC"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>

        <div
          className="relative w-[132px] rounded-[24px] p-3 text-white transition-transform duration-300 hover:-translate-y-0.5"
          style={{
            transform: "perspective(420px) rotateX(12deg) rotateZ(-8deg)",
            background:
              "linear-gradient(155deg, #3B3E47 0%, #24262C 45%, #15161A 100%)",
            boxShadow:
              "10px 18px 28px rgba(14, 7, 2, 0.72), 0 4px 0 #0D0E11, inset 0 1px 1px rgba(255,255,255,0.22)",
            border: "1px solid rgba(255,255,255,0.1)",
          }}
        >
          {/* Top Row: Power + AutoPlay */}
          <div className="flex items-center justify-between mb-2.5 px-0.5">
            <button
              type="button"
              onClick={() => fire("power", onTogglePower)}
              aria-label={isPoweredOn ? "Power Off TV" : "Power On TV"}
              title={isPoweredOn ? "Standby (P)" : "Power On (P)"}
              className={`w-7 h-7 rounded-full flex items-center justify-center transition-all shadow-[0_2px_0_#4C0519] active:translate-y-0.5 ${
                isPoweredOn
                  ? "bg-gradient-to-b from-rose-500 to-rose-700 text-white"
                  : "bg-gradient-to-b from-emerald-400 to-emerald-600 text-slate-950"
              }`}
            >
              <Power className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={() => fire("auto", onToggleAutoPlay)}
              aria-label={isAutoPlaying ? "Pause auto slide" : "Start auto slide"}
              title={isAutoPlaying ? "Pause Auto-Play" : "Auto-Play Slides"}
              className={`px-2 py-1 rounded-full text-[9px] font-bold flex items-center gap-1 border transition-all active:translate-y-0.5 ${
                isAutoPlaying
                  ? "bg-emerald-500/25 border-emerald-400/60 text-emerald-300"
                  : "bg-white/5 border-white/10 text-stone-300 hover:bg-white/10"
              }`}
            >
              {isAutoPlaying ? (
                <Pause className="w-2.5 h-2.5" />
              ) : (
                <Play className="w-2.5 h-2.5" />
              )}
              AUTO
            </button>
          </div>

          {/* 4-Way D-Pad + Green OK */}
          <div className="relative w-[104px] h-[104px] mx-auto rounded-full bg-[#191B20] border border-white/[0.07] shadow-[inset_0_3px_8px_rgba(0,0,0,0.85)] grid grid-cols-3 grid-rows-3 place-items-center p-1">
            {/* UP: Prev Channel */}
            <button
              type="button"
              onClick={() => fire("up", onPrevChannel)}
              aria-label="Previous channel"
              title="Previous Channel (↑)"
              className={`col-start-2 row-start-1 w-7 h-7 rounded-lg flex items-center justify-center text-stone-200 hover:text-white hover:bg-white/10 active:scale-90 transition-all ${
                pressedKey === "up" ? "bg-emerald-500/30 text-emerald-300 scale-90" : ""
              }`}
            >
              <ChevronUp className="w-4 h-4" />
            </button>

            {/* LEFT: Prev Update */}
            <button
              type="button"
              onClick={() => fire("left", onPrevSlide)}
              aria-label="Previous announcement"
              title="Previous Announcement (←)"
              className={`col-start-1 row-start-2 w-7 h-7 rounded-lg flex items-center justify-center text-stone-200 hover:text-white hover:bg-white/10 active:scale-90 transition-all ${
                pressedKey === "left" ? "bg-emerald-500/30 text-emerald-300 scale-90" : ""
              }`}
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            {/* CENTER: Green Illuminated OK */}
            <button
              type="button"
              onClick={() => fire("ok", onOpenDetail)}
              aria-label="OK — Open announcement details"
              title="Open Details (Enter)"
              className={`col-start-2 row-start-2 w-9 h-9 rounded-full flex items-center justify-center font-black text-[11px] text-slate-950 transition-all active:scale-90 ${
                pressedKey === "ok" ? "scale-90 brightness-110" : ""
              }`}
              style={{
                background:
                  "radial-gradient(circle at 35% 30%, #86EFAC 0%, #22C55E 65%, #15803D 100%)",
                boxShadow:
                  "0 0 14px rgba(74, 222, 128, 0.55), 0 2px 0 #14532D",
              }}
            >
              OK
            </button>

            {/* RIGHT: Next Update */}
            <button
              type="button"
              onClick={() => fire("right", onNextSlide)}
              aria-label="Next announcement"
              title="Next Announcement (→)"
              className={`col-start-3 row-start-2 w-7 h-7 rounded-lg flex items-center justify-center text-stone-200 hover:text-white hover:bg-white/10 active:scale-90 transition-all ${
                pressedKey === "right" ? "bg-emerald-500/30 text-emerald-300 scale-90" : ""
              }`}
            >
              <ChevronRight className="w-4 h-4" />
            </button>

            {/* DOWN: Next Channel */}
            <button
              type="button"
              onClick={() => fire("down", onNextChannel)}
              aria-label="Next channel"
              title="Next Channel (↓)"
              className={`col-start-2 row-start-3 w-7 h-7 rounded-lg flex items-center justify-center text-stone-200 hover:text-white hover:bg-white/10 active:scale-90 transition-all ${
                pressedKey === "down" ? "bg-emerald-500/30 text-emerald-300 scale-90" : ""
              }`}
            >
              <ChevronDown className="w-4 h-4" />
            </button>
          </div>

          {/* Channel Rocker Pill + Hive Emblem */}
          <div className="flex items-center justify-between gap-1.5 mt-2.5 px-1">
            <button
              type="button"
              onClick={() => fire("down", onNextChannel)}
              aria-label="Channel plus"
              className="flex-1 py-1 rounded-md bg-[#2F323A] hover:bg-[#3C404A] text-[9px] font-bold text-stone-200 border border-white/10 shadow-[0_2px_0_#0E0F12] active:translate-y-0.5"
            >
              CH +
            </button>
            <button
              type="button"
              onClick={() => fire("up", onPrevChannel)}
              aria-label="Channel minus"
              className="flex-1 py-1 rounded-md bg-[#2F323A] hover:bg-[#3C404A] text-[9px] font-bold text-stone-200 border border-white/10 shadow-[0_2px_0_#0E0F12] active:translate-y-0.5"
            >
              CH -
            </button>
          </div>

          <div className="flex items-center justify-center mt-2 pt-1.5 border-t border-white/[0.06]">
            <Logo variant="icon" className="w-4 h-4 opacity-90" />
          </div>
        </div>
      </div>

      {/* Decorative Sticky Note ("Use the Remote to change updates!") */}
      <div
        aria-hidden="true"
        className="hidden sm:flex relative w-[114px] px-3 py-3 rounded-sm flex-col items-center text-center shadow-[0_12px_18px_rgba(14,7,2,0.5)]"
        style={{
          transform: "rotate(4deg)",
          background: "linear-gradient(160deg, #FEF08A 0%, #FDE047 100%)",
        }}
      >
        {/* Green masking tape */}
        <span className="absolute -top-2 left-1/2 -translate-x-1/2 w-8 h-3 bg-emerald-500/75 rounded-[2px] shadow-sm" />
        <p className="text-[11px] font-extrabold text-[#2B2512] leading-tight mt-0.5">
          Use the Remote to change updates!
        </p>
        <Tv className="w-4 h-4 text-[#2B2512]/80 mt-1" />
      </div>
    </div>
  );
}
