import { useState, useRef, useMemo, useCallback } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { createPortal } from "react-dom";
import {
  listUpdates,
  createUpdate,
  editUpdate,
  deleteUpdate,
  toggleUpdateLike,
  listCoordinators,
  listEligibleCoordinators,
  assignCoordinator,
  removeCoordinator,
} from "../../../api/updates";
import { useAuth } from "../../../context/AuthContext";
import { ConfirmDialog } from "../../../components/ui/ConfirmDialog";
import { Avatar } from "../../../components/ui/Avatar";
import { SearchPicker } from "../../../components/shared/SearchPicker";
import MobileFAB from "../../components/MobileFAB";
import BottomSheet from "../../layout/BottomSheet";
import {
  Plus,
  Trash2,
  X,
  Image,
  Users,
  Send,
  Search,
  Heart,
  Calendar,
  MapPin,
  Clock,
  Edit2,
  FileText,
  ArrowUpRight,
  Flame,
  Megaphone,
  RefreshCw,
} from "lucide-react";
import {
  UPDATE_CATEGORIES,
  getCategoryMeta,
  parseAnnouncementContent,
  extractAttachmentUrls,
  getFileType,
  formatTime,
  formatEventDate,
} from "../../../pages/updates/components/updateHelpers";
import AnnouncementDetailModal from "../../../pages/updates/components/AnnouncementDetailModal";

export default function MobileUpdatesPage() {
  const { user } = useAuth();
  const isHOD = user?.role === "HOD";
  const queryClient = useQueryClient();

  // Interactive Filters & Sort
  const [activeCategory, setActiveCategory] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("latest");

  // Modals & BottomSheets
  const [detailUpdate, setDetailUpdate] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [composeOpen, setComposeOpen] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [coordSheetOpen, setCoordSheetOpen] = useState(false);
  const [coordPickerOpen, setCoordPickerOpen] = useState(false);
  const [lightboxImages, setLightboxImages] = useState([]);
  const [lightboxIndex, setLightboxIndex] = useState(0);

  // Compose Form States
  const [compType, setCompType] = useState("Announcement");
  const [compTitle, setCompTitle] = useState("");
  const [compContent, setCompContent] = useState("");
  const [compDate, setCompDate] = useState("");
  const [compTime, setCompTime] = useState("");
  const [compLocation, setCompLocation] = useState("");
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [filePreviews, setFilePreviews] = useState([]);
  const fileInputRef = useRef(null);

  const { data: coordData } = useQuery({
    queryKey: ["coordinators"],
    queryFn: () => listCoordinators().then((r) => r.data),
  });

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["updates", "mobile-hub-feed"],
    queryFn: () => listUpdates({ page: 1, per_page: 50 }).then((r) => r.data),
  });

  const isUpdateCoordinator =
    user?.faculty?.is_update_coordinator ||
    (user?.role === "STUDENT" &&
      ((coordData?.coordinators || []).some((c) => c.name === user?.name) ||
        user?.student?.forum_role?.toLowerCase() === "media secretary"));

  const canCompose = isHOD || isUpdateCoordinator;

  const resetForm = useCallback(() => {
    setCompType("Announcement");
    setCompTitle("");
    setCompContent("");
    setCompDate("");
    setCompTime("");
    setCompLocation("");
    setSelectedFiles([]);
    setFilePreviews([]);
  }, []);

  const createMutation = useMutation({
    mutationFn: (formData) => createUpdate(formData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["updates"] });
      setComposeOpen(false);
      resetForm();
    },
  });

  const editMutation = useMutation({
    mutationFn: ({ id, content, attachment_url, attachment_type }) =>
      editUpdate(id, { content, attachment_url, attachment_type }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["updates"] });
      setComposeOpen(false);
      setEditTarget(null);
      resetForm();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteUpdate,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["updates"] });
      setDeleteTarget(null);
      setDetailUpdate(null);
    },
  });

  const likeMutation = useMutation({
    mutationFn: toggleUpdateLike,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["updates"] }),
  });

  const assignCoordMutation = useMutation({
    mutationFn: ({ kind, refId }) => assignCoordinator(kind, refId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["coordinators"] });
      setCoordPickerOpen(false);
    },
  });

  const removeCoordMutation = useMutation({
    mutationFn: ({ kind, refId }) => removeCoordinator(kind, refId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["coordinators"] }),
  });

  const rawUpdates = data?.updates || [];

  const categoryCounts = useMemo(() => {
    const counts = { all: rawUpdates.length, announcements: 0, events: 0, achievements: 0 };
    rawUpdates.forEach((u) => {
      const type = (parseAnnouncementContent(u.content).update_type || "Announcement").toLowerCase();
      if (type === "event") counts.events += 1;
      else if (type === "achievement") counts.achievements += 1;
      else counts.announcements += 1;
    });
    return counts;
  }, [rawUpdates]);

  const filteredUpdates = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    const list = rawUpdates.filter((u) => {
      const parsed = parseAnnouncementContent(u.content);
      if (q) {
        const hay = (
          parsed.title +
          " " +
          parsed.description +
          " " +
          parsed.department +
          " " +
          (parsed.location || "") +
          " " +
          (parsed.tags ? parsed.tags.join(" ") : "")
        ).toLowerCase();
        if (!hay.includes(q)) return false;
      }
      const type = (parsed.update_type || "Announcement").toLowerCase();
      if (activeCategory === "all") return true;
      if (activeCategory === "announcements") return type === "announcement";
      if (activeCategory === "events") return type === "event";
      if (activeCategory === "achievements") return type === "achievement";
      return true;
    });
    if (sortBy === "popular") {
      return [...list].sort((a, b) => (b.like_count || 0) - (a.like_count || 0));
    }
    return list;
  }, [rawUpdates, searchTerm, activeCategory, sortBy]);

  const activeDetailUpdate = useMemo(() => {
    if (!detailUpdate) return null;
    return rawUpdates.find((u) => u.id === detailUpdate.id) || detailUpdate;
  }, [detailUpdate, rawUpdates]);

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;
    if (selectedFiles.length + files.length > 10) return;
    const newFiles = [];
    files.forEach((file) => {
      if (file.size > 5 * 1024 * 1024) return;
      newFiles.push(file);
      const reader = new FileReader();
      reader.onloadend = () => setFilePreviews((prev) => [...prev, reader.result]);
      reader.readAsDataURL(file);
    });
    setSelectedFiles((prev) => [...prev, ...newFiles]);
  };

  const handlePublish = () => {
    if (!compContent.trim() && !compTitle.trim()) return;
    const dt =
      compDate && compTime ? `${compDate}T${compTime}` : compDate || compTime || "";
    const postContent = JSON.stringify({
      department: "PG Department of Computer Science",
      update_type: compType,
      title: compTitle,
      description: compContent,
      date_time: dt,
      location: compLocation,
      tags: [],
      visibility: "All Hive",
      allow_comments: true,
    });

    if (editTarget) {
      editMutation.mutate({
        id: editTarget.id,
        content: postContent,
        attachment_url: editTarget.attachment_url,
        attachment_type: editTarget.attachment_type,
      });
    } else {
      const formData = new FormData();
      formData.append("content", postContent);
      selectedFiles.forEach((file) => formData.append("attachment", file));
      createMutation.mutate(formData);
    }
  };

  const openEdit = (upd) => {
    const parsed = parseAnnouncementContent(upd.content);
    setEditTarget(upd);
    setCompType(parsed.update_type || "Announcement");
    setCompTitle(parsed.title || "");
    setCompContent(parsed.description || "");
    const dt = parsed.date_time || "";
    if (dt.includes("T")) {
      const [d, t] = dt.split("T");
      setCompDate(d || "");
      setCompTime(t || "");
    } else {
      setCompDate(dt);
      setCompTime("");
    }
    setCompLocation(parsed.location || "");
    setComposeOpen(true);
  };

  const canEditUpdate = (u) => Boolean(canCompose && u?.posted_by === user?.id);
  const canDeleteUpdate = (u) =>
    Boolean(isHOD || (canCompose && u?.posted_by === user?.id));

  const highlights = !searchTerm.trim() ? filteredUpdates.slice(0, 3) : [];

  return (
    <div className="mobile-fade-in pb-16 space-y-4">
      {/* Compact Header */}
      <div className="flex items-start justify-between gap-2">
        <div>
          <h1 className="text-xl font-black text-[#17241B] tracking-tight leading-none">
            Updates
          </h1>
          <p className="text-xs text-[#5B6B5F] mt-1">
            Department notices, events & milestones
          </p>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setSortBy((s) => (s === "latest" ? "popular" : "latest"))}
            aria-label="Toggle sort order"
            className={`mobile-tappable inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[11px] font-bold border ${
              sortBy === "popular"
                ? "bg-rose-50 border-rose-200 text-rose-600"
                : "bg-white border-[#DCE5D1] text-[#354639]"
            }`}
          >
            {sortBy === "popular" ? (
              <>
                <Flame className="w-3 h-3" />
                Top
              </>
            ) : (
              <>
                <Clock className="w-3 h-3 text-emerald-700" />
                Latest
              </>
            )}
          </button>

          {isHOD && (
            <button
              type="button"
              onClick={() => setCoordSheetOpen(true)}
              className="mobile-tappable inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white border border-[#DCE5D1] text-[11px] font-extrabold text-[#17241B]"
            >
              <Users className="w-3.5 h-3.5 text-[#1F7D31]" />
              Coords
            </button>
          )}
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          type="text"
          placeholder="Search updates, venues, tags..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          aria-label="Search updates"
          className="w-full pl-9 pr-9 py-2.5 text-xs font-medium rounded-2xl border border-[#DCE5D1] bg-white text-gray-900 placeholder-gray-400 shadow-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/25"
        />
        {searchTerm && (
          <button
            type="button"
            onClick={() => setSearchTerm("")}
            aria-label="Clear search"
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Horizontally Scrollable Category Chips */}
      <div className="flex items-center gap-2 overflow-x-auto mobile-hide-scrollbar pb-0.5">
        {UPDATE_CATEGORIES.map((cat) => {
          const Icon = cat.icon;
          const isActive = activeCategory === cat.key;
          const count = categoryCounts[cat.key] ?? 0;
          return (
            <button
              key={cat.key}
              type="button"
              onClick={() => setActiveCategory(cat.key)}
              className={`mobile-tappable inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap shrink-0 transition-all ${
                isActive
                  ? "bg-[#17241B] text-white shadow-sm"
                  : "bg-white border border-[#DCE5D1] text-[#354639]"
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span>{cat.label}</span>
              <span
                className={`px-1.5 py-0.2 rounded-full text-[10px] font-extrabold ${
                  isActive ? "bg-white/20 text-white" : "bg-[#F4F7F0] text-[#526557]"
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Loading / Error / Empty / Feed */}
      {isLoading ? (
        <div className="space-y-3">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="h-36 rounded-2xl bg-white border border-[#E2EBD9] p-4 animate-pulse"
            />
          ))}
        </div>
      ) : isError ? (
        <div className="bg-white rounded-2xl border border-rose-200 p-6 text-center">
          <p className="text-sm font-bold text-gray-900">Failed to load updates</p>
          <button
            type="button"
            onClick={() => refetch()}
            className="mt-3 inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#17241B] text-white text-xs font-bold"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Retry
          </button>
        </div>
      ) : filteredUpdates.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#DCE5D1] py-12 px-4 text-center">
          <Megaphone className="w-8 h-8 text-[#6A836E] mx-auto mb-2" />
          <p className="text-sm font-bold text-[#17241B]">No matching updates</p>
          <p className="text-xs text-[#637466] mt-1">
            Try switching category tabs or clearing search.
          </p>
        </div>
      ) : (
        <>
          {/* Horizontal Snap Spotlight Strip */}
          {highlights.length > 1 && (
            <div className="flex gap-3 overflow-x-auto snap-x snap-mandatory mobile-hide-scrollbar pb-1 -mx-1 px-1">
              {highlights.map((upd) => {
                const parsed = parseAnnouncementContent(upd.content);
                const meta = getCategoryMeta(parsed.update_type);
                return (
                  <div
                    key={`spot-${upd.id}`}
                    onClick={() => setDetailUpdate(upd)}
                    className={`snap-start shrink-0 w-[82%] rounded-2xl p-4 bg-gradient-to-br ${meta.accentGrad} text-white shadow-md cursor-pointer active:scale-[0.98] transition-transform flex flex-col justify-between min-h-[126px]`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full bg-white/20">
                        Highlight · {parsed.update_type}
                      </span>
                      <span className="text-[10px] text-white/80">
                        {formatTime(upd.created_at)}
                      </span>
                    </div>
                    <h2 className="text-base font-black leading-snug line-clamp-2 mt-2">
                      {parsed.title || parsed.update_type || "Department Update"}
                    </h2>
                    <div className="flex items-center justify-between text-[11px] text-white/85 font-semibold mt-2">
                      <span>♥ {upd.like_count || 0}</span>
                      <span className="inline-flex items-center gap-0.5">
                        Open <ArrowUpRight className="w-3 h-3" />
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Vertical Interactive Cards */}
          <div className="space-y-3">
            {filteredUpdates.map((upd) => {
              const parsed = parseAnnouncementContent(upd.content);
              const meta = getCategoryMeta(parsed.update_type);
              const urls = extractAttachmentUrls(upd);
              const imageUrls = urls.filter((u) => getFileType(u) === "image");
              const otherUrls = urls.filter((u) => getFileType(u) !== "image");

              return (
                <article
                  key={upd.id}
                  className="bg-white rounded-2xl border border-[#DCE5D1] shadow-sm overflow-hidden"
                >
                  <div className={`h-1 w-full bg-gradient-to-r ${meta.accentGrad}`} />
                  <div className="p-4 space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2 flex-wrap min-w-0">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-[10px] font-bold ${meta.badgeClass}`}
                        >
                          <meta.icon className="w-3 h-3" />
                          {parsed.update_type || "Announcement"}
                        </span>
                        <span className="text-[10px] text-gray-400">
                          {formatTime(upd.created_at)}
                        </span>
                      </div>
                      {(canEditUpdate(upd) || canDeleteUpdate(upd)) && (
                        <div className="flex items-center gap-1 shrink-0">
                          {canEditUpdate(upd) && (
                            <button
                              type="button"
                              onClick={() => openEdit(upd)}
                              aria-label="Edit update"
                              className="mobile-tappable p-1.5 rounded-lg text-gray-400 hover:text-amber-600"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                          {canDeleteUpdate(upd) && (
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(upd)}
                              aria-label="Delete update"
                              className="mobile-tappable p-1.5 rounded-lg text-gray-400 hover:text-rose-600"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      )}
                    </div>

                    <div
                      onClick={() => setDetailUpdate(upd)}
                      className="cursor-pointer space-y-1.5"
                    >
                      <h3 className="text-base font-black text-[#17241B] leading-snug">
                        {parsed.title || parsed.update_type || "Department Update"}
                      </h3>
                      {parsed.description && (
                        <p className="text-xs text-gray-600 leading-relaxed line-clamp-3">
                          {parsed.description}
                        </p>
                      )}
                    </div>

                    {imageUrls.length > 0 && (
                      <div
                        onClick={() => {
                          setLightboxImages(imageUrls);
                          setLightboxIndex(0);
                        }}
                        className="relative rounded-xl overflow-hidden border border-gray-100 h-36 bg-slate-50"
                      >
                        <img
                          src={imageUrls[0]}
                          alt="attachment"
                          loading="lazy"
                          className="w-full h-full object-cover"
                        />
                        {imageUrls.length > 1 && (
                          <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded-full bg-black/70 text-white text-[10px] font-bold">
                            +{imageUrls.length - 1}
                          </span>
                        )}
                      </div>
                    )}

                    {otherUrls.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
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
                              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#F4F7F0] border border-[#DCE5D1] text-[11px] font-semibold text-[#2E4233] max-w-full"
                            >
                              <FileText className="w-3 h-3 shrink-0 text-[#1F7D31]" />
                              <span className="truncate max-w-[180px]">{name}</span>
                            </a>
                          );
                        })}
                      </div>
                    )}

                    {(parsed.date_time || parsed.location) && (
                      <div className="flex flex-wrap gap-2 text-[11px] font-semibold text-gray-500">
                        {parsed.date_time && (
                          <span className="inline-flex items-center gap-1">
                            <Calendar className="w-3 h-3 text-emerald-700" />
                            {formatEventDate(parsed.date_time)}
                          </span>
                        )}
                        {parsed.location && (
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="w-3 h-3 text-amber-600" />
                            {parsed.location}
                          </span>
                        )}
                      </div>
                    )}

                    <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                      <button
                        type="button"
                        onClick={() => likeMutation.mutate(upd.id)}
                        className={`mobile-tappable inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border transition-all ${
                          upd.liked
                            ? "bg-rose-50 border-rose-200 text-rose-600"
                            : "bg-[#F4F7F0] border-[#DCE5D1] text-gray-500"
                        }`}
                      >
                        <Heart
                          className={`w-3.5 h-3.5 ${
                            upd.liked ? "fill-rose-500 text-rose-500" : ""
                          }`}
                        />
                        {upd.like_count || 0}
                      </button>

                      <button
                        type="button"
                        onClick={() => setDetailUpdate(upd)}
                        className="inline-flex items-center gap-1 text-xs font-extrabold text-[#1F7D31]"
                      >
                        Open
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </>
      )}

      {/* Full Detail Modal */}
      <AnnouncementDetailModal
        update={activeDetailUpdate}
        onClose={() => setDetailUpdate(null)}
        onLike={(id) => likeMutation.mutate(id)}
        onEdit={openEdit}
        onDelete={(u) => setDeleteTarget(u)}
        onOpenLightbox={(urls, idx) => {
          setLightboxImages(urls);
          setLightboxIndex(idx);
        }}
        canEdit={activeDetailUpdate ? canEditUpdate(activeDetailUpdate) : false}
        canDelete={
          activeDetailUpdate ? canDeleteUpdate(activeDetailUpdate) : false
        }
      />

      {/* FAB for HOD & Update Coordinators */}
      {canCompose && (
        <MobileFAB
          onClick={() => {
            resetForm();
            setEditTarget(null);
            setComposeOpen(true);
          }}
          icon={Plus}
          label="New Update"
        />
      )}

      {/* Compose / Edit Bottom Sheet */}
      <BottomSheet
        open={composeOpen}
        onClose={() => {
          setComposeOpen(false);
          setEditTarget(null);
          resetForm();
        }}
        title={editTarget ? "Edit Update" : "New Update"}
      >
        <div className="space-y-3">
          <div className="flex gap-2 overflow-x-auto mobile-hide-scrollbar">
            {["Announcement", "Event", "Achievement"].map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setCompType(t)}
                className={`mobile-tappable whitespace-nowrap px-3 py-1.5 rounded-full text-xs font-bold border shrink-0 ${
                  compType === t
                    ? "bg-emerald-600 text-white border-emerald-600"
                    : "bg-white text-gray-600 border-gray-200"
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <input
            type="text"
            value={compTitle}
            onChange={(e) => setCompTitle(e.target.value)}
            placeholder="Title"
            className="w-full px-3 py-2.5 text-sm rounded-xl border border-gray-200 bg-gray-50 text-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
          />

          <textarea
            value={compContent}
            onChange={(e) => setCompContent(e.target.value)}
            placeholder="Write your announcement..."
            rows={4}
            className="w-full px-3 py-2.5 text-sm rounded-xl border border-gray-200 bg-gray-50 text-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 resize-none"
          />

          {compType === "Event" && (
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[10px] font-bold text-gray-400 uppercase mb-1 block">
                  Date
                </label>
                <input
                  type="date"
                  value={compDate}
                  onChange={(e) => setCompDate(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-gray-200 bg-gray-50 text-gray-900 focus:outline-none"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold text-gray-400 uppercase mb-1 block">
                  Time
                </label>
                <input
                  type="time"
                  value={compTime}
                  onChange={(e) => setCompTime(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-gray-200 bg-gray-50 text-gray-900 focus:outline-none"
                />
              </div>
              <div className="col-span-2">
                <label className="text-[10px] font-bold text-gray-400 uppercase mb-1 block">
                  Location
                </label>
                <input
                  type="text"
                  value={compLocation}
                  onChange={(e) => setCompLocation(e.target.value)}
                  placeholder="Venue"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-gray-200 bg-gray-50 text-gray-900 focus:outline-none"
                />
              </div>
            </div>
          )}

          {!editTarget && (
            <div>
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept="image/*,video/*,.pdf,.doc,.docx"
                onChange={handleFileChange}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="mobile-tappable flex items-center gap-2 px-3 py-2 rounded-xl border border-dashed border-gray-300 text-xs font-semibold text-gray-500 w-full justify-center"
              >
                <Image className="w-4 h-4" />
                Add Images / Files ({selectedFiles.length}/10)
              </button>
              {filePreviews.length > 0 && (
                <div className="flex gap-2 mt-2 overflow-x-auto mobile-hide-scrollbar">
                  {filePreviews.map((src, idx) => (
                    <div
                      key={idx}
                      className="relative shrink-0 w-16 h-16 rounded-xl overflow-hidden border border-gray-200"
                    >
                      <img src={src} alt="" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedFiles((p) => p.filter((_, i) => i !== idx));
                          setFilePreviews((p) => p.filter((_, i) => i !== idx));
                        }}
                        className="absolute top-0.5 right-0.5 w-5 h-5 rounded-full bg-black/60 text-white flex items-center justify-center"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          <button
            type="button"
            onClick={handlePublish}
            disabled={
              createMutation.isPending ||
              editMutation.isPending ||
              (!compContent.trim() && !compTitle.trim())
            }
            className="mobile-tappable w-full py-3 rounded-2xl bg-gradient-to-r from-[#228B22] to-[#16A34A] text-white text-sm font-bold disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {createMutation.isPending || editMutation.isPending ? (
              <span className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
            {editTarget ? "Save Changes" : "Publish"}
          </button>
        </div>
      </BottomSheet>

      {/* Coordinator Sheet */}
      <BottomSheet
        open={coordSheetOpen}
        onClose={() => setCoordSheetOpen(false)}
        title="Update Coordinators"
      >
        <div className="space-y-2">
          {(coordData?.coordinators || []).length === 0 ? (
            <p className="text-xs text-gray-400 text-center py-4">
              No coordinators assigned.
            </p>
          ) : (
            (coordData?.coordinators || []).map((c) => (
              <div
                key={`${c.kind}-${c.ref_id}`}
                className="flex items-center gap-3 p-2.5 rounded-xl bg-gray-50"
              >
                <Avatar
                  src={c.profile_picture}
                  name={c.name}
                  size="sm"
                  className="w-8 h-8 shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-gray-900 truncate">
                    {c.name}
                  </p>
                  <p className="text-[10px] text-gray-400 truncate">
                    {c.subtitle || (c.kind === "faculty" ? "Faculty" : "Student")}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    removeCoordMutation.mutate({ kind: c.kind, refId: c.ref_id })
                  }
                  className="mobile-tappable p-1.5 rounded-lg text-gray-400 hover:text-red-500"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))
          )}
          <button
            type="button"
            onClick={() => {
              setCoordSheetOpen(false);
              setTimeout(() => setCoordPickerOpen(true), 250);
            }}
            className="mobile-tappable w-full py-2.5 rounded-xl border border-dashed border-gray-300 text-xs font-bold text-gray-500 flex items-center justify-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Coordinator
          </button>
        </div>
      </BottomSheet>

      <SearchPicker
        open={coordPickerOpen}
        onClose={() => setCoordPickerOpen(false)}
        title="Add Coordinator"
        queryKey="eligible-coordinators"
        fetchFn={(search) =>
          listEligibleCoordinators(search).then((r) => r.data.eligible)
        }
        onPick={(item) => {
          assignCoordMutation.mutate({ kind: item.kind, refId: item.ref_id });
        }}
        picking={assignCoordMutation.isPending}
        placeholder="Search faculty or forum members…"
        emptyText="No eligible faculty or forum members found."
      />

      {lightboxImages.length > 0 &&
        createPortal(
          <div
            className="fixed inset-0 z-[99999] flex flex-col items-center justify-center bg-black/90 p-4"
            onClick={() => setLightboxImages([])}
          >
            <button
              type="button"
              onClick={() => setLightboxImages([])}
              aria-label="Close lightbox"
              className="absolute top-4 right-4 p-2.5 rounded-full bg-white/15 text-white"
            >
              <X className="w-5 h-5" />
            </button>
            <img
              src={lightboxImages[lightboxIndex]}
              alt="Lightbox view"
              className="max-w-full max-h-[80vh] object-contain rounded-xl"
              onClick={(e) => e.stopPropagation()}
            />
            {lightboxImages.length > 1 && (
              <div
                className="flex items-center gap-4 mt-4"
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIndex(
                      (p) => (p - 1 + lightboxImages.length) % lightboxImages.length
                    )
                  }
                  className="px-3 py-1 rounded-full bg-white/15 text-white text-xs font-bold"
                >
                  Prev
                </button>
                <span className="text-white/75 text-xs font-bold">
                  {lightboxIndex + 1} / {lightboxImages.length}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIndex((p) => (p + 1) % lightboxImages.length)
                  }
                  className="px-3 py-1 rounded-full bg-white/15 text-white text-xs font-bold"
                >
                  Next
                </button>
              </div>
            )}
          </div>,
          document.body
        )}

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteMutation.mutate(deleteTarget.id)}
        title="Delete Update"
        message="Are you sure you want to delete this announcement?"
        confirmText="Delete"
        danger
      />
    </div>
  );
}
