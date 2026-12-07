import { useEffect, useRef } from "react";
import {
  ArrowUpRight,
  Calendar,
  Edit2,
  FileText,
  Heart,
  MapPin,
  Tag,
  Trash2,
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
 * Tactile 3D-elevated noticeboard card for Pinboard Grid view.
 */
export default function UpdateBentoCard({
  update,
  canEdit,
  canDelete,
  openKebab,
  onToggleKebab,
  onCloseKebab,
  onEdit,
  onDelete,
  onOpenDetail,
  onOpenLightbox,
  onLike,
}) {
  const menuRef = useRef(null);

  useEffect(() => {
    if (!openKebab) return;
    const handleOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        onCloseKebab?.();
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [openKebab, onCloseKebab]);

  const parsed = parseAnnouncementContent(update.content);
  const meta = getCategoryMeta(parsed.update_type);
  const urls = extractAttachmentUrls(update);
  const imageUrls = urls.filter((u) => getFileType(u) === "image");
  const otherUrls = urls.filter((u) => getFileType(u) !== "image");

  return (
    <article
      className={`group relative bg-white rounded-[22px] border border-[#DCE5D1] ${meta.borderHover} shadow-[0_10px_28px_-14px_rgba(20,48,26,0.14),0_2px_6px_rgba(20,48,26,0.03)] hover:shadow-[0_20px_38px_-14px_rgba(20,56,28,0.2)] hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between overflow-hidden`}
    >
      {/* Top 3D Accent Ribbon + Micro Brass Pin Dot */}
      <div className={`relative h-1.5 w-full bg-gradient-to-r ${meta.accentGrad}`} />

      <div className="p-5 flex-1 flex flex-col">
        {/* Card Header */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2 min-w-0">
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-[10.5px] font-extrabold shrink-0 ${meta.badgeClass}`}
            >
              <meta.icon className="w-3 h-3" />
              {parsed.update_type || "Announcement"}
            </span>
            <span className="text-[11px] font-medium text-gray-400 truncate">
              {formatTime(update.created_at)}
              {update.is_edited ? " · Edited" : ""}
            </span>
          </div>

          {(canEdit || canDelete) && (
            <div className="relative shrink-0" ref={menuRef}>
              <button
                type="button"
                onClick={onToggleKebab}
                aria-label="Update actions"
                className="w-7 h-7 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 flex items-center justify-center font-bold cursor-pointer"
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

        {/* Title & Description */}
        <div
          onClick={onOpenDetail}
          className="cursor-pointer flex-1 space-y-2"
        >
          <h3 className="text-base sm:text-[17px] font-black text-[#17241B] group-hover:text-[#1F7D31] transition-colors leading-snug line-clamp-2">
            {parsed.title || parsed.update_type || "Department Update"}
          </h3>

          {parsed.description && (
            <p className="text-xs sm:text-[13px] text-[#556358] leading-relaxed line-clamp-3">
              {parsed.description}
            </p>
          )}
        </div>

        {/* Image Thumbnail */}
        {imageUrls.length > 0 && (
          <button
            type="button"
            onClick={() => onOpenLightbox(imageUrls, 0)}
            className="mt-3.5 relative rounded-xl overflow-hidden border border-[#E5EDE0] h-36 w-full bg-[#F4F7F0] cursor-pointer focus:outline-none shadow-xs"
          >
            <img
              src={imageUrls[0]}
              alt="attachment"
              loading="lazy"
              className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
            />
            {imageUrls.length > 1 && (
              <span className="absolute bottom-2 right-2 px-2.5 py-0.5 rounded-full bg-black/70 text-white text-[10px] font-bold">
                +{imageUrls.length - 1} more
              </span>
            )}
          </button>
        )}

        {/* Document / Video Chips */}
        {otherUrls.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {otherUrls.slice(0, 2).map((url, idx) => {
              const name = decodeURIComponent(
                url.split("/").pop()?.split("?")[0] || "Attachment"
              );
              return (
                <a
                  key={idx}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#F4F7F0] hover:bg-[#E7F0DF] border border-[#DCE5D1] text-[11px] font-semibold text-[#2E4233] max-w-full"
                >
                  <FileText className="w-3 h-3 shrink-0 text-[#1F7D31]" />
                  <span className="truncate max-w-[170px]">{name}</span>
                </a>
              );
            })}
          </div>
        )}

        {/* Event Date / Location / Tags */}
        {(parsed.date_time ||
          parsed.location ||
          (Array.isArray(parsed.tags) && parsed.tags.length > 0)) && (
          <div className="flex flex-wrap items-center gap-2 mt-3 text-[11px] font-semibold text-gray-500">
            {parsed.date_time && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#F4F7F0] text-[#283B2C]">
                <Calendar className="w-3 h-3 text-emerald-700" />
                {formatEventDate(parsed.date_time)}
              </span>
            )}
            {parsed.location && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-50 text-amber-900 truncate max-w-[180px]">
                <MapPin className="w-3 h-3 text-amber-600 shrink-0" />
                <span className="truncate">{parsed.location}</span>
              </span>
            )}
            {Array.isArray(parsed.tags) &&
              parsed.tags.slice(0, 2).map((tag, i) => (
                <span
                  key={i}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[10px] font-bold"
                >
                  <Tag className="w-2.5 h-2.5 text-[#1F7D31]" />
                  {tag}
                </span>
              ))}
          </div>
        )}
      </div>

      {/* Card Footer */}
      <div className="px-5 py-3 bg-[#FAFDF7] border-t border-[#EDF3E6] flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onLike}
          aria-label={update.liked ? "Unlike update" : "Like update"}
          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border transition-all cursor-pointer active:scale-95 ${
            update.liked
              ? "bg-rose-50 border-rose-200 text-rose-600"
              : "bg-white border-gray-200 text-gray-500 hover:text-rose-500"
          }`}
        >
          <Heart
            className={`w-3.5 h-3.5 ${
              update.liked ? "fill-rose-500 text-rose-500" : ""
            }`}
          />
          <span>{update.like_count || 0}</span>
        </button>

        <button
          type="button"
          onClick={onOpenDetail}
          className="inline-flex items-center gap-1 text-xs font-extrabold text-[#1F7D31] hover:text-[#155E24] transition-colors cursor-pointer"
        >
          Open Notice
          <ArrowUpRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </article>
  );
}
