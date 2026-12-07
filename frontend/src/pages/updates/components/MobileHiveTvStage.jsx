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
import { Logo } from "../../../components/ui/Logo";
import { FILTER_TABS, TV_CHANNELS } from "./hiveTvUtils";
import HiveTvUnit from "./HiveTvUnit";

/**
 * Mobile Hive TV experience faithful to the sunlit mobile reference:
 * Bright daylight + overhanging foliage header -> Compact 3D TV on oak desk
 * with popcorn/angled remote/sticky note -> Hive Remote circular D-pad card
 * -> Select Channel pill bar.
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
          "linear-gradient(180deg, #EFF6F9 0%, #DFEDE8 30%, #CBE0CD 58%, #98B685 82%, #7D9C6B 100%)",
      }}
    >
      {/* Sunlit right glow & overhanging green foliage (top-right) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 inset-x-0 h-[250px] overflow-hidden"
      >
        <div
          className="absolute -top-8 -right-8 w-56 h-56 rounded-full"
          style={{
            background:
              "radial-gradient(circle, rgba(255, 245, 200, 0.72) 0%, rgba(255, 232, 160, 0.16) 55%, transparent 75%)",
          }}
        />
        <svg
          viewBox="0 0 260 120"
          className="absolute -top-2 -right-3 w-[190px] h-auto opacity-90 drop-shadow-[0_4px_8px_rgba(20,50,15,0.18)]"
          fill="none"
        >
          <path
            d="M40 0 C105 32, 165 44, 248 28"
            stroke="#2D531B"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <ellipse cx="88" cy="18" rx="18" ry="8" transform="rotate(-22 88 18)" fill="#4D8829" />
          <ellipse cx="122" cy="12" rx="16" ry="7.5" transform="rotate(18 122 12)" fill="#73B33A" />
          <ellipse cx="145" cy="36" rx="20" ry="8.5" transform="rotate(-14 145 36)" fill="#3D7020" />
          <ellipse cx="176" cy="24" rx="19" ry="8" transform="rotate(26 176 24)" fill="#84C643" />
          <ellipse cx="204" cy="44" rx="18" ry="8" transform="rotate(-18 204 44)" fill="#5E9A30" />
          <ellipse cx="232" cy="24" rx="20" ry="9" transform="rotate(15 232 24)" fill="#6FB138" />
        </svg>
      </div>

      {/* ── 1. TOP HEADER + FILTER PILLS ── */}
      <div className="relative z-10 px-4 pt-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <h1 className="text-[26px] font-black text-[#141A15] tracking-tight leading-none">
                Updates
              </h1>
              {/* Playful 3-ray green spark */}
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
            <p className="text-[12px] text-[#2F3B31]/85 font-medium leading-snug mt-1 max-w-[290px]">
              Stay informed about the latest announcements, events and achievements from the department.
            </p>
          </div>

          <div className="flex items-center gap-1.5 shrink-0 pt-0.5">
            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              aria-label="Toggle search updates"
              className={`w-9 h-9 rounded-full flex items-center justify-center border shadow-sm transition-colors ${
                searchOpen || searchTerm
                  ? "bg-[#1B8A2D] text-white border-[#1B8A2D]"
                  : "bg-white/90 text-[#1F2A20] border-white"
              }`}
            >
              <Search className="w-4 h-4" />
            </button>
            {isHOD && onOpenCoordinators && (
              <button
                type="button"
                onClick={onOpenCoordinators}
                aria-label="Manage update coordinators"
                className="h-9 px-2.5 rounded-full bg-white/90 border border-white text-[#1F2A20] text-[11px] font-extrabold shadow-sm inline-flex items-center gap-1"
              >
                <Users className="w-3.5 h-3.5 text-[#1B8A2D]" />
                <span>Coords</span>
              </button>
            )}
            {isUpdateCoordinator && onOpenCreate && (
              <button
                type="button"
                onClick={onOpenCreate}
                aria-label="Create Update"
                className="h-9 px-2.5 rounded-full bg-[#1B8A2D] text-white text-[11px] font-extrabold shadow-sm inline-flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Post</span>
              </button>
            )}
          </div>
        </div>

        {/* Collapsible Search Pill */}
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

        {/* Horizontally Scrollable Top Pills (All / Announcements / Events / Achievements) */}
        <div
          className="flex items-center gap-2 mt-3 overflow-x-auto mobile-hide-scrollbar scrollbar-none pb-0.5"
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
                className={`mobile-tappable inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11.5px] font-bold whitespace-nowrap shrink-0 transition-all ${
                  isActive
                    ? "bg-gradient-to-r from-[#1A7F2E] to-[#26983B] text-white shadow-[0_4px_12px_rgba(22,128,46,0.35)] border border-emerald-400/50"
                    : "bg-white/85 text-[#222B23] border border-white/90 shadow-sm"
                }`}
              >
                <Icon
                  className={`w-3.5 h-3.5 shrink-0 ${
                    isActive ? "text-white" : "text-[#3B4A3D]"
                  }`}
                />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* ── 2. WOODEN DESK SCENE + RETRO HIVE TV + DESK PROPS ── */}
      <div className="relative mt-1 pt-1">
        {/* Oak Wooden Desk Plank positioned under TV legs & foreground props */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[135px] border-t border-[#CE9660]/55"
          style={{
            background:
              "radial-gradient(ellipse 65% 75% at 56% 18%, rgba(255, 212, 138, 0.38) 0%, transparent 65%), linear-gradient(180deg, #A86A39 0%, #864E24 44%, #5C3213 100%)",
          }}
        />

        {/* Retro Compact Hive TV */}
        <div className="relative z-10 px-3">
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

        {/* Wooden Desk Foreground Row: Popcorn (Left) | Slanted 3D Mini Remote (Center-Right) | Sticky Note (Right) */}
        <div className="relative z-20 px-3 -mt-2 pb-3 flex items-end justify-between gap-2">
          {/* Left: Cute Hive Popcorn Cup */}
          <svg
            aria-hidden="true"
            viewBox="0 0 110 118"
            className="w-[62px] h-auto shrink-0 drop-shadow-[0_10px_12px_rgba(20,8,2,0.45)]"
          >
            <circle cx="34" cy="30" r="11" fill="#FDE68A" />
            <circle cx="52" cy="23" r="13" fill="#FEF3C7" />
            <circle cx="70" cy="28" r="12" fill="#FCD34D" />
            <circle cx="82" cy="36" r="9.5" fill="#FEF08A" />
            <circle cx="24" cy="38" r="9.5" fill="#FEF3C7" />
            <circle cx="58" cy="34" r="12" fill="#FDE047" />
            <polygon points="20,40 90,40 78,110 32,110" fill="#FFFBEB" />
            <polygon points="33,40 44,40 41,110 33,110" fill="#DC2626" />
            <polygon points="54,40 65,40 63,110 53,110" fill="#DC2626" />
            <polygon points="76,40 87,40 78,110 71,110" fill="#DC2626" />
            <polygon points="20,40 90,40 89,45 21,45" fill="#E5DEC9" />
            <polygon
              points="55,64 62,68 62,77 55,81 48,77 48,68"
              fill="#1F2421"
              stroke="#F59E0B"
              strokeWidth="1.6"
            />
          </svg>

          {/* Center-Right: Slanted 3D Mini Desk Remote (Interactive!) */}
          <div className="relative flex items-end gap-2.5 ml-auto">
            <div className="relative">
              {/* Green IR waves pointing toward TV */}
              <svg
                aria-hidden="true"
                viewBox="0 0 42 30"
                className={`pointer-events-none absolute -top-4 -left-4 w-9 h-7 transition-opacity duration-200 ${
                  irFlash ? "opacity-100" : "opacity-55"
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
                className="w-[64px] rounded-[14px] p-1.5 text-white cursor-pointer active:scale-95 transition-transform"
                style={{
                  transform: "perspective(240px) rotateX(18deg) rotateZ(-18deg)",
                  background:
                    "linear-gradient(155deg, #3D4049 0%, #24262C 50%, #15161A 100%)",
                  boxShadow:
                    "6px 12px 18px rgba(14, 7, 2, 0.65), 0 3px 0 #0D0E11, inset 0 1px 1px rgba(255,255,255,0.22)",
                }}
              >
                <div className="flex justify-between items-center mb-1 px-0.5">
                  <span
                    className={`w-2.5 h-2.5 rounded-full ${
                      isPoweredOn ? "bg-rose-500" : "bg-emerald-400"
                    }`}
                  />
                  <span className="w-2.5 h-1 rounded-full bg-white/25" />
                </div>
                <div className="w-9 h-9 mx-auto rounded-full bg-[#181A1F] flex items-center justify-center border border-white/10">
                  <span className="w-4.5 h-4.5 px-1 py-0.5 rounded-full bg-[#22C55E] text-[6.5px] font-black text-slate-950 shadow-[0_0_8px_rgba(74,222,128,0.65)]">
                    OK
                  </span>
                </div>
                <div className="flex justify-center mt-1 pt-0.5 border-t border-white/10">
                  <Logo variant="icon" className="w-2.5 h-2.5 opacity-85" />
                </div>
              </div>
            </div>

            {/* Right: Yellow Sticky Note */}
            <div
              aria-hidden="true"
              className="relative w-[84px] px-2 py-2 rounded-sm flex flex-col items-center text-center shadow-[0_10px_14px_rgba(14,7,2,0.48)]"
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

      {/* ── 3. HIVE REMOTE INTERACTIVE CARD (Circular D-Pad + Guide Rows) ── */}
      <div className="relative z-20 px-3 space-y-3">
        <div className="rounded-[24px] bg-white/90 backdrop-blur-md border border-white/90 shadow-[0_14px_28px_rgba(20,35,18,0.14)] p-4">
          {/* Card Header */}
          <div className="flex items-center justify-between gap-2 mb-3">
            <h2 className="text-[15px] font-black text-[#171C18] tracking-tight">
              Hive Remote
            </h2>
            <button
              type="button"
              onClick={() => fire("power", onTogglePower)}
              aria-label={isPoweredOn ? "Turn TV off" : "Turn TV on"}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-extrabold border transition-all active:scale-95 ${
                isPoweredOn
                  ? "bg-rose-50 text-rose-600 border-rose-200"
                  : "bg-emerald-50 text-emerald-700 border-emerald-200"
              }`}
            >
              <Power className="w-3 h-3" />
              {isPoweredOn ? "Power On" : "Standby"}
            </button>
          </div>

          <div className="flex items-center gap-4">
            {/* Left: Circular Dark Tactile D-Pad + Green OK */}
            <div className="relative w-[116px] h-[116px] shrink-0 rounded-full bg-gradient-to-b from-[#2E3036] to-[#17181C] border border-white/15 shadow-[0_10px_20px_rgba(0,0,0,0.28),inset_0_2px_4px_rgba(255,255,255,0.14)] grid grid-cols-3 grid-rows-3 place-items-center p-1.5">
              {/* UP */}
              <button
                type="button"
                onClick={() => fire("up", onPrevChannel)}
                aria-label="Previous channel"
                className={`col-start-2 row-start-1 w-8 h-8 rounded-full flex items-center justify-center text-white/90 active:scale-90 transition-all ${
                  pressedKey === "up" ? "bg-white/20" : "hover:bg-white/10"
                }`}
              >
                <ChevronUp className="w-5 h-5 fill-white/80 stroke-white/90" />
              </button>

              {/* LEFT */}
              <button
                type="button"
                onClick={() => fire("left", onPrevSlide)}
                aria-label="Previous announcement"
                className={`col-start-1 row-start-2 w-8 h-8 rounded-full flex items-center justify-center text-white/90 active:scale-90 transition-all ${
                  pressedKey === "left" ? "bg-white/20" : "hover:bg-white/10"
                }`}
              >
                <ChevronLeft className="w-5 h-5 fill-white/80 stroke-white/90" />
              </button>

              {/* GREEN OK */}
              <button
                type="button"
                onClick={() => fire("ok", onOpenDetail)}
                aria-label="Open announcement details"
                className={`col-start-2 row-start-2 w-11 h-11 rounded-full flex items-center justify-center font-black text-xs text-white border border-emerald-200/60 transition-all active:scale-90 ${
                  pressedKey === "ok" ? "scale-90 brightness-110" : ""
                }`}
                style={{
                  background:
                    "radial-gradient(circle at 35% 30%, #4ADE80 0%, #1F9D36 70%, #156E25 100%)",
                  boxShadow:
                    "0 0 14px rgba(34, 197, 94, 0.55), inset 0 1px 2px rgba(255,255,255,0.4)",
                }}
              >
                OK
              </button>

              {/* RIGHT */}
              <button
                type="button"
                onClick={() => fire("right", onNextSlide)}
                aria-label="Next announcement"
                className={`col-start-3 row-start-2 w-8 h-8 rounded-full flex items-center justify-center text-white/90 active:scale-90 transition-all ${
                  pressedKey === "right" ? "bg-white/20" : "hover:bg-white/10"
                }`}
              >
                <ChevronRight className="w-5 h-5 fill-white/80 stroke-white/90" />
              </button>

              {/* DOWN */}
              <button
                type="button"
                onClick={() => fire("down", onNextChannel)}
                aria-label="Next channel"
                className={`col-start-2 row-start-3 w-8 h-8 rounded-full flex items-center justify-center text-white/90 active:scale-90 transition-all ${
                  pressedKey === "down" ? "bg-white/20" : "hover:bg-white/10"
                }`}
              >
                <ChevronDown className="w-5 h-5 fill-white/80 stroke-white/90" />
              </button>
            </div>

            {/* Right: 3 Interactive Action Rows matching the visual guide */}
            <div className="flex-1 min-w-0 space-y-2.5">
              <button
                type="button"
                onClick={() => fire("right", onNextSlide)}
                className="w-full flex items-center gap-2.5 text-left group active:scale-[0.98] transition-transform"
              >
                <span className="w-12 h-6 rounded-full bg-[#EFECE3] border border-[#DDD6C7] shadow-sm inline-flex items-center justify-center gap-1 text-[10px] font-black text-[#26241F] shrink-0">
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
                className="w-full flex items-center gap-2.5 text-left group active:scale-[0.98] transition-transform"
              >
                <span className="w-12 h-6 rounded-full bg-gradient-to-r from-[#229838] to-[#177829] border border-emerald-300/60 shadow-sm inline-flex items-center justify-center text-[10px] font-black text-white shrink-0">
                  OK
                </span>
                <span className="text-[11.5px] font-semibold text-[#2A302B] leading-tight">
                  View details
                </span>
              </button>

              <button
                type="button"
                onClick={() => fire("down", onNextChannel)}
                className="w-full flex items-center gap-2.5 text-left group active:scale-[0.98] transition-transform"
              >
                <span className="w-12 h-6 rounded-full bg-[#EFECE3] border border-[#DDD6C7] shadow-sm inline-flex items-center justify-center gap-1 text-[10px] font-black text-[#26241F] shrink-0">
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

        {/* ── 4. SELECT CHANNEL CARD ── */}
        <div className="rounded-[22px] bg-white/88 backdrop-blur-md border border-white/90 shadow-[0_10px_24px_rgba(20,35,18,0.1)] p-3.5">
          <div className="flex items-center gap-2 mb-2.5">
            <div className="w-6 h-6 rounded-lg bg-amber-100/90 border border-amber-200 flex items-center justify-center text-amber-800 shrink-0">
              <Tv className="w-3.5 h-3.5" />
            </div>
            <h3 className="text-[13.5px] font-black text-[#171C18]">
              Select Channel
            </h3>
          </div>

          <div
            className="flex items-center gap-2 overflow-x-auto mobile-hide-scrollbar scrollbar-none pb-0.5"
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
                  className={`mobile-tappable inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-[11.5px] font-bold whitespace-nowrap shrink-0 transition-all ${
                    isActive
                      ? "bg-gradient-to-r from-[#1A7F2E] to-[#26983B] text-white shadow-[0_4px_12px_rgba(22,128,46,0.35)] border border-emerald-400/50"
                      : "bg-[#F6F6F2] text-[#222B23] border border-[#E4E6DC]"
                  }`}
                >
                  <Icon
                    className={`w-3.5 h-3.5 shrink-0 ${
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
