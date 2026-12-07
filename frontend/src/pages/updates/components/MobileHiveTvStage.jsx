import { useState } from "react";
import {
  Search,
  X,
  Users,
  Power,
  Tv,
  ChevronUp,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Plus,
} from "lucide-react";
import { FILTER_TABS, TV_CHANNELS } from "./hiveTvUtils";
import HiveTvUnit from "./HiveTvUnit";

/**
 * Mobile Hive TV experience faithful to the sunlit mobile reference:
 * Daylight sky + overhanging foliage header -> Compact 3D TV on oak desk
 * with tucked popcorn + angled 3D remote + sticky note -> Hive Remote
 * curved-tab D-pad card -> Bright Select Channel pill bar.
 */
export default function MobileHiveTvStage({
  updates = [],
  currentIndex = 0,
  activeChannel = "all",
  isPoweredOn = true,
  channelFlashKey = 0,
  slideDirection = 1,
  isLoading = false,
  isError = false,
  searchTerm = "",
  onSearchChange,
  isHOD = false,
  isUpdateCoordinator = false,
  onOpenCoordinators,
  onOpenCreate,
  onRetry,
  onSelectChannel,
  onPrevSlide,
  onNextSlide,
  onPrevChannel,
  onNextChannel,
  onSelectSlide,
  onOpenDetail,
  onTogglePower,
  onLike,
  onEdit,
  onDelete,
  canEditUpdate,
  canDeleteUpdate,
  bleedWrapper = false,
}) {
  const [pressedKey, setPressedKey] = useState(null);
  const [irFlash, setIrFlash] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const fire = (key, cb) => {
    setPressedKey(key);
    setIrFlash(true);
    cb?.();
    setTimeout(() => setPressedKey(null), 150);
    setTimeout(() => setIrFlash(false), 260);
  };

  return (
    <div
      className={`relative overflow-hidden select-none ${
        bleedWrapper
          ? "-mx-4 -mt-4 pb-6"
          : "rounded-[28px] border border-[#DCE6D0] shadow-lg pb-5"
      }`}
      style={{
        background:
          "linear-gradient(180deg, #F3F8FA 0%, #E3F0EB 28%, #D0E4D2 54%, #9DBB8A 80%, #86A573 100%)",
      }}
    >
      {/* Sunlit Right Sky Glow + Detailed Overhanging Botanical Branch */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 inset-x-0 h-[250px] overflow-hidden"
      >
        <div
          className="absolute -top-8 -right-8 w-56 h-56 rounded-full"
          style={{
            background:
              "radial-gradient(circle, rgba(255, 245, 200, 0.78) 0%, rgba(255, 232, 160, 0.2) 55%, transparent 75%)",
          }}
        />
        <svg
          viewBox="0 0 280 125"
          className="absolute -top-2 -right-3 w-[205px] h-auto opacity-95 drop-shadow-[0_4px_8px_rgba(20,50,15,0.2)]"
          fill="none"
        >
          <path
            d="M35 -4 C105 32, 175 46, 260 28"
            stroke="#2D531B"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path d="M68 20 C78 6, 102 6, 106 19 C94 28, 78 26, 68 20 Z" fill="#5B952E" />
          <path d="M106 10 C118 -2, 140 2, 142 15 C130 24, 114 20, 106 10 Z" fill="#82C242" />
          <path d="M132 36 C146 22, 168 24, 170 37 C158 46, 140 44, 132 36 Z" fill="#447622" />
          <path d="M168 22 C182 8, 206 10, 208 24 C194 34, 176 30, 168 22 Z" fill="#92CE50" />
          <path d="M196 44 C210 30, 234 32, 236 46 C222 54, 204 52, 196 44 Z" fill="#63A132" />
          <path d="M224 22 C240 8, 264 12, 266 26 C250 36, 232 32, 224 22 Z" fill="#77B63B" />
        </svg>
      </div>

      {/* ── 1. TOP HEADER + CLEAN NON-CLIPPED FILTER PILLS ── */}
      <div className="relative z-10 px-3.5 pt-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <h1 className="text-[26px] font-black text-[#141A15] tracking-tight leading-none">
                Updates
              </h1>
              <svg
                aria-hidden="true"
                viewBox="0 0 26 22"
                className="w-5 h-4 -mt-3 text-[#1B8A2D]"
              >
                <path
                  d="M3 13 L7 5 M11 12 L17 6 M14 18 L22 16"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
              </svg>
            </div>
            <p className="text-[11.5px] text-[#2B372D]/85 font-medium leading-snug mt-1 max-w-[285px]">
              Stay informed about the latest announcements, events and achievements from the department.
            </p>
          </div>

          <div className="flex items-center gap-1.5 shrink-0 pt-0.5">
            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              aria-label="Toggle search updates"
              className={`w-8 h-8 rounded-full flex items-center justify-center border shadow-sm transition-colors ${
                searchOpen || searchTerm
                  ? "bg-[#1B8A2D] text-white border-[#1B8A2D]"
                  : "bg-white/95 text-[#1F2A20] border-white"
              }`}
            >
              <Search className="w-3.5 h-3.5" />
            </button>
            {isHOD && onOpenCoordinators && (
              <button
                type="button"
                onClick={onOpenCoordinators}
                aria-label="Manage update coordinators"
                className="h-8 px-2.5 rounded-full bg-white/95 border border-white text-[#1F2A20] text-[10.5px] font-extrabold shadow-sm inline-flex items-center gap-1"
              >
                <Users className="w-3 h-3 text-[#1B8A2D]" />
                <span>Coords</span>
              </button>
            )}
            {isUpdateCoordinator && onOpenCreate && (
              <button
                type="button"
                onClick={onOpenCreate}
                aria-label="Create Update"
                className="h-8 px-2.5 rounded-full bg-[#1B8A2D] text-white text-[10.5px] font-extrabold shadow-sm inline-flex items-center gap-1"
              >
                <Plus className="w-3 h-3" />
                <span>Post</span>
              </button>
            )}
          </div>
        </div>

        {(searchOpen || searchTerm) && (
          <div className="relative mt-2.5 animate-fade-in">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-500" />
            <input
              type="text"
              placeholder="Search updates..."
              value={searchTerm}
              onChange={(e) => onSearchChange(e.target.value)}
              aria-label="Search updates"
              className="w-full pl-9 pr-8 py-2 text-xs font-medium rounded-full bg-white/95 text-gray-900 placeholder-gray-500 border border-white shadow-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => onSearchChange("")}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}

        {/* Sized cleanly so All, Announcements, Events, Achievements fit neatly without awkward clipping */}
        <div
          className="flex items-center gap-1.5 mt-3 overflow-x-auto mobile-hide-scrollbar scrollbar-none pb-0.5"
          role="tablist"
          aria-label="Update category filters"
        >
          {FILTER_TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeChannel === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onSelectChannel(tab.key)}
                className={`mobile-tappable inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[11px] font-bold whitespace-nowrap shrink-0 transition-all ${
                  isActive
                    ? "bg-gradient-to-r from-[#1A7F2E] to-[#26983B] text-white shadow-[0_4px_12px_rgba(22,128,46,0.35)] border border-emerald-400/50"
                    : "bg-white/90 text-[#222B23] border border-white shadow-sm"
                }`}
              >
                <Icon
                  className={`w-3 h-3 shrink-0 ${
                    isActive ? "text-white" : "text-[#3B4A3D]"
                  }`}
                />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* ── 2. WOODEN DESK SCENE + COMPACT RETRO TV + REALISTIC FOREGROUND PROPS ── */}
      <div className="relative mt-1 pt-1">
        {/* Oak Wooden Desk Plank positioned right behind TV legs & foreground props */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[128px] border-t border-[#CE9660]/60"
          style={{
            background:
              "radial-gradient(ellipse 65% 75% at 56% 18%, rgba(255, 214, 140, 0.42) 0%, transparent 65%), linear-gradient(180deg, #AA6C3B 0%, #874E24 44%, #5A3012 100%)",
          }}
        />

        {/* Retro Compact Hive TV */}
        <div className="relative z-10 px-2.5">
          <HiveTvUnit
            variant="mobile"
            updates={updates}
            currentIndex={currentIndex}
            activeChannel={activeChannel}
            isPoweredOn={isPoweredOn}
            channelFlashKey={channelFlashKey}
            slideDirection={slideDirection}
            isLoading={isLoading}
            isError={isError}
            onRetry={onRetry}
            onSelectChannel={onSelectChannel}
            onPrevSlide={onPrevSlide}
            onNextSlide={onNextSlide}
            onSelectSlide={onSelectSlide}
            onOpenDetail={onOpenDetail}
            onTogglePower={onTogglePower}
            onLike={onLike}
            onEdit={onEdit}
            onDelete={onDelete}
            canEditUpdate={canEditUpdate}
            canDeleteUpdate={canDeleteUpdate}
          />
        </div>

        {/* Desk Props Row: Tucked Popcorn + Kernels (Left) | Full-Length 3D Mini Remote (Center-Right) | Sticky Note (Right) */}
        <div className="relative z-20 px-2.5 -mt-4 pb-3.5 flex items-end justify-between gap-2">
          {/* Popcorn Cup + Contact Shadow + Scattered Kernels */}
          <div className="relative shrink-0">
            <div
              aria-hidden="true"
              className="absolute -bottom-1 left-0.5 w-16 h-3 rounded-full opacity-55"
              style={{
                background:
                  "radial-gradient(ellipse, rgba(20, 8, 2, 0.75) 0%, transparent 72%)",
              }}
            />
            <svg
              aria-hidden="true"
              viewBox="0 0 128 112"
              className="relative w-[78px] h-auto drop-shadow-[0_8px_10px_rgba(20,8,2,0.45)]"
            >
              <circle cx="28" cy="30" r="10" fill="#FEF3C7" />
              <circle cx="44" cy="21" r="12" fill="#FDE68A" />
              <circle cx="60" cy="24" r="11" fill="#FEF9C3" />
              <circle cx="72" cy="32" r="9" fill="#FCD34D" />
              <circle cx="19" cy="36" r="8.5" fill="#FEF3C7" />
              <circle cx="48" cy="33" r="11" fill="#FDE047" />
              <polygon points="16,38 78,38 68,100 26,100" fill="#FFFDF6" />
              <polygon points="27,38 36,38 34,100 26,100" fill="#DC2626" />
              <polygon points="44,38 53,38 51,100 43,100" fill="#DC2626" />
              <polygon points="61,38 70,38 64,100 58,100" fill="#DC2626" />
              <polygon points="16,38 78,38 77,43 17,43" fill="#E6DFCE" />
              <polygon
                points="47,58 53,61.5 53,68.5 47,72 41,68.5 41,61.5"
                fill="#1E2220"
                stroke="#F59E0B"
                strokeWidth="1.5"
              />
              {/* Scattered kernels on wood */}
              <circle cx="86" cy="96" r="3.8" fill="#FDE68A" />
              <circle cx="91" cy="98" r="3" fill="#FBBF24" />
              <circle cx="101" cy="95" r="3.4" fill="#FEF3C7" />
              <circle cx="106" cy="98" r="2.8" fill="#FDE047" />
            </svg>
          </div>

          {/* Realistic Angled Full-Length Mini 3D Remote + Sticky Note */}
          <div className="relative flex items-end gap-2 ml-auto">
            <div className="relative">
              {/* Green IR waves pointing toward TV */}
              <svg
                aria-hidden="true"
                viewBox="0 0 42 30"
                className={`pointer-events-none absolute -top-4 -left-4 w-9 h-7 transition-opacity duration-200 ${
                  irFlash ? "opacity-100" : "opacity-65"
                }`}
              >
                <path
                  d="M 16 24 Q 9 15, 20 8"
                  fill="none"
                  stroke="#4ADE80"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
                <path
                  d="M 10 26 Q 2 13, 15 4"
                  fill="none"
                  stroke="#86EFAC"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
              </svg>

              <div
                onClick={() => fire("ok", onOpenDetail)}
                role="button"
                tabIndex={0}
                aria-label="Desk Remote — Tap to view announcement details"
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    fire("ok", onOpenDetail);
                  }
                }}
                className="w-[62px] rounded-[16px] p-1.5 text-white cursor-pointer active:scale-95 transition-transform"
                style={{
                  transform: "perspective(260px) rotateX(28deg) rotateZ(-22deg)",
                  background:
                    "linear-gradient(155deg, #434650 0%, #24262C 48%, #131418 100%)",
                  boxShadow:
                    "7px 14px 18px rgba(14, 7, 2, 0.7), 0 4px 0 #0B0C0F, inset 0 1px 1px rgba(255,255,255,0.24)",
                  border: "1px solid rgba(255,255,255,0.12)",
                }}
              >
                <div className="flex justify-between items-center mb-1 px-0.5">
                  <span
                    className={`w-2.5 h-2.5 rounded-full ${
                      isPoweredOn ? "bg-rose-500" : "bg-emerald-400"
                    }`}
                  />
                  <span className="w-3 h-1 rounded-full bg-white/25" />
                </div>
                <div className="w-10 h-10 mx-auto rounded-full bg-[#17191E] flex items-center justify-center border border-white/10 shadow-inner">
                  <span className="px-1.5 py-0.5 rounded-full bg-gradient-to-b from-[#4ADE80] to-[#16A34A] text-[7px] font-black text-white shadow-[0_0_8px_rgba(74,222,128,0.65)]">
                    OK
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-0.5 mt-1.5 px-1 opacity-75">
                  <span className="h-1.5 rounded-sm bg-white/20" />
                  <span className="h-1.5 rounded-sm bg-white/20" />
                  <span className="h-1.5 rounded-sm bg-white/20" />
                </div>
              </div>
            </div>

            {/* Yellow Sticky Note */}
            <div
              aria-hidden="true"
              className="relative w-[86px] px-2 py-2 rounded-sm flex flex-col items-center text-center shadow-[0_12px_16px_rgba(14,7,2,0.5)]"
              style={{
                transform: "rotate(3deg)",
                background: "linear-gradient(160deg, #FEF08A 0%, #FDE047 100%)",
              }}
            >
              <span className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-6 h-2.5 bg-emerald-500/75 rounded-[2px]" />
              <p className="text-[9.5px] font-extrabold text-[#2B2512] leading-tight mt-0.5">
                Use the Remote to change updates!
              </p>
              <Tv className="w-3.5 h-3.5 text-[#2B2512]/80 mt-0.5" />
            </div>
          </div>
        </div>
      </div>

      {/* ── 3. HIVE REMOTE CURVED-TAB FROSTED CARD (Matching Image 4!) ── */}
      <div className="relative z-20 px-3 space-y-3 mt-1">
        <div className="relative pt-3">
          {/* Top-Left Curved Tab Shoulder for "Hive Remote" */}
          <div className="flex items-end justify-between pl-1 pr-2">
            <div className="relative z-10 inline-flex items-center px-5 py-1.5 rounded-t-[18px] bg-[#FAF9F5] border-t border-x border-white shadow-[0_-4px_10px_rgba(20,35,18,0.06)]">
              <h2 className="text-[14.5px] font-black text-[#171C18] tracking-tight">
                Hive Remote
              </h2>
            </div>

            <button
              type="button"
              onClick={() => fire("power", onTogglePower)}
              aria-label={isPoweredOn ? "Turn TV off" : "Turn TV on"}
              className={`mb-1.5 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold border shadow-sm transition-all active:scale-95 ${
                isPoweredOn
                  ? "bg-white/95 text-rose-600 border-rose-200"
                  : "bg-emerald-500 text-white border-emerald-400"
              }`}
            >
              <Power className="w-2.5 h-2.5" />
              {isPoweredOn ? "Power" : "Standby"}
            </button>
          </div>

          <div className="rounded-b-[24px] rounded-tr-[24px] bg-[#FAF9F5]/95 backdrop-blur-md border border-white shadow-[0_14px_28px_rgba(20,35,18,0.14)] p-4 -mt-[1px]">
            <div className="flex items-center gap-4">
              {/* Left: Circular Matte-Charcoal Tactile D-Pad + Green OK */}
              <div className="relative w-[116px] h-[116px] shrink-0 rounded-full bg-gradient-to-b from-[#33363E] via-[#22242A] to-[#141519] border border-white/20 shadow-[0_10px_20px_rgba(0,0,0,0.28),inset_0_2px_4px_rgba(255,255,255,0.18)] grid grid-cols-3 grid-rows-3 place-items-center p-1.5">
                <button
                  type="button"
                  onClick={() => fire("up", onPrevChannel)}
                  aria-label="Previous channel"
                  className={`col-start-2 row-start-1 w-8 h-8 rounded-full flex items-center justify-center text-white active:scale-90 transition-all ${
                    pressedKey === "up" ? "bg-white/20" : "hover:bg-white/10"
                  }`}
                >
                  <ChevronUp className="w-5 h-5 fill-white stroke-white" />
                </button>

                <button
                  type="button"
                  onClick={() => fire("left", onPrevSlide)}
                  aria-label="Previous announcement"
                  className={`col-start-1 row-start-2 w-8 h-8 rounded-full flex items-center justify-center text-white active:scale-90 transition-all ${
                    pressedKey === "left" ? "bg-white/20" : "hover:bg-white/10"
                  }`}
                >
                  <ChevronLeft className="w-5 h-5 fill-white stroke-white" />
                </button>

                <button
                  type="button"
                  onClick={() => fire("ok", onOpenDetail)}
                  aria-label="Open announcement details"
                  className={`col-start-2 row-start-2 w-11 h-11 rounded-full flex items-center justify-center font-black text-xs text-white border border-emerald-200/70 transition-all active:scale-90 ${
                    pressedKey === "ok" ? "scale-90 brightness-110" : ""
                  }`}
                  style={{
                    background:
                      "radial-gradient(circle at 35% 30%, #4ADE80 0%, #1FA338 68%, #146E24 100%)",
                    boxShadow:
                      "0 0 14px rgba(34, 197, 94, 0.55), inset 0 1px 2px rgba(255,255,255,0.45)",
                  }}
                >
                  OK
                </button>

                <button
                  type="button"
                  onClick={() => fire("right", onNextSlide)}
                  aria-label="Next announcement"
                  className={`col-start-3 row-start-2 w-8 h-8 rounded-full flex items-center justify-center text-white active:scale-90 transition-all ${
                    pressedKey === "right" ? "bg-white/20" : "hover:bg-white/10"
                  }`}
                >
                  <ChevronRight className="w-5 h-5 fill-white stroke-white" />
                </button>

                <button
                  type="button"
                  onClick={() => fire("down", onNextChannel)}
                  aria-label="Next channel"
                  className={`col-start-2 row-start-3 w-8 h-8 rounded-full flex items-center justify-center text-white active:scale-90 transition-all ${
                    pressedKey === "down" ? "bg-white/20" : "hover:bg-white/10"
                  }`}
                >
                  <ChevronDown className="w-5 h-5 fill-white stroke-white" />
                </button>
              </div>

              {/* Right: Interactive Legend Chips */}
              <div className="flex-1 min-w-0 space-y-2.5">
                <button
                  type="button"
                  onClick={() => fire("right", onNextSlide)}
                  className="w-full flex items-center gap-2.5 text-left active:scale-[0.98] transition-transform"
                >
                  <span className="w-12 h-6 rounded-full bg-[#EEEAE0] border border-[#DDD5C4] shadow-sm inline-flex items-center justify-center gap-1 text-[10px] font-black text-[#26241F] shrink-0">
                    <span>◀</span>
                    <span>▶</span>
                  </span>
                  <span className="text-[11.5px] font-semibold text-[#2A302B] leading-tight">
                    Switch between updates
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => fire("ok", onOpenDetail)}
                  className="w-full flex items-center gap-2.5 text-left active:scale-[0.98] transition-transform"
                >
                  <span className="w-12 h-6 rounded-full bg-gradient-to-r from-[#249F3B] to-[#177829] border border-emerald-300/60 shadow-sm inline-flex items-center justify-center text-[10px] font-black text-white shrink-0">
                    OK
                  </span>
                  <span className="text-[11.5px] font-semibold text-[#2A302B] leading-tight">
                    View details
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => fire("down", onNextChannel)}
                  className="w-full flex items-center gap-2.5 text-left active:scale-[0.98] transition-transform"
                >
                  <span className="w-12 h-6 rounded-full bg-[#EEEAE0] border border-[#DDD5C4] shadow-sm inline-flex items-center justify-center gap-1 text-[10px] font-black text-[#26241F] shrink-0">
                    <span>▲</span>
                    <span>▼</span>
                  </span>
                  <span className="text-[11.5px] font-semibold text-[#2A302B] leading-tight">
                    Change channel (category)
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* ── 4. SELECT CHANNEL CARD (High-Contrast Bright Cream Card) ── */}
        <div className="rounded-[22px] bg-[#FAF9F5]/95 backdrop-blur-md border border-white shadow-[0_12px_24px_rgba(20,35,18,0.12)] p-3.5">
          <div className="flex items-center gap-2 mb-2.5">
            <div className="w-6 h-6 rounded-lg bg-amber-100 border border-amber-200 flex items-center justify-center text-amber-800 shrink-0">
              <Tv className="w-3.5 h-3.5" />
            </div>
            <h3 className="text-[13.5px] font-black text-[#171C18]">
              Select Channel
            </h3>
          </div>

          <div
            className="flex items-center gap-1.5 overflow-x-auto mobile-hide-scrollbar scrollbar-none pb-0.5"
            role="tablist"
            aria-label="Select Hive TV Channel"
          >
            {TV_CHANNELS.map((ch) => {
              const Icon = ch.icon;
              const isActive = activeChannel === ch.key;
              return (
                <button
                  key={ch.key}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => onSelectChannel(ch.key)}
                  className={`mobile-tappable inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[11px] font-bold whitespace-nowrap shrink-0 transition-all ${
                    isActive
                      ? "bg-gradient-to-r from-[#1A7F2E] to-[#26983B] text-white shadow-[0_4px_12px_rgba(22,128,46,0.35)] border border-emerald-400/50"
                      : "bg-white text-[#222B23] border border-[#E4E6DC] shadow-sm"
                  }`}
                >
                  <Icon
                    className={`w-3 h-3 shrink-0 ${
                      isActive ? "text-white" : "text-[#3B4A3D]"
                    }`}
                  />
                  {ch.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
