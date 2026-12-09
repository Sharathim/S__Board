import { useState, useMemo, useEffect } from "react";
import { useParams, useNavigate, Navigate } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  FileText, Search, X, Mail, Bell, CloudUpload, ChevronRight,
  Plus, FolderOpen, Trash2, AlertCircle, ArrowLeft, Calendar
} from "lucide-react";
import {
  getAllNotes, deleteFile, deleteSubject, deleteUnit
} from "../../api/notes";
import { useAuth } from "../../context/AuthContext";
import { useNotificationContext } from "../../context/NotificationContext";
import { NotificationsPanel } from "../../components/layout/NotificationsPanel";
import MailComposerModal from "../dashboard/MailComposerModal";
import { Modal } from "../../components/ui/Modal";
import { ConfirmDialog } from "../../components/ui/ConfirmDialog";
import { Spinner } from "../../components/ui/Spinner";
import {
  STUDY_YEARS,
  getSubjectTheme,
  getStudentLevel,
  resolveYearClassesForUser,
} from "./notesMeta";
import {
  useToast,
  ToastStack,
  CreateSubjectModal,
  UploadModal,
  RedesignedSubjectCard,
  FilePreviewModal,
} from "./components/NotesShared";

/**
 * Clean Subject Card matching the target reference:
 * - Distinct pastel icon badge + subject name + "X Units • Y Files"
 * - Pastel curved wave decoration along the bottom-right edge
 * - Circular chevron trigger (plus optional delete button for authorized staff)
 */
function SemesterSubjectTile({
  subject,
  index,
  canDelete,
  onOpen,
  onDelete,
}) {
  const theme = getSubjectTheme(subject.name, index);
  const Icon = theme.Icon;
  const unitCount = subject.units?.length || 0;
  const totalFiles = (subject.units || []).reduce((acc, u) => acc + (u.files?.length || 0), 0);

  return (
    <div
      onClick={() => onOpen(subject)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onOpen(subject);
        }
      }}
      title={subject.created_by?.name ? `Faculty: ${subject.created_by.name}` : undefined}
      className={`group relative overflow-hidden bg-white border border-[#EAE5D7] ${theme.borderHover} rounded-2xl px-4 py-4 shadow-[0_6px_18px_-12px_rgba(25,45,25,0.14)] hover:shadow-[0_14px_26px_-12px_rgba(25,65,35,0.18)] hover:-translate-y-0.5 transition-all duration-200 cursor-pointer flex items-center justify-between gap-3 min-h-[102px]`}
    >
      {/* Soft Pastel Wave Accent Along Bottom-Right */}
      <svg
        viewBox="0 0 220 46"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="pointer-events-none select-none absolute bottom-0 right-0 w-[78%] h-10 opacity-70 group-hover:opacity-95 transition-opacity"
      >
        <path
          d="M0,46 C55,44 92,18 148,22 C182,24 202,8 220,0 L220,46 Z"
          fill={theme.waveColor}
        />
      </svg>

      {/* Left: Pastel Icon Box + Title & Unit/File Count */}
      <div className="relative z-10 flex items-center gap-3.5 min-w-0 flex-1">
        <div className={`w-11 h-11 rounded-xl ${theme.iconBg} ${theme.iconColor} flex items-center justify-center shrink-0 shadow-2xs`}>
          <Icon className="w-5 h-5 stroke-[2]" />
        </div>

        <div className="min-w-0 flex-1">
          <h3 className="text-[15px] font-extrabold text-[#142318] leading-snug line-clamp-2">
            {subject.name}
          </h3>
          <p className="text-xs font-semibold text-[#5E6F63] mt-0.5 truncate">
            {unitCount} {unitCount === 1 ? "Unit" : "Units"} &bull; {totalFiles} {totalFiles === 1 ? "File" : "Files"}
          </p>
        </div>
      </div>

      {/* Right: Optional Delete + Circular Chevron */}
      <div className="relative z-10 flex items-center gap-1 shrink-0">
        {canDelete && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onDelete(subject);
            }}
            className="opacity-0 group-hover:opacity-100 p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-full transition-all cursor-pointer"
            title="Delete Subject"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        )}
        <span
          className={`w-7 h-7 rounded-full border border-[#E2E7DF] bg-white/90 flex items-center justify-center text-[#5E6F63] group-hover:text-white transition-all ${theme.chevronHover}`}
        >
          <ChevronRight className="w-3.5 h-3.5" />
        </span>
      </div>
    </div>
  );
}

// ─── Main Semester Detail Page ────────────────────────────────────────────────
export default function SemesterNotesPage() {
  const { yearKey, semester: semParam } = useParams();
  const navigate = useNavigate();
  const { user, isDeveloper } = useAuth();
  const { unreadCount } = useNotificationContext();
  const queryClient = useQueryClient();
  const toast = useToast();

  const yearMeta = STUDY_YEARS[yearKey];
  const activeSemester = semParam === "2" || semParam === "even" ? 2 : 1;

  const [selectedSection, setSelectedSection] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSubjectId, setSelectedSubjectId] = useState(null);

  const [uploadOpen, setUploadOpen] = useState(false);
  const [uploadPreset, setUploadPreset] = useState({ className: "", semester: activeSemester, subjectId: "" });
  const [createOpen, setCreateOpen] = useState(false);
  const [createPresetClass, setCreatePresetClass] = useState("");
  const [previewFile, setPreviewFile] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [isMailModalOpen, setIsMailModalOpen] = useState(false);

  const isStaff = user?.role === "FACULTY" || user?.role === "HOD";
  const isHOD = user?.role === "HOD";
  const isStudent = user?.role === "STUDENT";
  const canComposeMail = isHOD || (isDeveloper && user?.role === "FACULTY");
  const studentClass = user?.student?.class_name || "";
  const studentLevel = isStudent ? getStudentLevel(studentClass) : "";
  const yearLevel = yearMeta?.level === "Postgraduate" ? "PG" : "UG";

  const { data, isLoading, error } = useQuery({
    queryKey: ["notes-all"],
    queryFn: () => getAllNotes().then(r => r.data),
    staleTime: 30000,
  });

  const classes = data?.classes || [];
  const targetClasses = data?.target_classes || [];

  // Classes belonging to this Year that the current user can access
  const yearClasses = useMemo(
    () =>
      resolveYearClassesForUser({
        yearMeta,
        isHOD,
        isStudent,
        studentClass,
        targetClasses,
      }),
    [yearMeta, isHOD, isStudent, studentClass, targetClasses]
  );

  // Keep selectedSection synced when switching academic years or sections
  useEffect(() => {
    if (yearClasses.length > 0 && !yearClasses.includes(selectedSection)) {
      setSelectedSection(yearClasses[0]);
    }
  }, [yearClasses, selectedSection]);

  const activeClassName = yearClasses.includes(selectedSection)
    ? selectedSection
    : yearClasses[0] || "";

  const activeClassLabel = activeClassName.replace("_", " ");

  const allSubjects = useMemo(
    () => classes.flatMap(c => c.subjects.map(s => ({ ...s, class_name: c.class_name }))),
    [classes]
  );

  // Subjects for the active Class + Semester
  const activeClassSubjects = useMemo(() => {
    if (!activeClassName) return [];
    const clsObj = classes.find(c => c.class_name === activeClassName);
    return (clsObj?.subjects || [])
      .filter(s => Number(s.semester || 1) === activeSemester)
      .sort((a, b) => (a.name || "").localeCompare(b.name || ""));
  }, [classes, activeClassName, activeSemester]);

  const visibleSubjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return activeClassSubjects;
    return activeClassSubjects.filter(s =>
      s.name.toLowerCase().includes(q) ||
      (s.created_by?.name || "").toLowerCase().includes(q) ||
      s.units.some(u => u.name.toLowerCase().includes(q)) ||
      s.units.some(u => u.files.some(f => f.file_name.toLowerCase().includes(q)))
    );
  }, [activeClassSubjects, searchQuery]);

  const activeSubjectModalIndex = useMemo(() => {
    if (!selectedSubjectId) return 0;
    const idx = visibleSubjects.findIndex(s => s.id === selectedSubjectId);
    return idx >= 0 ? idx : 0;
  }, [visibleSubjects, selectedSubjectId]);

  const activeSubjectModalObj = useMemo(() => {
    if (!selectedSubjectId) return null;
    return allSubjects.find(s => s.id === selectedSubjectId) || null;
  }, [allSubjects, selectedSubjectId]);

  if (!yearMeta || (isStudent && studentLevel && yearLevel !== studentLevel)) {
    return <Navigate to="/notes" replace />;
  }

  if (!isLoading && !isHOD && !isStudent && yearClasses.length === 0) {
    return <Navigate to="/notes" replace />;
  }

  const canDeleteItem = (item) => {
    if (user?.role === "HOD") return true;
    if (user?.role === "FACULTY") return item.created_by?.id === user.id || item.uploaded_by?.id === user.id;
    return false;
  };

  const handleDelete = async () => {
    if (!confirmDelete) return;
    setDeleting(true);
    try {
      const { type, id, className, subjectId, unitId } = confirmDelete;
      if (type === "subject") {
        await deleteSubject(className, id);
        if (selectedSubjectId === id) setSelectedSubjectId(null);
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

  const openUploadModal = (presetClass = "", presetSubjectId = "") => {
    setUploadPreset({
      className: presetClass || activeClassName,
      semester: activeSemester,
      subjectId: presetSubjectId,
    });
    setUploadOpen(true);
  };

  const openCreateModal = (presetClass = "") => {
    setCreatePresetClass(presetClass || activeClassName);
    setCreateOpen(true);
  };

  const semesterTitle = activeSemester === 1 ? "Odd Semester" : "Even Semester";

  return (
    <>
      <div
        className="relative -mx-4 px-4 sm:px-6 lg:px-8 pt-5 sm:pt-6 lg:pt-7 pb-12 min-h-screen font-['Plus_Jakarta_Sans','Inter',sans-serif]"
        style={{
          background:
            "radial-gradient(75% 40% at 75% 0%, rgba(235, 248, 224, 0.55) 0%, rgba(250, 247, 238, 0.94) 52%, #F8F5EC 100%)",
        }}
      >
        <ToastStack toasts={toast.toasts} />

        {/* ═══════════════════════════════════════════════════
             1. TOP HEADER ROW (Go Back + Title Left · Search, Actions, Upload Right)
           ═══════════════════════════════════════════════════ */}
        <header className="flex flex-col lg:flex-row lg:items-center justify-between gap-3.5 mb-6">
          {/* Left: Go Back Button + Circular Green Icon + Notes & Docs Title */}
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => navigate("/notes")}
              className="inline-flex items-center gap-1.5 px-3.5 h-10 rounded-full bg-white border border-[#E5DEC9] text-[#1C3322] hover:bg-[#F5F1E6] hover:border-[#C5D5BF] shadow-[0_3px_12px_-6px_rgba(30,50,25,0.16)] text-xs font-extrabold transition-all active:scale-95 shrink-0 cursor-pointer"
              title="Back to Notes & Docs"
              aria-label="Go back to Notes & Docs"
            >
              <ArrowLeft className="w-3.5 h-3.5 stroke-[2.3]" />
              <span>Back</span>
            </button>

            <div className="hidden sm:block w-px h-7 bg-[#E5DEC9] shrink-0" />

            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#DCF5D0] to-[#C8EDBA] border border-[#BBE4AC] flex items-center justify-center text-[#197829] shadow-2xs shrink-0">
              <FileText className="w-5 h-5 stroke-[2]" />
            </div>

            <div className="min-w-0">
              <h1 className="text-[22px] sm:text-[24px] font-extrabold text-[#142318] tracking-tight leading-tight truncate">
                Notes &amp; Docs
              </h1>
              <p className="text-xs text-[#5B6D60] font-medium mt-0.5 truncate">
                Organize study materials by year, semester, and subject.
              </p>
            </div>
          </div>

          {/* Right: Search + Mail/Bell + Upload Notes */}
          <div className="flex items-center gap-2 flex-wrap lg:flex-nowrap justify-between sm:justify-end shrink-0">
            <div className="relative flex-1 sm:flex-initial w-full sm:w-[210px] xl:w-[250px]">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#7A8B7E] pointer-events-none" />
              <input
                type="text"
                placeholder="Search subjects, notes or files..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full h-10 pl-10 pr-8 rounded-full border border-[#E5DEC9] bg-white text-[#142318] placeholder:text-[#88988B] text-xs font-medium shadow-[0_3px_12px_-6px_rgba(80,60,20,0.16)] focus:outline-none focus:ring-2 focus:ring-[#248D37]/20 focus:border-[#248D37] transition-all"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#7A8B7E] hover:text-[#142318] p-0.5 cursor-pointer"
                  aria-label="Clear search"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Desktop Mail & Bell Action Box */}
            <div className="hidden lg:flex botanical-action-box p-1 items-center gap-1 relative shrink-0">
              {canComposeMail && (
                <>
                  <button
                    type="button"
                    onClick={() => setIsMailModalOpen(true)}
                    className="w-8 h-8 rounded-full flex items-center justify-center text-[#2B4232] hover:bg-[#E7F0DF] hover:text-[#155C23] transition-colors cursor-pointer"
                    title="Compose Department Mail"
                  >
                    <Mail className="w-4 h-4 stroke-[1.9]" />
                  </button>
                  <div className="w-px h-4 bg-[#DCE8CE]" />
                </>
              )}

              <div className="relative flex items-center">
                <button
                  id="navbar-notif-btn"
                  type="button"
                  onClick={() => setNotifOpen(o => !o)}
                  className="relative w-8 h-8 rounded-full flex items-center justify-center text-[#2B4232] hover:bg-[#E7F0DF] hover:text-[#155C23] transition-colors cursor-pointer"
                  title="Notifications"
                >
                  <Bell className={`w-4 h-4 stroke-[1.9] ${unreadCount > 0 ? "animate-[wiggle_1s_ease-in-out_infinite]" : ""}`} />
                  {unreadCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 rounded-full flex items-center justify-center text-white font-bold leading-none bg-[#1F7D31] text-[9px] px-1 border-2 border-[#FBFDF8]">
                      {unreadCount > 99 ? "99+" : unreadCount}
                    </span>
                  )}
                </button>
                <NotificationsPanel open={notifOpen} onClose={() => setNotifOpen(false)} />
              </div>
            </div>

            {isStaff && (
              <button
                type="button"
                onClick={() => openUploadModal(activeClassName)}
                className="inline-flex items-center gap-1.5 px-5 h-10 rounded-full text-xs font-extrabold text-white bg-gradient-to-b from-[#34B444] to-[#137421] hover:brightness-105 shadow-[0_6px_16px_-4px_rgba(19,116,33,0.42)] transition-all active:scale-95 shrink-0 cursor-pointer"
              >
                <CloudUpload className="w-4 h-4 stroke-[2.2]" />
                <span>Upload Notes</span>
              </button>
            )}
          </div>
        </header>

        {/* ═══════════════════════════════════════════════════
             2. SECTION SWITCHER (MULTI-SECTION) & CONTEXT STRIP
           ═══════════════════════════════════════════════════ */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          {yearClasses.length > 1 ? (
            <div className="inline-flex items-center p-1 rounded-2xl bg-[#EFE9DA]/85 border border-[#E2D9C4] shadow-[inset_0_1px_2px_rgba(65,50,20,0.06)] gap-1">
              {yearClasses.map((cn) => {
                const active = cn === activeClassName;
                const classLetter = cn.slice(-1);
                const classLabel = cn.replace("_", " ");
                return (
                  <button
                    key={cn}
                    type="button"
                    onClick={() => setSelectedSection(cn)}
                    className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs transition-all duration-200 cursor-pointer ${
                      active
                        ? "bg-white text-[#142318] font-extrabold shadow-[0_4px_12px_-4px_rgba(20,60,30,0.18),0_1px_2px_rgba(0,0,0,0.05)] border border-[#D4E6CE]"
                        : "text-[#516356] hover:text-[#142318] hover:bg-white/60 border border-transparent font-bold"
                    }`}
                  >
                    <span
                      className={`w-6 h-6 rounded-lg flex items-center justify-center text-[11px] font-black transition-colors shrink-0 ${
                        active
                          ? "bg-gradient-to-br from-[#2EA444] to-[#176E28] text-white shadow-2xs"
                          : "bg-[#E4DEC9] text-[#4E5E52]"
                      }`}
                    >
                      {classLetter}
                    </span>
                    <span>Section {classLetter}</span>
                    <span
                      className={`px-1.5 py-0.5 rounded-md text-[10.5px] font-bold transition-colors ${
                        active
                          ? "bg-[#E9F7E4] text-[#176E28]"
                          : "text-[#7A8B7E]"
                      }`}
                    >
                      {classLabel}
                    </span>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="inline-flex items-center gap-2">
              {activeClassLabel && (
                <span className="inline-flex items-center px-3 py-1.5 rounded-xl bg-[#15241A] text-white text-xs font-extrabold tracking-wide shadow-2xs">
                  {activeClassLabel}
                </span>
              )}
              <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-white/85 border border-[#E5DEC9] text-xs font-bold text-[#2F4534] shadow-2xs">
                <Calendar className="w-3.5 h-3.5 text-[#1E7A30]" />
                <span>{yearMeta.title} &middot; {semesterTitle}</span>
              </span>
            </div>
          )}

          {yearClasses.length > 1 && (
            <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/85 border border-[#E5DEC9] text-xs font-bold text-[#2F4534] shadow-2xs">
              <Calendar className="w-3.5 h-3.5 text-[#1E7A30]" />
              <span>{yearMeta.title} &middot; {semesterTitle}</span>
            </div>
          )}
        </div>

        {/* ═══════════════════════════════════════════════════
             3. SUBJECT CARDS GRID (Multi-Color Pastel Wave Cards)
           ═══════════════════════════════════════════════════ */}
        {isLoading ? (
          <div className="flex justify-center items-center py-20">
            <Spinner size="lg" />
          </div>
        ) : error ? (
          <div className="bg-red-50 border border-red-200 rounded-2xl p-8 text-center text-red-600">
            <AlertCircle className="w-10 h-10 mx-auto mb-2 opacity-80" />
            <p className="font-semibold">Failed to load notes</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {visibleSubjects.map((subject, idx) => (
              <SemesterSubjectTile
                key={subject.id}
                subject={subject}
                index={idx}
                canDelete={canDeleteItem(subject)}
                onOpen={(s) => setSelectedSubjectId(s.id)}
                onDelete={(s) =>
                  setConfirmDelete({
                    type: "subject",
                    id: s.id,
                    className: activeClassName,
                    name: s.name,
                  })
                }
              />
            ))}

            {isStaff && (
              <button
                type="button"
                onClick={() => openCreateModal(activeClassName)}
                className="min-h-[102px] p-4 border-2 border-dashed border-[#C7D7C2] bg-[#FAFDF8]/80 hover:bg-[#EFF8E8] hover:border-[#248D37] rounded-2xl flex flex-col items-center justify-center gap-1.5 text-[#196D29] transition-all cursor-pointer"
              >
                <span className="w-7 h-7 rounded-full border-2 border-[#248D37]/50 bg-white flex items-center justify-center shadow-2xs">
                  <Plus className="w-4 h-4 stroke-[2.4] text-[#196D29]" />
                </span>
                <span className="text-[13px] font-extrabold">Add Subject</span>
              </button>
            )}

            {!isStaff && visibleSubjects.length === 0 && (
              <div className="col-span-full py-12 text-center bg-white/85 border border-dashed border-[#D3E1C7] rounded-2xl">
                <FolderOpen className="w-9 h-9 mx-auto mb-2 text-[#9EB3A2]" />
                <p className="text-sm font-bold text-[#495C4E]">
                  {searchQuery
                    ? `No subjects matched "${searchQuery}" in ${activeClassLabel}`
                    : `No subjects uploaded for ${activeClassLabel} in ${semesterTitle} yet`}
                </p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* ═══════════════════════════════════════════════════
           SUBJECT DETAIL MODAL (Units & Files)
         ═══════════════════════════════════════════════════ */}
      <Modal
        open={!!activeSubjectModalObj}
        onClose={() => setSelectedSubjectId(null)}
        hideHeader
        size="lg"
      >
        {activeSubjectModalObj && (
          <RedesignedSubjectCard
            subject={activeSubjectModalObj}
            className={activeSubjectModalObj.class_name}
            inModal
            onClose={() => setSelectedSubjectId(null)}
            subjectIndex={activeSubjectModalIndex}
            canDeleteItem={canDeleteItem}
            onDeleteSubject={setConfirmDelete}
            onDeleteUnit={setConfirmDelete}
            onDeleteFile={setConfirmDelete}
            onPreviewFile={setPreviewFile}
            onUploadToSubject={
              isStaff
                ? (s) => openUploadModal(s.class_name, s.id)
                : null
            }
          />
        )}
      </Modal>

      {/* Create Subject Modal */}
      <CreateSubjectModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        targetClasses={yearClasses}
        onSuccess={() => queryClient.invalidateQueries({ queryKey: ["notes-all"] })}
        toast={toast}
        initialClass={createPresetClass}
        initialSemester={activeSemester}
        yearLabel={yearMeta.title}
        hasMultipleSections={yearMeta.classes.length > 1}
      />

      {/* Upload Modal */}
      <UploadModal
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
        targetClasses={yearClasses}
        existingSubjects={allSubjects}
        onSuccess={() => queryClient.invalidateQueries({ queryKey: ["notes-all"] })}
        toast={toast}
        initialClass={uploadPreset.className}
        initialSemester={uploadPreset.semester}
        initialSubjectId={uploadPreset.subjectId}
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
