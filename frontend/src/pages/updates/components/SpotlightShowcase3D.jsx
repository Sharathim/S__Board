import { useRef } from "react";
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
} from "framer-motion";
import {
  ArrowUpRight,
  Calendar,
  ChevronLeft,
  ChevronRight,
  FileText,
  MapPin,
  Paperclip,
  Pause,
  Play,
  Sparkles,
  Tag,
} from "lucide-react";
import {
  extractAttachmentUrls,
  formatEventDate,
  formatShortDate,
  formatTime,
  getCategoryMeta,
  getFileType,
  parseAnnouncementContent,
} from "./updateHelpers";
import { LikeButton } from "./UpdateMedia";

/**
 * Tactile 3D Studio Brass Pushpin mounted at the top center of the Spotlight Noticeboard.
 */
function StudioBrassPin({ colorHex = "#1F7D31" }) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute -top-3.5 left-1/2 -translate-x-1/2 z-30 flex flex-col items-center"
    >
      {/* Pin Cap */}
      <div
        className="w-7 h-7 rounded-full border-2 border-white/80 flex items-center justify-center shadow-[0_6px_12px_rgba(20,40,22,0.28)]"
        style={{
          background: `radial-gradient(circle at 32% 30%, #FFFFFF 0%, ${colorHex} 38%, #0E3416 100%)`,
        }}
      >
        <div className="w-2 h-2 rounded-full bg-white/55 -translate-x-0.5 -translate-y-0.5" />
      </div>
      {/* Contact Shadow Dot */}
      <div className="w-4 h-1.5 rounded-full bg-black/20 blur-[1px] -mt-0.5" />
    </div>
  );
}

/**
 * Interactive 3D Tilting Spotlight Showcase Deck.
 * Renders stacked background sheets when multiple highlights exist and responds
 * smoothly to mouse 3D tilt on desktop without causing React re-renders.
 */
export default function SpotlightShowcase3D({
  update,
  total,
  index,
  isAutoPlaying,
  onToggleAutoPlay,
  onPrev,
  onNext,
  onSelectIdx,
  onOpenDetail,
  onOpenLightbox,
  onLike,
  prefersReducedMotion = false,
}) {
  const cardRef = useRef(null);
  const rotX = useMotionValue(0);
  const rotY = useMotionValue(0);
  const sheenX = useMotionValue(50);
  const sheenY = useMotionValue(50);

  const springRotX = useSpring(rotX, { stiffness: 180, damping: 20 });
  const springRotY = useSpring(rotY, { stiffness: 180, damping: 20 });
  const sheenGrad = useMotionTemplate`radial-gradient(circle at ${sheenX}% ${sheenY}%, rgba(255,255,255,0.28) 0%, rgba(255,255,255,0) 60%)`;

  if (!update) return null;

  const parsed = parseAnnouncementContent(update.content);
  const meta = getCategoryMeta(parsed.update_type);
  const urls = extractAttachmentUrls(update);
  const imageUrls = urls.filter((u) => getFileType(u) === "image");
  const videoUrls = urls.filter((u) => getFileType(u) === "video");
  const docUrls = urls.filter((u) => getFileType(u) === "document");

  const handleMouseMove = (e) => {
    if (prefersReducedMotion || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    rotY.set((px - 0.5) * 4.5);
    rotX.set((0.5 - py) * 4.0);
    sheenX.set(px * 100);
    sheenY.set(py * 100);
  };

  const handleMouseLeave = () => {
    rotX.set(0);
    rotY.set(0);
    sheenX.set(50);
    sheenY.set(50);
  };

  return (
    <div
      className="relative pt-3 pb-2"
      style={{ perspective: "1300px" }}
    >
      {/* Stacked Background Depth Sheets (visible when multiple items) */}
      {total > 1 && (
        <>
          <div
            aria-hidden="true"
            className="hidden sm:block absolute inset-x-6 top-5 bottom-0 rounded-[28px] bg-[#EEF4E6] border border-[#D4E2C6] rotate-[1.1deg] translate-y-2 shadow-sm pointer-events-none"
          />
          {total > 2 && (
            <div
              aria-hidden="true"
              className="hidden sm:block absolute inset-x-10 top-6 bottom-0 rounded-[28px] bg-[#E5EEDB] border border-[#C8DAB7] -rotate-[1.1deg] translate-y-3.5 shadow-sm pointer-events-none"
            />
          )}
        </>
      )}

      {/* Interactive 3D Tilting Foreground Board */}
      <motion.div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={
          prefersReducedMotion
            ? undefined
            : {
                rotateX: springRotX,
                rotateY: springRotY,
                transformStyle: "preserve-3d",
              }
        }
        className="relative z-10 rounded-[28px] bg-white border border-[#D6E4C8] shadow-[0_20px_48px_-18px_rgba(20,52,26,0.2),0_4px_12px_rgba(20,52,26,0.05)]"
      >
        <StudioBrassPin colorHex={meta.pinHex} />

        {/* Dynamic mouse-tracked sheen overlay */}
        {!prefersReducedMotion && (
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-[28px] z-20"
            style={{ background: sheenGrad }}
          />
        )}

        <div className="overflow-hidden rounded-[28px]">
          <AnimatePresence mode="wait">
            <motion.div
              key={update.id}
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -10 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="grid grid-cols-1 lg:grid-cols-12"
            >
              {/* Left Editorial Content Column */}
              <div className="lg:col-span-7 p-5 sm:p-7 lg:p-8 flex flex-col justify-between gap-5">
                <div>
                  {/* Top Pill + Date + Deck Navigation */}
                  <div className="flex items-center justify-between gap-2 flex-wrap mb-3.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-[11px] font-extrabold shadow-xs ${meta.badgeClass}`}
                      >
                        <meta.icon className="w-3.5 h-3.5 shrink-0" />
                        Spotlight · {parsed.update_type || "Announcement"}
                      </span>
                      <span className="text-xs font-semibold text-[#647568]">
                        {formatShortDate(update.created_at)} · {formatTime(update.created_at)}
                      </span>
                    </div>

                    {total > 1 && (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={onToggleAutoPlay}
                          aria-label={isAutoPlaying ? "Pause highlight cycle" : "Auto-play highlights"}
                          title={isAutoPlaying ? "Pause auto-cycle" : "Auto-cycle highlights"}
                          className={`w-8 h-8 rounded-full border flex items-center justify-center transition-colors cursor-pointer ${
                            isAutoPlaying
                              ? "bg-[#E9F5E3] border-[#9AD08E] text-[#155E24]"
                              : "bg-[#F4F7F0] border-[#DCE5D1] text-[#4E5E52] hover:bg-[#E7F0DF]"
                          }`}
                        >
                          {isAutoPlaying ? (
                            <Pause className="w-3.5 h-3.5" />
                          ) : (
                            <Play className="w-3.5 h-3.5 translate-x-[0.5px]" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={onPrev}
                          aria-label="Previous highlight"
                          className="w-8 h-8 rounded-full bg-[#F4F7F0] hover:bg-[#E4EEDB] border border-[#DCE5D1] text-[#17241B] flex items-center justify-center transition-colors cursor-pointer"
                        >
                          <ChevronLeft className="w-4 h-4" />
                        </button>
                        <span className="text-[11px] font-extrabold text-[#4E5E52] tabular-nums px-1">
                          {index + 1} / {total}
                        </span>
                        <button
                          type="button"
                          onClick={onNext}
                          aria-label="Next highlight"
                          className="w-8 h-8 rounded-full bg-[#F4F7F0] hover:bg-[#E4EEDB] border border-[#DCE5D1] text-[#17241B] flex items-center justify-center transition-colors cursor-pointer"
                        >
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Headline */}
                  <h2
                    onClick={onOpenDetail}
                    className="text-xl sm:text-2xl lg:text-[27px] font-black text-[#17241B] tracking-tight leading-[1.2] cursor-pointer hover:text-[#1F7D31] transition-colors"
                  >
                    {parsed.title || parsed.update_type || "Department Update"}
                  </h2>

                  {/* Description */}
                  {parsed.description && (
                    <p className="text-sm sm:text-[15px] text-[#4A5A4E] leading-relaxed mt-2.5 line-clamp-3">
                      {parsed.description}
                    </p>
                  )}

                  {/* Metadata Chips: Date, Location, Attachments, Tags */}
                  {(parsed.date_time ||
                    parsed.location ||
                    urls.length > 0 ||
                    (Array.isArray(parsed.tags) && parsed.tags.length > 0)) && (
                    <div className="flex flex-wrap items-center gap-2 mt-4">
                      {parsed.date_time && (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-[#F4F7F0] border border-[#DCE5D1] text-[#283B2C] text-xs font-semibold">
                          <Calendar className="w-3.5 h-3.5 text-emerald-700" />
                          {formatEventDate(parsed.date_time)}
                        </span>
                      )}
                      {parsed.location && (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-amber-50 border border-amber-200/70 text-amber-900 text-xs font-semibold">
                          <MapPin className="w-3.5 h-3.5 text-amber-700" />
                          {parsed.location}
                        </span>
                      )}
                      {urls.length > 0 && (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-slate-50 border border-slate-200 text-slate-700 text-xs font-semibold">
                          <Paperclip className="w-3.5 h-3.5 text-slate-500" />
                          {urls.length} {urls.length === 1 ? "attachment" : "attachments"}
                        </span>
                      )}
                      {Array.isArray(parsed.tags) &&
                        parsed.tags.slice(0, 3).map((tag, i) => (
                          <span
                            key={i}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#EEF5E7] border border-[#D4E2C6] text-[#1E4F28] text-[11px] font-bold"
                          >
                            <Tag className="w-3 h-3 text-[#248D37]" />
                            {tag}
                          </span>
                        ))}
                    </div>
                  )}
                </div>

                {/* Bottom Action Row */}
                <div className="flex items-center justify-between gap-3 pt-3.5 border-t border-[#EDF3E6]">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <LikeButton
                      liked={update.liked}
                      count={update.like_count}
                      onClick={onLike}
                    />
                    <button
                      type="button"
                      onClick={onOpenDetail}
                      className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-[#17241B] hover:bg-[#233829] text-white text-xs font-extrabold shadow-[0_8px_18px_-6px_rgba(23,36,27,0.45)] active:scale-95 transition-all cursor-pointer"
                    >
                      Read Full Notice
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {total > 1 && (
                    <div className="hidden sm:flex items-center gap-1.5">
                      {Array.from({ length: total }).map((_, i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() => onSelectIdx(i)}
                          aria-label={`Highlight ${i + 1}`}
                          className={`h-2 rounded-full transition-all cursor-pointer ${
                            i === index
                              ? "w-6 bg-[#1F7D31]"
                              : "w-2 bg-[#D6E3CB] hover:bg-[#AFC89E]"
                          }`}
                        />
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Right 3D Framed Media / Poster Stage */}
              <div className="lg:col-span-5 bg-[#F4F7F0] border-t lg:border-t-0 lg:border-l border-[#E2EBD9] p-3.5 sm:p-4 flex items-center justify-center">
                {imageUrls.length > 0 ? (
                  <button
                    type="button"
                    onClick={() => onOpenLightbox(imageUrls, 0)}
                    className="w-full h-full min-h-[220px] max-h-[300px] rounded-2xl overflow-hidden relative group cursor-pointer focus:outline-none border border-white shadow-[0_12px_28px_-12px_rgba(20,40,22,0.3)]"
                  >
                    <img
                      src={imageUrls[0]}
                      alt={parsed.title || "Update preview"}
                      className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                    {imageUrls.length > 1 && (
                      <span className="absolute bottom-3 right-3 px-3 py-1 rounded-full bg-black/75 text-white text-xs font-bold backdrop-blur-sm">
                        +{imageUrls.length - 1} photos
                      </span>
                    )}
                    <span className="absolute bottom-3 left-3 px-2.5 py-1 rounded-full bg-white/90 text-[#17241B] text-[11px] font-bold opacity-0 group-hover:opacity-100 transition-opacity shadow">
                      Inspect media ↗
                    </span>
                  </button>
                ) : videoUrls.length > 0 ? (
                  <div className="w-full h-full min-h-[220px] max-h-[300px] rounded-2xl overflow-hidden bg-slate-900 border border-white shadow-lg">
                    <video
                      src={videoUrls[0]}
                      controls
                      className="w-full h-full object-cover"
                    />
                  </div>
                ) : docUrls.length > 0 ? (
                  <div
                    onClick={onOpenDetail}
                    className="w-full h-full min-h-[220px] rounded-2xl p-6 bg-gradient-to-br from-[#FBFDF8] to-[#E9F3DF] border border-[#CFE2BD] shadow-inner flex flex-col justify-between cursor-pointer group"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#1D5E29] bg-white px-2.5 py-1 rounded-full border border-[#D4E2C6]">
                        Document Notice
                      </span>
                      <div className="w-10 h-10 rounded-xl bg-[#1F7D31] text-white flex items-center justify-center shadow-md group-hover:scale-105 transition-transform">
                        <FileText className="w-5 h-5" />
                      </div>
                    </div>
                    <div className="my-auto py-3">
                      <p className="text-sm font-black text-[#17241B] line-clamp-2">
                        {decodeURIComponent(
                          docUrls[0].split("/").pop()?.split("?")[0] || "Attached Document"
                        )}
                      </p>
                      <p className="text-xs text-[#58665B] mt-1">
                        {docUrls.length} attached {docUrls.length === 1 ? "file" : "files"} ready to preview
                      </p>
                    </div>
                    <div className="inline-flex items-center gap-1 text-xs font-extrabold text-[#1F7D31]">
                      Open notice & attachments
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </div>
                  </div>
                ) : (
                  <div
                    onClick={onOpenDetail}
                    className={`w-full h-full min-h-[220px] rounded-2xl p-6 bg-gradient-to-br ${meta.accentGrad} text-white relative overflow-hidden flex flex-col justify-between cursor-pointer group shadow-[0_12px_26px_-10px_rgba(20,56,28,0.35)]`}
                  >
                    {/* Decorative 3D Geometric Rings */}
                    <div
                      aria-hidden="true"
                      className="absolute -right-10 -bottom-10 w-44 h-44 rounded-full border-[18px] border-white/10 group-hover:scale-110 transition-transform duration-500"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute -right-2 -top-8 w-28 h-28 rounded-full bg-white/10 blur-sm"
                    />

                    <div className="relative z-10 flex items-center justify-between gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-widest bg-white/15 px-2.5 py-1 rounded-full backdrop-blur-xs truncate">
                        {parsed.department}
                      </span>
                      <div className="w-9 h-9 rounded-xl bg-white/15 backdrop-blur-xs flex items-center justify-center shrink-0">
                        <meta.icon className="w-5 h-5 text-white" />
                      </div>
                    </div>

                    <div className="relative z-10 my-auto py-4">
                      <div className="inline-flex items-center gap-1 text-[10px] uppercase tracking-widest text-white/80 font-extrabold">
                        <Sparkles className="w-3 h-3" />
                        {parsed.update_type}
                      </div>
                      <p className="text-lg font-black leading-snug mt-1.5 line-clamp-2">
                        {parsed.title ||
                          parsed.description?.slice(0, 80) ||
                          "Department Notice"}
                      </p>
                    </div>

                    <div className="relative z-10 flex items-center justify-between text-xs font-bold text-white/90">
                      <span>Open full notice</span>
                      <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}
