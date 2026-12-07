import { useState, useRef, useEffect, useMemo, useCallback } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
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
} from "../../api/updates";
import { useAuth } from "../../context/AuthContext";
import { ConfirmDialog } from "../../components/ui/ConfirmDialog";
import { Avatar } from "../../components/ui/Avatar";
import { SearchPicker } from "../../components/shared/SearchPicker";
import {
  Plus,
  X,
  Search,
  Image,
  AlertCircle,
  CheckCircle2,
  Users,
  Calendar,
  MapPin,
  Clock,
  Heart,
  Edit2,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Paperclip,
  FileText,
  Sparkles,
  LayoutGrid,
  List,
  ArrowUpRight,
  Megaphone,
  RefreshCw,
  Flame,
} from "lucide-react";
import {
  UPDATE_CATEGORIES,
  getCategoryMeta,
  parseAnnouncementContent,
  extractAttachmentUrls,
  getFileType,
  formatTime,
  formatShortDate,
  formatEventDate,
} from "./components/updateHelpers";
import { CardMediaRenderer, LikeButton } from "./components/UpdateMedia";
import AnnouncementDetailModal from "./components/AnnouncementDetailModal";

export default function UpdatesPage() {
  const { user } = useAuth();
  const isHOD = user?.role === "HOD";
  const queryClient = useQueryClient();
  const prefersReducedMotion = useReducedMotion();

  // Interactive Filters, View & Spotlight States
  const [activeCategory, setActiveCategory] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("latest"); // "latest" | "popular"
  const [viewMode, setViewMode] = useState("magazine"); // "magazine" | "timeline"
  const [spotlightIndex, setSpotlightIndex] = useState(0);

  // Modals & Popovers
  const [detailUpdate, setDetailUpdate] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [coordPickerOpen, setCoordPickerOpen] = useState(false);
  const [selectedCoordForRemove, setSelectedCoordForRemove] = useState(null);
  const [openKebabId, setOpenKebabId] = useState(null);

  // Lightbox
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

  // Toast States
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const fileInputRef = useRef(null);

  const showSuccess = useCallback((msg) => {
    setSuccessMessage(msg);
    setTimeout(() => setSuccessMessage(""), 3500);
  }, []);

  const showError = useCallback((msg) => {
    setErrorMessage(msg);
    setTimeout(() => setErrorMessage(""), 4000);
  }, []);

  // ── Data Fetching ──
  const { data: coordData } = useQuery({
    queryKey: ["coordinators"],
    queryFn: () => listCoordinators().then((r) => r.data),
  });

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["updates", "hub-feed"],
    queryFn: () => listUpdates({ page: 1, per_page: 50 }).then((r) => r.data),
  });

  const isUpdateCoordinator =
    user?.faculty?.is_update_coordinator ||
    (user?.role === "STUDENT" &&
      ((coordData?.coordinators || []).some((c) => c.name === user?.name) ||
        user?.student?.forum_role?.toLowerCase() === "media secretary"));

  // ── Mutations ──
  const removeCoordMutation = useMutation({
    mutationFn: ({ kind, refId }) => removeCoordinator(kind, refId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["coordinators"] });
      showSuccess("Coordinator removed successfully.");
    },
    onError: () => showError("Failed to remove coordinator."),
  });

  const assignCoordMutation = useMutation({
    mutationFn: ({ kind, refId }) => assignCoordinator(kind, refId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["coordinators"] });
      setCoordPickerOpen(false);
      showSuccess("Coordinator assigned successfully.");
    },
    onError: (err) =>
      showError(err?.response?.data?.error || "Failed to assign coordinator."),
  });

  const resetFormStates = useCallback(() => {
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
      setShowCreateModal(false);
      resetFormStates();
      setSpotlightIndex(0);
      showSuccess("Announcement published successfully!");
    },
    onError: (err) =>
      showError(err.response?.data?.error || "Failed to publish announcement."),
  });

  const editMutation = useMutation({
    mutationFn: ({ id, content, attachment_url, attachment_type }) =>
      editUpdate(id, { content, attachment_url, attachment_type }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["updates"] });
      setShowCreateModal(false);
      setEditTarget(null);
      resetFormStates();
      showSuccess("Announcement updated successfully!");
    },
    onError: (err) =>
      showError(err.response?.data?.error || "Failed to update announcement."),
  });

  const deleteMutation = useMutation({
    mutationFn: deleteUpdate,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["updates"] });
      setDeleteTarget(null);
      setDetailUpdate(null);
      showSuccess("Announcement deleted.");
    },
    onError: () => showError("Failed to delete announcement."),
  });

  const likeMutation = useMutation({
    mutationFn: toggleUpdateLike,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["updates"] }),
  });

  // ── Computed Feeds & Live Counts ──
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

  const spotlightItems = useMemo(
    () => filteredUpdates.slice(0, Math.min(4, filteredUpdates.length)),
    [filteredUpdates]
  );

  useEffect(() => {
    if (spotlightIndex >= spotlightItems.length) {
      setSpotlightIndex(0);
    }
  }, [spotlightItems.length, spotlightIndex]);

  const activeSpotlight = spotlightItems[spotlightIndex] || null;
  const gridUpdates = useMemo(() => {
    if (viewMode !== "magazine" || searchTerm.trim() || filteredUpdates.length <= 1) {
      return filteredUpdates;
    }
    return filteredUpdates;
  }, [viewMode, searchTerm, filteredUpdates]);

  const activeDetailUpdate = useMemo(() => {
    if (!detailUpdate) return null;
    return rawUpdates.find((u) => u.id === detailUpdate.id) || detailUpdate;
  }, [detailUpdate, rawUpdates]);

  // Lightbox Keyboard Nav
  useEffect(() => {
    if (lightboxImages.length === 0) return;
    const handleKeyDown = (e) => {
      if (e.key === "ArrowRight") {
        setLightboxIndex((p) => (p + 1) % lightboxImages.length);
      } else if (e.key === "ArrowLeft") {
        setLightboxIndex((p) => (p - 1 + lightboxImages.length) % lightboxImages.length);
      } else if (e.key === "Escape") {
        setLightboxImages([]);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [lightboxImages]);

  // ── Form Handlers ──
  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;
    if (selectedFiles.length + files.length > 10) {
      showError("Maximum 10 files allowed.");
      return;
    }
    const newFiles = [];
    files.forEach((file) => {
      if (file.size > 5 * 1024 * 1024) {
        showError(`${file.name} is too large (max 5MB).`);
        return;
      }
      newFiles.push(file);
      const reader = new FileReader();
      reader.onloadend = () => setFilePreviews((prev) => [...prev, reader.result]);
      reader.readAsDataURL(file);
    });
    setSelectedFiles((prev) => [...prev, ...newFiles]);
  };

  const removeFile = (idx) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== idx));
    setFilePreviews((prev) => prev.filter((_, i) => i !== idx));
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handlePublish = () => {
    if (!compContent.trim() && !compTitle.trim()) return;
    const combinedDateTime =
      compDate && compTime ? `${compDate}T${compTime}` : compDate || compTime || "";

    const postContent = JSON.stringify({
      department: "PG Department of Computer Science",
      update_type: compType,
      title: compTitle,
      description: compContent,
      date_time: combinedDateTime,
      location: compLocation,
      tags: compTags,
      visibility: "All Hive",
      allow_comments: true,
    });

    const formData = new FormData();
    formData.append("content", postContent);
    selectedFiles.forEach((file) => formData.append("attachment", file));
    createMutation.mutate(formData);
  };

  const handleSaveEdit = () => {
    if (!compContent.trim() && !compTitle.trim()) return;
    const combinedDateTime =
      compDate && compTime ? `${compDate}T${compTime}` : compDate || compTime || "";

    const postContent = JSON.stringify({
      department: "PG Department of Computer Science",
      update_type: compType,
      title: compTitle,
      description: compContent,
      date_time: combinedDateTime,
      location: compLocation,
      tags: compTags,
      visibility: "All Hive",
      allow_comments: true,
    });

    editMutation.mutate({
      id: editTarget.id,
      content: postContent,
      attachment_url: editTarget.attachment_url,
      attachment_type: editTarget.attachment_type,
    });
  };

  const openEditModal = (update) => {
    const parsed = parseAnnouncementContent(update.content);
    setEditTarget(update);
    setCompType(parsed.update_type || "Announcement");
    setCompTitle(parsed.title || "");
    setCompContent(parsed.description || "");
    const dt = parsed.date_time || "";
    if (dt.includes("T")) {
      const [dPart, tPart] = dt.split("T");
      setCompDate(dPart || "");
      setCompTime(tPart || "");
    } else {
      setCompDate(dt || "");
      setCompTime("");
    }
    setCompLocation(parsed.location || "");
    setCompTags(parsed.tags || []);
    setShowCreateModal(true);
  };

  const triggerCreateModal = () => {
    setEditTarget(null);
    resetFormStates();
    setShowCreateModal(true);
  };

  const canEditUpdate = (u) =>
    Boolean(isUpdateCoordinator && u?.posted_by === user?.id);
  const canDeleteUpdate = (u) =>
    Boolean(isHOD || (isUpdateCoordinator && u?.posted_by === user?.id));

  return (
    <div className="animate-fade-in pb-12 w-full space-y-6">
      {/* Toast Notifications */}
      {successMessage && (
        <div className="fixed top-5 right-5 z-[9999] flex items-center gap-3 px-5 py-3.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-2xl border border-emerald-400/20 animate-slide-in">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <p className="text-sm font-bold">{successMessage}</p>
        </div>
      )}
      {errorMessage && (
        <div className="fixed top-5 right-5 z-[9999] flex items-center gap-3 px-5 py-3.5 rounded-2xl bg-gradient-to-r from-red-500 to-rose-500 text-white shadow-2xl border border-red-400/20 animate-slide-in">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <p className="text-sm font-bold">{errorMessage}</p>
        </div>
      )}

      {/* ─── TOP HEADER & ROLE ACTIONS ─── */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="min-w-0">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#E9F3DF] border border-[#CFE2BD] text-[#1D5E29] text-[11px] font-extrabold uppercase tracking-wider mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            Department Noticeboard
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-[#17241B] tracking-tight leading-tight">
            Announcements & Updates
          </h1>
          <p className="text-xs sm:text-sm text-[#58665B] font-medium mt-1 max-w-2xl">
            Stay up to date with official notices, upcoming department events, and student or faculty milestones.
          </p>
        </div>

        {/* Right: Coordinator Avatars + HOD Assign + Coordinator Compose */}
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {(isHOD || isUpdateCoordinator) &&
            coordData?.coordinators &&
            coordData.coordinators.length > 0 && (
              <div className="flex items-center -space-x-1.5 mr-1">
                {coordData.coordinators.map((coord) => {
                  const isSelected =
                    selectedCoordForRemove === `${coord.kind}-${coord.ref_id}`;
                  return (
                    <div
                      key={`${coord.kind}-${coord.ref_id}`}
                      className="relative shrink-0"
                    >
                      <button
                        type="button"
                        onClick={() =>
                          setSelectedCoordForRemove(
                            isSelected ? null : `${coord.kind}-${coord.ref_id}`
                          )
                        }
                        className="block rounded-full ring-2 ring-white overflow-hidden hover:scale-105 active:scale-95 transition-all focus:outline-none shadow-sm"
                        title={coord.name}
                      >
                        <Avatar
                          src={coord.profile_picture}
                          name={coord.name}
                          size="sm"
                          className="w-8 h-8 rounded-full"
                        />
                      </button>
                      {isSelected && (
                        <div className="absolute top-full right-0 mt-2 z-[999] bg-white border border-slate-200 rounded-xl p-2 shadow-xl text-center flex flex-col gap-1 text-[11px] min-w-[96px] whitespace-nowrap">
                          <span className="font-bold text-slate-800 px-1 truncate max-w-[120px]">
                            {coord.name}
                          </span>
                          {isHOD ? (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                removeCoordMutation.mutate({
                                  kind: coord.kind,
                                  refId: coord.ref_id,
                                });
                                setSelectedCoordForRemove(null);
                              }}
                              className="text-red-600 hover:bg-red-50 font-bold py-1 px-2 rounded-lg transition-colors cursor-pointer"
                            >
                              Remove
                            </button>
                          ) : (
                            <span className="text-slate-400 font-medium px-1">
                              Coordinator
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

          {isHOD && (
            <button
              type="button"
              onClick={() => setCoordPickerOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white hover:bg-[#F3F8EE] text-[#17241B] border border-[#DCE5D1] text-xs font-extrabold transition-all shadow-sm active:scale-95"
            >
              <Users className="w-3.5 h-3.5 text-[#1F7D31]" />
              Updates coordinator
            </button>
          )}

          {isUpdateCoordinator && (
            <button
              type="button"
              onClick={triggerCreateModal}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-gradient-to-r from-[#228B22] to-[#16A34A] hover:brightness-105 text-white text-xs font-extrabold transition-all shadow-md shadow-emerald-600/20 active:scale-95"
            >
              <Plus className="w-4 h-4" />
              Create Update
            </button>
          )}
        </div>
      </div>

      {/* ─── INTERACTIVE FILTER, SEARCH, SORT & VIEW TOOLBAR ─── */}
      <div className="bg-white/90 backdrop-blur-md rounded-2xl border border-[#DCE5D1] p-3 sm:p-3.5 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        {/* Category Pills with Live Counts */}
        <div
          className="flex items-center gap-2 overflow-x-auto scrollbar-none pb-0.5 lg:pb-0"
          role="tablist"
          aria-label="Filter updates by category"
        >
          {UPDATE_CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const isActive = activeCategory === cat.key;
            const count = categoryCounts[cat.key] ?? 0;
            return (
              <button
                key={cat.key}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => {
                  setActiveCategory(cat.key);
                  setSpotlightIndex(0);
                }}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all shrink-0 ${
                  isActive
                    ? "bg-[#17241B] text-white shadow-sm"
                    : "bg-[#F4F7F0] hover:bg-[#E7F0DF] text-[#354639]"
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span>{cat.label}</span>
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[10px] font-extrabold tabular-nums ${
                    isActive
                      ? "bg-white/20 text-white"
                      : "bg-white text-[#526557]"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Search + Sort + Layout Switcher */}
        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5">
          {/* Search Input */}
          <div className="relative flex-1 sm:w-[230px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
            <input
              type="text"
              placeholder="Search titles, tags, venues..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              aria-label="Search updates"
              className="w-full pl-8 pr-7 py-2 text-xs font-medium rounded-xl border border-[#DCE5D1] bg-[#FAFDF7] text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/25"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm("")}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Sort Pill */}
          <button
            type="button"
            onClick={() => setSortBy((s) => (s === "latest" ? "popular" : "latest"))}
            title="Toggle sort order"
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-bold transition-colors shrink-0 ${
              sortBy === "popular"
                ? "bg-rose-50 border-rose-200 text-rose-700"
                : "bg-[#FAFDF7] border-[#DCE5D1] text-[#354639] hover:bg-[#F0F6EA]"
            }`}
          >
            {sortBy === "popular" ? (
              <>
                <Flame className="w-3.5 h-3.5 text-rose-500" />
                Most Liked
              </>
            ) : (
              <>
                <Clock className="w-3.5 h-3.5 text-emerald-700" />
                Latest
              </>
            )}
          </button>

          {/* View Mode Toggle: Magazine / Timeline */}
          <div className="inline-flex items-center p-1 rounded-xl bg-[#F4F7F0] border border-[#DCE5D1] shrink-0">
            <button
              type="button"
              onClick={() => setViewMode("magazine")}
              aria-label="Showcase grid view"
              title="Showcase Grid"
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                viewMode === "magazine"
                  ? "bg-white text-[#17241B] shadow-sm"
                  : "text-[#637466] hover:text-[#17241B]"
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Grid</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode("timeline")}
              aria-label="Timeline list view"
              title="Timeline View"
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                viewMode === "timeline"
                  ? "bg-white text-[#17241B] shadow-sm"
                  : "text-[#637466] hover:text-[#17241B]"
              }`}
            >
              <List className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Timeline</span>
            </button>
          </div>
        </div>
      </div>

      {/* ─── MAIN CONTENT STATES ─── */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {[0, 1, 2, 3, 4, 5].map((n) => (
            <div
              key={n}
              className="h-56 rounded-2xl bg-white/80 border border-[#E2EBD9] p-5 animate-pulse flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="h-5 w-28 rounded-full bg-slate-200/70" />
                <div className="h-6 w-3/4 rounded-lg bg-slate-200/80" />
                <div className="h-4 w-full rounded bg-slate-100" />
                <div className="h-4 w-5/6 rounded bg-slate-100" />
              </div>
              <div className="h-8 w-24 rounded-full bg-slate-100" />
            </div>
          ))}
        </div>
      ) : isError ? (
        <div className="bg-white rounded-3xl border border-rose-200 p-10 text-center shadow-sm">
          <AlertCircle className="w-10 h-10 text-rose-500 mx-auto mb-3" />
          <h3 className="text-base font-black text-gray-900">
            Could not load announcements
          </h3>
          <p className="text-xs text-gray-500 mt-1 mb-4">
            There was a problem connecting to the department server.
          </p>
          <button
            type="button"
            onClick={() => refetch()}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#17241B] text-white text-xs font-bold hover:bg-[#233729] transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Retry
          </button>
        </div>
      ) : filteredUpdates.length === 0 ? (
        <div className="bg-white/90 rounded-3xl border border-[#DCE5D1] py-16 px-6 text-center shadow-sm">
          <div className="w-14 h-14 rounded-2xl bg-[#F4F7F0] border border-[#DCE5D1] flex items-center justify-center mx-auto mb-4">
            <Megaphone className="w-7 h-7 text-[#6A836E]" />
          </div>
          <h3 className="text-base font-black text-[#17241B]">
            No updates match your filter
          </h3>
          <p className="text-xs text-[#637466] mt-1 max-w-sm mx-auto">
            {searchTerm || activeCategory !== "all"
              ? "Try clearing your search or switching to another category tab."
              : "Department announcements, events, and achievements will appear here."}
          </p>
          {(searchTerm || activeCategory !== "all") && (
            <button
              type="button"
              onClick={() => {
                setSearchTerm("");
                setActiveCategory("all");
              }}
              className="mt-4 px-4 py-2 rounded-full bg-[#17241B] text-white text-xs font-bold hover:bg-[#24382A] transition-colors"
            >
              Show All Updates
            </button>
          )}
        </div>
      ) : (
        <>
          {/* ─── FEATURED SPOTLIGHT CAROUSEL (Magazine Mode when not actively searching) ─── */}
          {viewMode === "magazine" && activeSpotlight && !searchTerm.trim() && (
            <SpotlightBanner
              update={activeSpotlight}
              total={spotlightItems.length}
              index={spotlightIndex}
              onPrev={() =>
                setSpotlightIndex(
                  (p) => (p - 1 + spotlightItems.length) % spotlightItems.length
                )
              }
              onNext={() =>
                setSpotlightIndex((p) => (p + 1) % spotlightItems.length)
              }
              onSelectIdx={setSpotlightIndex}
              onOpenDetail={() => setDetailUpdate(activeSpotlight)}
              onOpenLightbox={(urls, idx) => {
                setLightboxImages(urls);
                setLightboxIndex(idx);
              }}
              onLike={() => likeMutation.mutate(activeSpotlight.id)}
              prefersReducedMotion={prefersReducedMotion}
            />
          )}

          {/* ─── GRID VIEW (BENTO CARDS) OR TIMELINE VIEW ─── */}
          {viewMode === "magazine" ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {gridUpdates.map((update) => (
                <UpdateBentoCard
                  key={update.id}
                  update={update}
                  canEdit={canEditUpdate(update)}
                  canDelete={canDeleteUpdate(update)}
                  openKebab={openKebabId === update.id}
                  onToggleKebab={() =>
                    setOpenKebabId(openKebabId === update.id ? null : update.id)
                  }
                  onEdit={() => {
                    openEditModal(update);
                    setOpenKebabId(null);
                  }}
                  onDelete={() => {
                    setDeleteTarget(update.id);
                    setOpenKebabId(null);
                  }}
                  onOpenDetail={() => setDetailUpdate(update)}
                  onOpenLightbox={(urls, idx) => {
                    setLightboxImages(urls);
                    setLightboxIndex(idx);
                  }}
                  onLike={() => likeMutation.mutate(update.id)}
                />
              ))}
            </div>
          ) : (
            <div className="relative pl-4 sm:pl-8 space-y-5 before:content-[''] before:absolute before:left-[11px] sm:before:left-[19px] before:top-4 before:bottom-4 before:w-[2px] before:bg-[#D4E1C8]">
              {gridUpdates.map((update) => {
                const parsed = parseAnnouncementContent(update.content);
                const meta = getCategoryMeta(parsed.update_type);
                const urls = extractAttachmentUrls(update);
                return (
                  <div key={update.id} className="relative pl-4 sm:pl-6">
                    {/* Timeline Node Dot */}
                    <span
                      className={`absolute -left-[9px] sm:-left-[13px] top-6 w-4 h-4 rounded-full ring-4 ring-[#F4F7F0] ${meta.dotClass}`}
                    />
                    <article className="bg-white rounded-2xl border border-[#DCE5D1] hover:border-[#A9CD99] p-5 shadow-sm transition-all">
                      <div className="flex items-start justify-between gap-3 mb-2">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-[11px] font-bold ${meta.badgeClass}`}
                          >
                            <meta.icon className="w-3 h-3" />
                            {parsed.update_type}
                          </span>
                          <span className="text-xs font-semibold text-gray-500">
                            {parsed.department}
                          </span>
                          <span className="text-[11px] text-gray-400">
                            · {formatTime(update.created_at)}
                          </span>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          {canEditUpdate(update) && (
                            <button
                              type="button"
                              onClick={() => openEditModal(update)}
                              aria-label="Edit announcement"
                              className="p-1.5 rounded-lg text-gray-400 hover:text-amber-700 hover:bg-amber-50 transition-colors"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                          {canDeleteUpdate(update) && (
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(update.id)}
                              aria-label="Delete announcement"
                              className="p-1.5 rounded-lg text-gray-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>

                      <h3
                        onClick={() => setDetailUpdate(update)}
                        className="text-lg font-black text-gray-900 hover:text-[#1F7D31] cursor-pointer transition-colors"
                      >
                        {parsed.title || parsed.update_type || "Department Update"}
                      </h3>

                      {parsed.description && (
                        <p className="text-sm text-gray-600 leading-relaxed mt-1.5 whitespace-pre-line">
                          {parsed.description}
                        </p>
                      )}

                      {urls.length > 0 && (
                        <div className="mt-3">
                          <CardMediaRenderer
                            urls={urls}
                            onOpenLightbox={(uList, idx) => {
                              setLightboxImages(uList);
                              setLightboxIndex(idx);
                            }}
                          />
                        </div>
                      )}

                      <div className="flex flex-wrap items-center justify-between gap-3 pt-3 mt-3 border-t border-gray-100">
                        <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-gray-500">
                          {parsed.date_time && (
                            <span className="inline-flex items-center gap-1">
                              <Calendar className="w-3.5 h-3.5 text-emerald-700" />
                              {formatEventDate(parsed.date_time)}
                            </span>
                          )}
                          {parsed.location && (
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="w-3.5 h-3.5 text-amber-600" />
                              {parsed.location}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          <LikeButton
                            liked={update.liked}
                            count={update.like_count}
                            onClick={() => likeMutation.mutate(update.id)}
                          />
                          <button
                            type="button"
                            onClick={() => setDetailUpdate(update)}
                            className="inline-flex items-center gap-1 px-3.5 py-2 rounded-full bg-[#F4F7F0] hover:bg-[#E5F0DB] text-[#17241B] text-xs font-bold transition-colors"
                          >
                            Open Notice
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </article>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* ── Full Notice Detail Modal ── */}
      <AnnouncementDetailModal
        update={activeDetailUpdate}
        onClose={() => setDetailUpdate(null)}
        onLike={(id) => likeMutation.mutate(id)}
        onEdit={openEditModal}
        onDelete={(u) => setDeleteTarget(u.id)}
        onOpenLightbox={(urls, idx) => {
          setLightboxImages(urls);
          setLightboxIndex(idx);
        }}
        canEdit={activeDetailUpdate ? canEditUpdate(activeDetailUpdate) : false}
        canDelete={
          activeDetailUpdate ? canDeleteUpdate(activeDetailUpdate) : false
        }
      />

      {/* ── Center Compose/Edit Modal ── */}
      {showCreateModal &&
        createPortal(
          <div
            className="fixed inset-0 z-[1060] flex items-center justify-center bg-black/45 backdrop-blur-[5px] p-0 sm:p-4 md:p-6 animate-fade-in"
            onClick={() => setShowCreateModal(false)}
          >
            <div
              className="bg-white w-full h-full sm:h-auto sm:max-h-[90vh] max-w-[900px] sm:w-[95%] md:w-[900px] sm:rounded-3xl shadow-2xl border border-gray-200 flex flex-col overflow-hidden transition-all duration-200"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 shrink-0">
                <div>
                  <h3 className="text-lg font-black text-gray-900">
                    {editTarget ? "Edit Update" : "Create New Update"}
                  </h3>
                  <p className="text-xs text-gray-400">
                    Provide announcement details and publish to the noticeboard.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="p-2 rounded-xl hover:bg-gray-100 text-gray-400 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 flex-1 overflow-y-auto space-y-5">
                <div className="bg-gray-50 p-3.5 rounded-2xl border border-gray-100">
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">
                    Department
                  </label>
                  <p className="text-sm font-bold text-gray-700">
                    PG Department of Computer Science
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-1.5">
                    Update Type
                  </label>
                  <select
                    value={compType}
                    onChange={(e) => setCompType(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-gray-200 bg-white text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/25"
                  >
                    <option value="Announcement">Announcement</option>
                    <option value="Event">Event</option>
                    <option value="Achievement">Achievement</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-1.5">
                    Title
                  </label>
                  <input
                    type="text"
                    placeholder="Enter a clear headline..."
                    value={compTitle}
                    onChange={(e) => setCompTitle(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-gray-200 bg-white text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/25"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-1.5">
                    Description
                  </label>
                  <textarea
                    placeholder="Write your announcement details..."
                    value={compContent}
                    onChange={(e) => setCompContent(e.target.value)}
                    rows={6}
                    className="w-full p-3.5 rounded-xl border border-gray-200 bg-white text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/25 resize-none leading-relaxed"
                  />
                </div>

                {!editTarget && (
                  <div>
                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-1.5">
                      Media & Document Upload
                    </label>
                    <div
                      onClick={() => fileInputRef.current?.click()}
                      className="border-2 border-dashed border-gray-200 hover:border-emerald-400 rounded-2xl p-6 text-center cursor-pointer transition-all bg-gray-50/50 group"
                    >
                      <Image className="w-8 h-8 text-gray-400 mx-auto mb-2 group-hover:scale-105 transition-transform" />
                      <p className="text-xs font-bold text-gray-600">
                        Add photos / videos / PDF / documents or drag and drop
                      </p>
                      <p className="text-[10px] text-gray-400 mt-1">
                        Maximum 10 files (Up to 5MB each)
                      </p>
                    </div>
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handleFileChange}
                      multiple
                      accept="image/*,video/*,application/pdf,.doc,.docx"
                      className="hidden"
                    />

                    {filePreviews.length > 0 && (
                      <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 mt-3 animate-fade-in">
                        {filePreviews.map((preview, idx) => (
                          <div
                            key={idx}
                            className="relative rounded-xl border border-gray-200 overflow-hidden h-20 bg-gray-50"
                          >
                            <img
                              src={preview}
                              alt="preview"
                              className="w-full h-full object-cover"
                            />
                            <button
                              type="button"
                              onClick={() => removeFile(idx)}
                              className="absolute top-1 right-1 p-0.5 rounded-full bg-black/60 hover:bg-black/80 text-white transition-colors shadow"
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
                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-1.5">
                      Date
                    </label>
                    <input
                      type="date"
                      value={compDate}
                      onChange={(e) => setCompDate(e.target.value)}
                      className="w-full p-2.5 rounded-xl border border-gray-200 bg-white text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/25"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-1.5">
                      Time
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
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-1.5">
                    Location (Optional)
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
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-1.5">
                    Tags
                  </label>
                  <div className="flex flex-wrap gap-2 p-2 rounded-xl border border-gray-200 bg-white min-h-[42px] items-center">
                    {compTags.map((tag, idx) => (
                      <span
                        key={idx}
                        className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-extrabold border border-emerald-200/60"
                      >
                        {tag}
                        <button
                          type="button"
                          onClick={() =>
                            setCompTags(compTags.filter((_, i) => i !== idx))
                          }
                          className="hover:text-red-500 focus:outline-none shrink-0"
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
                      className="flex-1 bg-transparent border-0 outline-none p-0 text-sm text-gray-900 placeholder-gray-400 focus:ring-0 min-w-[120px]"
                    />
                  </div>
                </div>
              </div>

              <div className="px-6 py-4 bg-gray-50/70 border-t border-gray-100 flex items-center justify-end gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-5 py-2.5 rounded-full border border-gray-200 text-xs font-bold text-gray-600 hover:bg-gray-100 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={editTarget ? handleSaveEdit : handlePublish}
                  disabled={
                    createMutation.isPending ||
                    editMutation.isPending ||
                    (!compContent.trim() && !compTitle.trim())
                  }
                  className="px-6 py-2.5 rounded-full bg-gradient-to-r from-[#228B22] to-[#16A34A] hover:brightness-105 text-white text-xs font-bold transition-all shadow-md disabled:opacity-60"
                >
                  {editTarget
                    ? editMutation.isPending
                      ? "Saving..."
                      : "Save Changes"
                    : createMutation.isPending
                      ? "Publishing..."
                      : "Publish Update"}
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteMutation.mutate(deleteTarget)}
        title="Delete Announcement"
        message="Are you sure you want to delete this announcement? This action is permanent and cannot be undone."
        confirmText="Delete Announcement"
        danger
      />

      {/* Coordinator Assignment Picker */}
      <SearchPicker
        open={coordPickerOpen}
        onClose={() => setCoordPickerOpen(false)}
        title="Add Update Coordinator"
        queryKey="eligible-coordinators"
        fetchFn={(search) =>
          listEligibleCoordinators(search).then((r) => r.data.eligible)
        }
        onPick={(item) =>
          assignCoordMutation.mutate({ kind: item.kind, refId: item.ref_id })
        }
        picking={assignCoordMutation.isPending}
        placeholder="Search faculty or forum members…"
        emptyText="No eligible faculty or forum members found."
      />

      {/* Image Lightbox */}
      {lightboxImages.length > 0 &&
        createPortal(
          <div
            className="fixed inset-0 z-[99999] flex flex-col items-center justify-center bg-black/90 backdrop-blur-md transition-opacity duration-300"
            onClick={() => setLightboxImages([])}
          >
            <button
              type="button"
              onClick={() => setLightboxImages([])}
              aria-label="Close lightbox"
              className="absolute top-5 right-5 p-3 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors z-[100000]"
            >
              <X className="w-6 h-6" />
            </button>

            {lightboxImages.length > 1 && (
              <>
                <button
                  type="button"
                  aria-label="Previous image"
                  className="absolute left-5 p-3.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors z-[100000] focus:outline-none"
                  onClick={(e) => {
                    e.stopPropagation();
                    setLightboxIndex(
                      (prev) =>
                        (prev - 1 + lightboxImages.length) %
                        lightboxImages.length
                    );
                  }}
                >
                  <span className="text-3xl font-black leading-none">&lsaquo;</span>
                </button>
                <button
                  type="button"
                  aria-label="Next image"
                  className="absolute right-5 p-3.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors z-[100000] focus:outline-none"
                  onClick={(e) => {
                    e.stopPropagation();
                    setLightboxIndex((prev) => (prev + 1) % lightboxImages.length);
                  }}
                >
                  <span className="text-3xl font-black leading-none">&rsaquo;</span>
                </button>
              </>
            )}

            <div className="max-w-[95vw] max-h-[85vh] flex flex-col items-center justify-center p-4">
              <img
                src={lightboxImages[lightboxIndex]}
                alt="Lightbox view"
                className="max-w-full max-h-[80vh] object-contain rounded-xl shadow-2xl"
                onClick={(e) => e.stopPropagation()}
              />
              {lightboxImages.length > 1 && (
                <span className="text-white/60 text-xs font-bold mt-4 select-none bg-black/40 px-3 py-1 rounded-full border border-white/10">
                  {lightboxIndex + 1} / {lightboxImages.length}
                </span>
              )}
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}

/* ─── Interactive Spotlight Showcase Carousel ─────────────────────────────── */
function SpotlightBanner({
  update,
  total,
  index,
  onPrev,
  onNext,
  onSelectIdx,
  onOpenDetail,
  onOpenLightbox,
  onLike,
  prefersReducedMotion,
}) {
  const parsed = parseAnnouncementContent(update.content);
  const meta = getCategoryMeta(parsed.update_type);
  const urls = extractAttachmentUrls(update);
  const imageUrls = urls.filter((u) => getFileType(u) === "image");
  const docCount = urls.filter((u) => getFileType(u) === "document").length;

  return (
    <div className="relative rounded-3xl overflow-hidden bg-white border border-[#DCE5D1] shadow-[0_12px_32px_-12px_rgba(23,36,27,0.12)]">
      <AnimatePresence mode="wait">
        <motion.div
          key={update.id}
          initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
          transition={{ duration: 0.22 }}
          className="grid grid-cols-1 lg:grid-cols-12"
        >
          {/* Left Content Column */}
          <div className="lg:col-span-7 p-5 sm:p-7 flex flex-col justify-between gap-4">
            <div>
              <div className="flex items-center justify-between gap-2 flex-wrap mb-3">
                <div className="flex items-center gap-2 flex-wrap">
                  <span
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-[11px] font-bold ${meta.badgeClass}`}
                  >
                    <meta.icon className="w-3.5 h-3.5" />
                    Spotlight · {parsed.update_type || "Announcement"}
                  </span>
                  <span className="text-xs font-medium text-gray-400">
                    {formatShortDate(update.created_at)} · {formatTime(update.created_at)}
                  </span>
                </div>

                {total > 1 && (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={onPrev}
                      aria-label="Previous highlight"
                      className="w-8 h-8 rounded-full bg-[#F4F7F0] hover:bg-[#E4EEDB] text-[#17241B] flex items-center justify-center transition-colors"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <span className="text-[11px] font-bold text-gray-500 tabular-nums px-1">
                      {index + 1} / {total}
                    </span>
                    <button
                      type="button"
                      onClick={onNext}
                      aria-label="Next highlight"
                      className="w-8 h-8 rounded-full bg-[#F4F7F0] hover:bg-[#E4EEDB] text-[#17241B] flex items-center justify-center transition-colors"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>

              <h2
                onClick={onOpenDetail}
                className="text-xl sm:text-2xl font-black text-[#17241B] tracking-tight leading-snug cursor-pointer hover:text-[#1F7D31] transition-colors"
              >
                {parsed.title || parsed.update_type || "Department Update"}
              </h2>

              {parsed.description && (
                <p className="text-sm text-[#4D5C50] leading-relaxed mt-2 line-clamp-3">
                  {parsed.description}
                </p>
              )}

              {(parsed.date_time || parsed.location || urls.length > 0) && (
                <div className="flex flex-wrap items-center gap-2 mt-4">
                  {parsed.date_time && (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-[#F4F7F0] text-[#283B2C] text-xs font-semibold">
                      <Calendar className="w-3.5 h-3.5 text-emerald-700" />
                      {formatEventDate(parsed.date_time)}
                    </span>
                  )}
                  {parsed.location && (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-amber-50 text-amber-900 text-xs font-semibold">
                      <MapPin className="w-3.5 h-3.5 text-amber-700" />
                      {parsed.location}
                    </span>
                  )}
                  {urls.length > 0 && (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-slate-50 border border-slate-200 text-slate-700 text-xs font-semibold">
                      <Paperclip className="w-3.5 h-3.5 text-slate-500" />
                      {urls.length} {urls.length === 1 ? "attachment" : "attachments"}
                      {docCount > 0 ? ` (${docCount} doc)` : ""}
                    </span>
                  )}
                </div>
              )}
            </div>

            <div className="flex items-center justify-between gap-3 pt-3 border-t border-gray-100">
              <div className="flex items-center gap-2">
                <LikeButton
                  liked={update.liked}
                  count={update.like_count}
                  onClick={onLike}
                />
                <button
                  type="button"
                  onClick={onOpenDetail}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#17241B] hover:bg-[#24382A] text-white text-xs font-bold transition-colors"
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
                      className={`h-2 rounded-full transition-all ${
                        i === index
                          ? "w-6 bg-[#1F7D31]"
                          : "w-2 bg-gray-200 hover:bg-gray-300"
                      }`}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Media / Editorial Preview Column */}
          <div className="lg:col-span-5 bg-[#F4F7F0] border-t lg:border-t-0 lg:border-l border-[#E2EBD9] min-h-[200px] relative flex items-center justify-center overflow-hidden">
            {imageUrls.length > 0 ? (
              <button
                type="button"
                onClick={() => onOpenLightbox(imageUrls, 0)}
                className="w-full h-full min-h-[220px] max-h-[300px] relative group cursor-pointer focus:outline-none"
              >
                <img
                  src={imageUrls[0]}
                  alt={parsed.title || "Update preview"}
                  className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                />
                {imageUrls.length > 1 && (
                  <span className="absolute bottom-3 right-3 px-3 py-1 rounded-full bg-black/70 text-white text-xs font-bold backdrop-blur-sm">
                    +{imageUrls.length - 1} photos
                  </span>
                )}
              </button>
            ) : (
              <div
                onClick={onOpenDetail}
                className={`w-full h-full min-h-[220px] p-6 bg-gradient-to-br ${meta.accentGrad} text-white flex flex-col justify-between cursor-pointer`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-widest bg-white/15 px-2.5 py-1 rounded-full">
                    {parsed.department}
                  </span>
                  <meta.icon className="w-6 h-6 text-white/80" />
                </div>
                <div className="my-auto py-4">
                  <p className="text-xs uppercase tracking-wider text-white/75 font-bold">
                    {parsed.update_type}
                  </p>
                  <p className="text-lg font-black leading-snug mt-1 line-clamp-2">
                    {parsed.title || parsed.description?.slice(0, 70) || "Department Notice"}
                  </p>
                </div>
                <div className="flex items-center justify-between text-xs font-semibold text-white/85">
                  <span>Click to open notice</span>
                  <ArrowUpRight className="w-4 h-4" />
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

/* ─── Interactive Bento Card ──────────────────────────────────────────────── */
function UpdateBentoCard({
  update,
  canEdit,
  canDelete,
  openKebab,
  onToggleKebab,
  onEdit,
  onDelete,
  onOpenDetail,
  onOpenLightbox,
  onLike,
}) {
  const parsed = parseAnnouncementContent(update.content);
  const meta = getCategoryMeta(parsed.update_type);
  const urls = extractAttachmentUrls(update);
  const imageUrls = urls.filter((u) => getFileType(u) === "image");
  const otherUrls = urls.filter((u) => getFileType(u) !== "image");

  return (
    <article className="group bg-white rounded-2xl border border-[#DCE5D1] hover:border-[#A7CE99] hover:shadow-lg transition-all duration-200 flex flex-col justify-between overflow-hidden">
      {/* Subtle Top Category Strip */}
      <div className={`h-1 w-full bg-gradient-to-r ${meta.accentGrad}`} />

      <div className="p-5 flex-1 flex flex-col">
        {/* Card Header */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2 min-w-0">
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-[10px] font-bold shrink-0 ${meta.badgeClass}`}
            >
              <meta.icon className="w-3 h-3" />
              {parsed.update_type || "Announcement"}
            </span>
            <span className="text-[11px] text-gray-400 truncate">
              {formatTime(update.created_at)}
            </span>
          </div>

          {(canEdit || canDelete) && (
            <div className="relative shrink-0">
              <button
                type="button"
                onClick={onToggleKebab}
                aria-label="Update actions"
                className="w-7 h-7 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 flex items-center justify-center font-bold"
              >
                ···
              </button>
              {openKebab && (
                <div className="absolute right-0 mt-1 w-32 bg-white border border-gray-200 rounded-xl shadow-xl z-20 py-1">
                  {canEdit && (
                    <button
                      type="button"
                      onClick={onEdit}
                      className="w-full text-left px-3.5 py-2 text-xs font-bold text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                      Edit
                    </button>
                  )}
                  {canDelete && (
                    <button
                      type="button"
                      onClick={onDelete}
                      className="w-full text-left px-3.5 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50 flex items-center gap-2"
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
            <p className="text-xs sm:text-[13px] text-gray-600 leading-relaxed line-clamp-3">
              {parsed.description}
            </p>
          )}
        </div>

        {/* Media Thumbnail / Document Preview */}
        {imageUrls.length > 0 && (
          <button
            type="button"
            onClick={() => onOpenLightbox(imageUrls, 0)}
            className="mt-3.5 relative rounded-xl overflow-hidden border border-gray-100 h-36 w-full bg-slate-50 cursor-pointer focus:outline-none"
          >
            <img
              src={imageUrls[0]}
              alt="attachment"
              loading="lazy"
              className="w-full h-full object-cover hover:scale-[1.03] transition-transform duration-300"
            />
            {imageUrls.length > 1 && (
              <span className="absolute bottom-2 right-2 px-2.5 py-0.5 rounded-full bg-black/70 text-white text-[10px] font-bold">
                +{imageUrls.length - 1} more
              </span>
            )}
          </button>
        )}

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

        {/* Event Date / Location Tags */}
        {(parsed.date_time || parsed.location) && (
          <div className="flex flex-wrap items-center gap-2 mt-3 text-[11px] font-semibold text-gray-500">
            {parsed.date_time && (
              <span className="inline-flex items-center gap-1">
                <Calendar className="w-3 h-3 text-emerald-700" />
                {formatEventDate(parsed.date_time)}
              </span>
            )}
            {parsed.location && (
              <span className="inline-flex items-center gap-1 truncate max-w-[180px]">
                <MapPin className="w-3 h-3 text-amber-600" />
                {parsed.location}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Card Footer */}
      <div className="px-5 py-3 bg-[#FAFDF7] border-t border-[#EDF3E6] flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onLike}
          aria-label={update.liked ? "Unlike update" : "Like update"}
          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border transition-all ${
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
          className="inline-flex items-center gap-1 text-xs font-extrabold text-[#1F7D31] hover:text-[#155E24] transition-colors"
        >
          Details
          <ArrowUpRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </article>
  );
}
