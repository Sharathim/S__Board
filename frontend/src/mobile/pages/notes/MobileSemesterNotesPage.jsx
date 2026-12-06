import { useState, useMemo, useEffect } from "react";
import { useParams, useNavigate, Navigate } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  FileText, Search, X, ChevronRight, LayoutGrid, GraduationCap,
  Plus, FolderOpen, Folder, Trash2, AlertCircle, Eye, Download,
  Clock, BookOpen, Loader2, Users, Layers, Calendar, ArrowLeftRight
} from "lucide-react";
import { getAllNotes, deleteFile, deleteSubject, deleteUnit } from "../../../api/notes";
import { useAuth } from "../../../context/AuthContext";
import BottomSheet from "../../layout/BottomSheet";
import MobileFAB from "../../components/MobileFAB";
import {
  STUDY_YEARS,
  getSubjectTheme,
  getFileTypeDetails,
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

function sortUnitsNaturally(units = []) {
  return [...units].sort((a, b) =>
    (a.name || "").localeCompare(b.name || "", undefined, { numeric: true, sensitivity: "base" })
  );
}

function MobileSubjectTile({ subject, index, canDelete, onOpen, onDelete }) {
  const theme = getSubjectTheme(subject.name, index);
  const Icon = theme.Icon;
  const sortedUnits = useMemo(() => sortUnitsNaturally(subject.units || []), [subject.units]);
  const totalFiles = sortedUnits.reduce((acc, u) => acc + (u.files?.length || 0), 0);
  const visibleUnits = sortedUnits.slice(0, 3);
  const extraCount = Math.max(0, sortedUnits.length - 3);

  return (
    <div
      onClick={() => onOpen(subject, sortedUnits[0]?.name || "Unit 1")}
      className="mobile-tappable relative overflow-hidden bg-white border border-[#EAE5D7] rounded-2xl p-3.5 shadow-[0_6px_16px_-10px_rgba(25,45,25,0.12)] active:scale-[0.985] transition-all flex flex-col gap-2.5 cursor-pointer"
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <div className={`w-10 h-10 rounded-xl ${theme.iconBg} ${theme.iconColor} flex items-center justify-center shrink-0`}>
            <Icon className="w-5 h-5 stroke-[1.9]" />
          </div>

          <div className="min-w-0 flex-1">
            <h3 className="text-[14px] font-extrabold text-[#142318] truncate">
              {subject.name}
            </h3>
            <p className="text-[11px] font-semibold text-[#5E6F63] mt-0.5 truncate">
              {sortedUnits.length} {sortedUnits.length === 1 ? "Unit" : "Units"} · {totalFiles} {totalFiles === 1 ? "File" : "Files"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {canDelete && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onDelete(subject);
              }}
              className="w-7 h-7 rounded-full flex items-center justify-center text-slate-300 hover:text-red-500 hover:bg-red-50 transition-colors"
              title="Delete Subject"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
          <span className="w-7 h-7 rounded-full flex items-center justify-center text-[#5E6F63]">
            <ChevronRight className="w-4 h-4" />
          </span>
        </div>
      </div>

      {/* Interactive Unit Chips */}
      <div className="flex items-center gap-1.5 flex-wrap">
        {visibleUnits.length > 0 ? (
          <>
            {visibleUnits.map((unit) => (
              <button
                key={unit.id}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onOpen(subject, unit.name);
                }}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#F4FAF2] border border-[#DCECD5] text-[#1D5E29] text-[10.5px] font-bold"
              >
                <Folder className="w-2.5 h-2.5 shrink-0" />
                <span>{unit.name}</span>
              </button>
            ))}
            {extraCount > 0 && (
              <span className="px-2 py-0.5 rounded-lg bg-[#E4F4DF] text-[#176426] text-[10.5px] font-extrabold">
                +{extraCount}
              </span>
            )}
          </>
        ) : (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#FAF8F2] border border-[#EAE5D7] text-[#839487] text-[10.5px] font-semibold">
            <FolderOpen className="w-2.5 h-2.5 shrink-0" />
            No units yet
          </span>
        )}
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

  const [activeTab, setActiveTab] = useState("subjects"); // subjects | units | files
  const [selectedSection, setSelectedSection] = useState("");
  const [sortBy, setSortBy] = useState("name"); // name | files | units | recent
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSubjectState, setSelectedSubjectState] = useState(null); // { id, unitName }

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

  const activeClassSubjectsRaw = useMemo(() => {
    if (!activeClassName) return [];
    const clsObj = classes.find(c => c.class_name === activeClassName);
    return (clsObj?.subjects || []).filter(
      s => Number(s.semester || 1) === activeSemester
    );
  }, [classes, activeClassName, activeSemester]);

  const heroMetrics = useMemo(() => {
    let totalFiles = 0;
    const contributors = new Set();

    activeClassSubjectsRaw.forEach((subj) => {
      if (subj.created_by?.name) contributors.add(subj.created_by.name);
      (subj.units || []).forEach((unit) => {
        (unit.files || []).forEach((file) => {
          totalFiles += 1;
          if (file.uploaded_by?.name) contributors.add(file.uploaded_by.name);
        });
      });
    });

    return {
      subjectsCount: activeClassSubjectsRaw.length,
      filesCount: totalFiles,
      contributorsCount: contributors.size,
    };
  }, [activeClassSubjectsRaw]);

  const visibleSubjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = !q
      ? activeClassSubjectsRaw
      : activeClassSubjectsRaw.filter(s =>
          s.name.toLowerCase().includes(q) ||
          (s.created_by?.name || "").toLowerCase().includes(q) ||
          s.units.some(u => u.name.toLowerCase().includes(q)) ||
          s.units.some(u => u.files.some(f => f.file_name.toLowerCase().includes(q)))
        );

    const getFileCount = (s) => (s.units || []).reduce((acc, u) => acc + (u.files?.length || 0), 0);
    const getLatestTs = (s) => {
      let maxTs = new Date(s.created_at || 0).getTime();
      (s.units || []).forEach((u) => {
        (u.files || []).forEach((f) => {
          const ts = new Date(f.created_at || 0).getTime();
          if (ts > maxTs) maxTs = ts;
        });
      });
      return maxTs;
    };

    return [...filtered].sort((a, b) => {
      if (sortBy === "files") return getFileCount(b) - getFileCount(a) || a.name.localeCompare(b.name);
      if (sortBy === "units") return (b.units?.length || 0) - (a.units?.length || 0) || a.name.localeCompare(b.name);
      if (sortBy === "recent") return getLatestTs(b) - getLatestTs(a);
      return (a.name || "").localeCompare(b.name || "");
    });
  }, [activeClassSubjectsRaw, searchQuery, sortBy]);

  const classFiles = useMemo(() => {
    const items = [];
    visibleSubjects.forEach(subj => {
      (subj.units || []).forEach(unit => {
        (unit.files || []).forEach(file => {
          items.push({
            ...file,
            className: activeClassName,
            subjectId: subj.id,
            subjectName: subj.name,
            unitId: unit.id,
            unitName: unit.name,
          });
        });
      });
    });
    return items.sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0));
  }, [visibleSubjects, activeClassName]);

  const activeSubjectSheetObj = useMemo(() => {
    if (!selectedSubjectState?.id) return null;
    return allSubjects.find(s => s.id === selectedSubjectState.id) || null;
  }, [allSubjects, selectedSubjectState]);

  if (!yearMeta || (isStudent && studentLevel && yearLevel !== studentLevel)) {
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
        if (selectedSubjectState?.id === id) setSelectedSubjectState(null);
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

      {/* ── Breadcrumb & Title Header ── */}
      <header className="space-y-2.5">
        <div className="flex items-center gap-1 text-[11px] overflow-x-auto mobile-hide-scrollbar">
          <button
            type="button"
            onClick={() => navigate("/notes")}
            className="text-[#5C6D60] font-semibold shrink-0"
          >
            Notes &amp; Docs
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
            className="text-[#197229] font-extrabold shrink-0"
          >
            {semesterTitle}
          </button>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate("/notes")}
            className="w-10 h-10 rounded-xl bg-[#E3F5DE] border border-[#C5E4BC] flex items-center justify-center text-[#197229] shrink-0"
            title="Back to Study Library"
          >
            <BookOpen className="w-5 h-5 stroke-[2]" />
          </button>
          <div className="min-w-0">
            <h1 className="text-[19px] font-extrabold text-[#142318] tracking-tight leading-tight truncate">
              {yearMeta.title} &ndash; {semesterTitle}
            </h1>
            <p className="text-[11px] text-[#5E6F63] font-medium mt-0.5 truncate">
              Class-wise study materials for {levelShort} {yearMeta.title}.
            </p>
          </div>
        </div>

        {/* Search Pill */}
        <div className="relative flex items-center">
          <Search className="w-4 h-4 absolute left-3.5 text-[#7A8B7E] pointer-events-none" />
          <input
            type="text"
            placeholder="Search subjects, units or files..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full h-10 pl-9.5 pr-9 text-xs font-medium rounded-full border border-[#E7DEC9] bg-white text-[#142318] placeholder:text-[#88988B] shadow-[0_4px_14px_-6px_rgba(85,60,20,0.16)] focus:outline-none focus:ring-2 focus:ring-[#248D37]/20 focus:border-[#248D37] transition-all"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="absolute right-3 p-1 text-[#7A8B7E]"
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

      {/* ── Compact Botanical Hero Semester Banner ── */}
      <section
        className="relative overflow-hidden rounded-2xl border border-[#CBE6C2] p-3.5 shadow-[0_8px_22px_-12px_rgba(30,95,40,0.2)] space-y-3"
        style={{
          background: "linear-gradient(115deg, #F5FBF3 0%, #E7F6E2 54%, #D4EFC8 100%)",
        }}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-xl bg-white/85 border border-[#C6E4BC] flex items-center justify-center text-[#197229] shrink-0">
              <Calendar className="w-5 h-5 stroke-[1.9]" />
            </div>
            <div className="min-w-0">
              <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider text-white bg-[#196D29]">
                {activeClassLabel}
              </span>
              <h2 className="text-[17px] font-black text-[#112416] leading-tight mt-0.5 truncate">
                {semesterTitle}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigate(`/notes/${yearMeta.key}/${activeSemester === 1 ? 2 : 1}`, { replace: true })}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10.5px] font-bold text-[#1D632B] bg-white/85 border border-[#C7E2BE] shrink-0"
          >
            <ArrowLeftRight className="w-3 h-3" />
            <span>{activeSemester === 1 ? "Even" : "Odd"}</span>
          </button>
        </div>

        <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[#C6DFC0]">
          <div className="flex items-center gap-1.5">
            <Layers className="w-4 h-4 text-[#197229] shrink-0" />
            <div>
              <p className="text-sm font-black text-[#122617] leading-none">{heroMetrics.subjectsCount}</p>
              <p className="text-[10px] font-semibold text-[#546B59]">Subjects</p>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <FileText className="w-4 h-4 text-[#197229] shrink-0" />
            <div>
              <p className="text-sm font-black text-[#122617] leading-none">{heroMetrics.filesCount}</p>
              <p className="text-[10px] font-semibold text-[#546B59]">Files</p>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <Users className="w-4 h-4 text-[#197229] shrink-0" />
            <div>
              <p className="text-sm font-black text-[#122617] leading-none">{heroMetrics.contributorsCount}</p>
              <p className="text-[10px] font-semibold text-[#546B59]">Faculty</p>
            </div>
          </div>
        </div>
      </section>

      {/* ── Segmented Tabs (Subjects | Units | All Files) + Compact Sort ── */}
      <div className="space-y-2">
        <div className="flex items-center p-1 bg-white border border-[#E5DEC9] rounded-full shadow-2xs gap-1">
          {[
            { id: "subjects", label: "Subjects", Icon: LayoutGrid },
            { id: "units", label: "Units", Icon: GraduationCap },
            { id: "files", label: "All Files", Icon: FileText },
          ].map(tab => {
            const active = activeTab === tab.id;
            const TabIcon = tab.Icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 inline-flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-full text-xs font-extrabold transition-all ${
                  active
                    ? "bg-gradient-to-b from-[#237D34] to-[#145B21] text-white shadow-xs"
                    : "text-[#3D5042]"
                }`}
              >
                <TabIcon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-between gap-2">
          <p className="text-[11px] font-bold text-[#5E6F63]">
            Showing {visibleSubjects.length} {visibleSubjects.length === 1 ? "subject" : "subjects"} in {activeClassLabel}
          </p>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Sort subjects"
            className="bg-white border border-[#E5DEC9] rounded-full px-3 py-1 text-[11px] font-extrabold text-[#142318] focus:outline-none"
          >
            <option value="name">Sort: Name</option>
            <option value="files">Sort: Most Files</option>
            <option value="units">Sort: Most Units</option>
            <option value="recent">Sort: Recent</option>
          </select>
        </div>
      </div>

      {/* ── Main Content for Active Class Section ── */}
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
        <div className="space-y-4">
          {/* Subjects Tab */}
          {activeTab === "subjects" && (
            <div className="space-y-2.5">
              {visibleSubjects.map((subject, idx) => (
                <MobileSubjectTile
                  key={subject.id}
                  subject={subject}
                  index={idx}
                  canDelete={canDeleteItem(subject)}
                  onOpen={(s, unitName) =>
                    setSelectedSubjectState({ id: s.id, unitName: unitName || "Unit 1" })
                  }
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
                  className="mobile-tappable w-full border-2 border-dashed border-[#B7D7AA] bg-[#FAFDF7]/85 rounded-2xl p-3.5 flex items-center justify-center gap-2 text-[#196D29]"
                >
                  <span className="w-6 h-6 rounded-full border border-[#248D37]/40 bg-white flex items-center justify-center">
                    <Plus className="w-3.5 h-3.5" />
                  </span>
                  <span className="text-xs font-extrabold">Add Subject</span>
                </button>
              )}

              {!isStaff && visibleSubjects.length === 0 && (
                <div className="py-8 text-center bg-white/85 border border-dashed border-[#D3E1C7] rounded-2xl">
                  <p className="text-xs font-semibold text-[#647769]">
                    No subjects in {activeClassLabel} yet
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Units Tab */}
          {activeTab === "units" && (
            visibleSubjects.length === 0 ? (
              <div className="py-8 text-center bg-white/85 border border-dashed border-[#D3E1C7] rounded-2xl">
                <p className="text-xs font-semibold text-[#647769]">
                  No subjects in {activeClassLabel} yet
                </p>
              </div>
            ) : (
              <div>
                {visibleSubjects.map(subject => (
                  <MobileSubjectCard
                    key={subject.id}
                    subject={subject}
                    className={activeClassName}
                    canDeleteItem={canDeleteItem}
                    onDeleteSubject={setConfirmDelete}
                    onDeleteUnit={setConfirmDelete}
                    onDeleteFile={setConfirmDelete}
                    onPreviewFile={setPreviewFile}
                    onUploadToSubject={isStaff ? (s) => openUploadSheet(activeClassName, s.id) : null}
                  />
                ))}
              </div>
            )
          )}

          {/* All Files Tab */}
          {activeTab === "files" && (
            classFiles.length === 0 ? (
              <div className="py-8 text-center bg-white/85 border border-dashed border-[#D3E1C7] rounded-2xl">
                <p className="text-xs font-semibold text-[#647769]">
                  No files uploaded in {activeClassLabel} yet
                </p>
              </div>
            ) : (
              <div className="bg-white border border-[#E5DEC9] rounded-2xl divide-y divide-[#EEF4E7] overflow-hidden">
                {classFiles.map(file => {
                  const fd = getFileTypeDetails(file.file_type);
                  const FIcon = fd.icon;
                  return (
                    <div key={file.id} className="px-3.5 py-3 flex items-center justify-between gap-2.5">
                      <div className="flex items-center gap-2.5 min-w-0 flex-1">
                        <div className="w-8 h-8 rounded-xl bg-[#EBF7DC] text-[#196D29] flex items-center justify-center shrink-0">
                          <FIcon className="w-4 h-4" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-extrabold text-[#142318] truncate">{file.file_name}</p>
                          <p className="text-[10.5px] font-semibold text-[#5E6F63] truncate">
                            {file.subjectName} · {file.unitName} · {fd.label}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => setPreviewFile(file)}
                          className="w-8 h-8 rounded-lg flex items-center justify-center text-[#5E6F63]"
                          title="Preview"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        <a
                          href={file.file_url}
                          download
                          target="_blank"
                          rel="noreferrer"
                          className="w-8 h-8 rounded-lg flex items-center justify-center text-[#5E6F63]"
                          title="Download"
                        >
                          <Download className="w-3.5 h-3.5" />
                        </a>
                        {canDeleteItem(file) && (
                          <button
                            type="button"
                            onClick={() =>
                              setConfirmDelete({
                                type: "file",
                                id: file.id,
                                className: activeClassName,
                                subjectId: file.subjectId,
                                unitId: file.unitId,
                                name: file.file_name,
                              })
                            }
                            className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-red-500"
                            title="Delete"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )
          )}

          {/* Recent Files */}
          {activeTab === "subjects" && classFiles.length > 0 && (
            <section className="space-y-2 pt-1">
              <div className="flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-[#196D29]" />
                <h2 className="text-xs font-extrabold text-[#142318] uppercase tracking-wider">
                  Recent Files &middot; {activeClassLabel}
                </h2>
              </div>
              <div className="bg-white border border-[#E5DEC9] rounded-2xl divide-y divide-[#EEF4E7] overflow-hidden">
                {classFiles.slice(0, 5).map(file => (
                  <div key={`${activeClassName}-${file.id}`} className="px-3.5 py-2.5 flex items-center justify-between gap-2.5">
                    <div className="flex items-center gap-2.5 min-w-0 flex-1">
                      <div className="w-8 h-8 rounded-xl bg-[#EBF7DC] text-[#196D29] flex items-center justify-center shrink-0">
                        <BookOpen className="w-3.5 h-3.5" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-extrabold text-[#142318] truncate">{file.file_name}</p>
                        <p className="text-[10px] font-semibold text-[#5E6F63] truncate">
                          {file.subjectName} · {file.unitName}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => setPreviewFile(file)}
                        className="w-7 h-7 rounded-lg flex items-center justify-center text-[#5E6F63]"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                      <a
                        href={file.file_url}
                        download
                        target="_blank"
                        rel="noreferrer"
                        className="w-7 h-7 rounded-lg flex items-center justify-center text-[#5E6F63]"
                      >
                        <Download className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </section>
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
        onClose={() => setSelectedSubjectState(null)}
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
              initialUnitName={selectedSubjectState?.unitName || "Unit 1"}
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
