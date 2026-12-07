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
import { Logo } from "../../../components/ui/Logo";
import {
  TV_CHANNELS,
  getChannelConfig,
  parseAnnouncementContent,
  extractAttachmentUrls,
  getFileType,
  formatBroadcastDate,
  formatEventDate,
} from "./hiveTvUtils";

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
        : { opacity: 0, x: dir > 0 ? 44 : -44, scale: 0.985 },
    center: { opacity: 1, x: 0, scale: 1 },
    exit: (dir) =>
      prefersReducedMotion
        ? { opacity: 0 }
        : { opacity: 0, x: dir > 0 ? -44 : 44, scale: 0.985 },
  };

  return (
    <div
      className={`relative w-full mx-auto select-none ${
        isMobileCompact ? "max-w-[520px]" : "max-w-[960px]"
      }`}
    >
      {/* ── Top Metallic Rabbit-Ear V-Antennas ── */}
      <div
        aria-hidden="true"
        className={`relative mx-auto flex items-end justify-center pointer-events-none ${
          isMobileCompact ? "w-28 h-8 ml-auto mr-[18%]" : "w-36 h-10 sm:h-12"
        }`}
      >
        {/* Left Antenna Rod */}
        <div
          className={`absolute bottom-1 left-[42%] w-[2.5px] sm:w-[3px] rounded-full origin-bottom ${
            isMobileCompact ? "h-9" : "h-12 sm:h-14"
          }`}
          style={{
            transform: "translateX(-50%) rotate(-34deg)",
            background:
              "linear-gradient(90deg, #737B84 0%, #F1F5F9 45%, #64748B 100%)",
            boxShadow: "0 2px 4px rgba(0,0,0,0.3)",
          }}
        >
          <span className="absolute -top-1 -left-[3px] w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-gradient-to-br from-white via-slate-300 to-slate-600 shadow" />
        </div>
        {/* Right Antenna Rod */}
        <div
          className={`absolute bottom-1 left-[58%] w-[2.5px] sm:w-[3px] rounded-full origin-bottom ${
            isMobileCompact ? "h-10" : "h-14 sm:h-16"
          }`}
          style={{
            transform: "translateX(-50%) rotate(32deg)",
            background:
              "linear-gradient(90deg, #737B84 0%, #F1F5F9 45%, #64748B 100%)",
            boxShadow: "0 2px 4px rgba(0,0,0,0.3)",
          }}
        >
          <span className="absolute -top-1 -left-[3px] w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-gradient-to-br from-white via-slate-300 to-slate-600 shadow" />
        </div>
        {/* Base Dome */}
        <div
          className="relative z-10 w-8 sm:w-10 h-3 sm:h-3.5 rounded-t-full border-t border-white/40"
          style={{
            background: "linear-gradient(180deg, #94A3B8 0%, #334155 100%)",
          }}
        />
      </div>

      {/* ── 3D Retro Cream Television Cabinet ── */}
      <div
        className={`relative ${
          isMobileCompact
            ? "rounded-[24px] p-2"
            : "rounded-[28px] sm:rounded-[36px] p-2.5 sm:p-4 lg:p-[18px]"
        }`}
        style={{
          background:
            "linear-gradient(160deg, #FFF7E8 0%, #F1E1C6 28%, #DEC39C 72%, #B89365 100%)",
          boxShadow:
            "0 24px 44px -14px rgba(18, 9, 3, 0.62), 0 8px 18px -6px rgba(18, 9, 3, 0.42), inset 0 2px 4px rgba(255, 255, 255, 0.9), inset 0 -8px 14px rgba(105, 67, 32, 0.38)",
          border: "1px solid rgba(255, 245, 224, 0.85)",
        }}
      >
        {/* Inner Espresso Chassis */}
        <div
          className={`flex ${
            isMobileCompact
              ? "rounded-[18px] p-1.5 flex-row gap-1.5"
              : "rounded-[22px] sm:rounded-[28px] p-2 sm:p-3 flex-col lg:flex-row gap-3 sm:gap-3.5"
          }`}
          style={{
            background:
              "linear-gradient(170deg, #32241A 0%, #20160F 55%, #160F0A 100%)",
            boxShadow:
              "inset 0 3px 10px rgba(0, 0, 0, 0.85), 0 1px 0 rgba(255, 255, 255, 0.35)",
          }}
        >
          {/* ── LEFT: Curved CRT Screen Viewport ── */}
          <div className="relative flex-1 min-w-0">
            <div
              className={`relative w-full overflow-hidden bg-[#0A0F0C] ${
                isMobileCompact
                  ? "min-h-[192px] aspect-[16/11] rounded-[14px]"
                  : "min-h-[245px] sm:min-h-0 sm:aspect-[16/9.6] rounded-[18px] sm:rounded-[22px]"
              }`}
              style={{
                boxShadow:
                  "inset 0 0 24px rgba(0, 0, 0, 0.88), 0 0 0 2px #140D08, 0 0 0 3px rgba(255,255,255,0.08)",
              }}
            >
              {/* Glass CRT Glare Sweep */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-30"
                style={{
                  background:
                    "linear-gradient(122deg, rgba(255,255,255,0.12) 0%, rgba(255,255,255,0.03) 26%, transparent 46%)",
                }}
              />
              {/* Subtle CRT Scanlines */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-30 opacity-[0.06]"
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
                <div
                  className="relative z-20 w-full h-full flex flex-col items-center justify-center text-center px-4"
                  style={{ background: channelCfg.screenGradient }}
                >
                  <div className="w-10 h-10 rounded-xl bg-black/25 border border-white/15 flex items-center justify-center mb-2">
                    <Radio className="w-5 h-5 text-white/80" />
                  </div>
                  <span className="text-[9px] font-mono uppercase tracking-[0.18em] text-white/70 mb-0.5">
                    Channel · {channelCfg.label}
                  </span>
                  <h3 className="text-sm sm:text-base font-black text-white">
                    No broadcasts available on this channel.
                  </h3>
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
                      isMobileCompact ? "p-2.5" : "p-3.5 sm:p-5 md:p-6"
                    }`}
                    style={{ background: channelCfg.screenGradient }}
                  >
                    {/* Announcement Image OR Subtle Vector Illustration */}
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
                              "linear-gradient(100deg, rgba(10,24,16,0.92) 0%, rgba(12,30,20,0.74) 55%, rgba(10,24,16,0.42) 100%)",
                          }}
                        />
                      </>
                    ) : (
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 overflow-hidden opacity-90"
                      >
                        <div
                          className="absolute -right-10 -top-10 w-44 sm:w-56 h-44 sm:h-56 rounded-full"
                          style={{
                            background:
                              "radial-gradient(circle, rgba(255,255,255,0.22) 0%, transparent 70%)",
                          }}
                        />
                        <svg
                          viewBox="0 0 600 130"
                          preserveAspectRatio="none"
                          className="absolute bottom-0 inset-x-0 w-full h-14 sm:h-24 opacity-45"
                        >
                          <path
                            d="M0 78 Q 140 20, 310 68 T 600 42 L 600 130 L 0 130 Z"
                            fill="#092919"
                          />
                          <path
                            d="M0 95 Q 200 50, 390 88 T 600 72 L 600 130 L 0 130 Z"
                            fill="#061B10"
                          />
                        </svg>
                        <div
                          className={`absolute right-3 sm:right-8 top-1/2 -translate-y-1/2 rounded-full bg-white/[0.08] border border-white/15 flex items-center justify-center ${
                            isMobileCompact
                              ? "w-16 h-16"
                              : "hidden sm:flex w-28 h-28 md:w-36 md:h-36"
                          }`}
                        >
                          <channelCfg.icon
                            className={`text-white/35 -rotate-12 ${
                              isMobileCompact ? "w-8 h-8" : "w-14 h-14 md:w-16 md:h-16"
                            }`}
                          />
                        </div>
                      </div>
                    )}

                    {/* TOP SCREEN BAR */}
                    <div className="relative z-10 flex items-center justify-between gap-1.5">
                      <div className="flex items-center gap-1.5 min-w-0 flex-wrap">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full bg-[#E11D48] text-white font-black tracking-wider uppercase shadow-md ${
                            isMobileCompact
                              ? "px-2 py-0.5 text-[8px]"
                              : "px-2.5 py-0.5 sm:py-1 text-[9px] sm:text-[10px]"
                          }`}
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                          Now Playing
                        </span>
                        {!isMobileCompact && (
                          <>
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-black/35 border border-white/15 text-[10px] font-bold text-emerald-200 backdrop-blur-sm">
                              {parsed.update_type || "Announcement"}
                            </span>
                            <span className="hidden sm:inline text-[11px] font-medium text-white/75 truncate">
                              {formatBroadcastDate(currentUpdate.created_at)}
                            </span>
                          </>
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
                              : "bg-black/35 border-white/15 text-white/85 hover:bg-black/55"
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
                            className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-black/35 hover:bg-black/60 border border-white/15 flex items-center justify-center text-white/85"
                          >
                            <Edit2 className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
                          </button>
                        )}
                        {canDeleteUpdate?.(currentUpdate) && (
                          <button
                            type="button"
                            onClick={() => onDelete(currentUpdate.id)}
                            aria-label="Delete announcement"
                            className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-black/35 hover:bg-rose-600/85 border border-white/15 flex items-center justify-center text-white/85"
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
                          ? "max-w-[82%]"
                          : "max-w-[96%] sm:max-w-[74%]"
                      }`}
                    >
                      {!isMobileCompact && (
                        <p className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-emerald-300/90 truncate mb-1">
                          {parsed.department}
                        </p>
                      )}

                      <h2
                        className={`font-black tracking-tight text-white leading-[1.12] drop-shadow-[0_2px_8px_rgba(0,0,0,0.45)] line-clamp-2 ${
                          isMobileCompact
                            ? "text-base"
                            : "text-lg sm:text-2xl md:text-[30px]"
                        }`}
                      >
                        {parsed.title ||
                          parsed.update_type ||
                          "Department Update"}
                      </h2>

                      <div
                        className={`rounded-full bg-amber-300/90 shadow-sm ${
                          isMobileCompact
                            ? "w-14 h-[2.5px] my-1.5"
                            : "w-16 sm:w-24 h-[3px] my-1.5 sm:my-2.5"
                        }`}
                      />

                      {parsed.description && (
                        <p
                          className={`text-white/90 font-medium leading-snug drop-shadow-sm line-clamp-2 ${
                            isMobileCompact
                              ? "text-[11px]"
                              : "text-xs sm:text-sm md:text-[15px] sm:line-clamp-3"
                          }`}
                        >
                          {parsed.description}
                        </p>
                      )}

                      {!isMobileCompact && (
                        <div className="flex flex-wrap items-center gap-1.5 mt-2">
                          {parsed.date_time && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-black/35 border border-white/15 text-[10px] font-semibold text-amber-200 backdrop-blur-sm">
                              <Calendar className="w-3 h-3" />
                              {formatEventDate(parsed.date_time)}
                            </span>
                          )}
                          {parsed.location && (
                            <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-black/35 border border-white/15 text-[10px] font-semibold text-white/85 backdrop-blur-sm">
                              <MapPin className="w-3 h-3" />
                              {parsed.location}
                            </span>
                          )}
                          {urls.length > 0 && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-black/35 border border-white/15 text-[10px] font-semibold text-emerald-200 backdrop-blur-sm">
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
                        className={`rounded-full bg-black/45 hover:bg-black/70 disabled:opacity-35 border border-white/20 flex items-center justify-center text-white transition-all active:scale-95 backdrop-blur-sm ${
                          isMobileCompact ? "w-7 h-7" : "w-8 h-8 sm:w-9 sm:h-9"
                        }`}
                      >
                        <ChevronLeft
                          className={isMobileCompact ? "w-4 h-4" : "w-4 h-4 sm:w-5 sm:h-5"}
                        />
                      </button>

                      <div className="flex items-center gap-2 px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full bg-black/45 border border-white/15 backdrop-blur-sm">
                        {updates.length > 1 && (
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                        )}
                        <span className="text-[10px] sm:text-xs font-extrabold font-mono tracking-wider text-white tabular-nums">
                          {formattedIndex} / {formattedTotal}
                        </span>
                        {!isMobileCompact &&
                          updates.length > 1 &&
                          updates.length <= 8 && (
                            <div className="hidden sm:flex items-center gap-1">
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
                            className="hidden sm:inline-flex items-center gap-1 text-[10px] font-bold text-emerald-300 hover:text-emerald-200 pl-1 border-l border-white/15"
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
                        className={`rounded-full bg-black/45 hover:bg-black/70 disabled:opacity-35 border border-white/20 flex items-center justify-center text-white transition-all active:scale-95 backdrop-blur-sm ${
                          isMobileCompact ? "w-7 h-7" : "w-8 h-8 sm:w-9 sm:h-9"
                        }`}
                      >
                        <ChevronRight
                          className={isMobileCompact ? "w-4 h-4" : "w-4 h-4 sm:w-5 sm:h-5"}
                        />
                      </button>
                    </div>
                  </motion.div>
                </AnimatePresence>
              )}
            </div>
          </div>

          {/* ── RIGHT PANEL: Mobile Compact Strip (Logo + Grille + Rotary Dial) OR Desktop Full Channel Panel ── */}
          {isMobileCompact ? (
            <div className="w-[74px] sm:w-[88px] shrink-0 rounded-[12px] p-2 flex flex-col items-center justify-between bg-gradient-to-b from-[#2A1E16] via-[#211710] to-[#170F0A] border border-white/[0.06]">
              {/* Mini Hive TV Lockup */}
              <div className="flex items-center gap-1 pt-0.5">
                <Logo variant="icon" className="w-3.5 h-3.5 shrink-0" />
                <span className="text-[10px] font-black tracking-tight text-white whitespace-nowrap">
                  Hive TV
                </span>
              </div>

              {/* Horizontal Speaker Louvers */}
              <div aria-hidden="true" className="w-full space-y-1.5 my-2">
                {[0, 1, 2, 3, 4, 5].map((slot) => (
                  <div
                    key={slot}
                    className="h-1 rounded-full bg-[#0C0704] shadow-[inset_0_1px_1px_rgba(0,0,0,0.9),0_0.5px_0_rgba(255,255,255,0.08)]"
                  />
                ))}
              </div>

              {/* Metallic Rotary Dial */}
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
                    "conic-gradient(from 135deg, #F8FAFC 0deg, #94A3B8 75deg, #475569 145deg, #E2E8F0 220deg, #64748B 300deg, #F8FAFC 360deg)",
                  boxShadow:
                    "0 4px 10px rgba(0,0,0,0.7), inset 0 1px 2px rgba(255,255,255,0.8)",
                }}
              >
                <div
                  className="w-7 h-7 rounded-full relative transition-transform duration-300 ease-out"
                  style={{
                    transform: `rotate(${knobRotation}deg)`,
                    background:
                      "radial-gradient(circle at 35% 30%, #FFFFFF 0%, #CBD5E1 48%, #64748B 100%)",
                    boxShadow: "inset 0 2px 3px rgba(0,0,0,0.28)",
                  }}
                >
                  <span className="absolute top-1 left-1/2 -translate-x-1/2 w-[3px] h-2 rounded-full bg-[#1E293B]" />
                </div>
              </button>
            </div>
          ) : (
            <div className="lg:w-[248px] xl:w-[266px] shrink-0 rounded-[16px] sm:rounded-[20px] p-3.5 sm:p-4 flex flex-col justify-between bg-gradient-to-b from-[#2A1E16] via-[#211710] to-[#170F0A] border border-white/[0.06] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
              <div>
                <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-white/10">
                  <div className="flex items-center gap-2">
                    <Logo variant="icon" className="w-6 h-6 shrink-0" />
                    <span className="text-lg font-black tracking-tight text-white">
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

                <p className="text-[11px] font-semibold text-amber-100/65 mt-3 mb-2">
                  Select Channel
                </p>

                <div
                  className="grid grid-cols-2 lg:grid-cols-1 gap-1.5 sm:gap-2"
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
                        className={`w-full flex items-center justify-between gap-2 px-3 py-2 sm:py-2.5 rounded-xl text-left text-xs font-bold transition-all duration-200 ${
                          isActive
                            ? "bg-gradient-to-r from-[#1A5826] via-[#217030] to-[#195324] text-white border border-emerald-400/80 shadow-[0_0_16px_rgba(74,222,128,0.28)]"
                            : "bg-white/[0.05] hover:bg-white/[0.1] text-stone-300 border border-white/[0.07]"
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

              <div className="hidden lg:flex items-center justify-between gap-3 pt-4 mt-3 border-t border-white/[0.07]">
                <div aria-hidden="true" className="flex-1 space-y-1.5">
                  {[0, 1, 2, 3].map((slot) => (
                    <div
                      key={slot}
                      className="h-1.5 rounded-full bg-[#0D0805] shadow-[inset_0_1px_2px_rgba(0,0,0,0.9),0_1px_0_rgba(255,255,255,0.06)]"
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
                  title="Click dial to cycle channel"
                  className="relative w-12 h-12 rounded-full flex items-center justify-center shrink-0 transition-transform active:scale-95 focus:outline-none focus:ring-2 focus:ring-emerald-400/50"
                  style={{
                    background:
                      "conic-gradient(from 135deg, #F8FAFC 0deg, #94A3B8 75deg, #475569 145deg, #E2E8F0 220deg, #64748B 300deg, #F8FAFC 360deg)",
                    boxShadow:
                      "0 6px 12px rgba(0,0,0,0.7), inset 0 1px 2px rgba(255,255,255,0.8)",
                  }}
                >
                  <div
                    className="w-9 h-9 rounded-full relative transition-transform duration-300 ease-out"
                    style={{
                      transform: `rotate(${knobRotation}deg)`,
                      background:
                        "radial-gradient(circle at 35% 30%, #FFFFFF 0%, #CBD5E1 48%, #64748B 100%)",
                      boxShadow: "inset 0 2px 4px rgba(0,0,0,0.28)",
                    }}
                  >
                    <span className="absolute top-1 left-1/2 -translate-x-1/2 w-1 h-2.5 rounded-full bg-[#1E293B]" />
                  </div>
                </button>

                <div aria-hidden="true" className="w-8 space-y-1.5">
                  {[0, 1, 2, 3].map((slot) => (
                    <div
                      key={slot}
                      className="h-1.5 rounded-full bg-[#0D0805] shadow-[inset_0_1px_2px_rgba(0,0,0,0.9),0_1px_0_rgba(255,255,255,0.06)]"
                    />
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── Tapered Wooden TV Legs ── */}
      <div
        aria-hidden="true"
        className={`flex items-start justify-between -mt-1 pointer-events-none ${
          isMobileCompact ? "px-8" : "px-10 sm:px-20"
        }`}
      >
        <div
          className={`${
            isMobileCompact ? "w-3.5 h-5" : "w-4 sm:w-5 h-6 sm:h-7"
          } rounded-b-lg`}
          style={{
            transform: "perspective(100px) rotate(12deg)",
            background: "linear-gradient(90deg, #52290F 0%, #8A4D22 50%, #3E1D09 100%)",
            boxShadow: "0 10px 10px -2px rgba(15, 7, 2, 0.65)",
          }}
        />
        <div
          className={`${
            isMobileCompact ? "w-3.5 h-5" : "w-4 sm:w-5 h-6 sm:h-7"
          } rounded-b-lg`}
          style={{
            transform: "perspective(100px) rotate(-12deg)",
            background: "linear-gradient(90deg, #52290F 0%, #8A4D22 50%, #3E1D09 100%)",
            boxShadow: "0 10px 10px -2px rgba(15, 7, 2, 0.65)",
          }}
        />
      </div>
    </div>
  );
}
