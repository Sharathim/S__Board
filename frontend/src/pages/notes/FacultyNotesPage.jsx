import { useState, useEffect, useRef, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import gsap from "gsap";
import {
  Plus, X, FolderOpen, AlertCircle, Search, Mail, Bell, ArrowLeft
} from "lucide-react";
import {
  getAllNotes, deleteFile, deleteSubject, deleteUnit
} from "../../api/notes";
import { useAuth } from "../../context/AuthContext";
import { useNotificationContext } from "../../context/NotificationContext";
import { NotificationsPanel } from "../../components/layout/NotificationsPanel";
import MailComposerModal from "../dashboard/MailComposerModal";
import { ConfirmDialog } from "../../components/ui/ConfirmDialog";
import { Spinner } from "../../components/ui/Spinner";
import { EmptyState } from "../../components/ui/EmptyState";
import {
  ALL_PG_CLASSES,
  ALL_UG_CLASSES,
  getStudentLevel,
  getStudentSection,
} from "./notesMeta";
import {
  useToast,
  ToastStack,
  UploadModal,
  RedesignedSubjectCard,
  FilePreviewModal,
} from "./components/NotesShared";
import {
  OpenGreenBookLogo,
  HangingCeilingLamp,
  HangingVinesAndWallShelf,
  StudyLibraryShelf,
} from "./components/StudyLibraryShelf";

// ─── Main Page ───────────────────────────────────────────────────────────────
export default function FacultyNotesPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { unreadCount } = useNotificationContext();
  const queryClient = useQueryClient();
  const toast = useToast();
  const pageRef = useRef(null);

  const [uploadOpen, setUploadOpen] = useState(false);
  const [uploadPreset, setUploadPreset] = useState({ className: "", semester: 1 });
  const [previewFile, setPreviewFile] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [isMailModalOpen, setIsMailModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const isStaff = user?.role === "FACULTY" || user?.role === "HOD";
  const isHOD = user?.role === "HOD";
  const isStudent = user?.role === "STUDENT";

  const { data, isLoading, error } = useQuery({
    queryKey: ["notes-all"],
    queryFn: () => getAllNotes().then(r => r.data),
    staleTime: 30000,
  });

  const classes = data?.classes || [];
  const targetClasses = data?.target_classes || [];
  const studentClass = user?.student?.class_name || targetClasses[0] || "";
  const studentLevel = isStudent ? getStudentLevel(studentClass) : "";
  const studentSection = isStudent ? getStudentSection(studentClass) : "";

  const allSubjects = useMemo(() => {
    return classes.flatMap(c => c.subjects.map(s => ({ ...s, class_name: c.class_name })));
  }, [classes]);

  const ugFilterPills = useMemo(() => {
    if (isHOD || targetClasses.length === 0) return ALL_UG_CLASSES;
    return ALL_UG_CLASSES.filter(c => targetClasses.includes(c));
  }, [isHOD, targetClasses]);

  const pgFilterPills = useMemo(() => {
    if (isHOD || targetClasses.length === 0) return ALL_PG_CLASSES;
    return ALL_PG_CLASSES.filter(c => targetClasses.includes(c));
  }, [isHOD, targetClasses]);

  const showUgShelf = isHOD || isStudent || ugFilterPills.length > 0 || pgFilterPills.length === 0;
  const showPgShelf = isHOD || isStudent || pgFilterPills.length > 0 || ugFilterPills.length === 0;
  const ugLocked = isStudent && studentLevel === "PG";
  const pgLocked = isStudent && studentLevel === "UG";
  const isBookLocked = (book) => {
    if (isHOD || isStudent || isLoading) return false;
    return !book.classes.some((c) => targetClasses.includes(c));
  };

  // Compute Odd/Even subject counts for each of the 5 Year Books
  const yearStats = useMemo(() => {
    const groups = {
      UG_Y1: ["UG_1A", "UG_1B"],
      UG_Y2: ["UG_2A", "UG_2B"],
      UG_Y3: ["UG_3A", "UG_3B"],
      PG_Y1: ["PG_1A"],
      PG_Y2: ["PG_2A"],
    };

    const result = {};
    Object.entries(groups).forEach(([key, groupClasses]) => {
      const matchingSubjects = allSubjects.filter(s => groupClasses.includes(s.class_name));
      const oddCount = matchingSubjects.filter(s => Number(s.semester || 1) === 1).length;
      const evenCount = matchingSubjects.filter(s => Number(s.semester) === 2).length;
      result[key] = { oddCount, evenCount };
    });
    return result;
  }, [allSubjects]);

  useEffect(() => {
    if (pageRef.current) {
      gsap.from(pageRef.current, { opacity: 0, y: 12, duration: 0.35, ease: "power3.out" });
    }
  }, []);

  const handleDelete = async () => {
    if (!confirmDelete) return;
    setDeleting(true);
    try {
      const { type, id, className, subjectId, unitId } = confirmDelete;
      if (type === "subject") {
        await deleteSubject(className, id);
      } else if (type === "unit") {
        await deleteUnit(className, subjectId, id);
      } else if (type === "file") {
        await deleteFile(className, subjectId, unitId, id);
      }
      toast.add(`${confirmDelete.name} deleted`);
      queryClient.invalidateQueries({ queryKey: ["notes-all"] });
    } catch (err) {
      toast.add(err.response?.data?.error || "Delete failed", "error");
    } finally {
      setDeleting(false);
      setConfirmDelete(null);
    }
  };

  const canDeleteItem = (item) => {
    if (user?.role === "HOD") return true;
    if (user?.role === "FACULTY") return item.created_by?.id === user.id || item.uploaded_by?.id === user.id;
    return false;
  };

  const filteredClasses = useMemo(() => {
    if (!searchQuery.trim()) return classes;

    const q = searchQuery.toLowerCase();
    return classes.map(c => ({
      ...c,
      subjects: c.subjects.filter(s =>
        s.name.toLowerCase().includes(q) ||
        c.class_name.replace("_", " ").toLowerCase().includes(q) ||
        s.units.some(u => u.name.toLowerCase().includes(q)) ||
        s.units.some(u => u.files.some(f => f.file_name.toLowerCase().includes(q)))
      )
    })).filter(c => c.subjects.length > 0);
  }, [classes, searchQuery]);

  const openUploadModal = (presetClass = "", presetSemester = 1) => {
    setUploadPreset({ className: presetClass, semester: presetSemester });
    setUploadOpen(true);
  };

  const handleOpenYearSemester = (book, semester) => {
    navigate(`/notes/${book.key}/${semester}`);
  };

  const hasSearch = searchQuery.trim().length > 0;

  return (
    <>
      <div
        ref={pageRef}
        className="relative -mx-4 px-4 lg:px-6 pt-2.5 pb-2 min-h-[calc(100vh-5.25rem)] lg:min-h-[calc(100vh-1.25rem)] flex flex-col justify-between font-['Plus_Jakarta_Sans','Inter',sans-serif]"
        style={{
          background:
            "radial-gradient(65% 45% at 50% 0%, rgba(255, 237, 189, 0.35) 0%, rgba(250, 247, 236, 0.92) 55%, #F8F5EC 100%)",
        }}
      >
        <ToastStack toasts={toast.toasts} />

        {/* Ceiling Pendant Lamp (Centered at top edge on desktop) */}
        <HangingCeilingLamp />

        {/* ═══════════════════════════════════════════════════
             TOP HEADER: Study Library Title + Vines/Shelf + Mail/Bell + Search
           ═══════════════════════════════════════════════════ */}
        <header className="relative z-20 flex flex-col lg:flex-row lg:items-start justify-between gap-3 mb-2.5 min-[1440px]:mb-3.5">
          {/* Left: Open Green Book + Title */}
          <div className="flex items-center gap-3.5 pt-1 lg:pt-2.5">
            <OpenGreenBookLogo className="w-14 h-11 min-[1440px]:w-16 min-[1440px]:h-12" />
            <div>
              <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-[#66786B] leading-none mb-1">
                Study Library
              </p>
              <h1 className="text-[24px] min-[1440px]:text-[29px] font-extrabold text-[#15241A] tracking-tight leading-none">
                Notes &amp; Docs
              </h1>
              <p className="text-[11.5px] min-[1440px]:text-[12.5px] text-[#5B6D60] font-medium mt-1">
                Organize, access, and share class-wise study materials in one place.
              </p>
            </div>
          </div>

          {/* Right: Top Vines/Wall Shelf + Inline Mail/Bell Capsule + Search Pill */}
          <div className="flex flex-col items-stretch lg:items-end gap-2">
            <div className="hidden lg:flex items-start justify-end gap-3">
              <HangingVinesAndWallShelf />

              {/* Inline Botanical Mail & Bell Box */}
              <div className="botanical-action-box p-1 flex items-center gap-1 relative shrink-0 mt-0.5">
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
                    onClick={() => setNotifOpen(o => !o)}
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
                  <NotificationsPanel open={notifOpen} onClose={() => setNotifOpen(false)} />
                </div>
              </div>
            </div>

            {/* Search Pill + Optional Staff Upload Action */}
            <div className="flex items-center gap-2 justify-end">
              {isStaff && (
                <button
                  type="button"
                  onClick={() => openUploadModal("", 1)}
                  className="inline-flex items-center gap-1.5 px-3.5 h-9 rounded-full text-xs font-bold text-white bg-gradient-to-r from-[#2EA444] to-[#197229] hover:brightness-105 shadow-[0_4px_12px_-3px_rgba(25,114,41,0.4)] transition-all active:scale-95 shrink-0 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                  <span>Upload Notes</span>
                </button>
              )}

              <div className="relative w-full sm:w-[270px] xl:w-[320px]">
                <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#7A8B7E] pointer-events-none" />
                <input
                  type="text"
                  placeholder="Search subjects, notes or files..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="w-full h-9 pl-10 pr-8 rounded-full border border-[#E5DEC9] bg-white/95 text-[#15241A] placeholder:text-[#88988B] text-xs font-medium shadow-[0_3px_12px_-6px_rgba(80,60,20,0.18)] focus:outline-none focus:ring-2 focus:ring-[#248D37]/20 focus:border-[#248D37] transition-all"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#7A8B7E] hover:text-[#15241A] p-0.5 cursor-pointer"
                    title="Clear search"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </header>

        {/* ═══════════════════════════════════════════════════
             MAIN CONTENT: Study Library Shelves | Search Results
           ═══════════════════════════════════════════════════ */}
        <div className="flex-1 flex flex-col justify-center">
          {isLoading ? (
            <div className="flex justify-center items-center py-24">
              <Spinner size="lg" />
            </div>
          ) : error ? (
            <div className="bg-red-50 border border-red-200 rounded-2xl p-8 text-center text-red-600">
              <AlertCircle className="w-10 h-10 mx-auto mb-2 opacity-80" />
              <p className="font-semibold">Failed to load notes</p>
            </div>
          ) : hasSearch ? (
            /* ── SEARCH RESULTS VIEW ── */
            <div className="space-y-4 pb-6">
              <div className="flex flex-wrap items-center justify-between gap-2 bg-white/90 border border-[#E5DEC9] rounded-2xl px-4 py-2.5 shadow-xs">
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#1D632B] hover:bg-[#EBF7DC] px-2.5 py-1 rounded-full transition-colors cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    Back to Shelves
                  </button>
                  <span className="text-xs font-semibold text-[#5E6F63]">
                    Search results for <span className="font-bold text-[#15241A]">"{searchQuery}"</span>
                  </span>
                </div>
                <span className="text-xs font-bold text-[#1D632B] bg-[#EBF7DC] px-2.5 py-0.5 rounded-full">
                  {filteredClasses.reduce((sum, c) => sum + c.subjects.length, 0)} subjects found
                </span>
              </div>

              {filteredClasses.length === 0 ? (
                <EmptyState
                  icon={FolderOpen}
                  title="No matching notes found"
                  description="Try searching with another subject name, unit, or file name."
                />
              ) : (
                <div className="space-y-6">
                  {filteredClasses.map(cls => (
                    <div key={cls.class_name} className="space-y-3">
                      <div className="flex items-center gap-2">
                        <span className="px-3 py-1 text-xs font-black uppercase tracking-wider text-white bg-[#248D37] rounded-lg shadow-xs">
                          {cls.class_name.replace("_", " ")}
                        </span>
                        <span className="text-xs text-[#647769] font-semibold">
                          {cls.subjects.length} {cls.subjects.length === 1 ? "subject" : "subjects"}
                        </span>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {cls.subjects.map(subject => (
                          <RedesignedSubjectCard
                            key={subject.id}
                            subject={subject}
                            className={cls.class_name}
                            canDeleteItem={canDeleteItem}
                            onDeleteSubject={setConfirmDelete}
                            onDeleteUnit={setConfirmDelete}
                            onDeleteFile={setConfirmDelete}
                            onPreviewFile={setPreviewFile}
                          />
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            /* ── DEFAULT STUDY LIBRARY TWO-SHELF VIEW ── */
            <StudyLibraryShelf
              yearStats={yearStats}
              onOpenYearSemester={handleOpenYearSemester}
              showUgShelf={showUgShelf}
              showPgShelf={showPgShelf}
              ugLocked={ugLocked}
              pgLocked={pgLocked}
              isBookLocked={isBookLocked}
              studentSection={studentSection}
              onLockedClick={(label) =>
                toast.add(
                  isStudent
                    ? `${label} notes are restricted to ${label === "Postgraduate" ? "PG" : "UG"} students`
                    : `You are not assigned to any classes in ${label}`,
                  "error"
                )
              }
            />
          )}
        </div>
      </div>

      {/* Upload Modal */}
      <UploadModal
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
        targetClasses={targetClasses}
        existingSubjects={allSubjects}
        onSuccess={() => queryClient.invalidateQueries({ queryKey: ["notes-all"] })}
        toast={toast}
        initialClass={uploadPreset.className}
        initialSemester={uploadPreset.semester}
      />

      {/* File Preview Modal */}
      <FilePreviewModal file={previewFile} onClose={() => setPreviewFile(null)} />

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={!!confirmDelete}
        onClose={() => setConfirmDelete(null)}
        onConfirm={handleDelete}
        title={`Delete ${confirmDelete?.type}?`}
        message={`Are you sure you want to delete "${confirmDelete?.name}"? This action cannot be undone.`}
        danger
        confirmText={deleting ? "Deleting..." : "Delete"}
      />

      {/* Department Mail Composer */}
      <MailComposerModal
        isOpen={isMailModalOpen}
        onClose={() => setIsMailModalOpen(false)}
      />
    </>
  );
}
