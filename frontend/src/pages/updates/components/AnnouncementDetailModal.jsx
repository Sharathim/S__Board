import { useEffect } from "react";
import { createPortal } from "react-dom";
import {
  X,
  Calendar,
  MapPin,
  Clock,
  Edit2,
  Trash2,
  Tag,
  Building2,
} from "lucide-react";
import {
  parseAnnouncementContent,
  extractAttachmentUrls,
  formatTime,
  formatEventDate,
  getCategoryMeta,
} from "./updateHelpers";
import { CardMediaRenderer, LikeButton } from "./UpdateMedia";

export default function AnnouncementDetailModal({
  update,
  onClose,
  onLike,
  onEdit,
  onDelete,
  onOpenLightbox,
  canEdit = false,
  canDelete = false,
}) {
  useEffect(() => {
    if (!update) return;
    const onEsc = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", onEsc);
    return () => window.removeEventListener("keydown", onEsc);
  }, [update, onClose]);

  if (!update) return null;

  const parsed = parseAnnouncementContent(update.content);
  const urls = extractAttachmentUrls(update);
  const displayTitle = parsed.title || parsed.update_type || "Department Update";
  const categoryMeta = getCategoryMeta(parsed.update_type);
  const CategoryIcon = categoryMeta.icon;

  return createPortal(
    <div
      className="fixed inset-0 z-[1050] flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-[4px] p-0 sm:p-4 animate-fade-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={displayTitle}
    >
      <div
        className="bg-white w-full sm:w-[94%] max-w-[740px] max-h-[88dvh] rounded-t-[28px] sm:rounded-3xl shadow-2xl border border-[#DCE5D1] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile Bottom Sheet Drag Handle */}
        <div className="sm:hidden pt-2.5 pb-0.5 bg-[#F7FAF3] flex justify-center shrink-0">
          <div className="w-9 h-1 rounded-full bg-[#C7D8BC]" />
        </div>

        {/* Top Clean Editorial Header */}
        <div className="flex items-center justify-between gap-3 px-5 sm:px-6 py-3.5 sm:py-4 bg-[#F7FAF3] border-b border-[#E2EBD9] shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-[11px] font-bold shrink-0 ${categoryMeta.badgeClass}`}
            >
              <CategoryIcon className="w-3.5 h-3.5 shrink-0" />
              {parsed.update_type || "Announcement"}
            </span>
            <span className="text-xs text-gray-500 font-medium truncate">
              {formatTime(update.created_at)}
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close announcement details"
            className="w-9 h-9 rounded-full bg-white hover:bg-gray-100 border border-gray-200 text-gray-500 hover:text-gray-800 flex items-center justify-center transition-colors shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-4 flex-1">
          {/* Author / Department & Manage Actions */}
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-emerald-900 text-emerald-100 flex items-center justify-center font-black text-sm shrink-0 shadow-sm">
                {(parsed.department || "D").charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-gray-800 flex items-center gap-1.5 truncate">
                  <Building2 className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                  <span className="truncate">{parsed.department}</span>
                </p>
                <p className="text-[11px] text-gray-500 flex items-center gap-1.5 mt-0.5">
                  <Clock className="w-3 h-3 shrink-0" />
                  <span>{formatTime(update.created_at)}</span>
                  {update.is_edited && (
                    <span className="text-[10px] italic text-gray-400">· Edited</span>
                  )}
                </p>
              </div>
            </div>

            {(canEdit || canDelete) && (
              <div className="flex items-center gap-2 shrink-0">
                {canEdit && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onEdit(update);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200/80 text-xs font-bold transition-colors cursor-pointer"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                    Edit
                  </button>
                )}
                {canDelete && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onDelete(update);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200/80 text-xs font-bold transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Title */}
          <h2 className="text-xl sm:text-2xl font-black text-gray-900 tracking-tight leading-snug">
            {displayTitle}
          </h2>

          {/* Event Schedule / Location */}
          {(parsed.date_time || parsed.location) && (
            <div className="flex flex-wrap gap-2.5">
              {parsed.date_time && (
                <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200/70 text-emerald-900 text-xs font-semibold">
                  <Calendar className="w-3.5 h-3.5 text-emerald-700" />
                  <span>{formatEventDate(parsed.date_time)}</span>
                </div>
              )}
              {parsed.location && (
                <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200/70 text-amber-900 text-xs font-semibold">
                  <MapPin className="w-3.5 h-3.5 text-amber-700" />
                  <span>{parsed.location}</span>
                </div>
              )}
            </div>
          )}

          {/* Full Description */}
          {parsed.description && (
            <div className="text-sm sm:text-[15px] text-gray-700 leading-relaxed whitespace-pre-wrap break-words bg-[#FAFDF7] p-4 rounded-2xl border border-[#E2EBD9]">
              {parsed.description}
            </div>
          )}

          {/* Tags */}
          {Array.isArray(parsed.tags) && parsed.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {parsed.tags.map((tag, i) => (
                <span
                  key={i}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 text-[11px] font-bold border border-slate-200"
                >
                  <Tag className="w-3 h-3 text-emerald-700" />
                  {tag}
                </span>
              ))}
            </div>
          )}

          {/* Attachments */}
          {urls.length > 0 && (
            <div className="pt-1">
              <p className="text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-1.5">
                Attachments ({urls.length})
              </p>
              <CardMediaRenderer urls={urls} onOpenLightbox={onOpenLightbox} />
            </div>
          )}
        </div>

        {/* Footer */}
        <div
          className="px-5 sm:px-6 pt-3.5 bg-[#F7FAF3] border-t border-[#E2EBD9] flex items-center justify-between gap-3 shrink-0"
          style={{ paddingBottom: "calc(0.875rem + env(safe-area-inset-bottom, 0px))" }}
        >
          <LikeButton
            liked={update.liked}
            count={update.like_count}
            onClick={() => onLike(update.id)}
          />
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] px-5 py-2 rounded-full bg-[#17241B] hover:bg-[#24382A] text-white text-xs font-bold transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
