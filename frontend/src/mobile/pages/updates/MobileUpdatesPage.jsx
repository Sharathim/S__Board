import { useState, useRef, useMemo, useCallback } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { createPortal } from "react-dom";
import { useReducedMotion } from "framer-motion";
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
  FileText,
  Film,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { parseAnnouncementContent } from "../../../pages/updates/components/updateHelpers";
import { mergeUpdatesWithMocks } from "../../../pages/updates/components/mockUpdates";
import AnnouncementDetailModal from "../../../pages/updates/components/AnnouncementDetailModal";
import { HeroMegaphoneSvg } from "../../../pages/updates/components/UpdatesIllustrations";
import WoodenFingerpost from "../../../pages/updates/components/WoodenFingerpost";
import ParchmentNoticeboard from "../../../pages/updates/components/ParchmentNoticeboard";
import WhatsComingUpNote from "../../../pages/updates/components/WhatsComingUpNote";
import EventsCalendarModal from "../../../pages/updates/components/EventsCalendarModal";

const SAVED_STORAGE_KEY = "hive_saved_notice_ids";

export default function MobileUpdatesPage() {
  const { user } = useAuth();
  const isHOD = user?.role === "HOD";
  const queryClient = useQueryClient();
  const prefersReducedMotion = useReducedMotion();

  // Filters & State
  const [activeCategory, setActiveCategory] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("latest");
  const [savedOnly, setSavedOnly] = useState(false);
  const [mockLikesMap, setMockLikesMap] = useState({});
  const [savedIds, setSavedIds] = useState(() => {
    try {
      const raw = localStorage.getItem(SAVED_STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  // Modals & BottomSheets
  const [detailUpdate, setDetailUpdate] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [composeOpen, setComposeOpen] = useState(false);
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [coordSheetOpen, setCoordSheetOpen] = useState(false);
  const [coordPickerOpen, setCoordPickerOpen] = useState(false);
  const [openKebabId, setOpenKebabId] = useState(null);
  const [lightboxImages, setLightboxImages] = useState([]);
  const [lightboxIndex, setLightboxIndex] = useState(0);

  // Compose Form States
  const [compType, setCompType] = useState("Announcement");
  const [compTitle, setCompTitle] = useState("");
  const [compContent, setCompContent] = useState("");
  const [compDate, setCompDate] = useState("");
  const [compTime, setCompTime] = useState("");
  const [compLocation, setCompLocation] = useState("");
  const [compTags, setCompTags] = useState([]);
  const [newTagInput, setNewTagInput] = useState("");
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [filePreviews, setFilePreviews] = useState([]);
  const fileInputRef = useRef(null);

  const [toastMsg, setToastMsg] = useState(null);
  const notify = useCallback((text, type = "success") => {
    setToastMsg({ text, type });
    setTimeout(() => setToastMsg(null), 3200);
  }, []);

  const toggleSaveId = useCallback((id) => {
    setSavedIds((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      try {
        localStorage.setItem(SAVED_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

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
    setCompTags([]);
    setNewTagInput("");
    setSelectedFiles([]);
    setFilePreviews([]);
  }, []);

  const createMutation = useMutation({
    mutationFn: (formData) => createUpdate(formData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["updates"] });
      setComposeOpen(false);
      resetForm();
      notify("Announcement published!");
    },
    onError: (err) =>
      notify(err?.response?.data?.error || "Failed to publish.", "error"),
  });

  const editMutation = useMutation({
    mutationFn: ({ id, content, attachment_url, attachment_type }) =>
      editUpdate(id, { content, attachment_url, attachment_type }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["updates"] });
      setComposeOpen(false);
      setEditTarget(null);
      resetForm();
      notify("Announcement updated!");
    },
    onError: (err) =>
      notify(err?.response?.data?.error || "Failed to update.", "error"),
  });

  const deleteMutation = useMutation({
    mutationFn: deleteUpdate,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["updates"] });
      setDeleteTarget(null);
      setDetailUpdate(null);
      notify("Announcement deleted.");
    },
    onError: () => notify("Failed to delete announcement.", "error"),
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
      notify("Coordinator assigned.");
    },
    onError: (err) =>
      notify(
        err?.response?.data?.error || "Failed to assign coordinator.",
        "error"
      ),
  });

  const removeCoordMutation = useMutation({
    mutationFn: ({ kind, refId }) => removeCoordinator(kind, refId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["coordinators"] });
      notify("Coordinator removed.");
    },
    onError: () => notify("Failed to remove coordinator.", "error"),
  });

  const liveUpdates = data?.updates || [];
  const rawUpdates = useMemo(
    () => mergeUpdatesWithMocks(liveUpdates, mockLikesMap),
    [liveUpdates, mockLikesMap]
  );

  const handleToggleLike = useCallback(
    (id) => {
      if (String(id).startsWith("mock-")) {
        const target = rawUpdates.find((u) => u.id === id);
        if (!target) return;
        const nextLiked = !target.liked;
        setMockLikesMap((prev) => ({
          ...prev,
          [id]: {
            liked: nextLiked,
            count: Math.max(0, (target.like_count || 0) + (nextLiked ? 1 : -1)),
          },
        }));
        return;
      }
      likeMutation.mutate(id);
    },
    [rawUpdates, likeMutation]
  );

  const categoryCounts = useMemo(() => {
    const counts = {
      all: rawUpdates.length,
      announcements: 0,
      events: 0,
      achievements: 0,
    };
    rawUpdates.forEach((u) => {
      const type = (
        parseAnnouncementContent(u.content).update_type || "Announcement"
      ).toLowerCase();
      if (type === "event") counts.events += 1;
      else if (type === "achievement") counts.achievements += 1;
      else counts.announcements += 1;
    });
    return counts;
  }, [rawUpdates]);

  const filteredUpdates = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    const list = rawUpdates.filter((u) => {
      if (savedOnly && !savedIds.includes(u.id)) return false;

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
  }, [rawUpdates, searchTerm, activeCategory, sortBy, savedOnly, savedIds]);

  const activeDetailUpdate = useMemo(() => {
    if (!detailUpdate) return null;
    return rawUpdates.find((u) => u.id === detailUpdate.id) || detailUpdate;
  }, [detailUpdate, rawUpdates]);

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    if (selectedFiles.length + files.length > 10) {
      notify("Maximum 10 files allowed.", "error");
      return;
    }
    const newFiles = [];
    files.forEach((file) => {
      if (file.size > 5 * 1024 * 1024) {
        notify(`${file.name} exceeds 5MB limit.`, "error");
        return;
      }
      newFiles.push(file);
      const isImg = file.type.startsWith("image/");
      const isVid = file.type.startsWith("video/");
      if (isImg) {
        const reader = new FileReader();
        reader.onloadend = () =>
          setFilePreviews((prev) => [
            ...prev,
            { name: file.name, kind: "image", url: reader.result },
          ]);
        reader.readAsDataURL(file);
      } else {
        setFilePreviews((prev) => [
          ...prev,
          { name: file.name, kind: isVid ? "video" : "document", url: null },
        ]);
      }
    });
    setSelectedFiles((prev) => [...prev, ...newFiles]);
  };

  const addTag = () => {
    const clean = newTagInput.trim().replace(/,/g, "");
    if (clean && !compTags.includes(clean)) {
      setCompTags([...compTags, clean]);
    }
    setNewTagInput("");
  };

  const handlePublish = () => {
    if (!compContent.trim() && !compTitle.trim()) return;
    const dt =
      compDate && compTime
        ? `${compDate}T${compTime}`
        : compDate || compTime || "";
    const postContent = JSON.stringify({
      department: "PG Department of Computer Science",
      update_type: compType,
      title: compTitle,
      description: compContent,
      date_time: dt,
      location: compLocation,
      tags: compTags,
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
    setCompTags(parsed.tags || []);
    setComposeOpen(true);
  };

  const openComposePreset = (preset = "Announcement") => {
    resetForm();
    setEditTarget(null);
    setCompType(preset);
    setComposeOpen(true);
  };

  const canEditUpdate = (u) =>
    Boolean(!u?.isMock && canCompose && u?.posted_by === user?.id);
  const canDeleteUpdate = (u) =>
    Boolean(!u?.isMock && (isHOD || (canCompose && u?.posted_by === user?.id)));

  const deleteTargetId =
    typeof deleteTarget === "object" && deleteTarget !== null
      ? deleteTarget.id
      : deleteTarget;

  return (
    <div className="mobile-fade-in pb-16 space-y-3.5 relative">
      {/* Subtle feathered botanical ambient wash matching desktop */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-12 h-64 -z-10 opacity-50"
        style={{
          background:
            "radial-gradient(80% 70% at 50% 10%, rgba(196, 229, 168, 0.45) 0%, rgba(244, 247, 240, 0) 100%)",
        }}
      />
      {/* Mobile Toast */}
      {toastMsg && (
        <div
          className={`fixed top-16 left-4 right-4 z-[9999] flex items-center gap-2.5 px-4 py-3 rounded-2xl text-white shadow-xl text-xs font-bold ${
            toastMsg.type === "error"
              ? "bg-rose-600"
              : "bg-gradient-to-r from-[#2B7A1F] to-[#1A5812]"
          }`}
        >
          {toastMsg.type === "error" ? (
            <AlertCircle className="w-4 h-4 shrink-0" />
          ) : (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          )}
          <span className="truncate">{toastMsg.text}</span>
        </div>
      )}

      {/* Hero Row with 3D Clay Megaphone + Title + HOD Coordinator Sheet */}
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#DCE5D1] text-[#17241B] text-[9.5px] font-extrabold uppercase tracking-[0.14em] shadow-xs">
            <span className="w-1.5 h-1.5 rounded-full bg-[#2B7A1F]" />
            Department Noticeboard
          </div>

          {isHOD && (
            <button
              type="button"
              onClick={() => setCoordSheetOpen(true)}
              aria-label="Manage Coordinators"
              className="mobile-tappable min-h-[38px] inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white border border-[#DCE5D1] text-[11px] font-extrabold text-[#17241B] shadow-xs"
            >
              <Users className="w-3.5 h-3.5 text-[#2B7A1F]" />
              Coords
            </button>
          )}
        </div>

        <div className="flex items-center gap-2.5">
          <HeroMegaphoneSvg className="w-16 h-14" />
          <div className="min-w-0">
            <h1 className="text-[19px] font-black text-[#17241B] tracking-tight leading-tight">
              Updates &amp;{" "}
              <span className="relative inline-block text-[#2B7A1F]">
                Announcements
                <svg
                  aria-hidden="true"
                  viewBox="0 0 180 12"
                  preserveAspectRatio="none"
                  className="absolute -bottom-1 left-0 w-full h-2 overflow-visible"
                >
                  <path
                    d="M 2,8 Q 90,2 178,7"
                    fill="none"
                    stroke="#58C434"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </h1>
            <p className="text-[11px] text-[#536457] mt-1 leading-snug">
              Official notices, events &amp; milestones from the department.
            </p>
          </div>
        </div>
      </div>

      {/* Interactive 3D Wooden Fingerpost Signpost (Compact 2x2 Wooden Arrow Planks) */}
      <WoodenFingerpost
        activeCategory={activeCategory}
        onSelectCategory={setActiveCategory}
        counts={categoryCounts}
        reducedMotion={Boolean(prefersReducedMotion)}
        variant="compact"
      />

      {/* Oak & Torn-Edge Parchment Main Board */}
      <ParchmentNoticeboard
        updates={filteredUpdates}
        activeCategory={activeCategory}
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        sortBy={sortBy}
        onToggleSort={() =>
          setSortBy((s) => (s === "latest" ? "popular" : "latest"))
        }
        savedOnly={savedOnly}
        onToggleSavedOnly={() => setSavedOnly((v) => !v)}
        savedIds={savedIds}
        onToggleSaveId={toggleSaveId}
        isLoading={isLoading}
        isError={isError}
        onRetry={() => refetch()}
        onClearFilters={() => {
          setSearchTerm("");
          setActiveCategory("all");
          setSavedOnly(false);
        }}
        canCompose={canCompose}
        onOpenCreate={() => openComposePreset("Announcement")}
        onLike={handleToggleLike}
        onOpenDetail={(u) => setDetailUpdate(u)}
        onOpenLightbox={(urls, idx) => {
          setLightboxImages(urls);
          setLightboxIndex(idx);
        }}
        canEditUpdate={canEditUpdate}
        canDeleteUpdate={canDeleteUpdate}
        openKebabId={openKebabId}
        setOpenKebabId={setOpenKebabId}
        onEdit={openEdit}
        onDelete={(id) => setDeleteTarget(id)}
        cardsPerPage={1}
        modalOpen={Boolean(
          detailUpdate ||
            composeOpen ||
            calendarOpen ||
            deleteTargetId ||
            coordSheetOpen ||
            coordPickerOpen ||
            lightboxImages.length > 0
        )}
        reducedMotion={Boolean(prefersReducedMotion)}
      />

      {/* Pinned "What's Coming Up?" Sticky Note */}
      <WhatsComingUpNote
        updates={rawUpdates}
        onSelectUpdate={(u) => setDetailUpdate(u)}
        onOpenCalendar={() => setCalendarOpen(true)}
        canCompose={canCompose}
        onOpenCreateEvent={() => openComposePreset("Event")}
      />

      {/* Full Detail Modal / Bottom Sheet */}
      <AnnouncementDetailModal
        update={activeDetailUpdate}
        onClose={() => setDetailUpdate(null)}
        onLike={handleToggleLike}
        onEdit={openEdit}
        onDelete={(u) => setDeleteTarget(u?.id ?? u)}
        onOpenLightbox={(urls, idx) => {
          setLightboxImages(urls);
          setLightboxIndex(idx);
        }}
        canEdit={activeDetailUpdate ? canEditUpdate(activeDetailUpdate) : false}
        canDelete={
          activeDetailUpdate ? canDeleteUpdate(activeDetailUpdate) : false
        }
      />

      {/* Full Events Calendar Modal */}
      <EventsCalendarModal
        open={calendarOpen}
        onClose={() => setCalendarOpen(false)}
        updates={rawUpdates}
        onSelectUpdate={(u) => setDetailUpdate(u)}
      />

      {/* FAB for HOD & Update Coordinators */}
      {canCompose && (
        <MobileFAB
          onClick={() => openComposePreset("Announcement")}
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
        <div className="space-y-3.5">
          <div className="flex gap-2 overflow-x-auto mobile-hide-scrollbar">
            {["Announcement", "Event", "Achievement"].map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setCompType(t)}
                className={`mobile-tappable min-h-[40px] whitespace-nowrap px-3.5 py-1.5 rounded-full text-xs font-bold border shrink-0 ${
                  compType === t
                    ? "bg-[#17241B] text-white border-[#17241B]"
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
            placeholder="Headline"
            className="w-full min-h-[44px] px-3.5 py-2.5 text-sm rounded-xl border border-gray-200 bg-gray-50 text-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
          />

          <textarea
            value={compContent}
            onChange={(e) => setCompContent(e.target.value)}
            placeholder="Write your announcement..."
            rows={4}
            className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-gray-200 bg-gray-50 text-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 resize-none"
          />

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-[10px] font-bold text-gray-400 uppercase mb-1 block">
                Date (Optional)
              </label>
              <input
                type="date"
                value={compDate}
                onChange={(e) => setCompDate(e.target.value)}
                className="w-full min-h-[42px] px-3 py-2 text-xs rounded-xl border border-gray-200 bg-gray-50 text-gray-900 focus:outline-none"
              />
            </div>
            <div>
              <label className="text-[10px] font-bold text-gray-400 uppercase mb-1 block">
                Time (Optional)
              </label>
              <input
                type="time"
                value={compTime}
                onChange={(e) => setCompTime(e.target.value)}
                className="w-full min-h-[42px] px-3 py-2 text-xs rounded-xl border border-gray-200 bg-gray-50 text-gray-900 focus:outline-none"
              />
            </div>
            <div className="col-span-2">
              <label className="text-[10px] font-bold text-gray-400 uppercase mb-1 block">
                Location (Optional)
              </label>
              <input
                type="text"
                value={compLocation}
                onChange={(e) => setCompLocation(e.target.value)}
                placeholder="Venue"
                className="w-full min-h-[42px] px-3 py-2 text-xs rounded-xl border border-gray-200 bg-gray-50 text-gray-900 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="text-[10px] font-bold text-gray-400 uppercase mb-1 block">
              Tags
            </label>
            <div className="flex flex-wrap gap-1.5 p-2 rounded-xl border border-gray-200 bg-gray-50 min-h-[44px] items-center">
              {compTags.map((tag, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 text-[11px] font-bold border border-emerald-200"
                >
                  {tag}
                  <button
                    type="button"
                    onClick={() =>
                      setCompTags(compTags.filter((_, i) => i !== idx))
                    }
                    className="p-0.5"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
              <input
                type="text"
                value={newTagInput}
                onChange={(e) => setNewTagInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === ",") {
                    e.preventDefault();
                    addTag();
                  }
                }}
                placeholder="Add tag..."
                className="flex-1 bg-transparent border-0 outline-none text-xs text-gray-900 min-w-[90px]"
              />
              {newTagInput.trim() && (
                <button
                  type="button"
                  onClick={addTag}
                  className="px-2 py-1 rounded-lg bg-[#1F7D31] text-white text-[10px] font-bold"
                >
                  Add
                </button>
              )}
            </div>
          </div>

          {!editTarget && (
            <div>
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept="image/*,video/*,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx"
                onChange={handleFileChange}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="mobile-tappable min-h-[44px] flex items-center gap-2 px-3 py-2 rounded-xl border border-dashed border-gray-300 text-xs font-semibold text-gray-500 w-full justify-center"
              >
                <Image className="w-4 h-4" />
                Add Images / Files ({selectedFiles.length}/10)
              </button>
              {filePreviews.length > 0 && (
                <div className="flex gap-2 mt-2 overflow-x-auto mobile-hide-scrollbar">
                  {filePreviews.map((item, idx) => (
                    <div
                      key={idx}
                      className="relative shrink-0 w-16 h-16 rounded-xl overflow-hidden border border-gray-200 bg-[#F4F7F0] flex items-center justify-center"
                    >
                      {item.kind === "image" && item.url ? (
                        <img
                          src={item.url}
                          alt={item.name}
                          className="w-full h-full object-cover"
                        />
                      ) : item.kind === "video" ? (
                        <Film className="w-5 h-5 text-amber-600" />
                      ) : (
                        <FileText className="w-5 h-5 text-[#1F7D31]" />
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedFiles((p) => p.filter((_, i) => i !== idx));
                          setFilePreviews((p) => p.filter((_, i) => i !== idx));
                        }}
                        className="absolute top-0.5 right-0.5 w-5 h-5 rounded-full bg-black/65 text-white flex items-center justify-center"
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
            className="mobile-tappable min-h-[48px] w-full py-3 rounded-2xl bg-gradient-to-r from-[#2E7D20] to-[#1A5812] text-white text-sm font-bold disabled:opacity-50 flex items-center justify-center gap-2"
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
                  className="mobile-tappable min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg text-gray-400 hover:text-red-500"
                >
                  <Trash2 className="w-4 h-4" />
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
            className="mobile-tappable min-h-[44px] w-full py-2.5 rounded-xl border border-dashed border-gray-300 text-xs font-bold text-gray-500 flex items-center justify-center gap-1.5"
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
              className="absolute top-4 right-4 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full bg-white/15 text-white"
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
                  className="min-h-[40px] px-4 py-1.5 rounded-full bg-white/15 text-white text-xs font-bold"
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
                  className="min-h-[40px] px-4 py-1.5 rounded-full bg-white/15 text-white text-xs font-bold"
                >
                  Next
                </button>
              </div>
            )}
          </div>,
          document.body
        )}

      <ConfirmDialog
        open={!!deleteTargetId}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteMutation.mutate(deleteTargetId)}
        title="Delete Update"
        message="Are you sure you want to delete this announcement?"
        confirmText="Delete"
        danger
      />
    </div>
  );
}
