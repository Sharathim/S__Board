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
} from "../../../api/updates";
import { useAuth } from "../../../context/AuthContext";
import { ConfirmDialog } from "../../../components/ui/ConfirmDialog";
import { Avatar } from "../../../components/ui/Avatar";
import { SearchPicker } from "../../../components/shared/SearchPicker";
import MobileFAB from "../../components/MobileFAB";
import BottomSheet from "../../layout/BottomSheet";
import { Plus, Trash2, X, Image, Send } from "lucide-react";
import {
  TV_CHANNELS,
  parseAnnouncementContent,
} from "../../../pages/updates/components/hiveTvUtils";
import MobileHiveTvStage from "../../../pages/updates/components/MobileHiveTvStage";
import AnnouncementDetailModal from "../../../pages/updates/components/AnnouncementDetailModal";

export default function MobileUpdatesPage() {
  const { user } = useAuth();
  const isHOD = user?.role === "HOD";
  const queryClient = useQueryClient();

  // Hive TV states
  const [activeFilterTab, setActiveFilterTab] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [currentIndex, setCurrentIndex] = useState(0);
  const [slideDirection, setSlideDirection] = useState(1);
  const [channelFlashKey, setChannelFlashKey] = useState(0);
  const [isPoweredOn, setIsPoweredOn] = useState(true);

  // Modals / BottomSheets
  const [detailUpdate, setDetailUpdate] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [composeOpen, setComposeOpen] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [coordSheetOpen, setCoordSheetOpen] = useState(false);
  const [coordPickerOpen, setCoordPickerOpen] = useState(false);
  const [lightboxImages, setLightboxImages] = useState([]);
  const [lightboxIndex, setLightboxIndex] = useState(0);

  // Compose form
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

  const {
    data,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["updates", "mobile-tv-feed"],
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
      setCurrentIndex(0);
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

  const activeDetailUpdate = useMemo(() => {
    if (!detailUpdate) return null;
    return rawUpdates.find((u) => u.id === detailUpdate.id) || detailUpdate;
  }, [detailUpdate, rawUpdates]);

  useEffect(() => {
    if (finalUpdates.length === 0 || currentIndex >= finalUpdates.length) {
      setCurrentIndex(0);
    }
  }, [finalUpdates.length, currentIndex]);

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

  return (
    <div className="mobile-fade-in pb-10">
      <MobileHiveTvStage
        bleedWrapper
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
        isUpdateCoordinator={false}
        onOpenCoordinators={() => setCoordSheetOpen(true)}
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
        onEdit={openEdit}
        onDelete={(id) => {
          const target = rawUpdates.find((item) => item.id === id) || { id };
          setDeleteTarget(target);
        }}
        canEditUpdate={canEditUpdate}
        canDeleteUpdate={canDeleteUpdate}
      />

      {/* Detail Modal */}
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
                      <img
                        src={src}
                        alt=""
                        className="w-full h-full object-cover"
                      />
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
            className="mobile-tappable w-full py-3 rounded-2xl bg-gradient-to-r from-[#22C55E] to-[#15803D] text-white text-sm font-bold disabled:opacity-50 flex items-center justify-center gap-2"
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
                    removeCoordMutation.mutate({
                      kind: c.kind,
                      refId: c.ref_id,
                    })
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

      {/* Coordinator Search Picker */}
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

      {/* Image Lightbox */}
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
