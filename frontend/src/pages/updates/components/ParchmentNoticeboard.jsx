import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  ArrowRight,
  Bookmark,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Clock,
  Edit2,
  FileText,
  Flame,
  Heart,
  MapPin,
  Megaphone,
  Paperclip,
  Pause,
  Play,
  Plus,
  RefreshCw,
  Search,
  Tag,
  Trash2,
  X,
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
import { CategoryArtworkThumbnail } from "./UpdatesIllustrations";

const CATEGORY_TITLES = {
  all: "All Updates",
  announcements: "Announcements",
  events: "Events",
  achievements: "Achievements",
};

const AUTO_SLIDE_MS = 5000;

const slideVariants = {
  enter: (dir) => ({
    x: dir > 0 ? "100%" : "-100%",
    opacity: 0.35,
  }),
  center: {
    x: "0%",
    opacity: 1,
  },
  exit: (dir) => ({
    x: dir > 0 ? "-100%" : "100%",
    opacity: 0.35,
  }),
};

/**
 * Twin glossy 3D green binder rings looping cleanly into dark punch holes
 * across the top edge of the Honey-Oak Noticeboard.
 */
function GreenBinderClip({ leftClass = "left-[17%]" }) {
  const uid = useId();
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute -top-4 ${leftClass} z-30 flex flex-col items-center`}
    >
      <svg
        viewBox="0 0 36 44"
        className="w-7 h-9 overflow-visible drop-shadow-[0_4px_6px_rgba(20,54,14,0.28)]"
      >
        <defs>
          <linearGradient id={`binderLoop-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#94F264" />
            <stop offset="45%" stopColor="#45A92A" />
            <stop offset="100%" stopColor="#1B5D13" />
          </linearGradient>
        </defs>
        <circle
          cx="18"
          cy="36"
          r="6.5"
          fill="#2A1C0D"
          stroke="#B68B4B"
          strokeWidth="1.5"
        />
        <path
          d="M 13,34 L 13,12 C 13,5 23,5 23,12 L 23,33"
          fill="none"
          stroke={`url(#binderLoop-${uid})`}
          strokeWidth="6.5"
          strokeLinecap="round"
        />
        <path
          d="M 11.5,24 L 11.5,12 C 11.5,8 15,7 16.5,7.5"
          fill="none"
          stroke="rgba(255,255,255,0.6)"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}

/**
 * Organic torn/deckled parchment bottom edge SVG.
 */
function TornPaperBottomEdge({ fill = "#FFFDF6", className = "" }) {
  return (
    <svg
      viewBox="0 0 600 18"
      preserveAspectRatio="none"
      aria-hidden="true"
      className={`w-full h-3.5 block ${className}`}
    >
      <path
        d="M0,0 L600,0 L600,9 Q580,14 558,8 Q535,3 512,11 Q488,16 462,9 Q438,3 414,12 Q390,15 366,8 Q342,4 318,11 Q294,16 268,9 Q244,4 220,12 Q196,15 172,9 Q148,3 124,11 Q98,16 74,9 Q48,4 24,11 Q12,14 0,8 Z"
        fill={fill}
      />
    </svg>
  );
}

function NoticeRowCard({
  update,
  isSaved,
  onToggleSave,
  onLike,
  onOpenDetail,
  onOpenLightbox,
  canEdit,
  canDelete,
  openKebab,
  onToggleKebab,
  onCloseKebab,
  onEdit,
  onDelete,
}) {
  const menuRef = useRef(null);

  useEffect(() => {
    if (!openKebab) return;
    const onDown = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        onCloseKebab?.();
      }
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [openKebab, onCloseKebab]);

  const parsed = parseAnnouncementContent(update.content);
  const meta = getCategoryMeta(parsed.update_type);
  const urls = extractAttachmentUrls(update);
  const imageUrls = urls.filter((u) => getFileType(u) === "image");
  const otherUrls = urls.filter((u) => getFileType(u) !== "image");
  const isEvent = (parsed.update_type || "").toLowerCase() === "event";

  return (
    <article className="group relative rounded-[20px] bg-white border border-[#E7DEC4] hover:border-[#9EC98B] shadow-[0_6px_18px_-8px_rgba(84,54,18,0.16)] transition-colors p-3.5 sm:p-4 flex flex-col sm:flex-row gap-3.5 sm:gap-4">
      {/* Left Square-Rounded Visual Thumbnail (Uploaded Media OR Pure-SVG Art) */}
      <div className="w-full sm:w-[136px] md:w-[146px] h-[142px] sm:h-[124px] rounded-2xl overflow-hidden shrink-0 border border-[#E5DEC9] bg-[#EEF5E6] relative">
        {imageUrls.length > 0 ? (
          <button
            type="button"
            onClick={() => onOpenLightbox(imageUrls, 0)}
            className="w-full h-full relative cursor-pointer focus:outline-none group/img"
          >
            <img
              src={imageUrls[0]}
              alt={parsed.title || "Update media"}
              loading="lazy"
              className="w-full h-full object-cover group-hover/img:scale-[1.04] transition-transform duration-300"
            />
            {imageUrls.length > 1 && (
              <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded-full bg-black/75 text-white text-[10px] font-bold">
                +{imageUrls.length - 1}
              </span>
            )}
          </button>
        ) : (
          <button
            type="button"
            onClick={onOpenDetail}
            className="w-full h-full cursor-pointer focus:outline-none"
            aria-label={`Open ${parsed.title || "notice"}`}
          >
            <CategoryArtworkThumbnail
              updateType={parsed.update_type}
              dateTime={parsed.date_time}
              createdAt={update.created_at}
              className="w-full h-full"
            />
          </button>
        )}
      </div>

      {/* Right Content Column */}
      <div className="flex-1 min-w-0 flex flex-col justify-between gap-2">
        <div>
          {/* Top Row: Category Badge + Sample Tag + Timestamp + Bookmark + Kebab */}
          <div className="flex items-center justify-between gap-2 flex-nowrap mb-1.5">
            <div className="flex items-center gap-1.5 min-w-0 flex-1">
              <span
                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-[11px] font-extrabold shrink-0 ${meta.badgeClass}`}
              >
                <meta.icon className="w-3 h-3 shrink-0" />
                {parsed.update_type || "Announcement"}
              </span>
              {update.isMock && (
                <span className="hidden sm:inline-flex px-2 py-0.5 rounded-full bg-[#F4F2EA] border border-[#E2DCC9] text-[9.5px] font-bold text-[#7A715B] shrink-0">
                  Sample
                </span>
              )}
              <span className="text-[11px] font-semibold text-[#6F7B71] truncate min-w-0">
                {formatShortDate(update.created_at)} ·{" "}
                {formatTime(update.created_at)}
                {update.is_edited ? " · Edited" : ""}
              </span>
            </div>

            <div className="flex items-center gap-0.5 shrink-0">
              <button
                type="button"
                onClick={onToggleSave}
                aria-label={isSaved ? "Remove bookmark" : "Bookmark notice"}
                title={isSaved ? "Saved" : "Save notice"}
                className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                  isSaved
                    ? "bg-[#E9F5E3] text-[#1F7D31]"
                    : "text-gray-400 hover:bg-[#F5F7F0] hover:text-[#17241B]"
                }`}
              >
                <Bookmark
                  className={`w-4 h-4 ${
                    isSaved ? "fill-[#1F7D31] text-[#1F7D31]" : ""
                  }`}
                />
              </button>

              {(canEdit || canDelete) && (
                <div className="relative" ref={menuRef}>
                  <button
                    type="button"
                    onClick={onToggleKebab}
                    aria-label="Update actions"
                    className="w-8 h-8 rounded-full text-gray-400 hover:text-gray-700 hover:bg-gray-100 flex items-center justify-center font-bold cursor-pointer"
                  >
                    ···
                  </button>
                  {openKebab && (
                    <div className="absolute right-0 mt-1 w-32 bg-white border border-gray-200 rounded-xl shadow-xl z-30 py-1 animate-fade-in">
                      {canEdit && (
                        <button
                          type="button"
                          onClick={onEdit}
                          className="w-full text-left px-3.5 py-2 text-xs font-bold text-gray-700 hover:bg-gray-50 flex items-center gap-2 cursor-pointer"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                          Edit
                        </button>
                      )}
                      {canDelete && (
                        <button
                          type="button"
                          onClick={onDelete}
                          className="w-full text-left px-3.5 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50 flex items-center gap-2 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Delete
                        </button>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Headline */}
          <h3
            onClick={onOpenDetail}
            className="text-base sm:text-[18px] font-black text-[#17241B] group-hover:text-[#1F7D31] transition-colors leading-snug cursor-pointer line-clamp-2"
          >
            {parsed.title || parsed.update_type || "Department Update"}
          </h3>

          {/* Description */}
          {parsed.description && (
            <p className="text-xs sm:text-[13px] text-[#536056] leading-relaxed mt-1 line-clamp-2">
              {parsed.description}
            </p>
          )}

          {/* Attachments, Venue, Date, Tags */}
          {(urls.length > 0 ||
            parsed.date_time ||
            parsed.location ||
            (Array.isArray(parsed.tags) && parsed.tags.length > 0)) && (
            <div className="flex flex-wrap items-center gap-1.5 mt-2.5">
              {urls.length > 0 && (
                <button
                  type="button"
                  onClick={onOpenDetail}
                  className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#F4F5F0] border border-[#E0E4D8] text-[11px] font-semibold text-[#3C4A3E] hover:bg-[#EAEFE4] cursor-pointer"
                >
                  <Paperclip className="w-3 h-3 text-[#5B6D60]" />
                  {urls.length}{" "}
                  {urls.length === 1 ? "attachment" : "attachments"}
                </button>
              )}
              {otherUrls.slice(0, 1).map((u, idx) => {
                const name = decodeURIComponent(
                  u.split("/").pop()?.split("?")[0] || "File"
                );
                return (
                  <a
                    key={idx}
                    href={u}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#F4F7F0] border border-[#DCE5D1] text-[11px] font-semibold text-[#1F7D31] hover:underline max-w-[160px]"
                  >
                    <FileText className="w-3 h-3 shrink-0" />
                    <span className="truncate">{name}</span>
                  </a>
                );
              })}
              {parsed.date_time && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#EFF7E7] text-[11px] font-semibold text-[#1D5E29]">
                  <Calendar className="w-3 h-3" />
                  {formatEventDate(parsed.date_time)}
                </span>
              )}
              {parsed.location && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-50 text-[11px] font-semibold text-amber-900 max-w-[150px]">
                  <MapPin className="w-3 h-3 shrink-0 text-amber-600" />
                  <span className="truncate">{parsed.location}</span>
                </span>
              )}
              {Array.isArray(parsed.tags) &&
                parsed.tags.slice(0, 2).map((tag, i) => (
                  <span
                    key={i}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-100 text-[10.5px] font-bold text-slate-600"
                  >
                    <Tag className="w-2.5 h-2.5 text-[#1F7D31]" />
                    {tag}
                  </span>
                ))}
            </div>
          )}
        </div>

        {/* Bottom Interactive Footer */}
        <div className="flex items-center justify-between gap-2 pt-1.5">
          <button
            type="button"
            onClick={onLike}
            aria-label={update.liked ? "Unlike notice" : "Like notice"}
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold border transition-all cursor-pointer active:scale-95 ${
              update.liked
                ? "bg-rose-50 border-rose-200 text-rose-600"
                : "bg-[#FAFDF7] border-[#E2E6DC] text-[#58665B] hover:border-rose-200 hover:text-rose-500"
            }`}
          >
            <Heart
              className={`w-3.5 h-3.5 ${
                update.liked ? "fill-rose-500 text-rose-500" : "text-rose-400"
              }`}
            />
            <span className="tabular-nums">{update.like_count || 0}</span>
          </button>

          <button
            type="button"
            onClick={onOpenDetail}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-gradient-to-b from-[#2E7D20] to-[#1A5812] hover:brightness-105 text-white text-xs font-extrabold shadow-[0_6px_14px_-4px_rgba(26,88,18,0.45)] active:scale-95 transition-all cursor-pointer"
          >
            <span>{isEvent ? "View Details" : "Read Notice"}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </article>
  );
}

/**
 * Center Honey-Oak Clipboard + Twin Green Binder Clips + Stacked Torn-Edge Parchment Noticeboard
 * with smooth looping right-to-left auto-sliding carousel and Left/Right pagination arrows.
 */
export default function ParchmentNoticeboard({
  updates = [],
  activeCategory = "all",
  searchTerm = "",
  onSearchChange,
  sortBy = "latest",
  onToggleSort,
  savedOnly = false,
  onToggleSavedOnly,
  savedIds = [],
  onToggleSaveId,
  isLoading = false,
  isError = false,
  onRetry,
  onClearFilters,
  canCompose = false,
  onOpenCreate,
  onLike,
  onOpenDetail,
  onOpenLightbox,
  canEditUpdate,
  canDeleteUpdate,
  openKebabId,
  setOpenKebabId,
  onEdit,
  onDelete,
  cardsPerPage = 2,
  modalOpen = false,
  reducedMotion = false,
}) {
  const categoryTitle = CATEGORY_TITLES[activeCategory] || "All Updates";

  // Chunk updates into carousel pages (2 cards per slide on desktop, 1 on mobile)
  const pages = useMemo(() => {
    const size = Math.max(1, cardsPerPage);
    const out = [];
    for (let i = 0; i < updates.length; i += size) {
      out.push(updates.slice(i, i + size));
    }
    return out;
  }, [updates, cardsPerPage]);

  // [pageIndex, direction]: direction = 1 moves right-to-left; -1 moves left-to-right
  const [[currentPage, direction], setSlide] = useState([0, 1]);
  const [autoPlay, setAutoPlay] = useState(true);
  const [isHovered, setIsHovered] = useState(false);
  const touchStartX = useRef(null);

  // Reset to first page when filters change
  useEffect(() => {
    setSlide([0, 1]);
  }, [activeCategory, searchTerm, sortBy, savedOnly, cardsPerPage]);

  // Clamp page index cleanly if updates shrink
  useEffect(() => {
    if (pages.length === 0) {
      setSlide([0, 1]);
    } else if (currentPage >= pages.length) {
      setSlide([0, 1]);
    }
  }, [pages.length, currentPage]);

  const goNext = useCallback(() => {
    if (pages.length <= 1) return;
    setOpenKebabId?.(null);
    setSlide(([idx]) => [(idx + 1) % pages.length, 1]);
  }, [pages.length, setOpenKebabId]);

  const goPrev = useCallback(() => {
    if (pages.length <= 1) return;
    setOpenKebabId?.(null);
    setSlide(([idx]) => [(idx - 1 + pages.length) % pages.length, -1]);
  }, [pages.length, setOpenKebabId]);

  const goToPage = useCallback(
    (targetIdx) => {
      if (targetIdx === currentPage || pages.length <= 1) return;
      setOpenKebabId?.(null);
      setSlide(([idx]) => [targetIdx, targetIdx > idx ? 1 : -1]);
    },
    [currentPage, pages.length, setOpenKebabId]
  );

  // Smooth continuous auto-slide every AUTO_SLIDE_MS when >1 page, looping back to page 1 cleanly
  useEffect(() => {
    if (
      !autoPlay ||
      reducedMotion ||
      isHovered ||
      modalOpen ||
      openKebabId ||
      pages.length <= 1
    ) {
      return;
    }
    const timer = setInterval(() => {
      setSlide(([idx]) => [(idx + 1) % pages.length, 1]);
    }, AUTO_SLIDE_MS);
    return () => clearInterval(timer);
  }, [autoPlay, reducedMotion, isHovered, modalOpen, openKebabId, pages.length]);

  const safeIdx = pages.length > 0 ? currentPage % pages.length : 0;
  const activePageItems = pages[safeIdx] || [];

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches?.[0]?.clientX ?? null;
  };
  const handleTouchEnd = (e) => {
    if (touchStartX.current === null || pages.length <= 1) return;
    const endX = e.changedTouches?.[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    touchStartX.current = null;
    if (delta < -45) goNext();
    else if (delta > 45) goPrev();
  };

  return (
    <div
      className="relative pt-4 pb-2"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Outer Honey-Oak Wooden Clipboard Frame */}
      <div
        className="relative rounded-[28px] p-2.5 sm:p-3.5 border border-[#C9934B]/60"
        style={{
          background:
            "linear-gradient(160deg, #F3CE94 0%, #E5B772 52%, #D49E52 100%)",
          boxShadow:
            "0 24px 48px -18px rgba(84, 52, 14, 0.3), inset 0 2px 2px rgba(255, 245, 224, 0.7), inset 0 -4px 8px rgba(132, 82, 22, 0.24)",
        }}
      >
        <GreenBinderClip leftClass="left-[16%] sm:left-[18%]" />
        <GreenBinderClip leftClass="right-[16%] sm:right-[18%]" />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-4 top-3 bottom-1 rounded-2xl bg-[#EFE1BF] rotate-[-0.6deg] shadow-sm"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-3.5 top-3.5 bottom-1.5 rounded-2xl bg-[#FBF3DF] rotate-[0.5deg] shadow-sm"
        />

        {/* Foreground Main Cream Parchment Sheet */}
        <div className="relative z-10 rounded-t-[20px] bg-gradient-to-b from-[#FFFDF7] via-[#FDF8EB] to-[#FAF1D9] border-x border-t border-[#EFE3C4] shadow-[0_8px_20px_-8px_rgba(92,62,18,0.18)]">
          {/* Board Internal Header Bar */}
          <div className="px-4 sm:px-5 pt-4 pb-3 border-b border-[#EFE3C4] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <span className="w-2.5 h-2.5 rounded-full bg-[#2B7A1F] shrink-0" />
              <h2 className="text-sm sm:text-base font-black text-[#17241B] tracking-tight truncate">
                {categoryTitle}
              </h2>
              <span className="px-2 py-0.5 rounded-full bg-[#EAF4DF] border border-[#CFE2BD] text-[#1D5E29] text-[10.5px] font-extrabold tabular-nums shrink-0">
                {updates.length}
              </span>
            </div>

            <div className="flex flex-wrap sm:flex-nowrap items-center gap-2">
              <div className="relative flex-1 sm:w-[185px]">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#7A715B]" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder="Search notices..."
                  aria-label="Search notices"
                  className="w-full pl-8 pr-7 py-1.5 text-xs font-medium rounded-full bg-white/90 border border-[#E2D6B8] text-[#17241B] placeholder-[#8A816B] focus:outline-none focus:ring-2 focus:ring-[#2B7A1F]/25"
                />
                {searchTerm && (
                  <button
                    type="button"
                    onClick={() => onSearchChange("")}
                    aria-label="Clear search"
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={onToggleSort}
                title="Toggle sort order"
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full border text-[11px] font-bold transition-colors shrink-0 cursor-pointer ${
                  sortBy === "popular"
                    ? "bg-rose-50 border-rose-200 text-rose-700"
                    : "bg-white/90 border-[#E2D6B8] text-[#3F4D40] hover:bg-white"
                }`}
              >
                {sortBy === "popular" ? (
                  <>
                    <Flame className="w-3 h-3 text-rose-500" />
                    Top
                  </>
                ) : (
                  <>
                    <Clock className="w-3 h-3 text-[#2B7A1F]" />
                    Latest
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={onToggleSavedOnly}
                title="Filter bookmarked notices"
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full border text-[11px] font-bold transition-colors shrink-0 cursor-pointer ${
                  savedOnly
                    ? "bg-[#2B7A1F] border-[#1E5B15] text-white"
                    : "bg-white/90 border-[#E2D6B8] text-[#3F4D40] hover:bg-white"
                }`}
              >
                <Bookmark
                  className={`w-3 h-3 ${savedOnly ? "fill-white" : ""}`}
                />
                <span>Saved</span>
              </button>
            </div>
          </div>

          {/* Notice Slide Viewport */}
          <div className="p-3 sm:p-4 space-y-3">
            {isLoading ? (
              <div className="h-36 rounded-[20px] bg-white/80 border border-[#E8DEC4] p-4 animate-pulse flex gap-4">
                <div className="w-28 h-full rounded-2xl bg-[#EAE4D2] shrink-0" />
                <div className="flex-1 space-y-2.5 py-1">
                  <div className="h-4 w-24 rounded-full bg-[#EAE4D2]" />
                  <div className="h-5 w-3/4 rounded bg-[#E3DCC6]" />
                  <div className="h-3.5 w-full rounded bg-[#EFEAE0]" />
                </div>
              </div>
            ) : isError ? (
              <div className="bg-white rounded-2xl border border-rose-200 p-8 text-center">
                <AlertCircle className="w-9 h-9 text-rose-500 mx-auto mb-2.5" />
                <h3 className="text-sm font-black text-gray-900">
                  Could not load announcements
                </h3>
                <p className="text-xs text-gray-500 mt-1 mb-4">
                  There was a problem connecting to the department server.
                </p>
                <button
                  type="button"
                  onClick={onRetry}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#17241B] text-white text-xs font-bold cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Retry
                </button>
              </div>
            ) : activePageItems.length === 0 ? (
              <div className="bg-white/90 rounded-2xl border border-[#E7DEC4] py-10 px-5 text-center">
                <div className="w-12 h-12 rounded-2xl bg-[#EEF5E6] border border-[#CFE2BD] flex items-center justify-center mx-auto mb-3">
                  <Megaphone className="w-6 h-6 text-[#2B7A1F]" />
                </div>
                <h3 className="text-sm font-black text-[#17241B]">
                  {savedOnly
                    ? "No saved notices yet"
                    : "No notices match this signpost filter"}
                </h3>
                <p className="text-xs text-[#637466] mt-1 max-w-sm mx-auto">
                  {savedOnly
                    ? "Tap the bookmark icon on any notice card to keep it handy."
                    : searchTerm || activeCategory !== "all"
                      ? "Try selecting All Updates on the wooden signpost or clearing search."
                      : "Department notices, upcoming events, and milestones will appear on this board."}
                </p>
                <div className="mt-4 flex items-center justify-center gap-2 flex-wrap">
                  {(searchTerm || activeCategory !== "all" || savedOnly) && (
                    <button
                      type="button"
                      onClick={onClearFilters}
                      className="px-4 py-2 rounded-full bg-[#17241B] text-white text-xs font-bold cursor-pointer"
                    >
                      Show All Updates
                    </button>
                  )}
                  {canCompose && (
                    <button
                      type="button"
                      onClick={onOpenCreate}
                      className="inline-flex items-center gap-1 px-4 py-2 rounded-full bg-[#2B7A1F] text-white text-xs font-bold cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Post Notice
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <>
                {/* Smooth Simultaneous Right-to-Left Carousel Stage */}
                <div
                  className="relative overflow-hidden rounded-[20px]"
                  onTouchStart={handleTouchStart}
                  onTouchEnd={handleTouchEnd}
                >
                  <div className="grid grid-cols-1">
                    <AnimatePresence initial={false} custom={direction}>
                      <motion.div
                        key={`page-${safeIdx}-${activePageItems.map((u) => u.id).join("-")}`}
                        custom={direction}
                        variants={reducedMotion ? undefined : slideVariants}
                        initial={reducedMotion ? { opacity: 0 } : "enter"}
                        animate={reducedMotion ? { opacity: 1 } : "center"}
                        exit={reducedMotion ? { opacity: 0 } : "exit"}
                        transition={{
                          x: { duration: 0.44, ease: [0.22, 1, 0.36, 1] },
                          opacity: { duration: 0.28 },
                        }}
                        className="col-start-1 row-start-1 w-full space-y-3"
                      >
                        {activePageItems.map((upd) => (
                          <NoticeRowCard
                            key={upd.id}
                            update={upd}
                            isSaved={savedIds.includes(upd.id)}
                            onToggleSave={() => onToggleSaveId(upd.id)}
                            onLike={() => onLike(upd.id)}
                            onOpenDetail={() => onOpenDetail(upd)}
                            onOpenLightbox={onOpenLightbox}
                            canEdit={canEditUpdate(upd)}
                            canDelete={canDeleteUpdate(upd)}
                            openKebab={openKebabId === upd.id}
                            onToggleKebab={() =>
                              setOpenKebabId(
                                openKebabId === upd.id ? null : upd.id
                              )
                            }
                            onCloseKebab={() => setOpenKebabId(null)}
                            onEdit={() => {
                              onEdit(upd);
                              setOpenKebabId(null);
                            }}
                            onDelete={() => {
                              onDelete(upd.id);
                              setOpenKebabId(null);
                            }}
                          />
                        ))}
                      </motion.div>
                    </AnimatePresence>
                  </div>
                </div>

                {/* Pagination Bar: Left/Right Arrows, Counter, Auto-Slide Toggle & Dots */}
                {pages.length > 1 && (
                  <div className="flex items-center justify-between gap-2 pt-0.5 px-1">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={goPrev}
                        aria-label="Previous announcements page"
                        className="w-8 h-8 rounded-full bg-white/95 hover:bg-white border border-[#DFD3B4] text-[#17241B] flex items-center justify-center shadow-xs active:scale-95 transition-all cursor-pointer"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>

                      <span className="text-[11px] font-extrabold text-[#49564B] tabular-nums px-1.5">
                        {safeIdx + 1} / {pages.length}
                      </span>

                      <button
                        type="button"
                        onClick={goNext}
                        aria-label="Next announcements page"
                        className="w-8 h-8 rounded-full bg-white/95 hover:bg-white border border-[#DFD3B4] text-[#17241B] flex items-center justify-center shadow-xs active:scale-95 transition-all cursor-pointer"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>

                      <button
                        type="button"
                        onClick={() => setAutoPlay((v) => !v)}
                        aria-label={
                          autoPlay ? "Pause auto-slide" : "Play auto-slide"
                        }
                        title={
                          autoPlay
                            ? "Auto-sliding (hover or click to pause)"
                            : "Resume auto-slide"
                        }
                        className={`inline-flex items-center gap-1 h-8 px-2.5 rounded-full border text-[10.5px] font-bold transition-colors cursor-pointer ${
                          autoPlay
                            ? "bg-[#EAF4DF] border-[#C5DDB1] text-[#1D5E29]"
                            : "bg-white/90 border-[#DFD3B4] text-[#58665B]"
                        }`}
                      >
                        {autoPlay ? (
                          <Pause className="w-3 h-3" />
                        ) : (
                          <Play className="w-3 h-3" />
                        )}
                        <span className="hidden sm:inline">
                          {autoPlay ? "Auto" : "Paused"}
                        </span>
                      </button>
                    </div>

                    {/* Dot Indicators */}
                    <div className="flex items-center gap-1.5 overflow-x-auto max-w-[190px] scrollbar-none">
                      {pages.map((_, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => goToPage(idx)}
                          aria-label={`Go to page ${idx + 1}`}
                          className={`h-2 rounded-full transition-all shrink-0 cursor-pointer ${
                            idx === safeIdx
                              ? "w-5 bg-[#2B7A1F]"
                              : "w-2 bg-[#D6CCB0] hover:bg-[#B8AA88]"
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        <TornPaperBottomEdge fill="#FAF1D9" className="relative z-10 -mt-[1px]" />
      </div>
    </div>
  );
}
