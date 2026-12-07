import { useEffect } from "react";
import { createPortal } from "react-dom";
import { Calendar, FileText, Film, Image, Megaphone, Trophy, X } from "lucide-react";

const TYPES = [
  { key: "Announcement", icon: Megaphone, activeClass: "bg-[#17241B] text-white border-[#17241B]" },
  { key: "Event", icon: Calendar, activeClass: "bg-amber-600 text-white border-amber-600" },
  { key: "Achievement", icon: Trophy, activeClass: "bg-sky-600 text-white border-sky-600" },
];

export default function ComposeUpdateModal({
  open,
  onClose,
  editTarget,
  compType,
  setCompType,
  compTitle,
  setCompTitle,
  compContent,
  setCompContent,
  compDate,
  setCompDate,
  compTime,
  setCompTime,
  compLocation,
  setCompLocation,
  compTags,
  setCompTags,
  newTagInput,
  setNewTagInput,
  filePreviews,
  fileInputRef,
  handleFileChange,
  removeFile,
  onSubmit,
  isPending,
}) {
  useEffect(() => {
    if (!open) return;
    const onEsc = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", onEsc);
    return () => window.removeEventListener("keydown", onEsc);
  }, [open, onClose]);

  if (!open) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[1060] flex items-center justify-center bg-black/50 backdrop-blur-[5px] p-0 sm:p-4 md:p-6 animate-fade-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={editTarget ? "Edit Update" : "Create New Update"}
    >
      <div
        className="bg-white w-full h-full sm:h-auto sm:max-h-[90vh] max-w-[860px] sm:w-[95%] sm:rounded-3xl shadow-2xl border border-[#DCE5D1] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-[#F7FAF3] border-b border-[#E2EBD9] shrink-0">
          <div>
            <h3 className="text-lg font-black text-[#17241B]">
              {editTarget ? "Edit Update" : "Publish Department Update"}
            </h3>
            <p className="text-xs text-[#58665B]">
              Share official notices, events, or milestones to the 3D Noticeboard.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-8 h-8 rounded-full bg-white hover:bg-gray-100 border border-gray-200 text-gray-500 flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="p-6 flex-1 overflow-y-auto space-y-5">
          <div className="bg-[#FAFDF7] p-3.5 rounded-2xl border border-[#E2EBD9] flex items-center justify-between gap-2 flex-wrap">
            <div>
              <label className="block text-[10px] font-extrabold text-[#647568] uppercase tracking-widest mb-0.5">
                Publishing As
              </label>
              <p className="text-sm font-bold text-[#17241B]">
                PG Department of Computer Science
              </p>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-[#E9F3DF] text-[#1D5E29] text-[11px] font-bold">
              All Hive Visibility
            </span>
          </div>

          <div>
            <label className="block text-xs font-extrabold text-[#58665B] uppercase tracking-widest mb-2">
              Category
            </label>
            <div className="grid grid-cols-3 gap-2.5">
              {TYPES.map((t) => {
                const Icon = t.icon;
                const active = compType === t.key;
                return (
                  <button
                    key={t.key}
                    type="button"
                    onClick={() => setCompType(t.key)}
                    className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border text-xs font-extrabold transition-all cursor-pointer ${
                      active
                        ? `${t.activeClass} shadow-sm`
                        : "bg-white border-gray-200 text-gray-600 hover:bg-[#F4F7F0]"
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{t.key}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-xs font-extrabold text-[#58665B] uppercase tracking-widest mb-1.5">
              Headline
            </label>
            <input
              type="text"
              placeholder="Enter a clear, concise headline..."
              value={compTitle}
              onChange={(e) => setCompTitle(e.target.value)}
              className="w-full p-3 rounded-xl border border-gray-200 bg-white text-sm font-medium text-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/25"
            />
          </div>

          <div>
            <label className="block text-xs font-extrabold text-[#58665B] uppercase tracking-widest mb-1.5">
              Details
            </label>
            <textarea
              placeholder="Write your announcement details..."
              value={compContent}
              onChange={(e) => setCompContent(e.target.value)}
              rows={5}
              className="w-full p-3.5 rounded-xl border border-gray-200 bg-white text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/25 resize-none leading-relaxed"
            />
          </div>

          {!editTarget && (
            <div>
              <label className="block text-xs font-extrabold text-[#58665B] uppercase tracking-widest mb-1.5">
                Media &amp; Document Upload
              </label>
              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-[#CFE0C2] hover:border-[#248D37] rounded-2xl p-5 text-center cursor-pointer transition-all bg-[#FAFDF7] group"
              >
                <Image className="w-7 h-7 text-[#58665B] mx-auto mb-1.5 group-hover:scale-105 transition-transform" />
                <p className="text-xs font-bold text-[#17241B]">
                  Click to attach photos, videos, PDFs, or documents
                </p>
                <p className="text-[10px] text-[#647568] mt-1">
                  Up to 10 files (max 5MB each)
                </p>
              </div>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                multiple
                accept="image/*,video/*,application/pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx"
                className="hidden"
              />

              {filePreviews.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mt-3">
                  {filePreviews.map((item, idx) => (
                    <div
                      key={idx}
                      className="relative rounded-xl border border-[#DCE5D1] overflow-hidden h-20 bg-[#F4F7F0] flex items-center justify-center"
                    >
                      {item.kind === "image" && item.url ? (
                        <img
                          src={item.url}
                          alt={item.name}
                          className="w-full h-full object-cover"
                        />
                      ) : item.kind === "video" ? (
                        <div className="flex flex-col items-center gap-1 px-2 text-center">
                          <Film className="w-5 h-5 text-amber-600" />
                          <span className="text-[10px] font-bold text-[#17241B] truncate max-w-[120px]">
                            {item.name}
                          </span>
                        </div>
                      ) : (
                        <div className="flex flex-col items-center gap-1 px-2 text-center">
                          <FileText className="w-5 h-5 text-[#1F7D31]" />
                          <span className="text-[10px] font-bold text-[#17241B] truncate max-w-[120px]">
                            {item.name}
                          </span>
                        </div>
                      )}
                      <button
                        type="button"
                        onClick={() => removeFile(idx)}
                        aria-label={`Remove ${item.name}`}
                        className="absolute top-1 right-1 p-0.5 rounded-full bg-black/65 hover:bg-black/85 text-white transition-colors shadow cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-extrabold text-[#58665B] uppercase tracking-widest mb-1.5">
                Date (Optional)
              </label>
              <input
                type="date"
                value={compDate}
                onChange={(e) => setCompDate(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-gray-200 bg-white text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/25"
              />
            </div>

            <div>
              <label className="block text-xs font-extrabold text-[#58665B] uppercase tracking-widest mb-1.5">
                Time (Optional)
              </label>
              <input
                type="time"
                value={compTime}
                onChange={(e) => setCompTime(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-gray-200 bg-white text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/25"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-extrabold text-[#58665B] uppercase tracking-widest mb-1.5">
              Location / Venue (Optional)
            </label>
            <input
              type="text"
              placeholder="e.g. Seminar Hall"
              value={compLocation}
              onChange={(e) => setCompLocation(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-gray-200 bg-white text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/25"
            />
          </div>

          <div>
            <label className="block text-xs font-extrabold text-[#58665B] uppercase tracking-widest mb-1.5">
              Tags
            </label>
            <div className="flex flex-wrap gap-2 p-2.5 rounded-xl border border-gray-200 bg-white min-h-[44px] items-center">
              {compTags.map((tag, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 text-xs font-extrabold border border-emerald-200/70"
                >
                  {tag}
                  <button
                    type="button"
                    onClick={() =>
                      setCompTags(compTags.filter((_, i) => i !== idx))
                    }
                    className="hover:text-red-500 focus:outline-none shrink-0 cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
              <input
                type="text"
                placeholder="Type and press Enter or comma..."
                value={newTagInput}
                onChange={(e) => setNewTagInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === ",") {
                    e.preventDefault();
                    const clean = newTagInput.trim().replace(/,/g, "");
                    if (clean && !compTags.includes(clean)) {
                      setCompTags([...compTags, clean]);
                    }
                    setNewTagInput("");
                  }
                }}
                className="flex-1 bg-transparent border-0 outline-none p-0 text-sm text-gray-900 placeholder-gray-400 focus:ring-0 min-w-[140px]"
              />
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-[#F7FAF3] border-t border-[#E2EBD9] flex items-center justify-end gap-3 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-full border border-gray-200 bg-white text-xs font-bold text-gray-600 hover:bg-gray-100 transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onSubmit}
            disabled={isPending || (!compContent.trim() && !compTitle.trim())}
            className="botanical-emerald-btn px-6 py-2.5 rounded-full text-xs font-extrabold disabled:opacity-55 cursor-pointer"
          >
            {editTarget
              ? isPending
                ? "Saving..."
                : "Save Changes"
              : isPending
                ? "Publishing..."
                : "Publish Update"}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
