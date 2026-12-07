import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  Calendar,
  MapPin,
  Heart,
  Edit2,
  Trash2,
  Paperclip,
  Power,
  RefreshCw,
  Radio,
  Maximize2,
} from "lucide-react";
import {
  TV_CHANNELS,
  getChannelConfig,
  parseAnnouncementContent,
  extractAttachmentUrls,
  getFileType,
  formatBroadcastDate,
  formatEventDate,
} from "./hiveTvUtils";

/** Crisp orange/gold Hive Hexagon emblem for dark TV control panels */
function HiveTvEmblem({ className = "w-6 h-6" }) {
  return (
    <svg viewBox="0 0 32 32" className={className} fill="none" aria-hidden="true">
      <polygon
        points="16,2 28,9 28,23 16,30 4,23 4,9"
        fill="#1B1F1C"
        stroke="#F59E0B"
        strokeWidth="2.4"
      />
      <polygon
        points="16,8 23,12 23,20 16,24 9,20 9,12"
        fill="url(#hiveEmblemGrad)"
      />
      <defs>
        <linearGradient id="hiveEmblemGrad" x1="9" y1="8" x2="23" y2="24" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FBBF24" />
          <stop offset="1" stopColor="#F97316" />
        </linearGradient>
      </defs>
    </svg>
  );
}

/**
 * Cheerful sunny blue-sky + campus + megaphone vector backdrop inside the CRT screen
 * so both text broadcasts and empty states look vivid like the reference TV screen.
 */
function TvScreenScenicArtwork({ channelKey = "announcements", compact = false }) {
  const skyColors =
    channelKey === "events"
      ? ["#1D4ED8", "#38BDF8", "#FDE68A"]
      : channelKey === "achievements"
      ? ["#0F766E", "#2DD4BF", "#BAE6FD"]
      : ["#1E40AF", "#38BDF8", "#A7F3D0"];

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
      style={{
        background: `linear-gradient(155deg, ${skyColors[0]} 0%, ${skyColors[1]} 52%, ${skyColors[2]} 100%)`,
      }}
    >
      {/* Sunlit radial burst */}
      <div
        className="absolute -right-8 -top-8 w-56 h-56 rounded-full opacity-75"
        style={{
          background:
            "radial-gradient(circle, rgba(255,255,255,0.75) 0%, rgba(255,255,255,0.12) 55%, transparent 75%)",
        }}
      />

      {/* Overhanging Green Foliage Top-Right */}
      <svg viewBox="0 0 180 80" className="absolute top-0 right-0 w-32 sm:w-44 h-auto opacity-95">
        <path d="M55 0 C85 26, 125 32, 175 18" stroke="#1E561D" strokeWidth="2.5" fill="none" />
        <ellipse cx="92" cy="14" rx="14" ry="7" transform="rotate(-22 92 14)" fill="#4D9A2A" />
        <ellipse cx="122" cy="12" rx="13" ry="6" transform="rotate(16 122 12)" fill="#7AD142" />
        <ellipse cx="146" cy="24" rx="15" ry="7" transform="rotate(-14 146 24)" fill="#3F8221" />
        <ellipse cx="166" cy="12" rx="12" ry="6" transform="rotate(24 166 12)" fill="#89DC4E" />
      </svg>

      {/* Rolling Grassy Hills + Department Building Silhouette */}
      <svg
        viewBox="0 0 600 220"
        preserveAspectRatio="none"
        className="absolute bottom-0 inset-x-0 w-full h-[54%]"
      >
        {/* Subtle Campus Building on Right */}
        <g transform="translate(360, 58)">
          <rect x="0" y="28" width="136" height="72" rx="3" fill="#E8D8B9" />
          <polygon points="-6,28 68,6 142,28" fill="#C26D45" />
          {[0, 1, 2, 3, 4].map((col) => (
            <rect key={col} x={14 + col * 24} y="42" width="14" height="16" rx="1.5" fill="#4B7B9C" />
          ))}
          {[0, 1, 2, 3, 4].map((col) => (
            <rect key={col} x={14 + col * 24} y="66" width="14" height="16" rx="1.5" fill="#4B7B9C" />
          ))}
        </g>

        {/* Bright Back & Front Rolling Hills */}
        <path
          d="M0 132 Q 160 88, 340 128 T 600 108 L 600 220 L 0 220 Z"
          fill="#4EA32A"
        />
        <path
          d="M0 156 Q 210 112, 410 152 T 600 132 L 600 220 L 0 220 Z"
          fill="#2E7D1B"
        />
      </svg>

      {/* Stylized Cheerful Megaphone on Right (Desktop & Mobile) */}
      {!compact && (
        <svg
          viewBox="0 0 180 160"
          className="hidden sm:block absolute right-3 md:right-6 bottom-5 w-32 md:w-40 h-auto drop-shadow-[0_10px_14px_rgba(12,35,14,0.38)]"
        >
          {/* Yellow Sound-Burst Rays */}
          <path d="M24 46 L46 58" stroke="#FACC15" strokeWidth="6" strokeLinecap="round" />
          <path d="M16 74 L42 74" stroke="#FDE047" strokeWidth="6" strokeLinecap="round" />
          <path d="M26 102 L48 90" stroke="#FACC15" strokeWidth="6" strokeLinecap="round" />
          {/* Megaphone Body */}
          <g transform="rotate(-14 105 76)">
            <rect x="116" y="88" width="18" height="36" rx="5" fill="#1F6F27" />
            <polygon points="58,52 128,28 128,116 58,92" fill="#F8FAFC" />
            <polygon points="58,76 128,84 128,116 58,92" fill="#E2E8F0" />
            <ellipse cx="58" cy="72" rx="12" ry="24" fill="#166534" stroke="#4ADE80" strokeWidth="3" />
            <rect x="126" y="54" width="22" height="36" rx="6" fill="#228B22" />
          </g>
        </svg>
      )}

      {/* Left-side Readability Vignette Scrim so White Broadcast Text Always Pops */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(100deg, rgba(8, 32, 20, 0.72) 0%, rgba(10, 38, 22, 0.44) 48%, rgba(8, 28, 16, 0.14) 100%)",
        }}
      />
    </div>
  );
}

export default function HiveTvUnit({
  updates = [],
  currentIndex = 0,
  activeChannel = "all",
  isPoweredOn = true,
  channelFlashKey = 0,
  slideDirection = 1,
  isLoading = false,
  isError = false,
  variant = "desktop",
  onRetry,
  onSelectChannel,
  onPrevSlide,
  onNextSlide,
  onSelectSlide,
  onOpenDetail,
  onTogglePower,
  onLike,
  onEdit,
  onDelete,
  canEditUpdate,
  canDeleteUpdate,
}) {
  const prefersReducedMotion = useReducedMotion();
  const isMobileCompact = variant === "mobile";

  const safeIndex =
    updates.length > 0 ? Math.min(currentIndex, updates.length - 1) : 0;
  const currentUpdate = updates[safeIndex] || null;
  const parsed = currentUpdate
    ? parseAnnouncementContent(currentUpdate.content)
    : null;
  const urls = currentUpdate ? extractAttachmentUrls(currentUpdate) : [];
  const imageUrls = urls.filter((u) => getFileType(u) === "image");
  const otherUrlsCount = urls.length - imageUrls.length;
  const heroImage = imageUrls[0] || null;

  const channelCfg = getChannelConfig(
    activeChannel,
    parsed?.update_type || "Announcement"
  );
  const channelIdx = Math.max(
    0,
    TV_CHANNELS.findIndex((c) => c.key === activeChannel)
  );
  const knobRotation = channelIdx * 42 - 55;

  const formattedIndex = String(safeIndex + 1).padStart(2, "0");
  const formattedTotal = String(updates.length).padStart(2, "0");

  const slideVariants = {
    enter: (dir) =>
      prefersReducedMotion
        ? { opacity: 0 }
        : { opacity: 0, x: dir > 0 ? 40 : -40, scale: 0.985 },
    center: { opacity: 1, x: 0, scale: 1 },
    exit: (dir) =>
      prefersReducedMotion
        ? { opacity: 0 }
        : { opacity: 0, x: dir > 0 ? -40 : 40, scale: 0.985 },
  };

  return (
    <div
      className={`relative w-full mx-auto select-none ${
        isMobileCompact ? "max-w-[520px]" : "max-w-[760px] xl:max-w-[810px]"
      }`}
    >
      {/* ── Top Gold/Brass V-Antennas (Both Valid CSS Heights, Right-Offset) ── */}
      <div
        aria-hidden="true"
        className={`relative flex items-end justify-center pointer-events-none ${
          isMobileCompact
            ? "w-28 h-8 ml-auto mr-[12%]"
            : "w-44 h-12 ml-auto mr-[15%] -mb-0.5"
        }`}
      >
        {/* Left Antenna Rod */}
        <div
          className="absolute bottom-1 left-[42%] w-[4px] rounded-full origin-bottom"
          style={{
            height: isMobileCompact ? "36px" : "56px",
            transform: "translateX(-50%) rotate(-36deg)",
            background:
              "linear-gradient(90deg, #92400E 0%, #FDE68A 48%, #B45309 100%)",
            boxShadow: "0 2px 6px rgba(0,0,0,0.22)",
          }}
        >
          <span className="absolute -top-1.5 -left-[3px] w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-gradient-to-br from-[#FFFBEB] via-[#FBBF24] to-[#92400E] shadow-md" />
        </div>
        {/* Right Antenna Rod */}
        <div
          className="absolute bottom-1 left-[58%] w-[4px] rounded-full origin-bottom"
          style={{
            height: isMobileCompact ? "38px" : "60px",
            transform: "translateX(-50%) rotate(34deg)",
            background:
              "linear-gradient(90deg, #92400E 0%, #FDE68A 48%, #B45309 100%)",
            boxShadow: "0 2px 6px rgba(0,0,0,0.22)",
          }}
        >
          <span className="absolute -top-1.5 -left-[3px] w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-gradient-to-br from-[#FFFBEB] via-[#FBBF24] to-[#92400E] shadow-md" />
        </div>
        <div
          className="relative z-10 w-10 sm:w-12 h-3.5 sm:h-4 rounded-t-full border-t border-white/30"
          style={{
            background: "linear-gradient(180deg, #374151 0%, #111827 100%)",
          }}
        />
      </div>

      {/* ── OUTER MOLDED DEEP-GREEN 3D SHELL ── */}
      <div
        className={`relative ${
          isMobileCompact
            ? "rounded-[28px] p-[5px]"
            : "rounded-[42px] md:rounded-[54px] p-[8px] sm:p-[10px]"
        }`}
        style={{
          background:
            "linear-gradient(162deg, #3D9441 0%, #236B28 44%, #113B14 100%)",
          boxShadow:
            "0 30px 48px -10px rgba(32, 14, 3, 0.64), 0 10px 22px -4px rgba(30, 14, 4, 0.4), inset 0 2.5px 5px rgba(220, 252, 231, 0.58), inset 0 -8px 16px rgba(5, 28, 8, 0.78)",
        }}
      >
        {/* ── THICK SCULPTED GOLDEN-CREAM 3D CONCAVE BEVEL FRAME ── */}
        <div
          className={`relative ${
            isMobileCompact
              ? "rounded-[23px] p-2.5"
              : "rounded-[34px] md:rounded-[44px] p-4 sm:p-5 lg:p-[25px]"
          }`}
          style={{
            background:
              "linear-gradient(155deg, #FFFDF7 0%, #F9E9C8 26%, #E6C18B 70%, #BF8E52 100%)",
            boxShadow:
              "inset 0 5px 10px rgba(255, 255, 255, 0.96), inset 0 -12px 22px rgba(116, 68, 22, 0.44), 0 2px 6px rgba(0,0,0,0.38)",
          }}
        >
          {/* ── RECESSED DARK ESPRESSO FRONT FACEPLATE ── */}
          <div
            className={`flex ${
              isMobileCompact
                ? "rounded-[18px] p-1.5 flex-row gap-1.5"
                : "rounded-[24px] md:rounded-[34px] p-2.5 md:p-3.5 flex-row gap-2.5 md:gap-4"
            }`}
            style={{
              background:
                "linear-gradient(170deg, #332216 0%, #1F140D 55%, #120B07 100%)",
              boxShadow:
                "inset 0 7px 16px rgba(0, 0, 0, 0.95), 0 2px 0 rgba(255, 255, 255, 0.65)",
            }}
          >
            {/* ── LEFT: BOWED RETRO 4:3 CRT SCREEN VIEWPORT ── */}
            <div className="relative flex-1 min-w-0">
              <div
                className={`relative w-full overflow-hidden bg-[#0A0F0C] ${
                  isMobileCompact
                    ? "min-h-[192px] aspect-[16/11] rounded-[16px]"
                    : "aspect-[4/3] rounded-[22px] md:rounded-[32px]"
                }`}
                style={{
                  boxShadow:
                    "inset 0 0 34px rgba(0, 0, 0, 0.94), 0 0 0 3px #0E0805, 0 0 0 4px rgba(255,255,255,0.08)",
                }}
              >
                {/* Bowed CRT Glass Glossy Corner Highlight */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-30"
                  style={{
                    background:
                      "radial-gradient(ellipse 90% 55% at 18% 8%, rgba(255,255,255,0.18) 0%, rgba(255,255,255,0.04) 40%, transparent 65%)",
                  }}
                />
                {/* Subtle CRT Scanlines */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-30 opacity-[0.04]"
                  style={{
                    backgroundImage:
                      "repeating-linear-gradient(0deg, rgba(0,0,0,0.9) 0px, rgba(0,0,0,0.9) 1px, transparent 1px, transparent 3px)",
                  }}
                />

                {/* Brief Channel-Switch CRT Static Flash */}
                {!prefersReducedMotion && isPoweredOn && (
                  <motion.div
                    key={`flash-${channelFlashKey}`}
                    initial={{ opacity: 0.45 }}
                    animate={{ opacity: 0 }}
                    transition={{ duration: 0.22, ease: "easeOut" }}
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 z-30"
                    style={{
                      background:
                        "radial-gradient(circle, rgba(255,255,255,0.35) 0%, rgba(167,243,208,0.18) 50%, rgba(0,0,0,0.45) 100%)",
                    }}
                  />
                )}

                {/* SCREEN CONTENT STATES */}
                {!isPoweredOn ? (
                  <div className="relative z-20 w-full h-full flex flex-col items-center justify-center text-center px-4 bg-[radial-gradient(circle_at_center,#17241B_0%,#080C0A_70%)]">
                    <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center mb-2">
                      <Power className="w-5 h-5 text-rose-400" />
                    </div>
                    <p className="text-[10px] font-mono tracking-[0.2em] uppercase text-emerald-300/75">
                      Hive TV · Standby
                    </p>
                    <h3 className="text-sm sm:text-base font-extrabold text-white mt-0.5">
                      Television Powered Off
                    </h3>
                    <button
                      type="button"
                      onClick={onTogglePower}
                      className="mt-3 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-[11px] font-extrabold transition-all active:scale-95"
                    >
                      <Power className="w-3 h-3" />
                      Turn On TV
                    </button>
                  </div>
                ) : isLoading ? (
                  <div className="relative z-20 w-full h-full flex flex-col items-center justify-center text-center px-4 bg-[radial-gradient(circle_at_center,#163122_0%,#0B140F_85%)]">
                    <div className="w-9 h-9 rounded-full border-2 border-emerald-400/30 border-t-emerald-400 animate-spin mb-2.5" />
                    <p className="text-[11px] font-mono tracking-widest uppercase text-emerald-200/80">
                      Tuning Broadcast...
                    </p>
                  </div>
                ) : isError ? (
                  <div className="relative z-20 w-full h-full flex flex-col items-center justify-center text-center px-4 bg-[#111513]">
                    <div className="flex gap-1 mb-2.5 opacity-80">
                      <span className="w-3.5 h-5 rounded-sm bg-emerald-400" />
                      <span className="w-3.5 h-5 rounded-sm bg-amber-300" />
                      <span className="w-3.5 h-5 rounded-sm bg-rose-500" />
                      <span className="w-3.5 h-5 rounded-sm bg-sky-400" />
                    </div>
                    <h3 className="text-sm font-extrabold text-white">
                      Broadcast Signal Lost
                    </h3>
                    {onRetry && (
                      <button
                        type="button"
                        onClick={onRetry}
                        className="mt-2.5 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white text-slate-900 text-[11px] font-bold"
                      >
                        <RefreshCw className="w-3 h-3" />
                        Retry Signal
                      </button>
                    )}
                  </div>
                ) : !currentUpdate ? (
                  /* ── SUNNY EMPTY CHANNEL STATE (Vibrant & Clean!) ── */
                  <div className="relative z-20 w-full h-full flex flex-col items-center justify-center text-center px-5">
                    <TvScreenScenicArtwork
                      channelKey={activeChannel}
                      compact={isMobileCompact}
                    />
                    <div className="relative z-10 max-w-xs px-5 py-4 rounded-2xl bg-black/45 border border-white/20 backdrop-blur-md shadow-xl">
                      <div className="w-9 h-9 mx-auto rounded-xl bg-white/15 border border-white/20 flex items-center justify-center mb-2">
                        <Radio className="w-4.5 h-4.5 text-emerald-300" />
                      </div>
                      <span className="text-[9px] font-mono uppercase tracking-[0.2em] text-emerald-300 block mb-1">
                        Channel · {channelCfg.label}
                      </span>
                      <h3 className="text-sm sm:text-base font-black text-white">
                        No broadcasts available on this channel.
                      </h3>
                    </div>
                  </div>
                ) : (
                  <AnimatePresence mode="wait" custom={slideDirection}>
                    <motion.div
                      key={`${activeChannel}-${currentUpdate.id}`}
                      custom={slideDirection}
                      variants={slideVariants}
                      initial="enter"
                      animate="center"
                      exit="exit"
                      transition={{
                        duration: prefersReducedMotion ? 0.1 : 0.24,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      onClick={() => onOpenDetail(currentUpdate)}
                      className={`relative z-20 w-full h-full cursor-pointer group flex flex-col justify-between text-white ${
                        isMobileCompact ? "p-2.5" : "p-4 md:p-6"
                      }`}
                    >
                      {heroImage ? (
                        <>
                          <img
                            src={heroImage}
                            alt={parsed.title || "Announcement attachment"}
                            className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                          />
                          <div
                            aria-hidden="true"
                            className="absolute inset-0"
                            style={{
                              background:
                                "linear-gradient(105deg, rgba(10,28,18,0.92) 0%, rgba(12,32,20,0.72) 52%, rgba(10,24,16,0.38) 100%)",
                            }}
                          />
                        </>
                      ) : (
                        <TvScreenScenicArtwork
                          channelKey={activeChannel}
                          compact={isMobileCompact}
                        />
                      )}

                      {/* TOP SCREEN BAR */}
                      <div className="relative z-10 flex items-center justify-between gap-1.5">
                        <div className="flex items-center gap-1.5 min-w-0 flex-wrap">
                          <span
                            className={`inline-flex items-center gap-1 rounded-full bg-[#EF233C] text-white font-black tracking-wider uppercase shadow-md ${
                              isMobileCompact
                                ? "px-2 py-0.5 text-[8px]"
                                : "px-2.5 py-0.5 sm:py-1 text-[9px] sm:text-[10px]"
                            }`}
                          >
                            <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                            Now Playing
                          </span>
                          {!isMobileCompact && (
                            <span className="hidden sm:inline text-[11px] font-semibold text-white/85 truncate drop-shadow-sm">
                              {formatBroadcastDate(currentUpdate.created_at)}
                            </span>
                          )}
                        </div>

                        <div
                          className="flex items-center gap-1 shrink-0"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            type="button"
                            onClick={() => onLike(currentUpdate.id)}
                            aria-label="Like broadcast"
                            className={`inline-flex items-center gap-1 px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full text-[10px] sm:text-[11px] font-bold border transition-all backdrop-blur-sm ${
                              currentUpdate.liked
                                ? "bg-rose-500/90 border-rose-300/60 text-white"
                                : "bg-black/35 border-white/20 text-white/90 hover:bg-black/55"
                            }`}
                          >
                            <Heart
                              className={`w-2.5 h-2.5 sm:w-3 sm:h-3 ${
                                currentUpdate.liked ? "fill-white text-white" : ""
                              }`}
                            />
                            <span>{currentUpdate.like_count || 0}</span>
                          </button>

                          {canEditUpdate?.(currentUpdate) && (
                            <button
                              type="button"
                              onClick={() => onEdit(currentUpdate)}
                              aria-label="Edit announcement"
                              className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-black/35 hover:bg-black/60 border border-white/20 flex items-center justify-center text-white/90"
                            >
                              <Edit2 className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
                            </button>
                          )}
                          {canDeleteUpdate?.(currentUpdate) && (
                            <button
                              type="button"
                              onClick={() => onDelete(currentUpdate.id)}
                              aria-label="Delete announcement"
                              className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-black/35 hover:bg-rose-600/85 border border-white/20 flex items-center justify-center text-white/90"
                            >
                              <Trash2 className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
                            </button>
                          )}
                        </div>
                      </div>

                      {/* CENTER SCREEN BODY */}
                      <div
                        className={`relative z-10 my-auto py-1 ${
                          isMobileCompact
                            ? "max-w-[84%]"
                            : "max-w-[92%] sm:max-w-[66%]"
                        }`}
                      >
                        <h2
                          className={`font-black tracking-tight text-white leading-[1.08] drop-shadow-[0_2px_10px_rgba(0,0,0,0.45)] line-clamp-2 ${
                            isMobileCompact
                              ? "text-base"
                              : "text-xl sm:text-2xl md:text-[32px]"
                          }`}
                        >
                          {parsed.title ||
                            parsed.update_type ||
                            "Department Update"}
                        </h2>

                        <div
                          className={`rounded-full bg-amber-300/95 shadow-sm ${
                            isMobileCompact
                              ? "w-14 h-[2.5px] my-1.5"
                              : "w-20 sm:w-28 h-[3px] my-2 sm:my-2.5"
                          }`}
                        />

                        {parsed.description && (
                          <p
                            className={`text-white/95 font-medium leading-snug drop-shadow-sm line-clamp-2 ${
                              isMobileCompact
                                ? "text-[11px]"
                                : "text-xs sm:text-sm md:text-[15px] sm:line-clamp-3"
                            }`}
                          >
                            {parsed.description}
                          </p>
                        )}

                        {!isMobileCompact && (
                          <div className="flex flex-wrap items-center gap-1.5 mt-2.5">
                            {parsed.date_time && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-black/40 border border-white/20 text-[10px] font-semibold text-amber-200 backdrop-blur-sm">
                                <Calendar className="w-3 h-3" />
                                {formatEventDate(parsed.date_time)}
                              </span>
                            )}
                            {parsed.location && (
                              <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-black/40 border border-white/20 text-[10px] font-semibold text-white/90 backdrop-blur-sm">
                                <MapPin className="w-3 h-3" />
                                {parsed.location}
                              </span>
                            )}
                            {urls.length > 0 && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-black/40 border border-white/20 text-[10px] font-semibold text-emerald-200 backdrop-blur-sm">
                                <Paperclip className="w-3 h-3" />
                                {urls.length}{" "}
                                {urls.length === 1 ? "attachment" : "attachments"}
                                {otherUrlsCount > 0 ? " (docs/media)" : ""}
                              </span>
                            )}
                          </div>
                        )}
                      </div>

                      {/* BOTTOM SCREEN CONTROLS */}
                      <div
                        className="relative z-10 flex items-center justify-between gap-2 pt-0.5"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          onClick={onPrevSlide}
                          disabled={updates.length <= 1}
                          aria-label="Previous broadcast"
                          className={`rounded-full bg-black/45 hover:bg-black/75 disabled:opacity-35 border border-white/25 flex items-center justify-center text-white transition-all active:scale-95 backdrop-blur-sm ${
                            isMobileCompact ? "w-7 h-7" : "w-8 h-8 md:w-9 md:h-9"
                          }`}
                        >
                          <ChevronLeft
                            className={isMobileCompact ? "w-4 h-4" : "w-4 h-4 md:w-5 md:h-5"}
                          />
                        </button>

                        <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-black/45 border border-white/20 backdrop-blur-sm">
                          <span className="w-2 h-2 rounded-full bg-emerald-400" />
                          <span className="text-[10px] md:text-xs font-extrabold font-mono tracking-wider text-white tabular-nums">
                            {formattedIndex} / {formattedTotal}
                          </span>
                          {!isMobileCompact &&
                            updates.length > 1 &&
                            updates.length <= 8 && (
                              <div className="hidden md:flex items-center gap-1">
                                {updates.map((u, idx) => (
                                  <button
                                    key={u.id}
                                    type="button"
                                    onClick={() => onSelectSlide(idx)}
                                    aria-label={`Go to broadcast ${idx + 1}`}
                                    className={`h-1.5 rounded-full transition-all ${
                                      idx === safeIndex
                                        ? "w-4 bg-emerald-400"
                                        : "w-1.5 bg-white/40 hover:bg-white/70"
                                    }`}
                                  />
                                ))}
                              </div>
                            )}
                          {!isMobileCompact && (
                            <button
                              type="button"
                              onClick={() => onOpenDetail(currentUpdate)}
                              className="hidden sm:inline-flex items-center gap-1 text-[10px] font-bold text-emerald-300 hover:text-emerald-200 pl-1 border-l border-white/20"
                            >
                              <Maximize2 className="w-3 h-3" />
                              Details
                            </button>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={onNextSlide}
                          disabled={updates.length <= 1}
                          aria-label="Next broadcast"
                          className={`rounded-full bg-black/45 hover:bg-black/75 disabled:opacity-35 border border-white/25 flex items-center justify-center text-white transition-all active:scale-95 backdrop-blur-sm ${
                            isMobileCompact ? "w-7 h-7" : "w-8 h-8 md:w-9 md:h-9"
                          }`}
                        >
                          <ChevronRight
                            className={isMobileCompact ? "w-4 h-4" : "w-4 h-4 md:w-5 md:h-5"}
                          />
                        </button>
                      </div>
                    </motion.div>
                  </AnimatePresence>
                )}
              </div>
            </div>

            {/* ── RIGHT PANEL: Mobile Compact Strip OR Desktop Full Channel Panel ── */}
            {isMobileCompact ? (
              <div className="w-[74px] sm:w-[88px] shrink-0 rounded-[12px] p-2 flex flex-col items-center justify-between bg-gradient-to-b from-[#2A1E16] via-[#211710] to-[#170F0A] border border-white/[0.08]">
                <div className="flex items-center gap-1 pt-0.5">
                  <HiveTvEmblem className="w-3.5 h-3.5 shrink-0" />
                  <span className="text-[10px] font-black tracking-tight text-white whitespace-nowrap">
                    Hive TV
                  </span>
                </div>

                <div aria-hidden="true" className="w-full space-y-1.5 my-2">
                  {[0, 1, 2, 3, 4, 5].map((slot) => (
                    <div
                      key={slot}
                      className="h-1 rounded-full bg-[#0C0704] shadow-[inset_0_1px_1px_rgba(0,0,0,0.9),0_0.5px_0_rgba(255,255,255,0.08)]"
                    />
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    const next = TV_CHANNELS[(channelIdx + 1) % TV_CHANNELS.length];
                    onSelectChannel(next.key);
                  }}
                  aria-label="Turn tuning knob to switch channel"
                  className="relative w-10 h-10 rounded-full flex items-center justify-center shrink-0 transition-transform active:scale-95"
                  style={{
                    background:
                      "conic-gradient(from 135deg, #F8FAFC 0deg, #CBD5E1 65deg, #64748B 145deg, #F1F5F9 220deg, #475569 300deg, #F8FAFC 360deg)",
                    boxShadow:
                      "0 4px 10px rgba(0,0,0,0.75), inset 0 1px 2px rgba(255,255,255,0.85)",
                  }}
                >
                  <div
                    className="w-7 h-7 rounded-full relative transition-transform duration-300 ease-out"
                    style={{
                      transform: `rotate(${knobRotation}deg)`,
                      background:
                        "radial-gradient(circle at 35% 30%, #FFFFFF 0%, #CBD5E1 48%, #64748B 100%)",
                      boxShadow: "inset 0 2px 3px rgba(0,0,0,0.3)",
                    }}
                  >
                    <span className="absolute top-1 left-1/2 -translate-x-1/2 w-[3px] h-2 rounded-full bg-[#1E293B]" />
                  </div>
                </button>
              </div>
            ) : (
              <div className="w-[215px] lg:w-[238px] xl:w-[254px] shrink-0 rounded-[18px] md:rounded-[24px] p-3 lg:p-4 flex flex-col justify-between bg-gradient-to-b from-[#2A1C14] via-[#1F140E] to-[#140C08] border border-white/[0.08] shadow-[inset_0_1px_0_rgba(255,255,255,0.1)]">
                <div>
                  <div className="flex items-center justify-between gap-2 pb-2 border-b border-white/10">
                    <div className="flex items-center gap-2">
                      <HiveTvEmblem className="w-6 h-6 shrink-0" />
                      <span className="text-[17px] lg:text-lg font-black tracking-tight text-white">
                        Hive TV
                      </span>
                    </div>
                    <span
                      title={isPoweredOn ? "TV Active" : "TV Standby"}
                      className={`w-2.5 h-2.5 rounded-full transition-colors ${
                        isPoweredOn
                          ? "bg-emerald-400 shadow-[0_0_8px_#4ADE80]"
                          : "bg-rose-500 shadow-[0_0_6px_#F43F5E]"
                      }`}
                    />
                  </div>

                  <p className="text-[11px] font-semibold text-amber-100/75 mt-2.5 mb-2">
                    Select Channel
                  </p>

                  <div
                    className="flex flex-col gap-1.5"
                    role="tablist"
                    aria-label="Hive TV Channels"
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
                          className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-left text-xs font-bold transition-all duration-200 ${
                            isActive
                              ? "bg-gradient-to-r from-[#1A5D28] via-[#247D36] to-[#1C642B] text-white border border-emerald-400 shadow-[0_0_18px_rgba(74,222,128,0.42)]"
                              : "bg-white/[0.05] hover:bg-white/[0.11] text-stone-300 border border-white/[0.08]"
                          }`}
                        >
                          <span className="flex items-center gap-2 min-w-0">
                            <Icon
                              className={`w-3.5 h-3.5 shrink-0 ${
                                isActive ? "text-emerald-300" : "text-stone-400"
                              }`}
                            />
                            <span className="truncate">{ch.label}</span>
                          </span>
                          {isActive && (
                            <span
                              aria-hidden="true"
                              className="flex items-end gap-[2px] h-3 shrink-0"
                            >
                              <span className="w-[2px] h-1.5 rounded-full bg-emerald-300" />
                              <span className="w-[2px] h-2.5 rounded-full bg-emerald-300" />
                              <span className="w-[2px] h-3 rounded-full bg-emerald-300" />
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Flanking Brass-Accented Speaker Slats + Machined Brushed-Metal Rotary Dial */}
                <div className="flex items-center justify-between gap-2.5 pt-3 mt-2.5 border-t border-white/[0.08]">
                  <div aria-hidden="true" className="flex-1 space-y-1.5">
                    {[0, 1, 2, 3].map((slot) => (
                      <div
                        key={slot}
                        className="h-1 rounded-full bg-[#0A0603] shadow-[inset_0_1px_1px_rgba(0,0,0,0.95),0_1px_0_rgba(255,205,130,0.28)]"
                      />
                    ))}
                  </div>

                  {/* Machined Dial Collar */}
                  <button
                    type="button"
                    onClick={() => {
                      const next = TV_CHANNELS[(channelIdx + 1) % TV_CHANNELS.length];
                      onSelectChannel(next.key);
                    }}
                    aria-label="Turn tuning knob to switch channel"
                    title="Click dial to cycle channel"
                    className="relative w-12 h-12 lg:w-14 lg:h-14 rounded-full p-1 bg-[#0C0704] flex items-center justify-center shrink-0 transition-transform active:scale-95 focus:outline-none focus:ring-2 focus:ring-emerald-400/50 shadow-[0_6px_14px_rgba(0,0,0,0.8)]"
                  >
                    <div
                      className="w-full h-full rounded-full flex items-center justify-center"
                      style={{
                        background:
                          "conic-gradient(from 130deg, #F8FAFC 0deg, #CBD5E1 60deg, #64748B 130deg, #F5E6C8 205deg, #475569 290deg, #F8FAFC 360deg)",
                        boxShadow: "inset 0 1px 2px rgba(255,255,255,0.9)",
                      }}
                    >
                      <div
                        className="w-8 h-8 lg:w-9 lg:h-9 rounded-full relative transition-transform duration-300 ease-out"
                        style={{
                          transform: `rotate(${knobRotation}deg)`,
                          background:
                            "radial-gradient(circle at 32% 28%, #FFFFFF 0%, #E2E8F0 45%, #94A3B8 100%)",
                          boxShadow: "inset 0 2px 4px rgba(0,0,0,0.25)",
                        }}
                      >
                        <span className="absolute top-1 left-1/2 -translate-x-1/2 w-[3px] h-2.5 rounded-full bg-[#334155]" />
                      </div>
                    </div>
                  </button>

                  <div aria-hidden="true" className="flex-1 space-y-1.5">
                    {[0, 1, 2, 3].map((slot) => (
                      <div
                        key={slot}
                        className="h-1 rounded-full bg-[#0A0603] shadow-[inset_0_1px_1px_rgba(0,0,0,0.95),0_1px_0_rgba(255,205,130,0.28)]"
                      />
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── Substantial Tapered Amber-Teak TV Legs + Oak Desk Contact Shadows ── */}
      <div
        aria-hidden="true"
        className={`relative flex items-start justify-between -mt-1.5 pointer-events-none ${
          isMobileCompact ? "px-8" : "px-12 sm:px-20"
        }`}
      >
        {/* Soft horizontal shadow belly under TV cabinet */}
        <div
          className="absolute -bottom-3 inset-x-10 h-5 rounded-full opacity-55 blur-[4px]"
          style={{
            background: "radial-gradient(ellipse, rgba(28, 12, 2, 0.72) 0%, transparent 72%)",
          }}
        />
        <div className="relative">
          <div
            className="absolute -bottom-1.5 -left-2 w-10 h-3 rounded-full opacity-75 blur-[2px]"
            style={{ background: "radial-gradient(ellipse, rgba(20,8,1,0.85) 0%, transparent 72%)" }}
          />
          <div
            className={`relative ${
              isMobileCompact ? "w-4 h-5" : "w-5 sm:w-6 h-7 sm:h-8"
            } rounded-b-lg`}
            style={{
              transform: "perspective(110px) rotate(14deg)",
              background: "linear-gradient(90deg, #7C2D12 0%, #EA580C 38%, #9A3412 100%)",
              boxShadow: "inset 1px 0 2px rgba(255, 220, 180, 0.55)",
            }}
          />
        </div>
        <div className="relative">
          <div
            className="absolute -bottom-1.5 -right-2 w-10 h-3 rounded-full opacity-75 blur-[2px]"
            style={{ background: "radial-gradient(ellipse, rgba(20,8,1,0.85) 0%, transparent 72%)" }}
          />
          <div
            className={`relative ${
              isMobileCompact ? "w-4 h-5" : "w-5 sm:w-6 h-7 sm:h-8"
            } rounded-b-lg`}
            style={{
              transform: "perspective(110px) rotate(-14deg)",
              background: "linear-gradient(90deg, #9A3412 0%, #EA580C 62%, #7C2D12 100%)",
              boxShadow: "inset -1px 0 2px rgba(255, 220, 180, 0.55)",
            }}
          />
        </div>
      </div>
    </div>
  );
}
