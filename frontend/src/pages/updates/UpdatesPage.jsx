import { useState, useRef, useEffect, useMemo, useCallback } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { createPortal } from "react-dom";
import { motion, useReducedMotion } from "framer-motion";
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
import { useNotificationContext } from "../../context/NotificationContext";
import { NotificationsPanel } from "../../components/layout/NotificationsPanel";
import MailComposerModal from "../dashboard/MailComposerModal";
import { ConfirmDialog } from "../../components/ui/ConfirmDialog";
import { Avatar } from "../../components/ui/Avatar";
import { SearchPicker } from "../../components/shared/SearchPicker";
import {
  Plus,
  X,
  Search,
  AlertCircle,
  CheckCircle2,
  Users,
  Calendar,
  MapPin,
  Clock,
  Edit2,
  Trash2,
  LayoutGrid,
  List,
  Layers,
  ArrowUpRight,
  Megaphone,
  RefreshCw,
  Flame,
  Mail,
  Bell,
} from "lucide-react";
import {
  UPDATE_CATEGORIES,
  getCategoryMeta,
  parseAnnouncementContent,
  extractAttachmentUrls,
  formatTime,
  formatEventDate,
} from "./components/updateHelpers";
import { CardMediaRenderer, LikeButton } from "./components/UpdateMedia";
import AnnouncementDetailModal from "./components/AnnouncementDetailModal";
import { StudioOakShelf } from "./components/studio3d/StudioObjects3D";
import SpotlightShowcase3D from "./components/SpotlightShowcase3D";
import Deck3DView from "./components/Deck3DView";
import UpdateBentoCard from "./components/UpdateBentoCard";
import ComposeUpdateModal from "./components/ComposeUpdateModal";

export default function UpdatesPage() {
  const { user } = useAuth();
  const { unreadCount } = useNotificationContext();
  const isHOD = user?.role === "HOD";
  const queryClient = useQueryClient();
  const prefersReducedMotion = useReducedMotion();

  // Filters, View & Spotlight States
  const [activeCategory, setActiveCategory] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("latest"); // "latest" | "popular"
  const [viewMode, setViewMode] = useState("magazine"); // "magazine" | "deck3d" | "timeline"
  const [spotlightIndex, setSpotlightIndex] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(false);

  // Modals & Popovers
  const [detailUpdate, setDetailUpdate] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [coordPickerOpen, setCoordPickerOpen] = useState(false);
  const [selectedCoordForRemove, setSelectedCoordForRemove] = useState(null);
  const [openKebabId, setOpenKebabId] = useState(null);
  const [notifOpen, setNotifOpen] = useState(false);
  const [isMailModalOpen, setIsMailModalOpen] = useState(false);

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
  const searchInputRef = useRef(null);
  const coordGroupRef = useRef(null);

  const showSuccess = useCallback((msg) => {
    setSuccessMessage(msg);
    setTimeout(() => setSuccessMessage(""), 3500);
  }, []);

  const showError = useCallback((msg) => {
    setErrorMessage(msg);
    setTimeout(() => setErrorMessage(""), 4000);
  }, []);

  // Close coordinator popover on outside click
  useEffect(() => {
    if (!selectedCoordForRemove) return;
    const handleOutside = (e) => {
      if (coordGroupRef.current && !coordGroupRef.current.contains(e.target)) {
        setSelectedCoordForRemove(null);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [selectedCoordForRemove]);

  // '/' shortcut focuses search input
  useEffect(() => {
    const onKey = (e) => {
      const tag = document.activeElement?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.key === "/" && !showCreateModal && !detailUpdate && !coordPickerOpen) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [showCreateModal, detailUpdate, coordPickerOpen]);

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

  const canCompose = isHOD || isUpdateCoordinator;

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
    onError: (err) =>
      showError(err?.response?.data?.error || "Failed to delete announcement."),
  });

  const likeMutation = useMutation({
    mutationFn: toggleUpdateLike,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["updates"] }),
  });

  // ── Computed Feeds, Counts & Next Event Date for 3D Desk Calendar ──
  const rawUpdates = data?.updates || [];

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

  const nextEventDate = useMemo(() => {
    for (const u of rawUpdates) {
      const parsed = parseAnnouncementContent(u.content);
      if (
        (parsed.update_type || "").toLowerCase() === "event" &&
        parsed.date_time
      ) {
        return parsed.date_time;
      }
    }
    return null;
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

  useEffect(() => {
    if (
      !isAutoPlaying ||
      spotlightItems.length <= 1 ||
      detailUpdate ||
      showCreateModal
    ) {
      return;
    }
    const id = setInterval(() => {
      setSpotlightIndex((p) => (p + 1) % spotlightItems.length);
    }, 5500);
    return () => clearInterval(id);
  }, [isAutoPlaying, spotlightItems.length, detailUpdate, showCreateModal]);

  const activeSpotlight = spotlightItems[spotlightIndex] || null;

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
        setLightboxIndex(
          (p) => (p - 1 + lightboxImages.length) % lightboxImages.length
        );
      } else if (e.key === "Escape") {
        setLightboxImages([]);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [lightboxImages]);

  // ── Form Handlers ──
  const handleFileChange = (e) => {
    const files = Array.from(e.target.files || []);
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

      const isImg = file.type.startsWith("image/");
      const isVid = file.type.startsWith("video/");
      if (isImg) {
        const reader = new FileReader();
        reader.onloadend = () => {
          setFilePreviews((prev) => [
            ...prev,
            { name: file.name, kind: "image", url: reader.result },
          ]);
        };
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

  const removeFile = (idx) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== idx));
    setFilePreviews((prev) => prev.filter((_, i) => i !== idx));
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handlePublish = () => {
    if (!compContent.trim() && !compTitle.trim()) return;
    const combinedDateTime =
      compDate && compTime
        ? `${compDate}T${compTime}`
        : compDate || compTime || "";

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
      compDate && compTime
        ? `${compDate}T${compTime}`
        : compDate || compTime || "";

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
    Boolean(canCompose && u?.posted_by === user?.id);
  const canDeleteUpdate = (u) =>
    Boolean(isHOD || (canCompose && u?.posted_by === user?.id));

  const deleteTargetId =
    typeof deleteTarget === "object" && deleteTarget !== null
      ? deleteTarget.id
      : deleteTarget;

  return (
    <div
      className="relative -mx-4 px-4 lg:px-7 pt-3 pb-14 min-h-[calc(100vh-1rem)] overflow-x-hidden space-y-6"
      style={{
        background:
          "radial-gradient(70% 42% at 50% 0%, rgba(255, 236, 178, 0.34) 0%, rgba(244, 247, 240, 0.94) 52%, #F4F7F0 100%)",
      }}
    >
      {/* Toast Notifications */}
      {successMessage && (
        <div className="fixed top-5 right-5 z-[9999] flex items-center gap-3 px-5 py-3.5 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-2xl border border-emerald-400/30 animate-slide-in">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <p className="text-sm font-bold">{successMessage}</p>
        </div>
      )}
      {errorMessage && (
        <div className="fixed top-5 right-5 z-[9999] flex items-center gap-3 px-5 py-3.5 rounded-2xl bg-gradient-to-r from-red-500 to-rose-600 text-white shadow-2xl border border-red-400/30 animate-slide-in">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <p className="text-sm font-bold">{errorMessage}</p>
        </div>
      )}

      {/* ─── TOP STUDIO HERO & INTERACTIVE 3D OAK SHELF ─── */}
      <header className="relative z-20 space-y-4">
        {/* Top Utility Strip (Desktop inline Mail + Bell capsule) */}
        <div className="flex items-center justify-between gap-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/85 backdrop-blur-sm border border-[#D4E2C6] text-[#1D5E29] text-[11px] font-extrabold uppercase tracking-[0.14em] shadow-xs">
            <span className="w-2 h-2 rounded-full bg-[#248D37] animate-pulse" />
            Department Noticeboard · {rawUpdates.length}{" "}
            {rawUpdates.length === 1 ? "Notice" : "Notices"}
          </div>

          <div className="hidden lg:flex items-center gap-2.5">
            <div className="botanical-action-box p-1 flex items-center gap-1 relative shrink-0">
              {isHOD && (
                <>
                  <button
                    type="button"
                    onClick={() => setIsMailModalOpen(true)}
                    className="w-9 h-9 rounded-full flex items-center justify-center text-[#2B4232] hover:bg-[#E7F0DF] hover:text-[#155C23] transition-colors cursor-pointer"
                    title="Compose Department Mail"
                    aria-label="Compose Department Mail"
                  >
                    <Mail className="w-[18px] h-[18px] stroke-[1.9]" />
                  </button>
                  <div className="w-px h-5 bg-[#DCE8CE]" />
                </>
              )}
              <div className="relative flex items-center">
                <button
                  id="navbar-notif-btn"
                  type="button"
                  onClick={() => setNotifOpen((o) => !o)}
                  className="relative w-9 h-9 rounded-full flex items-center justify-center text-[#2B4232] hover:bg-[#E7F0DF] hover:text-[#155C23] transition-colors cursor-pointer"
                  title="Notifications"
                  aria-label="Notifications"
                >
                  <Bell
                    className={`w-[18px] h-[18px] stroke-[1.9] ${
                      unreadCount > 0 ? "animate-[wiggle_1s_ease-in-out_infinite]" : ""
                    }`}
                  />
                  {unreadCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 min-w-[17px] h-[17px] rounded-full flex items-center justify-center text-white font-bold leading-none bg-[#1F7D31] text-[9px] px-1 shadow-sm border-2 border-[#FBFDF8]">
                      {unreadCount > 99 ? "99+" : unreadCount}
                    </span>
                  )}
                </button>
                <NotificationsPanel
                  open={notifOpen}
                  onClose={() => setNotifOpen(false)}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Main Studio Grid: Editorial Heading + Actions (Left) & 3D Studio Objects Shelf (Right) */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-end">
          <div className="xl:col-span-6 space-y-4 min-w-0">
            <div>
              <h1 className="text-3xl sm:text-4xl font-black text-[#15241A] tracking-tight leading-[1.08]">
                Announcements{" "}
                <span className="text-[#1F7D31]">&amp; Updates</span>
              </h1>
              <p className="text-xs sm:text-sm text-[#536457] font-medium mt-2 max-w-xl leading-relaxed">
                Explore official notices, upcoming department events, and
                faculty or student milestones on our interactive 3D studio
                noticeboard.
              </p>
            </div>

            {/* Coordinator Avatars & Role Actions */}
            <div className="flex flex-wrap items-center gap-2.5">
              {(isHOD || isUpdateCoordinator) &&
                coordData?.coordinators &&
                coordData.coordinators.length > 0 && (
                  <div
                    ref={coordGroupRef}
                    className="flex items-center -space-x-1.5 mr-1"
                  >
                    {coordData.coordinators.map((coord) => {
                      const key = `${coord.kind}-${coord.ref_id}`;
                      const isSelected = selectedCoordForRemove === key;
                      return (
                        <div key={key} className="relative shrink-0">
                          <button
                            type="button"
                            onClick={() =>
                              setSelectedCoordForRemove(isSelected ? null : key)
                            }
                            className="block rounded-full ring-2 ring-white overflow-hidden hover:scale-105 active:scale-95 transition-all focus:outline-none shadow-sm cursor-pointer"
                            title={coord.name}
                          >
                            <Avatar
                              src={coord.profile_picture}
                              name={coord.name}
                              size="sm"
                              className="w-9 h-9 rounded-full"
                            />
                          </button>
                          {isSelected && (
                            <div className="absolute top-full left-0 sm:right-0 sm:left-auto mt-2 z-[999] bg-white border border-[#DCE5D1] rounded-xl p-2.5 shadow-xl text-center flex flex-col gap-1 text-[11px] min-w-[116px] whitespace-nowrap animate-fade-in">
                              <span className="font-bold text-slate-800 px-1 truncate max-w-[140px]">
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
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-white hover:bg-[#F3F8EE] text-[#17241B] border border-[#D4E2C6] text-xs font-extrabold transition-all shadow-sm active:scale-95 cursor-pointer"
                >
                  <Users className="w-3.5 h-3.5 text-[#1F7D31]" />
                  Updates coordinator
                </button>
              )}

              {canCompose && (
                <button
                  type="button"
                  onClick={triggerCreateModal}
                  className="botanical-emerald-btn inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full text-xs font-extrabold cursor-pointer"
                >
                  <Plus className="w-4 h-4 stroke-[2.5]" />
                  Create Update
                </button>
              )}
            </div>
          </div>

          {/* Right: Interactive 3D Sculptures on Honey-Oak Shelf */}
          <div className="xl:col-span-6">
            <StudioOakShelf
              activeCategory={activeCategory}
              onSelectCategory={(cat) => {
                setActiveCategory(cat);
                setSpotlightIndex(0);
              }}
              counts={categoryCounts}
              nextEventDate={nextEventDate}
              reducedMotion={Boolean(prefersReducedMotion)}
              variant="desktop"
            />
          </div>
        </div>
      </header>

      {/* ─── FLOATING GLASSMORPHIC COMMAND DOCK ─── */}
      <section
        aria-label="Filter and view controls"
        className="bg-white/90 backdrop-blur-md rounded-2xl border border-[#D6E4C8] p-3 sm:p-3.5 shadow-[0_8px_24px_-12px_rgba(20,48,26,0.12)] flex flex-col lg:flex-row lg:items-center justify-between gap-3"
      >
        {/* Category Filter Tabs */}
        <div
          className="flex items-center gap-1.5 overflow-x-auto scrollbar-none pb-0.5 lg:pb-0"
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
                className={`relative inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-extrabold whitespace-nowrap transition-colors shrink-0 cursor-pointer ${
                  isActive
                    ? "text-white"
                    : "bg-[#F4F7F0] hover:bg-[#E7F0DF] text-[#354639]"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="updates-cat-pill"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-xl bg-[#17241B] shadow-sm"
                  />
                )}
                <Icon className="relative z-10 w-3.5 h-3.5 shrink-0" />
                <span className="relative z-10">{cat.label}</span>
                <span
                  className={`relative z-10 px-1.5 py-0.5 rounded-full text-[10px] font-extrabold tabular-nums ${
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

        {/* Search + Sort + View Mode Switcher */}
        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5">
          {/* Search Input */}
          <div className="relative flex-1 sm:w-[235px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
            <input
              ref={searchInputRef}
              type="text"
              placeholder="Search titles, tags, venues... ( / )"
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
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Sort Pill */}
          <button
            type="button"
            onClick={() =>
              setSortBy((s) => (s === "latest" ? "popular" : "latest"))
            }
            title="Toggle sort order"
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-bold transition-colors shrink-0 cursor-pointer ${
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

          {/* 3-Way View Mode Toggle */}
          <div className="inline-flex items-center p-1 rounded-xl bg-[#F4F7F0] border border-[#DCE5D1] shrink-0">
            <button
              type="button"
              onClick={() => setViewMode("magazine")}
              aria-label="Pinboard grid view"
              title="Pinboard Grid"
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                viewMode === "magazine"
                  ? "bg-white text-[#17241B] shadow-sm"
                  : "text-[#637466] hover:text-[#17241B]"
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Pinboard</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode("deck3d")}
              aria-label="3D Deck view"
              title="3D Spatial Deck"
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                viewMode === "deck3d"
                  ? "bg-white text-[#17241B] shadow-sm"
                  : "text-[#637466] hover:text-[#17241B]"
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">3D Deck</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode("timeline")}
              aria-label="Timeline list view"
              title="Timeline View"
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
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
      </section>

      {/* ─── MAIN CONTENT STATES ─── */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {[0, 1, 2, 3, 4, 5].map((n) => (
            <div
              key={n}
              className="h-60 rounded-[22px] bg-white/85 border border-[#E2EBD9] p-5 animate-pulse flex flex-col justify-between"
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
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#17241B] text-white text-xs font-bold hover:bg-[#233729] transition-colors cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Retry
          </button>
        </div>
      ) : filteredUpdates.length === 0 ? (
        <div className="bg-white/95 rounded-3xl border border-[#DCE5D1] py-16 px-6 text-center shadow-sm">
          <div className="w-14 h-14 rounded-2xl bg-[#F4F7F0] border border-[#DCE5D1] flex items-center justify-center mx-auto mb-4">
            <Megaphone className="w-7 h-7 text-[#6A836E]" />
          </div>
          <h3 className="text-base font-black text-[#17241B]">
            No updates match your filter
          </h3>
          <p className="text-xs text-[#637466] mt-1 max-w-sm mx-auto">
            {searchTerm || activeCategory !== "all"
              ? "Try clearing your search or switching to another 3D studio category."
              : "Department announcements, events, and achievements will appear here."}
          </p>
          <div className="mt-5 flex items-center justify-center gap-2.5 flex-wrap">
            {(searchTerm || activeCategory !== "all") && (
              <button
                type="button"
                onClick={() => {
                  setSearchTerm("");
                  setActiveCategory("all");
                }}
                className="px-4 py-2 rounded-full bg-[#17241B] text-white text-xs font-bold hover:bg-[#24382A] transition-colors cursor-pointer"
              >
                Show All Updates
              </button>
            )}
            {canCompose && (
              <button
                type="button"
                onClick={triggerCreateModal}
                className="botanical-emerald-btn inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Post Update
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Featured 3D Tilting Spotlight Showcase (shown in Pinboard mode when not searching) */}
          {viewMode === "magazine" && activeSpotlight && !searchTerm.trim() && (
            <SpotlightShowcase3D
              update={activeSpotlight}
              total={spotlightItems.length}
              index={spotlightIndex}
              isAutoPlaying={isAutoPlaying}
              onToggleAutoPlay={() => setIsAutoPlaying((v) => !v)}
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
              prefersReducedMotion={Boolean(prefersReducedMotion)}
            />
          )}

          {/* Active View Body */}
          {viewMode === "deck3d" ? (
            <Deck3DView
              updates={filteredUpdates}
              onOpenDetail={(u) => setDetailUpdate(u)}
              onOpenLightbox={(urls, idx) => {
                setLightboxImages(urls);
                setLightboxIndex(idx);
              }}
              onLike={(id) => likeMutation.mutate(id)}
              prefersReducedMotion={Boolean(prefersReducedMotion)}
            />
          ) : viewMode === "magazine" ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {filteredUpdates.map((update) => (
                <UpdateBentoCard
                  key={update.id}
                  update={update}
                  canEdit={canEditUpdate(update)}
                  canDelete={canDeleteUpdate(update)}
                  openKebab={openKebabId === update.id}
                  onToggleKebab={() =>
                    setOpenKebabId(openKebabId === update.id ? null : update.id)
                  }
                  onCloseKebab={() => setOpenKebabId(null)}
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
            /* Chronological Studio Timeline View */
            <div className="relative pl-5 sm:pl-9 space-y-5 before:content-[''] before:absolute before:left-[12px] sm:before:left-[20px] before:top-4 before:bottom-4 before:w-[2px] before:bg-[#CFE0C2]">
              {filteredUpdates.map((update) => {
                const parsed = parseAnnouncementContent(update.content);
                const meta = getCategoryMeta(parsed.update_type);
                const urls = extractAttachmentUrls(update);
                return (
                  <div key={update.id} className="relative pl-4 sm:pl-6">
                    {/* Glowing Timeline Node */}
                    <span
                      className={`absolute -left-[9px] sm:-left-[13px] top-6 w-4 h-4 rounded-full ring-4 ring-[#F4F7F0] shadow-sm ${meta.dotClass}`}
                    />
                    <article className="bg-white rounded-[22px] border border-[#DCE5D1] hover:border-[#A9CD99] p-5 sm:p-6 shadow-[0_8px_24px_-12px_rgba(20,48,26,0.12)] transition-all">
                      <div className="flex items-start justify-between gap-3 mb-2.5">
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
                            {update.is_edited ? " · Edited" : ""}
                          </span>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          {canEditUpdate(update) && (
                            <button
                              type="button"
                              onClick={() => openEditModal(update)}
                              aria-label="Edit announcement"
                              className="p-1.5 rounded-lg text-gray-400 hover:text-amber-700 hover:bg-amber-50 transition-colors cursor-pointer"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                          {canDeleteUpdate(update) && (
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(update.id)}
                              aria-label="Delete announcement"
                              className="p-1.5 rounded-lg text-gray-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>

                      <h3
                        onClick={() => setDetailUpdate(update)}
                        className="text-lg font-black text-[#17241B] hover:text-[#1F7D31] cursor-pointer transition-colors"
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

                      <div className="flex flex-wrap items-center justify-between gap-3 pt-3.5 mt-3.5 border-t border-gray-100">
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
                            className="inline-flex items-center gap-1 px-4 py-2 rounded-full bg-[#F4F7F0] hover:bg-[#E5F0DB] text-[#17241B] text-xs font-bold transition-colors cursor-pointer"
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
        </div>
      )}

      {/* Full Announcement Detail Modal */}
      <AnnouncementDetailModal
        update={activeDetailUpdate}
        onClose={() => setDetailUpdate(null)}
        onLike={(id) => likeMutation.mutate(id)}
        onEdit={openEditModal}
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

      {/* Compose / Edit Modal */}
      <ComposeUpdateModal
        open={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        editTarget={editTarget}
        compType={compType}
        setCompType={setCompType}
        compTitle={compTitle}
        setCompTitle={setCompTitle}
        compContent={compContent}
        setCompContent={setCompContent}
        compDate={compDate}
        setCompDate={setCompDate}
        compTime={compTime}
        setCompTime={setCompTime}
        compLocation={compLocation}
        setCompLocation={setCompLocation}
        compTags={compTags}
        setCompTags={setCompTags}
        newTagInput={newTagInput}
        setNewTagInput={setNewTagInput}
        filePreviews={filePreviews}
        fileInputRef={fileInputRef}
        handleFileChange={handleFileChange}
        removeFile={removeFile}
        onSubmit={editTarget ? handleSaveEdit : handlePublish}
        isPending={createMutation.isPending || editMutation.isPending}
      />

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={!!deleteTargetId}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteMutation.mutate(deleteTargetId)}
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

      {/* Department Mail Composer (HOD) */}
      <MailComposerModal
        isOpen={isMailModalOpen}
        onClose={() => setIsMailModalOpen(false)}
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
              className="absolute top-5 right-5 p-3 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors z-[100000] cursor-pointer"
            >
              <X className="w-6 h-6" />
            </button>

            {lightboxImages.length > 1 && (
              <>
                <button
                  type="button"
                  aria-label="Previous image"
                  className="absolute left-5 p-3.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors z-[100000] focus:outline-none cursor-pointer"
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
                  className="absolute right-5 p-3.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors z-[100000] focus:outline-none cursor-pointer"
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
