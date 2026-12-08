import { useState, useRef, useEffect, useMemo, useCallback } from "react";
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
  AlertCircle,
  CheckCircle2,
  Users,
  Mail,
  Bell,
} from "lucide-react";
import { parseAnnouncementContent } from "./components/updateHelpers";
import { mergeUpdatesWithMocks } from "./components/mockUpdates";
import AnnouncementDetailModal from "./components/AnnouncementDetailModal";
import ComposeUpdateModal from "./components/ComposeUpdateModal";
import { HeroMegaphoneSvg } from "./components/UpdatesIllustrations";
import WoodenFingerpost from "./components/WoodenFingerpost";
import ParchmentNoticeboard from "./components/ParchmentNoticeboard";
import WhatsComingUpNote from "./components/WhatsComingUpNote";
import EventsCalendarModal from "./components/EventsCalendarModal";

const SAVED_STORAGE_KEY = "hive_saved_notice_ids";

function BotanicalStudioBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 overflow-hidden select-none z-0"
    >
      {/* Full-viewport feathered botanical radial light washes (zero rectangular seams) */}
      <div
        className="absolute -top-24 left-[180px] w-[620px] h-[420px] rounded-full opacity-55"
        style={{
          background:
            "radial-gradient(closest-side, rgba(196, 229, 168, 0.52) 0%, rgba(214, 238, 194, 0.18) 58%, rgba(244, 247, 240, 0) 100%)",
        }}
      />
      <div
        className="absolute -top-20 -right-24 w-[520px] h-[420px] rounded-full opacity-55"
        style={{
          background:
            "radial-gradient(closest-side, rgba(182, 221, 152, 0.48) 0%, rgba(210, 236, 189, 0.16) 55%, rgba(244, 247, 240, 0) 100%)",
        }}
      />
      <div
        className="absolute -bottom-28 right-[10%] w-[560px] h-[360px] rounded-full opacity-45"
        style={{
          background:
            "radial-gradient(closest-side, rgba(204, 233, 178, 0.45) 0%, rgba(226, 242, 210, 0.14) 55%, rgba(244, 247, 240, 0) 100%)",
        }}
      />
    </div>
  );
}

export default function UpdatesPage() {
  const { user } = useAuth();
  const { unreadCount } = useNotificationContext();
  const isHOD = user?.role === "HOD";
  const queryClient = useQueryClient();
  const prefersReducedMotion = useReducedMotion();

  // Interactive Filters & State
  const [activeCategory, setActiveCategory] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("latest"); // "latest" | "popular"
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

  // Modals & Popovers
  const [detailUpdate, setDetailUpdate] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showCalendarModal, setShowCalendarModal] = useState(false);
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
  const coordGroupRef = useRef(null);

  const showSuccess = useCallback((msg) => {
    setSuccessMessage(msg);
    setTimeout(() => setSuccessMessage(""), 3500);
  }, []);

  const showError = useCallback((msg) => {
    setErrorMessage(msg);
    setTimeout(() => setErrorMessage(""), 4000);
  }, []);

  const toggleSaveId = useCallback((id) => {
    setSavedIds((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      try {
        localStorage.setItem(SAVED_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  }, []);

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

  // ── Computed Feeds & Counts ──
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

  const triggerCreateModal = (presetType = "Announcement") => {
    setEditTarget(null);
    resetFormStates();
    setCompType(presetType);
    setShowCreateModal(true);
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
    <div className="relative pt-2.5 lg:pt-3.5 pb-4 lg:min-h-[calc(100vh-1rem)] flex flex-col justify-between gap-3">
      <BotanicalStudioBackdrop />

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

      {/* ─── TOP PILL + ROLE CONTROLS + MAIL/BELL BAR ─── */}
      <header className="relative z-20 space-y-3">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/95 border border-[#DCE5D1] text-[#17241B] text-[10.5px] font-extrabold uppercase tracking-[0.14em] shadow-xs">
            <span className="w-2 h-2 rounded-full bg-[#2B7A1F]" />
            Department Noticeboard
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            {/* Coordinator Avatars */}
            {(isHOD || isUpdateCoordinator) &&
              coordData?.coordinators &&
              coordData.coordinators.length > 0 && (
                <div
                  ref={coordGroupRef}
                  className="flex items-center -space-x-1.5 mr-0.5"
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
                            className="w-8 h-8 rounded-full"
                          />
                        </button>
                        {isSelected && (
                          <div className="absolute top-full right-0 mt-2 z-[999] bg-white border border-[#DCE5D1] rounded-xl p-2.5 shadow-xl text-center flex flex-col gap-1 text-[11px] min-w-[116px] whitespace-nowrap animate-fade-in">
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
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white hover:bg-[#F3F8EE] text-[#17241B] border border-[#D4E2C6] text-xs font-extrabold transition-all shadow-xs active:scale-95 cursor-pointer"
              >
                <Users className="w-3.5 h-3.5 text-[#2B7A1F]" />
                <span className="hidden sm:inline">Updates coordinator</span>
              </button>
            )}

            {canCompose && (
              <button
                type="button"
                onClick={() => triggerCreateModal("Announcement")}
                className="botanical-emerald-btn inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-extrabold cursor-pointer"
              >
                <Plus className="w-4 h-4 stroke-[2.5]" />
                Create Update
              </button>
            )}

            {/* Desktop Inline Mail + Bell Box (hidden < lg where TopBar shows) */}
            <div className="hidden lg:flex botanical-action-box p-1 items-center gap-1 relative shrink-0">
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

        {/* ─── HERO HEADLINE WITH SVG MEGAPHONE & HAND-DRAWN GREEN ACCENTS ─── */}
        <div className="flex items-center gap-3 sm:gap-4 pt-0.5">
          <HeroMegaphoneSvg className="w-[74px] h-[68px] sm:w-[90px] sm:h-[82px]" />

          <div className="min-w-0">
            <h1 className="text-2xl sm:text-[32px] xl:text-[36px] font-black text-[#17241B] tracking-tight leading-[1.08] flex flex-wrap items-baseline gap-x-2">
              <span>Updates &amp;</span>
              <span className="relative inline-block text-[#2B7A1F]">
                Announcements
                {/* Hand-drawn green brush underline */}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 260 16"
                  preserveAspectRatio="none"
                  className="absolute -bottom-1.5 left-0 w-full h-2.5 overflow-visible pointer-events-none"
                >
                  <path
                    d="M 4,10 Q 130,2 256,8"
                    fill="none"
                    stroke="#58C434"
                    strokeWidth="4"
                    strokeLinecap="round"
                  />
                  <path
                    d="M 42,14 Q 145,9 235,12"
                    fill="none"
                    stroke="#8DE569"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    opacity="0.8"
                  />
                </svg>
                {/* 3 Green spark ticks on upper right */}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 28 24"
                  className="hidden sm:block absolute -top-3 -right-6 w-5 h-5 text-[#46B42C] pointer-events-none"
                >
                  <path
                    d="M4 16 L8 5 M13 15 L20 7 M16 20 L25 18"
                    stroke="currentColor"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </h1>

            <p className="text-xs sm:text-[13px] text-[#4F5E52] font-medium mt-2.5 max-w-2xl">
              Official notices, important updates, events and key announcements
              from the department.
            </p>
          </div>
        </div>
      </header>

      {/* ─── MAIN 3-COLUMN NOTICEBOARD COMPOSITION ─── */}
      <main className="relative z-10 lg:my-auto grid grid-cols-1 lg:grid-cols-[238px_minmax(0,1fr)] xl:grid-cols-[240px_minmax(0,1fr)_272px] gap-4 lg:gap-5 items-center">
        {/* Compact Signpost Bar for Tablet (< lg) */}
        <div className="lg:hidden">
          <WoodenFingerpost
            activeCategory={activeCategory}
            onSelectCategory={setActiveCategory}
            counts={categoryCounts}
            reducedMotion={Boolean(prefersReducedMotion)}
            variant="compact"
          />
        </div>

        {/* Left Column: Full 3D Interactive Wooden Fingerpost (lg+) */}
        <div className="hidden lg:block">
          <WoodenFingerpost
            activeCategory={activeCategory}
            onSelectCategory={setActiveCategory}
            counts={categoryCounts}
            reducedMotion={Boolean(prefersReducedMotion)}
            variant="desktop"
          />
        </div>

        {/* Center Column: Golden Oak & Torn-Edge Parchment Board */}
        <div className="min-w-0">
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
            onOpenCreate={() => triggerCreateModal("Announcement")}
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
            onEdit={openEditModal}
            onDelete={(id) => setDeleteTarget(id)}
            cardsPerPage={1}
            modalOpen={Boolean(
              detailUpdate ||
                showCreateModal ||
                showCalendarModal ||
                deleteTargetId ||
                coordPickerOpen ||
                isMailModalOpen ||
                lightboxImages.length > 0
            )}
            reducedMotion={Boolean(prefersReducedMotion)}
          />
        </div>

        {/* Right Column: Pinned "What's Coming Up?" Sticky Note */}
        <div className="lg:col-span-2 xl:col-span-1">
          <WhatsComingUpNote
            updates={rawUpdates}
            onSelectUpdate={(u) => setDetailUpdate(u)}
            onOpenCalendar={() => setShowCalendarModal(true)}
            canCompose={canCompose}
            onOpenCreateEvent={() => triggerCreateModal("Event")}
          />
        </div>
      </main>

      {/* Compact Botanical Noticeboard Footer Bar (grounds bottom of desktop canvas cleanly) */}
      <footer className="relative z-10 hidden lg:flex items-center justify-between gap-4 px-5 py-3 rounded-2xl bg-white/80 backdrop-blur-xs border border-[#DCE5D1] shadow-xs text-xs text-[#4D5E50]">
        <div className="flex items-center gap-4 flex-wrap">
          <span className="inline-flex items-center gap-1.5 font-extrabold text-[#17241B]">
            <span className="w-2 h-2 rounded-full bg-[#2B7A1F]" />
            {categoryCounts.all} Total Posts
          </span>
          <span className="text-[#C8D6BC]">|</span>
          <span className="font-semibold">
            {categoryCounts.announcements} Announcements
          </span>
          <span className="font-semibold">
            {categoryCounts.events} Upcoming Events
          </span>
          <span className="font-semibold">
            {categoryCounts.achievements} Achievements
          </span>
        </div>
        <span className="text-[11px] font-semibold text-[#6A7B6D]">
          Click any wooden signpost plank to filter · Hover board to pause auto-slide
        </span>
      </footer>

      {/* Full Announcement Detail Modal */}
      <AnnouncementDetailModal
        update={activeDetailUpdate}
        onClose={() => setDetailUpdate(null)}
        onLike={handleToggleLike}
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

      {/* Full Events Calendar Modal */}
      <EventsCalendarModal
        open={showCalendarModal}
        onClose={() => setShowCalendarModal(false)}
        updates={rawUpdates}
        onSelectUpdate={(u) => setDetailUpdate(u)}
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
