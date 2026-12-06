import { useState, useMemo, useEffect } from "react";
import { useParams, useNavigate, Navigate } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  FileText, Search, X, ChevronRight, Plus, FolderOpen,
  Trash2, AlertCircle, Loader2, Users, ArrowLeftRight, Home
} from "lucide-react";
import { getAllNotes, deleteFile, deleteSubject, deleteUnit } from "../../../api/notes";
import { useAuth } from "../../../context/AuthContext";
import BottomSheet from "../../layout/BottomSheet";
import MobileFAB from "../../components/MobileFAB";
import {
  STUDY_YEARS,
  getSubjectTheme,
  getStudentLevel,
  resolveYearClassesForUser,
} from "../../../pages/notes/notesMeta";
import {
  useMobileToast,
  MobileToastStack,
  CreateSubjectSheet,
  UploadSheet,
  MobileSubjectCard,
  FilePreviewSheet,
} from "./MobileNotesShared";

function MobileSubjectTile({ subject, index, canDelete, onOpen, onDelete }) {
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
      className="mobile-tappable group relative overflow-hidden bg-white border border-[#EAE5D7] rounded-2xl px-3.5 py-3.5 shadow-[0_6px_16px_-10px_rgba(25,45,25,0.12)] active:scale-[0.985] transition-all flex items-center justify-between gap-3 cursor-pointer"
    >
      {/* Pastel Curved Wave Along Bottom-Right */}
      <svg
        viewBox="0 0 220 46"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="pointer-events-none select-none absolute bottom-0 right-0 w-[72%] h-9 opacity-70"
      >
        <path
          d="M0,46 C55,44 92,18 148,22 C182,24 202,8 220,0 L220,46 Z"
          fill={theme.waveColor}
        />
      </svg>

      <div className="relative z-10 flex items-center gap-3 min-w-0 flex-1">
        <div className={`w-10 h-10 rounded-xl ${theme.iconBg} ${theme.iconColor} flex items-center justify-center shrink-0`}>
          <Icon className="w-5 h-5 stroke-[2]" />
        </div>

        <div className="min-w-0 flex-1">
          <h3 className="text-[14.5px] font-extrabold text-[#142318] leading-snug line-clamp-2">
            {subject.name}
          </h3>
          <p className="text-[11.5px] font-semibold text-[#5E6F63] mt-0.5 truncate">
            {unitCount} {unitCount === 1 ? "Unit" : "Units"} &bull; {totalFiles} {totalFiles === 1 ? "File" : "Files"}
          </p>
        </div>
      </div>

      <div className="relative z-10 flex items-center gap-1 shrink-0">
        {canDelete && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onDelete(subject);
            }}
            className="w-7 h-7 rounded-full flex items-center justify-center text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors"
            title="Delete Subject"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        )}
        <span className="w-7 h-7 rounded-full border border-[#E2E7DF] bg-white/90 flex items-center justify-center text-[#5E6F63]">
          <ChevronRight className="w-3.5 h-3.5" />
        </span>
      </div>
    </div>
  );
}

export default function MobileSemesterNotesPage() {
  const { yearKey, semester: semParam } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const toast = useMobileToast();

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

  const isStaff = user?.role === "FACULTY" || user?.role === "HOD";
  const isHOD = user?.role === "HOD";
  const isStudent = user?.role === "STUDENT";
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

  const activeSubjectSheetObj = useMemo(() => {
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
      toast.add("Deleted successfully");
      queryClient.invalidateQueries({ queryKey: ["notes-all"] });
    } catch (err) {
      toast.add(err.response?.data?.error || "Delete failed", "error");
    } finally {
      setDeleting(false);
      setConfirmDelete(null);
    }
  };

  const openUploadSheet = (presetClass = "", presetSubjectId = "") => {
    setUploadPreset({
      className: presetClass || activeClassName,
      semester: activeSemester,
      subjectId: presetSubjectId,
    });
    setUploadOpen(true);
  };

  const openCreateSheet = (presetClass = "") => {
    setCreatePresetClass(presetClass || activeClassName);
    setCreateOpen(true);
  };

  const semesterTitle = activeSemester === 1 ? "Odd Semester" : "Even Semester";
  const levelShort = yearMeta.level === "Undergraduate" ? "UG" : "PG";

  return (
    <div
      className="mobile-fade-in -mx-4 -mt-4 px-4 pt-3 pb-28 min-h-full space-y-3.5 font-['Plus_Jakarta_Sans','Inter',sans-serif]"
      style={{
        background: "linear-gradient(180deg, #FBF8EF 0%, #F7F3E7 100%)",
      }}
    >
      <MobileToastStack toasts={toast.toasts} />

      {/* ── Header & Search ── */}
      <header className="space-y-2.5">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate("/notes")}
            className="w-10 h-10 rounded-full bg-[#DCF5D0] border border-[#C0E8B0] flex items-center justify-center text-[#1B842D] shrink-0"
            title="Back to Study Library"
          >
            <FileText className="w-5 h-5 stroke-[2]" />
          </button>
          <div className="min-w-0">
            <h1 className="text-[19px] font-extrabold text-[#142318] tracking-tight leading-tight truncate">
              Notes &amp; Docs
            </h1>
            <p className="text-[11px] text-[#5E6F63] font-medium mt-0.5 truncate">
              Organized by year, semester, and subject.
            </p>
          </div>
        </div>

        {/* Breadcrumb */}
        <div className="flex items-center gap-1.5 text-[11px] overflow-x-auto mobile-hide-scrollbar">
          <button
            type="button"
            onClick={() => navigate("/notes")}
            className="text-[#5C6D60] shrink-0"
            aria-label="Notes & Docs Home"
          >
            <Home className="w-3.5 h-3.5" />
          </button>
          <ChevronRight className="w-3 h-3 text-[#9FAE9F] shrink-0" />
          <button
            type="button"
            onClick={() => navigate("/notes")}
            className="text-[#5C6D60] font-semibold shrink-0"
          >
            {levelShort}
          </button>
          <ChevronRight className="w-3 h-3 text-[#9FAE9F] shrink-0" />
          <span className="text-[#455849] font-semibold shrink-0">{yearMeta.title}</span>
          <ChevronRight className="w-3 h-3 text-[#9FAE9F] shrink-0" />
          <button
            type="button"
            onClick={() => navigate(`/notes/${yearMeta.key}/${activeSemester === 1 ? 2 : 1}`, { replace: true })}
            className="px-2 py-0.5 rounded-full bg-[#DCF5D0] text-[#156925] font-extrabold shrink-0"
          >
            {semesterTitle}
          </button>
        </div>

        {/* Search Pill */}
        <div className="relative flex items-center">
          <Search className="w-4 h-4 absolute left-3.5 text-[#7A8B7E] pointer-events-none" />
          <input
            type="text"
            placeholder="Search subjects, units or files..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full h-10 pl-10 pr-9 text-xs font-medium rounded-full border border-[#E7DEC9] bg-white text-[#142318] placeholder:text-[#88988B] shadow-[0_4px_14px_-6px_rgba(85,60,20,0.16)] focus:outline-none focus:ring-2 focus:ring-[#248D37]/20 focus:border-[#248D37] transition-all"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="absolute right-3 p-1 text-[#7A8B7E]"
              aria-label="Clear search"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </header>

      {/* ── Class A / Class B Capsule Switcher ── */}
      {yearClasses.length > 0 && (
        <div className="flex items-center p-1 bg-white border border-[#E5DEC9] rounded-full shadow-2xs gap-1">
          {yearClasses.map((cn) => {
            const active = cn === activeClassName;
            const classLetter = cn.slice(-1);
            return (
              <button
                key={cn}
                type="button"
                onClick={() => setSelectedSection(cn)}
                className={`flex-1 inline-flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-full text-xs transition-all ${
                  active
                    ? "bg-gradient-to-b from-[#237D34] to-[#145B21] text-white font-extrabold shadow-xs"
                    : "text-[#223426] font-bold"
                }`}
              >
                <Users className={`w-3.5 h-3.5 ${active ? "text-[#C5F2BB]" : "text-[#4D6352]"}`} />
                <span>Class {classLetter}</span>
                <span className={`text-[10.5px] font-semibold ${active ? "text-[#DCF8D5]" : "text-[#6B7E70]"}`}>
                  {cn.replace("_", " ")}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* ── Semester Hub Hero Banner ── */}
      <section
        className="relative overflow-hidden rounded-2xl border border-[#2C6444]/25 p-4 shadow-[0_10px_24px_-12px_rgba(20,62,38,0.34)]"
        style={{
          background: "linear-gradient(120deg, #133E28 0%, #1D5738 58%, #2E6F49 100%)",
        }}
      >
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-white/15 text-white border border-white/25">
              <span className="w-1.5 h-1.5 rounded-full bg-[#8DF07D]" />
              Semester Hub
            </span>
            {activeClassLabel && (
              <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-[#DCF5D0] text-[#144623]">
                {activeClassLabel}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => navigate(`/notes/${yearMeta.key}/${activeSemester === 1 ? 2 : 1}`, { replace: true })}
            className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10.5px] font-bold text-white bg-white/15 border border-white/25 shrink-0"
          >
            <ArrowLeftRight className="w-3 h-3" />
            <span>{activeSemester === 1 ? "Even Sem" : "Odd Sem"}</span>
          </button>
        </div>

        <h2 className="text-[19px] font-black text-white leading-tight">
          {yearMeta.title} &ndash; {semesterTitle}
        </h2>
        <p className="text-[11.5px] text-white/85 font-medium mt-0.5">
          All subjects, units, and study materials in one place.
        </p>
      </section>

      {/* ── Subject Cards List ── */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-3">
          <Loader2 className="w-7 h-7 text-[#248D37] animate-spin" />
          <p className="text-xs text-[#647769] font-semibold">Loading semester materials...</p>
        </div>
      ) : error ? (
        <div className="bg-white border border-[#E7DEC9] rounded-3xl p-6 text-center">
          <AlertCircle className="w-8 h-8 mx-auto mb-2 text-red-500 opacity-80" />
          <p className="text-xs font-bold text-slate-700">Failed to load notes</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {visibleSubjects.map((subject, idx) => (
            <MobileSubjectTile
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
              onClick={() => openCreateSheet(activeClassName)}
              className="mobile-tappable w-full border-2 border-dashed border-[#C7D7C2] bg-[#FAFDF8]/85 rounded-2xl p-3.5 flex items-center justify-center gap-2 text-[#196D29] min-h-[76px]"
            >
              <span className="w-6 h-6 rounded-full border border-[#248D37]/40 bg-white flex items-center justify-center">
                <Plus className="w-3.5 h-3.5" />
              </span>
              <span className="text-xs font-extrabold">Add Subject</span>
            </button>
          )}

          {!isStaff && visibleSubjects.length === 0 && (
            <div className="col-span-full py-8 text-center bg-white/85 border border-dashed border-[#D3E1C7] rounded-2xl">
              <FolderOpen className="w-8 h-8 mx-auto mb-1.5 text-[#9EB3A2]" />
              <p className="text-xs font-semibold text-[#647769]">
                {searchQuery
                  ? `No subjects matched "${searchQuery}" in ${activeClassLabel}`
                  : `No subjects in ${activeClassLabel} yet`}
              </p>
            </div>
          )}
        </div>
      )}

      {/* Emerald FAB for Staff Upload */}
      {isStaff && (
        <MobileFAB
          variant="emerald"
          label="Upload Notes"
          onClick={() => openUploadSheet(activeClassName)}
        />
      )}

      {/* Subject Units & Files BottomSheet */}
      <BottomSheet
        open={!!activeSubjectSheetObj}
        onClose={() => setSelectedSubjectId(null)}
        title={
          activeSubjectSheetObj
            ? `${activeSubjectSheetObj.name} — ${activeSubjectSheetObj.class_name.replace("_", " ")}`
            : ""
        }
      >
        {activeSubjectSheetObj && (
          <div className="pb-6">
            <MobileSubjectCard
              subject={activeSubjectSheetObj}
              className={activeSubjectSheetObj.class_name}
              canDeleteItem={canDeleteItem}
              onDeleteSubject={setConfirmDelete}
              onDeleteUnit={setConfirmDelete}
              onDeleteFile={setConfirmDelete}
              onPreviewFile={setPreviewFile}
              onUploadToSubject={
                isStaff
                  ? (s) => openUploadSheet(s.class_name, s.id)
                  : null
              }
            />
          </div>
        )}
      </BottomSheet>

      {/* Create Subject Sheet */}
      <CreateSubjectSheet
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        targetClasses={yearClasses}
        onSuccess={() => queryClient.invalidateQueries({ queryKey: ["notes-all"] })}
        toast={toast}
        initialClass={createPresetClass}
        initialSemester={activeSemester}
      />

      {/* Upload Sheet */}
      <UploadSheet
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

      {/* File Preview Sheet */}
      <FilePreviewSheet file={previewFile} onClose={() => setPreviewFile(null)} />

      {/* Delete Confirm Sheet */}
      {confirmDelete && (
        <BottomSheet open={!!confirmDelete} onClose={() => setConfirmDelete(null)} title={`Delete ${confirmDelete.type}?`}>
          <div className="space-y-4 py-2 pb-6">
            <div className="p-3.5 bg-red-50 border border-red-100 rounded-2xl">
              <p className="text-xs font-bold text-slate-800">
                Are you sure you want to delete <strong>"{confirmDelete.name}"</strong>?
              </p>
              <p className="text-[10px] text-red-500 font-semibold mt-1">This action cannot be undone.</p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setConfirmDelete(null)}
                disabled={deleting}
                className="flex-1 py-3 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 bg-white disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={deleting}
                className="flex-1 py-3 rounded-xl bg-red-500 text-white text-xs font-extrabold flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {deleting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                {deleting ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </BottomSheet>
      )}
    </div>
  );
}
