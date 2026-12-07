import { useState, useRef, useEffect, useMemo, useCallback } from "react";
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
} from "lucide-react";
import {
  TV_CHANNELS,
  FILTER_TABS,
  parseAnnouncementContent,
} from "./components/hiveTvUtils";
import { HiveTvSceneBackdrop } from "./components/HiveTvSceneBackdrop";
import HiveTvUnit from "./components/HiveTvUnit";
import HiveTvRemote from "./components/HiveTvRemote";
import MobileHiveTvStage from "./components/MobileHiveTvStage";
import AnnouncementDetailModal from "./components/AnnouncementDetailModal";

export default function UpdatesPage() {
  const { user } = useAuth();
  const isHOD = user?.role === "HOD";
  const queryClient = useQueryClient();

  // Hive TV & Filter States
  const [activeFilterTab, setActiveFilterTab] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [currentIndex, setCurrentIndex] = useState(0);
  const [slideDirection, setSlideDirection] = useState(1);
  const [channelFlashKey, setChannelFlashKey] = useState(0);
  const [isPoweredOn, setIsPoweredOn] = useState(true);
  const [isAutoPlaying, setIsAutoPlaying] = useState(false);

  // Modals & Popovers
  const [detailUpdate, setDetailUpdate] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [coordPickerOpen, setCoordPickerOpen] = useState(false);
  const [selectedCoordForRemove, setSelectedCoordForRemove] = useState(null);
  const [showViewCoordsModal, setShowViewCoordsModal] = useState(false);

  // Lightbox
  const [lightboxImages, setLightboxImages] = useState([]);
  const [lightboxIndex, setLightboxIndex] = useState(0);

  // Compose form states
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
  const tvStageRef = useRef(null);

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

  const {
    data,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["updates", "tv-feed"],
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
      setCurrentIndex(0);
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

  // ── Filtering & Search ──
  const rawUpdates = data?.updates || [];

  const finalUpdates = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    return rawUpdates.filter((u) => {
      const parsed = parseAnnouncementContent(u.content);
      if (query) {
        const haystack = (
          parsed.title +
          " " +
          parsed.description +
          " " +
          parsed.department +
          " " +
          (parsed.tags ? parsed.tags.join(" ") : "")
        ).toLowerCase();
        if (!haystack.includes(query)) return false;
      }

      const type = (parsed.update_type || "Announcement").toLowerCase();
      if (activeFilterTab === "all") return true;
      if (activeFilterTab === "announcements") return type === "announcement";
      if (activeFilterTab === "events") return type === "event";
      if (activeFilterTab === "achievements") return type === "achievement";
      return true;
    });
  }, [rawUpdates, searchTerm, activeFilterTab]);

  // Keep detail modal synced with latest like_count / content after refetch
  const activeDetailUpdate = useMemo(() => {
    if (!detailUpdate) return null;
    return rawUpdates.find((u) => u.id === detailUpdate.id) || detailUpdate;
  }, [detailUpdate, rawUpdates]);

  // Keep slide index within bounds when channel or search changes
  useEffect(() => {
    if (finalUpdates.length === 0) {
      setCurrentIndex(0);
    } else if (currentIndex >= finalUpdates.length) {
      setCurrentIndex(0);
    }
  }, [finalUpdates.length, currentIndex]);

  // ── TV & Remote Actions ──
  const handleSelectChannel = useCallback((channelKey) => {
    setActiveFilterTab(channelKey);
    setCurrentIndex(0);
    setSlideDirection(1);
    setChannelFlashKey((k) => k + 1);
    setIsPoweredOn(true);
  }, []);

  const handlePrevSlide = useCallback(() => {
    if (!isPoweredOn) {
      setIsPoweredOn(true);
      return;
    }
    if (finalUpdates.length <= 1) return;
    setSlideDirection(-1);
    setChannelFlashKey((k) => k + 1);
    setCurrentIndex(
      (prev) => (prev - 1 + finalUpdates.length) % finalUpdates.length
    );
  }, [finalUpdates.length, isPoweredOn]);

  const handleNextSlide = useCallback(() => {
    if (!isPoweredOn) {
      setIsPoweredOn(true);
      return;
    }
    if (finalUpdates.length <= 1) return;
    setSlideDirection(1);
    setChannelFlashKey((k) => k + 1);
    setCurrentIndex((prev) => (prev + 1) % finalUpdates.length);
  }, [finalUpdates.length, isPoweredOn]);

  const handlePrevChannel = useCallback(() => {
    const idx = TV_CHANNELS.findIndex((c) => c.key === activeFilterTab);
    const prevIdx =
      (idx === -1 ? 0 : idx - 1 + TV_CHANNELS.length) % TV_CHANNELS.length;
    handleSelectChannel(TV_CHANNELS[prevIdx].key);
  }, [activeFilterTab, handleSelectChannel]);

  const handleNextChannel = useCallback(() => {
    const idx = TV_CHANNELS.findIndex((c) => c.key === activeFilterTab);
    const nextIdx = (idx === -1 ? 0 : idx + 1) % TV_CHANNELS.length;
    handleSelectChannel(TV_CHANNELS[nextIdx].key);
  }, [activeFilterTab, handleSelectChannel]);

  const handleRemoteOk = useCallback(() => {
    if (!isPoweredOn) {
      setIsPoweredOn(true);
      return;
    }
    const target = finalUpdates[currentIndex];
    if (target) setDetailUpdate(target);
  }, [isPoweredOn, finalUpdates, currentIndex]);

  // Optional auto-play cycle
  useEffect(() => {
    if (
      !isAutoPlaying ||
      !isPoweredOn ||
      finalUpdates.length <= 1 ||
      detailUpdate ||
      showCreateModal
    ) {
      return;
    }
    const timer = setInterval(() => {
      setSlideDirection(1);
      setCurrentIndex((prev) => (prev + 1) % finalUpdates.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [isAutoPlaying, isPoweredOn, finalUpdates.length, detailUpdate, showCreateModal]);

  // Keyboard navigation when TV stage has focus or no input/modal is open
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (
        showCreateModal ||
        detailUpdate ||
        coordPickerOpen ||
        deleteTarget ||
        lightboxImages.length > 0
      ) {
        return;
      }
      const tag = document.activeElement?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

      if (e.key === "ArrowLeft") {
        e.preventDefault();
        handlePrevSlide();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        handleNextSlide();
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        handlePrevChannel();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        handleNextChannel();
      } else if (e.key === "Enter" && tvStageRef.current?.contains(document.activeElement)) {
        e.preventDefault();
        handleRemoteOk();
      } else if (e.key.toLowerCase() === "p") {
        setIsPoweredOn((v) => !v);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    showCreateModal,
    detailUpdate,
    coordPickerOpen,
    deleteTarget,
    lightboxImages.length,
    handlePrevSlide,
    handleNextSlide,
    handlePrevChannel,
    handleNextChannel,
    handleRemoteOk,
  ]);

  // Lightbox keyboard navigation
  useEffect(() => {
    if (lightboxImages.length === 0) return;
    const handleKeyDown = (e) => {
      if (e.key === "ArrowRight") {
        setLightboxIndex((prev) => (prev + 1) % lightboxImages.length);
      } else if (e.key === "ArrowLeft") {
        setLightboxIndex(
          (prev) => (prev - 1 + lightboxImages.length) % lightboxImages.length
        );
      } else if (e.key === "Escape") {
        setLightboxImages([]);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [lightboxImages]);

  // ── Compose / Edit Handlers ──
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
      reader.onloadend = () => {
        setFilePreviews((prev) => [...prev, reader.result]);
      };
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
    selectedFiles.forEach((file) => {
      formData.append("attachment", file);
    });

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
    Boolean(isUpdateCoordinator && u?.posted_by === user?.id);
  const canDeleteUpdate = (u) =>
    Boolean(isHOD || (isUpdateCoordinator && u?.posted_by === user?.id));

  return (
    <div className="animate-fade-in pb-6 w-full">
      {/* Toast Notifications */}
      {successMessage && (
        <div className="fixed top-5 right-5 z-[9999] flex items-center gap-3 px-5 py-3.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-2xl shadow-emerald-500/30 border border-emerald-400/20 animate-slide-in">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <p className="text-sm font-bold">{successMessage}</p>
        </div>
      )}
      {errorMessage && (
        <div className="fixed top-5 right-5 z-[9999] flex items-center gap-3 px-5 py-3.5 rounded-2xl bg-gradient-to-r from-red-500 to-rose-500 text-white shadow-2xl shadow-red-500/30 border border-red-400/20 animate-slide-in">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <p className="text-sm font-bold">{errorMessage}</p>
        </div>
      )}

      {/* ─── MOBILE HIVE TV VIEW (< md responsive viewport) ─── */}
      <div className="md:hidden">
        <MobileHiveTvStage
          updates={finalUpdates}
          currentIndex={currentIndex}
          activeChannel={activeFilterTab}
          isPoweredOn={isPoweredOn}
          channelFlashKey={channelFlashKey}
          slideDirection={slideDirection}
          isLoading={isLoading}
          isError={isError}
          searchTerm={searchTerm}
          onSearchChange={(val) => {
            setSearchTerm(val);
            setCurrentIndex(0);
          }}
          isHOD={isHOD}
          isUpdateCoordinator={isUpdateCoordinator}
          onOpenCoordinators={() => setCoordPickerOpen(true)}
          onOpenCreate={triggerCreateModal}
          onRetry={() => refetch()}
          onSelectChannel={handleSelectChannel}
          onPrevSlide={handlePrevSlide}
          onNextSlide={handleNextSlide}
          onPrevChannel={handlePrevChannel}
          onNextChannel={handleNextChannel}
          onSelectSlide={(idx) => {
            setSlideDirection(idx >= currentIndex ? 1 : -1);
            setCurrentIndex(idx);
          }}
          onOpenDetail={(u) => (u ? setDetailUpdate(u) : handleRemoteOk())}
          onTogglePower={() => setIsPoweredOn((v) => !v)}
          onLike={(id) => likeMutation.mutate(id)}
          onEdit={openEditModal}
          onDelete={(id) => setDeleteTarget(id)}
          canEditUpdate={canEditUpdate}
          canDeleteUpdate={canDeleteUpdate}
        />
      </div>

      {/* ─── MAIN HIVE TV SCENIC STAGE (Desktop / Tablet md+) ─── */}
      <section
        ref={tvStageRef}
        tabIndex={-1}
        aria-label="Hive TV Department Broadcasts"
        className="hidden md:block relative w-full rounded-[26px] sm:rounded-[32px] overflow-hidden border border-[#CFDAB9] shadow-[0_20px_50px_-18px_rgba(24,34,18,0.32)] focus:outline-none"
      >
        {/* Warm Sunlit Foliage + Wooden Desk Environment */}
        <HiveTvSceneBackdrop />

        {/* Stage Foreground Content */}
        <div className="relative z-10 px-4 sm:px-7 lg:px-9 pt-5 sm:pt-6 pb-5 sm:pb-7 flex flex-col">
          {/* ── TOP HEADER & CONTROLS ── */}
          <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
            {/* Title + Subtitle + Filter Pills */}
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="text-2xl sm:text-[32px] font-black text-white tracking-tight leading-none drop-shadow-sm">
                  Updates
                </h1>
                {/* Playful green spark marks matching reference */}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 28 24"
                  className="w-6 h-5 -mt-3 text-emerald-400"
                >
                  <path
                    d="M4 14 L8 6 M13 13 L19 7 M16 19 L24 17"
                    stroke="currentColor"
                    strokeWidth="2.6"
                    strokeLinecap="round"
                  />
                </svg>
              </div>
              <p className="text-xs sm:text-[13px] text-white/80 font-medium mt-1.5 max-w-xl">
                Stay informed about the latest announcements, events and achievements from the department.
              </p>

              {/* Category Filter Pills (Synchronized with TV Channel Selector) */}
              <div
                className="flex items-center gap-2 mt-3.5 overflow-x-auto pb-1 scrollbar-none"
                role="tablist"
                aria-label="Filter updates by category"
              >
                {FILTER_TABS.map((tab) => {
                  const Icon = tab.icon;
                  const isActive = activeFilterTab === tab.key;
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => handleSelectChannel(tab.key)}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all shrink-0 ${
                        isActive
                          ? "bg-gradient-to-r from-[#228B22] to-[#16A34A] text-white shadow-[0_0_16px_rgba(34,197,94,0.45)] border border-emerald-300/60"
                          : "bg-white/15 hover:bg-white/25 text-white/90 border border-white/15 backdrop-blur-sm"
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5 shrink-0" />
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right: Search + Role-Based Management Controls */}
            <div className="flex flex-wrap items-center gap-2.5 lg:justify-end shrink-0">
              {/* Search Pill */}
              <div className="relative w-full sm:w-[235px]">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                <input
                  type="text"
                  placeholder="Search updates..."
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    setCurrentIndex(0);
                  }}
                  aria-label="Search updates"
                  className="w-full pl-9 pr-8 py-2 text-xs font-medium rounded-full border border-white/40 bg-white/95 text-gray-900 placeholder-gray-500 shadow-md focus:outline-none focus:ring-2 focus:ring-emerald-400"
                />
                {searchTerm && (
                  <button
                    type="button"
                    onClick={() => setSearchTerm("")}
                    aria-label="Clear search"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Coordinator Avatars (Desktop HOD & Coordinators) */}
              {(isHOD || isUpdateCoordinator) &&
                coordData?.coordinators &&
                coordData.coordinators.length > 0 && (
                  <div className="flex items-center -space-x-1.5">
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
                            className="block rounded-full ring-2 ring-white/80 overflow-hidden hover:scale-105 active:scale-95 transition-all focus:outline-none"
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
                            <div className="absolute top-full right-0 mt-2 z-[999] bg-white border border-slate-200 rounded-xl p-2 shadow-xl text-center flex flex-col gap-1 text-[11px] min-w-[90px] whitespace-nowrap">
                              <span className="font-bold text-slate-800 px-1 truncate max-w-[110px]">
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
                                  className="text-red-600 hover:text-red-700 hover:bg-red-50 font-bold py-1 px-2 rounded-lg transition-colors text-center cursor-pointer"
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

              {/* HOD Coordinator Button */}
              {isHOD && (
                <button
                  type="button"
                  onClick={() => setCoordPickerOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/95 hover:bg-white text-slate-900 text-xs font-extrabold transition-all shadow-md active:scale-95 shrink-0"
                >
                  <Plus className="w-3.5 h-3.5 text-emerald-700" />
                  Updates coordinator
                </button>
              )}

              {/* Update Coordinator Create Update Button */}
              {isUpdateCoordinator && (
                <button
                  type="button"
                  onClick={triggerCreateModal}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-gradient-to-r from-[#22C55E] to-[#15803D] hover:brightness-105 text-white text-xs font-extrabold transition-all shadow-lg shadow-emerald-900/30 border border-emerald-300/40 active:scale-95 shrink-0"
                >
                  <Plus className="w-4 h-4" />
                  Create Update
                </button>
              )}
            </div>
          </div>

          {/* ── CENTERPIECE: HIVE TV + DESK REMOTE ── */}
          <div className="relative mt-2 sm:mt-4 pb-2 md:pb-12">
            <HiveTvUnit
              updates={finalUpdates}
              currentIndex={currentIndex}
              activeChannel={activeFilterTab}
              isPoweredOn={isPoweredOn}
              channelFlashKey={channelFlashKey}
              slideDirection={slideDirection}
              isLoading={isLoading}
              isError={isError}
              onRetry={() => refetch()}
              onSelectChannel={handleSelectChannel}
              onPrevSlide={handlePrevSlide}
              onNextSlide={handleNextSlide}
              onSelectSlide={(idx) => {
                setSlideDirection(idx >= currentIndex ? 1 : -1);
                setCurrentIndex(idx);
              }}
              onOpenDetail={(u) => setDetailUpdate(u)}
              onTogglePower={() => setIsPoweredOn((p) => !p)}
              onLike={(id) => likeMutation.mutate(id)}
              onEdit={openEditModal}
              onDelete={(id) => setDeleteTarget(id)}
              canEditUpdate={canEditUpdate}
              canDeleteUpdate={canDeleteUpdate}
            />

            {/* Foreground Interactive Remote + Sticky Note on Desk */}
            <div className="mt-4 md:mt-0 md:absolute md:right-3 lg:right-8 md:-bottom-2 z-30">
              <div className="hidden md:block">
                <HiveTvRemote
                  isPoweredOn={isPoweredOn}
                  isAutoPlaying={isAutoPlaying}
                  onTogglePower={() => setIsPoweredOn((v) => !v)}
                  onPrevSlide={handlePrevSlide}
                  onNextSlide={handleNextSlide}
                  onPrevChannel={handlePrevChannel}
                  onNextChannel={handleNextChannel}
                  onOpenDetail={handleRemoteOk}
                  onToggleAutoPlay={() => setIsAutoPlaying((v) => !v)}
                />
              </div>
              <div className="md:hidden">
                <HiveTvRemote
                  compact
                  isPoweredOn={isPoweredOn}
                  isAutoPlaying={isAutoPlaying}
                  onTogglePower={() => setIsPoweredOn((v) => !v)}
                  onPrevSlide={handlePrevSlide}
                  onNextSlide={handleNextSlide}
                  onPrevChannel={handlePrevChannel}
                  onNextChannel={handleNextChannel}
                  onOpenDetail={handleRemoteOk}
                  onToggleAutoPlay={() => setIsAutoPlaying((v) => !v)}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Full Announcement Detail Modal (Clicking Screen or Pressing OK) ── */}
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

      {/* ── Center Compose/Edit Modal (React Portal) ── */}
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
              {/* Header */}
              <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 shrink-0">
                <div>
                  <h3 className="text-lg font-black text-gray-900">
                    {editTarget ? "Edit Update" : "Create New Update"}
                  </h3>
                  <p className="text-xs text-gray-400">
                    Provide announcement info and broadcast to Hive TV.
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

              {/* Form scrollable container */}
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
                    placeholder="Enter a catchy title..."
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
                    placeholder="Write your details here..."
                    value={compContent}
                    onChange={(e) => setCompContent(e.target.value)}
                    rows={6}
                    className="w-full p-3.5 rounded-xl border border-gray-200 bg-white text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/25 resize-none leading-relaxed"
                  />
                </div>

                {!editTarget && (
                  <div>
                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-1.5">
                      Media Upload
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

              {/* Footer Buttons */}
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
                  className="px-6 py-2.5 rounded-full bg-gradient-to-r from-[#22C55E] to-[#15803D] hover:brightness-105 text-white text-xs font-bold transition-all shadow-md disabled:opacity-60"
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

      {/* Image Lightbox Modal */}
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
                    setLightboxIndex(
                      (prev) => (prev + 1) % lightboxImages.length
                    );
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

      {/* View Coordinators Modal (Mobile Update Coordinators) */}
      {showViewCoordsModal &&
        createPortal(
          <div
            className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/45 backdrop-blur-[4px] p-4"
            onClick={() => setShowViewCoordsModal(false)}
          >
            <div
              className="bg-white w-full max-w-[340px] rounded-2xl shadow-2xl border border-gray-100 p-5 space-y-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
                    <Users className="w-4 h-4" />
                  </div>
                  <h3 className="text-sm font-black text-gray-900">
                    Update Coordinators
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setShowViewCoordsModal(false)}
                  className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="space-y-2 max-h-[260px] overflow-y-auto">
                {coordData?.coordinators && coordData.coordinators.length > 0 ? (
                  coordData.coordinators.map((coord) => (
                    <div
                      key={`${coord.kind}-${coord.ref_id}`}
                      className="flex items-center gap-2.5 p-2 rounded-xl bg-gray-50 border border-gray-100"
                    >
                      <Avatar
                        src={coord.profile_picture}
                        name={coord.name}
                        size="sm"
                        className="w-8 h-8 rounded-full"
                      />
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-gray-900 truncate">
                          {coord.name}
                        </p>
                        <p className="text-[10px] text-gray-500 capitalize">
                          {coord.subtitle || coord.kind}
                        </p>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-center text-gray-400 py-4">
                    No coordinators assigned.
                  </p>
                )}
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
