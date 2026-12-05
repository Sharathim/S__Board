import { useState, useMemo } from "react";
import { useParams, useNavigate, Navigate } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  FileText, Search, X, Home, ChevronRight, LayoutGrid,
  GraduationCap, Plus, FolderOpen, Trash2, AlertCircle,
  Eye, Download, Clock, BookOpen, Loader2, Users
} from "lucide-react";
import { getAllNotes, deleteFile, deleteSubject, deleteUnit } from "../../../api/notes";
import { useAuth } from "../../../context/AuthContext";
import BottomSheet from "../../layout/BottomSheet";
import MobileFAB from "../../components/MobileFAB";
import {
  STUDY_YEARS,
  getSubjectTheme,
  getFileTypeDetails,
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
  const units = subject.units || [];
  const totalFiles = units.reduce((acc, u) => acc + (u.files?.length || 0), 0);

  return (
    <div
      onClick={() => onOpen(subject)}
      className="mobile-tappable relative overflow-hidden bg-white border border-[#E7E3D5] rounded-2xl p-3.5 shadow-[0_6px_16px_-10px_rgba(25,45,25,0.12)] active:scale-[0.985] transition-all flex items-center justify-between gap-3 cursor-pointer"
    >
      {/* Subtle Pastel Wave along bottom edge */}
      <svg
        viewBox="0 0 300 32"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="pointer-events-none select-none absolute bottom-0 inset-x-0 w-full h-[20px] opacity-80"
      >
        <path
          d="M0,20 C65,8 125,28 195,14 C245,4 275,18 300,10 L300,32 L0,32 Z"
          fill={theme.waveColor}
        />
      </svg>

      <div className="relative z-10 flex items-center gap-3 min-w-0 flex-1">
        <div className={`w-10 h-10 rounded-xl ${theme.iconBg} ${theme.iconColor} flex items-center justify-center shrink-0`}>
          <Icon className="w-5 h-5 stroke-[1.9]" />
        </div>

        <div className="min-w-0 flex-1">
          <h3 className="text-[13.5px] font-extrabold text-[#15241A] truncate">
            {subject.name}
          </h3>
          <p className="text-[11px] font-semibold text-[#5E6F63] mt-0.5 truncate">
            {units.length} {units.length === 1 ? "Unit" : "Units"} · {totalFiles} {totalFiles === 1 ? "File" : "Files"}
            {subject.created_by?.name ? ` · ${subject.created_by.name}` : ""}
          </p>
        </div>
      </div>

      <div className="relative z-10 flex items-center gap-1.5 shrink-0">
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
        <span className="w-7 h-7 rounded-full bg-white/95 border border-[#E4E7E1] flex items-center justify-center text-[#5E6F63]">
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

  const [activeTab, setActiveTab] = useState("subjects"); // subjects | units | files
  const [sectionFilter, setSectionFilter] = useState("ALL");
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

  const { data, isLoading, error } = useQuery({
    queryKey: ["notes-all"],
    queryFn: () => getAllNotes().then(r => r.data),
    staleTime: 30000,
  });

  const classes = data?.classes || [];
  const targetClasses = data?.target_classes || [];

  const yearClasses = useMemo(() => {
    if (!yearMeta) return [];
    if (isHOD || targetClasses.length === 0) return yearMeta.classes;
    const allowed = yearMeta.classes.filter(c => targetClasses.includes(c));
    return allowed.length > 0 ? allowed : yearMeta.classes;
  }, [yearMeta, isHOD, targetClasses]);

  const allSubjects = useMemo(
    () => classes.flatMap(c => c.subjects.map(s => ({ ...s, class_name: c.class_name }))),
    [classes]
  );

  const sectionGroups = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const visibleClassNames =
      sectionFilter !== "ALL" && yearClasses.includes(sectionFilter)
        ? [sectionFilter]
        : yearClasses;

    return visibleClassNames.map(cn => {
      const clsObj = classes.find(c => c.class_name === cn);
      const rawSubjects = (clsObj?.subjects || []).filter(
        s => Number(s.semester || 1) === activeSemester
      );

      const filteredSubjects = !q
        ? rawSubjects
        : rawSubjects.filter(s =>
            s.name.toLowerCase().includes(q) ||
            (s.created_by?.name || "").toLowerCase().includes(q) ||
            s.units.some(u => u.name.toLowerCase().includes(q)) ||
            s.units.some(u => u.files.some(f => f.file_name.toLowerCase().includes(q)))
          );

      const totalUnits = filteredSubjects.reduce((sum, s) => sum + (s.units?.length || 0), 0);
      const totalFiles = filteredSubjects.reduce(
        (sum, s) => sum + s.units.reduce((uSum, u) => uSum + (u.files?.length || 0), 0),
        0
      );

      return {
        className: cn,
        subjects: filteredSubjects,
        totalUnits,
        totalFiles,
      };
    });
  }, [classes, yearClasses, sectionFilter, activeSemester, searchQuery]);

  const recentFiles = useMemo(() => {
    const items = [];
    sectionGroups.forEach(group => {
      group.subjects.forEach(subj => {
        (subj.units || []).forEach(unit => {
          (unit.files || []).forEach(file => {
            items.push({
              ...file,
              className: group.className,
              subjectId: subj.id,
              subjectName: subj.name,
              unitId: unit.id,
              unitName: unit.name,
            });
          });
        });
      });
    });
    return items.sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0));
  }, [sectionGroups]);

  const activeSubjectSheetObj = useMemo(() => {
    if (!selectedSubjectId) return null;
    return allSubjects.find(s => s.id === selectedSubjectId) || null;
  }, [allSubjects, selectedSubjectId]);

  if (!yearMeta) {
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
      className: presetClass || (sectionFilter !== "ALL" ? sectionFilter : yearClasses[0] || ""),
      semester: activeSemester,
      subjectId: presetSubjectId,
    });
    setUploadOpen(true);
  };

  const openCreateSheet = (presetClass = "") => {
    setCreatePresetClass(presetClass || (sectionFilter !== "ALL" ? sectionFilter : yearClasses[0] || ""));
    setCreateOpen(true);
  };

  return (
    <div
      className="mobile-fade-in -mx-4 -mt-4 px-4 pt-3.5 pb-28 min-h-full space-y-3.5 font-['Plus_Jakarta_Sans','Inter',sans-serif]"
      style={{
        background: "linear-gradient(180deg, #FBF8EF 0%, #F7F3E7 100%)",
      }}
    >
      <MobileToastStack toasts={toast.toasts} />

      {/* ── Header + Breadcrumb Pill ── */}
      <header className="space-y-2.5">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate("/notes")}
            className="w-10 h-10 rounded-full bg-[#C3F1AA]/80 border border-[#9FE07D] flex items-center justify-center text-[#1B7A2C] shrink-0"
            title="Back to Study Library"
          >
            <FileText className="w-4.5 h-4.5 stroke-[2.1]" />
          </button>
          <div className="min-w-0">
            <h1 className="text-[20px] font-extrabold text-[#15241A] tracking-tight leading-none">
              Notes &amp; Docs
            </h1>
            <p className="text-[11px] text-[#5E6F63] font-medium mt-1 truncate">
              {yearMeta.level} · {yearMeta.title}
            </p>
          </div>
        </div>

        {/* Breadcrumb Pill */}
        <div className="flex items-center gap-1.5 bg-white/95 border border-[#E5DEC9] px-3 py-1.5 rounded-full shadow-2xs text-[11px] overflow-x-auto mobile-hide-scrollbar">
          <button
            type="button"
            onClick={() => navigate("/notes")}
            className="text-[#5E6F63] flex items-center shrink-0"
            title="Study Library"
          >
            <Home className="w-3.5 h-3.5" />
          </button>
          <ChevronRight className="w-3 h-3 text-[#A5B2A8] shrink-0" />
          <button
            type="button"
            onClick={() => navigate("/notes")}
            className="text-[#425448] font-semibold shrink-0"
          >
            {yearMeta.level === "Undergraduate" ? "UG" : "PG"}
          </button>
          <ChevronRight className="w-3 h-3 text-[#A5B2A8] shrink-0" />
          <span className="text-[#15241A] font-bold shrink-0">{yearMeta.title}</span>
          <ChevronRight className="w-3 h-3 text-[#A5B2A8] shrink-0" />
          <button
            type="button"
            onClick={() => navigate(`/notes/${yearMeta.key}/${activeSemester === 1 ? 2 : 1}`, { replace: true })}
            className="px-2.5 py-0.5 rounded-full bg-[#DCF4D3] text-[#156C24] font-extrabold shrink-0"
          >
            {activeSemester === 1 ? "Odd Semester" : "Even Semester"}
          </button>
        </div>

        {/* Search Pill */}
        <div className="relative flex items-center">
          <Search className="w-4 h-4 absolute left-4 text-[#7A8B7E] pointer-events-none" />
          <input
            type="text"
            placeholder="Search subjects, notes or files..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full h-10 pl-10 pr-9 text-xs font-medium rounded-full border border-[#E7DEC9] bg-white text-[#15241A] placeholder:text-[#88988B] shadow-[0_4px_14px_-6px_rgba(85,60,20,0.16)] focus:outline-none focus:ring-2 focus:ring-[#248D37]/20 focus:border-[#248D37] transition-all"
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

      {/* ── Segmented Tabs (Subjects | Units | All Files) & Section Pills ── */}
      <div className="space-y-2.5">
        <div className="flex items-center p-1 bg-white/95 border border-[#E5DEC9] rounded-full shadow-2xs gap-1">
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
                    ? "bg-gradient-to-b from-[#34B444] to-[#167A25] text-white shadow-xs"
                    : "text-[#425448]"
                }`}
              >
                <TabIcon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {yearClasses.length > 1 && (
          <div className="flex items-center gap-1.5 overflow-x-auto mobile-hide-scrollbar">
            <button
              type="button"
              onClick={() => setSectionFilter("ALL")}
              className={`px-3 py-1 rounded-full text-xs font-bold border shrink-0 ${
                sectionFilter === "ALL"
                  ? "bg-[#175123] text-white border-[#12401B]"
                  : "bg-white text-[#4A5B4E] border-[#E5DEC9]"
              }`}
            >
              All Sections
            </button>
            {yearClasses.map(cn => (
              <button
                key={cn}
                type="button"
                onClick={() => setSectionFilter(sectionFilter === cn ? "ALL" : cn)}
                className={`px-3 py-1 rounded-full text-xs font-bold border shrink-0 ${
                  sectionFilter === cn
                    ? "bg-[#175123] text-white border-[#12401B]"
                    : "bg-white text-[#4A5B4E] border-[#E5DEC9]"
                }`}
              >
                {cn.replace("_", " ")}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* ── Main Content Separated by Class Sections ── */}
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
        <div className="space-y-5">
          {sectionGroups.map(group => {
            const classLabel = group.className.replace("_", " ");
            const facultySet = Array.from(
              new Set(group.subjects.map(s => s.created_by?.name).filter(Boolean))
            );

            return (
              <section key={group.className} className="space-y-2.5">
                {/* Class Section Header */}
                <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-[#E5DEC9]">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-black uppercase tracking-wider text-white bg-gradient-to-r from-[#248D37] to-[#145E21] shrink-0">
                      {classLabel}
                    </span>
                    <span className="text-[11px] font-bold text-[#425448] truncate">
                      {group.subjects.length} {group.subjects.length === 1 ? "Subj" : "Subjs"} · {group.totalFiles} Files
                    </span>
                  </div>

                  {facultySet.length > 0 && (
                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#647769] bg-white/90 border border-[#E5DEC9] px-2 py-0.5 rounded-full max-w-[140px] truncate">
                      <Users className="w-2.5 h-2.5 text-[#248D37] shrink-0" />
                      <span className="truncate">{facultySet.join(", ")}</span>
                    </span>
                  )}
                </div>

                {/* Subjects Tab */}
                {activeTab === "subjects" && (
                  <div className="space-y-2.5">
                    {group.subjects.map((subject, idx) => (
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
                            className: group.className,
                            name: s.name,
                          })
                        }
                      />
                    ))}

                    {isStaff && (
                      <button
                        type="button"
                        onClick={() => openCreateSheet(group.className)}
                        className="mobile-tappable w-full border-2 border-dashed border-[#B7D7AA] bg-[#FAFDF7]/85 rounded-2xl p-3.5 flex items-center justify-center gap-2 text-[#1D632B]"
                      >
                        <span className="w-6 h-6 rounded-full border border-[#248D37]/40 bg-white flex items-center justify-center">
                          <Plus className="w-3.5 h-3.5" />
                        </span>
                        <span className="text-xs font-extrabold">Add Subject to {classLabel}</span>
                      </button>
                    )}

                    {!isStaff && group.subjects.length === 0 && (
                      <div className="py-6 text-center bg-white/85 border border-dashed border-[#D3E1C7] rounded-2xl">
                        <p className="text-xs font-semibold text-[#647769]">No subjects in {classLabel} yet</p>
                      </div>
                    )}
                  </div>
                )}

                {/* Units Tab */}
                {activeTab === "units" && (
                  group.subjects.length === 0 ? (
                    <div className="py-6 text-center bg-white/85 border border-dashed border-[#D3E1C7] rounded-2xl">
                      <p className="text-xs font-semibold text-[#647769]">No subjects in {classLabel} yet</p>
                    </div>
                  ) : (
                    <div>
                      {group.subjects.map(subject => (
                        <MobileSubjectCard
                          key={subject.id}
                          subject={subject}
                          className={group.className}
                          canDeleteItem={canDeleteItem}
                          onDeleteSubject={setConfirmDelete}
                          onDeleteUnit={setConfirmDelete}
                          onDeleteFile={setConfirmDelete}
                          onPreviewFile={setPreviewFile}
                          onUploadToSubject={isStaff ? (s) => openUploadSheet(group.className, s.id) : null}
                        />
                      ))}
                    </div>
                  )
                )}

                {/* All Files Tab */}
                {activeTab === "files" && (() => {
                  const classFiles = [];
                  group.subjects.forEach(subj => {
                    (subj.units || []).forEach(unit => {
                      (unit.files || []).forEach(file => {
                        classFiles.push({
                          ...file,
                          subjectId: subj.id,
                          subjectName: subj.name,
                          unitId: unit.id,
                          unitName: unit.name,
                        });
                      });
                    });
                  });

                  if (classFiles.length === 0) {
                    return (
                      <div className="py-6 text-center bg-white/85 border border-dashed border-[#D3E1C7] rounded-2xl">
                        <p className="text-xs font-semibold text-[#647769]">No files uploaded in {classLabel} yet</p>
                      </div>
                    );
                  }

                  return (
                    <div className="bg-white border border-[#E5DEC9] rounded-2xl divide-y divide-[#EEF4E7] overflow-hidden">
                      {classFiles.map(file => {
                        const fd = getFileTypeDetails(file.file_type);
                        const FIcon = fd.icon;
                        return (
                          <div key={file.id} className="px-3.5 py-3 flex items-center justify-between gap-2.5">
                            <div className="flex items-center gap-2.5 min-w-0 flex-1">
                              <div className="w-8 h-8 rounded-xl bg-[#EBF7DC] text-[#1D632B] flex items-center justify-center shrink-0">
                                <FIcon className="w-4 h-4" />
                              </div>
                              <div className="min-w-0 flex-1">
                                <p className="text-xs font-extrabold text-[#15241A] truncate">{file.file_name}</p>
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
                                      className: group.className,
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
                  );
                })()}
              </section>
            );
          })}

          {/* Recent Files */}
          {activeTab === "subjects" && recentFiles.length > 0 && (
            <section className="space-y-2 pt-1">
              <div className="flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-[#1D632B]" />
                <h2 className="text-xs font-extrabold text-[#15241A] uppercase tracking-wider">Recent Files</h2>
              </div>
              <div className="bg-white border border-[#E5DEC9] rounded-2xl divide-y divide-[#EEF4E7] overflow-hidden">
                {recentFiles.slice(0, 5).map(file => (
                  <div key={`${file.className}-${file.id}`} className="px-3.5 py-2.5 flex items-center justify-between gap-2.5">
                    <div className="flex items-center gap-2.5 min-w-0 flex-1">
                      <div className="w-8 h-8 rounded-xl bg-[#EBF7DC] text-[#1D632B] flex items-center justify-center shrink-0">
                        <BookOpen className="w-3.5 h-3.5" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-extrabold text-[#15241A] truncate">{file.file_name}</p>
                        <p className="text-[10px] font-semibold text-[#5E6F63] truncate">
                          {file.className.replace("_", " ")} · {file.subjectName} · {file.unitName}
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
          onClick={() => openUploadSheet()}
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
