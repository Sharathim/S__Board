import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  Calendar,
  ChevronLeft,
  ChevronRight,
  FileText,
  Heart,
  MapPin,
  Pause,
  Play,
} from "lucide-react";
import {
  extractAttachmentUrls,
  formatEventDate,
  formatTime,
  getCategoryMeta,
  getFileType,
  parseAnnouncementContent,
} from "./updateHelpers";

/**
 * Interactive 3D Spatial Card Deck (Coverflow) view mode for browsing
 * announcements with tactile perspective depth on desktop, tablet, and mobile.
 */
export default function Deck3DView({
  updates = [],
  onOpenDetail,
  onOpenLightbox,
  onLike,
  prefersReducedMotion = false,
  compact = false,
}) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [autoPlay, setAutoPlay] = useState(false);

  useEffect(() => {
    if (updates.length === 0) setActiveIdx(0);
    else if (activeIdx >= updates.length) setActiveIdx(0);
  }, [updates.length, activeIdx]);

  useEffect(() => {
    if (!autoPlay || updates.length <= 1) return;
    const id = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % updates.length);
    }, 4500);
    return () => clearInterval(id);
  }, [autoPlay, updates.length]);

  useEffect(() => {
    const onKey = (e) => {
      const tag = document.activeElement?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.key === "ArrowRight") {
        setActiveIdx((p) => (p + 1) % Math.max(1, updates.length));
      } else if (e.key === "ArrowLeft") {
        setActiveIdx(
          (p) => (p - 1 + Math.max(1, updates.length)) % Math.max(1, updates.length)
        );
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [updates.length]);

  if (updates.length === 0) return null;

  const goPrev = () =>
    setActiveIdx((p) => (p - 1 + updates.length) % updates.length);
  const goNext = () => setActiveIdx((p) => (p + 1) % updates.length);

  // Determine shortest cyclic offset so deck wraps cleanly
  const getCyclicOffset = (idx) => {
    const n = updates.length;
    let diff = idx - activeIdx;
    if (n > 2) {
      if (diff > n / 2) diff -= n;
      if (diff < -n / 2) diff += n;
    }
    return diff;
  };

  return (
    <div className="w-full space-y-4 select-none">
      {/* 3D Perspective Deck Stage */}
      <div
        className={`relative w-full overflow-hidden rounded-3xl border border-[#DCE5D1] bg-gradient-to-b from-[#FBFDF8] via-[#F4F7F0] to-[#EAF1E2] ${
          compact ? "h-[395px]" : "h-[430px] sm:h-[460px]"
        }`}
        style={{ perspective: "1450px" }}
      >
        {/* Subtle Studio Stage Floor Shadow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 w-[78%] h-10 rounded-full bg-[#244028]/10 blur-xl"
        />

        <div
          className="relative w-full h-full flex items-center justify-center"
          style={{ transformStyle: "preserve-3d" }}
        >
          {updates.map((upd, idx) => {
            const offset = getCyclicOffset(idx);
            const absOffset = Math.abs(offset);
            if (absOffset > 2) return null;

            const isCenter = offset === 0;
            const parsed = parseAnnouncementContent(upd.content);
            const meta = getCategoryMeta(parsed.update_type);
            const urls = extractAttachmentUrls(upd);
            const imageUrls = urls.filter((u) => getFileType(u) === "image");
            const otherCount = urls.filter((u) => getFileType(u) !== "image").length;

            const shiftPct = compact ? offset * 62 : offset * 56;
            const translateZ = -absOffset * 130;
            const rotateY = prefersReducedMotion ? 0 : offset * -20;
            const scale = isCenter ? 1 : absOffset === 1 ? 0.87 : 0.74;
            const opacity = isCenter ? 1 : absOffset === 1 ? 0.86 : 0.48;

            return (
              <motion.article
                key={upd.id}
                onClick={() => {
                  if (!isCenter) setActiveIdx(idx);
                }}
                drag={isCenter && updates.length > 1 ? "x" : false}
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.18}
                dragSnapToOrigin
                onDragEnd={(_, info) => {
                  if (info.offset.x < -55) goNext();
                  else if (info.offset.x > 55) goPrev();
                }}
                animate={{
                  x: `${shiftPct}%`,
                  z: translateZ,
                  rotateY,
                  scale,
                  opacity,
                }}
                transition={{
                  type: "spring",
                  stiffness: 260,
                  damping: 26,
                }}
                style={{
                  zIndex: 30 - absOffset * 10,
                  transformStyle: "preserve-3d",
                }}
                className={`absolute w-[84%] sm:w-[400px] md:w-[440px] rounded-[26px] bg-white border ${
                  isCenter
                    ? "border-[#A9D19B] shadow-[0_24px_54px_-16px_rgba(20,52,26,0.28)] cursor-grab active:cursor-grabbing"
                    : "border-[#DCE5D1] shadow-lg cursor-pointer hover:brightness-[0.98]"
                } overflow-hidden flex flex-col justify-between ${
                  compact ? "h-[340px]" : "h-[372px] sm:h-[395px]"
                }`}
              >
                {/* Category Header Bar */}
                <div className={`h-1.5 w-full bg-gradient-to-r ${meta.accentGrad}`} />

                <div className="p-4 sm:p-5 flex-1 flex flex-col min-h-0">
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-[10px] font-extrabold ${meta.badgeClass}`}
                    >
                      <meta.icon className="w-3 h-3" />
                      {parsed.update_type || "Announcement"}
                    </span>
                    <span className="text-[11px] font-semibold text-gray-400">
                      {formatTime(upd.created_at)}
                    </span>
                  </div>

                  <h3
                    onClick={(e) => {
                      if (!isCenter) return;
                      e.stopPropagation();
                      onOpenDetail(upd);
                    }}
                    className={`font-black text-[#17241B] leading-snug line-clamp-2 ${
                      compact ? "text-base" : "text-lg"
                    } ${isCenter ? "hover:text-[#1F7D31] cursor-pointer" : ""}`}
                  >
                    {parsed.title || parsed.update_type || "Department Update"}
                  </h3>

                  {parsed.description && (
                    <p className="text-xs sm:text-[13px] text-[#526256] leading-relaxed mt-1.5 line-clamp-3">
                      {parsed.description}
                    </p>
                  )}

                  {imageUrls.length > 0 && (
                    <div
                      onClick={(e) => {
                        if (!isCenter) return;
                        e.stopPropagation();
                        onOpenLightbox(imageUrls, 0);
                      }}
                      className="mt-3 flex-1 min-h-[100px] rounded-xl overflow-hidden border border-[#E5EDE0] bg-[#F4F7F0] relative"
                    >
                      <img
                        src={imageUrls[0]}
                        alt={parsed.title || "Notice media"}
                        className="w-full h-full object-cover"
                      />
                      {imageUrls.length > 1 && (
                        <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded-full bg-black/70 text-white text-[10px] font-bold">
                          +{imageUrls.length - 1}
                        </span>
                      )}
                    </div>
                  )}

                  {imageUrls.length === 0 && (parsed.date_time || parsed.location || otherCount > 0) && (
                    <div className="mt-auto pt-3 flex flex-wrap gap-1.5">
                      {parsed.date_time && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#F4F7F0] text-[11px] font-semibold text-[#2E4233]">
                          <Calendar className="w-3 h-3 text-emerald-700" />
                          {formatEventDate(parsed.date_time)}
                        </span>
                      )}
                      {parsed.location && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-50 text-[11px] font-semibold text-amber-900">
                          <MapPin className="w-3 h-3 text-amber-700" />
                          {parsed.location}
                        </span>
                      )}
                      {otherCount > 0 && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200 text-[11px] font-semibold text-slate-700">
                          <FileText className="w-3 h-3 text-[#1F7D31]" />
                          {otherCount} {otherCount === 1 ? "file" : "files"}
                        </span>
                      )}
                    </div>
                  )}
                </div>

                {/* Footer */}
                <div className="px-4 sm:px-5 py-3 bg-[#FAFDF7] border-t border-[#EDF3E6] flex items-center justify-between gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (!isCenter) {
                        setActiveIdx(idx);
                        return;
                      }
                      onLike(upd.id);
                    }}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                      upd.liked
                        ? "bg-rose-50 border-rose-200 text-rose-600"
                        : "bg-white border-gray-200 text-gray-500 hover:text-rose-500"
                    }`}
                  >
                    <Heart
                      className={`w-3.5 h-3.5 ${
                        upd.liked ? "fill-rose-500 text-rose-500" : ""
                      }`}
                    />
                    <span>{upd.like_count || 0}</span>
                  </button>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (isCenter) onOpenDetail(upd);
                      else setActiveIdx(idx);
                    }}
                    className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-[#17241B] hover:bg-[#24382A] text-white text-xs font-bold transition-colors cursor-pointer"
                  >
                    {isCenter ? "Open Notice" : "Focus"}
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>

      {/* Deck Scrubber Controls */}
      <div className="flex items-center justify-between gap-3 px-1">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={goPrev}
            disabled={updates.length <= 1}
            aria-label="Previous card"
            className="w-9 h-9 rounded-full bg-white border border-[#DCE5D1] hover:bg-[#F0F6EA] text-[#17241B] flex items-center justify-center shadow-xs disabled:opacity-40 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="text-xs font-extrabold text-[#425446] tabular-nums px-1">
            {activeIdx + 1} / {updates.length}
          </span>
          <button
            type="button"
            onClick={goNext}
            disabled={updates.length <= 1}
            aria-label="Next card"
            className="w-9 h-9 rounded-full bg-white border border-[#DCE5D1] hover:bg-[#F0F6EA] text-[#17241B] flex items-center justify-center shadow-xs disabled:opacity-40 cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
          {updates.length > 1 && (
            <button
              type="button"
              onClick={() => setAutoPlay((v) => !v)}
              aria-label={autoPlay ? "Pause 3D deck rotation" : "Auto-play 3D deck"}
              className={`inline-flex items-center gap-1.5 px-3 h-9 rounded-full border text-xs font-bold transition-colors cursor-pointer ${
                autoPlay
                  ? "bg-[#E9F5E3] border-[#9AD08E] text-[#155E24]"
                  : "bg-white border-[#DCE5D1] text-[#4E5E52] hover:bg-[#F4F7F0]"
              }`}
            >
              {autoPlay ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">{autoPlay ? "Playing" : "Auto-Cycle"}</span>
            </button>
          )}
        </div>

        <div className="hidden sm:flex items-center gap-1.5 overflow-x-auto max-w-[260px]">
          {updates.slice(0, 12).map((u, i) => (
            <button
              key={u.id}
              type="button"
              onClick={() => setActiveIdx(i)}
              aria-label={`Focus card ${i + 1}`}
              className={`h-2 rounded-full transition-all shrink-0 cursor-pointer ${
                i === activeIdx ? "w-5 bg-[#1F7D31]" : "w-2 bg-[#D3E0C7] hover:bg-[#B2C9A0]"
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
