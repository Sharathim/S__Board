import { useState, useMemo } from "react";
import { useParams, useNavigate, Navigate } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  FileText, Search, X, Mail, Bell, CloudUpload, Home, ChevronRight,
  LayoutGrid, GraduationCap, Plus, FolderOpen, Trash2, AlertCircle,
  Eye, Download, Clock, BookOpen, Users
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
import { EmptyState } from "../../components/ui/EmptyState";
import {
  STUDY_YEARS,
  getSubjectTheme,
  getFileTypeDetails,
} from "./notesMeta";
import {
  useToast,
  ToastStack,
  CreateSubjectModal,
  UploadModal,
  FileItemCard,
  RedesignedSubjectCard,
  FilePreviewModal,
} from "./components/NotesShared";

/**
 * Warm sunlit desk/plant/window decorative illustration on the right side of the header,
 * matching the soft cream study-room backdrop in the reference UI.
 */
function SunlitDeskBackdrop() {
  return (
    <svg
      viewBox="0 0 420 130"
      className="hidden lg:block pointer-events-none select-none absolute right-0 top-0 h-[126px] w-[420px] opacity-95 z-0"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="sdSunBeam" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFF7DE" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#FFF7DE" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="sdDeskWood" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F0CE9B" />
          <stop offset="100%" stopColor="#D7A15E" />
        </linearGradient>
        <linearGradient id="sdLeafHi" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#A6E45D" />
          <stop offset="100%" stopColor="#3B8226" />
        </linearGradient>
        <linearGradient id="sdLeafDp" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#65B845" />
          <stop offset="100%" stopColor="#24571A" />
        </linearGradient>
      </defs>

      {/* Soft diagonal sunlight pane */}
      <polygon points="150,0 320,0 220,130 50,130" fill="url(#sdSunBeam)" />
      <polygon points="340,0 420,0 420,130 270,130" fill="url(#sdSunBeam)" opacity="0.65" />

      {/* Faint sunlit window frame on far right */}
      <g opacity="0.24" stroke="#C89E66" strokeWidth="2.5" fill="rgba(255,250,235,0.5)">
        <rect x="330" y="14" width="84" height="98" rx="4" />
        <line x1="372" y1="14" x2="372" y2="112" />
        <line x1="330" y1="62" x2="414" y2="62" />
      </g>

      {/* Warm sunlit desk ledge */}
      <rect x="135" y="106" width="285" height="9" rx="3" fill="url(#sdDeskWood)" opacity="0.85" />
      <rect x="145" y="115" width="275" height="12" fill="rgba(165, 118, 56, 0.08)" />

      {/* Stacked amber & green books on desk */}
      <g opacity="0.92">
        <rect x="192" y="96" width="48" height="10" rx="2.5" fill="#EA9B2E" />
        <rect x="197" y="98.5" width="40" height="5" rx="1" fill="#FFFDF6" />
        <rect x="246" y="79" width="10" height="27" rx="2" fill="#3D784B" />
        <rect x="257" y="74" width="11" height="32" rx="2" fill="#D9983A" />
        <rect x="269" y="81" width="10" height="25" rx="2" fill="#3D6C86" />
        <rect x="280" y="77" width="12" height="29" rx="2" fill="#68924C" />
      </g>

      {/* Sunlit Potted Plant beside books */}
      <g transform="translate(116, 48)">
        <path d="M24 38 C12 28, 8 14, 16 6 C26 10, 30 24, 26 38 Z" fill="url(#sdLeafDp)" />
        <path d="M32 36 C26 18, 28 2, 36 0 C44 10, 44 24, 34 36 Z" fill="url(#sdLeafHi)" />
        <path d="M40 38 C46 22, 56 12, 62 18 C58 28, 48 36, 40 38 Z" fill="url(#sdLeafHi)" />
        <path d="M18 40 C4 36, 0 26, 6 20 C16 22, 22 32, 22 40 Z" fill="url(#sdLeafHi)" />
        <path d="M18 38 L46 38 L42 58 L22 58 Z" fill="#F8F4EA" stroke="#DCD3C0" strokeWidth="0.9" />
      </g>
    </svg>
  );
}

/**
 * Pastel-Wave Subject Card matching the 2nd reference image.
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
  const units = subject.units || [];
  const totalFiles = units.reduce((acc, u) => acc + (u.files?.length || 0), 0);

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
      className={`group relative overflow-hidden bg-white border border-[#E7E3D5] ${theme.borderHover} rounded-2xl p-3.5 shadow-[0_6px_18px_-10px_rgba(25,45,25,0.12)] hover:shadow-[0_12px_24px_-12px_rgba(25,75,30,0.2)] hover:-translate-y-0.5 transition-all duration-200 cursor-pointer flex items-center justify-between gap-3`}
    >
      {/* Subtle Pastel Wave along bottom edge */}
      <svg
        viewBox="0 0 300 32"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="pointer-events-none select-none absolute bottom-0 inset-x-0 w-full h-[22px] opacity-80"
      >
        <path
          d="M0,20 C65,8 125,28 195,14 C245,4 275,18 300,10 L300,32 L0,32 Z"
          fill={theme.waveColor}
        />
      </svg>

      <div className="relative z-10 flex items-center gap-3 min-w-0 flex-1">
        <div className={`w-11 h-11 rounded-xl ${theme.iconBg} ${theme.iconColor} flex items-center justify-center shrink-0`}>
          <Icon className="w-5 h-5 stroke-[1.9]" />
        </div>

        <div className="min-w-0 flex-1">
          <h3 className="text-[14px] font-extrabold text-[#15241A] truncate group-hover:text-[#1D632B] transition-colors">
            {subject.name}
          </h3>
          <p className="text-[11.5px] font-semibold text-[#5E6F63] mt-0.5 truncate">
            {units.length} {units.length === 1 ? "Unit" : "Units"} · {totalFiles} {totalFiles === 1 ? "File" : "Files"}
          </p>
          {subject.created_by?.name && (
            <p className="text-[10px] font-medium text-[#7D8F82] truncate mt-0.5">
              by {subject.created_by.name}
            </p>
          )}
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
            className="opacity-0 group-hover:opacity-100 p-1.5 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-full transition-all cursor-pointer"
            title="Delete Subject"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        )}
        <span className="w-7 h-7 rounded-full bg-white/90 border border-[#E4E7E1] flex items-center justify-center text-[#5E6F63] group-hover:bg-[#248D37] group-hover:text-white group-hover:border-[#248D37] transition-all shadow-2xs">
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
  const { user } = useAuth();
  const { unreadCount } = useNotificationContext();
  const queryClient = useQueryClient();
  const toast = useToast();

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
  const [notifOpen, setNotifOpen] = useState(false);
  const [isMailModalOpen, setIsMailModalOpen] = useState(false);

  const isStaff = user?.role === "FACULTY" || user?.role === "HOD";
  const isHOD = user?.role === "HOD";

  const { data, isLoading, error } = useQuery({
    queryKey: ["notes-all"],
    queryFn: () => getAllNotes().then(r => r.data),
    staleTime: 30000,
  });

  const classes = data?.classes || [];
  const targetClasses = data?.target_classes || [];

  // Classes belonging to this Year that the current user can access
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

  // Build section-separated data for this Year + Semester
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

  // Flat list of recent files across this year & semester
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

  const activeSubjectModalObj = useMemo(() => {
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
      className: presetClass || (sectionFilter !== "ALL" ? sectionFilter : yearClasses[0] || ""),
      semester: activeSemester,
      subjectId: presetSubjectId,
    });
    setUploadOpen(true);
  };

  const openCreateModal = (presetClass = "") => {
    setCreatePresetClass(presetClass || (sectionFilter !== "ALL" ? sectionFilter : yearClasses[0] || ""));
    setCreateOpen(true);
  };

  const handleSwitchSemester = (nextSem) => {
    navigate(`/notes/${yearMeta.key}/${nextSem}`, { replace: true });
  };

  return (
    <>
      <div
        className="relative -mx-4 px-4 lg:px-6 pt-3 pb-10 min-h-screen font-['Plus_Jakarta_Sans','Inter',sans-serif]"
        style={{
          background:
            "radial-gradient(70% 42% at 65% 0%, rgba(255, 240, 200, 0.42) 0%, rgba(250, 247, 238, 0.94) 55%, #F8F5EC 100%)",
        }}
      >
        <ToastStack toasts={toast.toasts} />

        {/* ═══════════════════════════════════════════════════
             HEADER BAND (Matches Reference Images 1 & 2)
           ═══════════════════════════════════════════════════ */}
        <header className="relative rounded-3xl overflow-hidden pb-3 mb-4">
          <SunlitDeskBackdrop />

          {/* Top Bar Row */}
          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-3 pt-1">
            {/* Left: Circular Green Doc Emblem + Title */}
            <div className="flex items-center gap-3.5">
              <button
                type="button"
                onClick={() => navigate("/notes")}
                className="w-11 h-11 rounded-full bg-[#C3F1AA]/80 border border-[#9FE07D] flex items-center justify-center text-[#1B7A2C] shadow-xs hover:scale-105 transition-transform shrink-0 cursor-pointer"
                title="Back to Study Library"
              >
                <FileText className="w-5 h-5 stroke-[2.1]" />
              </button>
              <div>
                <h1 className="text-[24px] min-[1440px]:text-[28px] font-extrabold text-[#15241A] tracking-tight leading-none">
                  Notes &amp; Docs
                </h1>
                <p className="text-[11.5px] min-[1440px]:text-[12.5px] text-[#5B6D60] font-medium mt-1">
                  Your centralized study library — organized by year, semester, and subject.
                </p>
              </div>
            </div>

            {/* Right: Search Pill + Mail/Bell + Upload Notes */}
            <div className="flex items-center gap-2.5 flex-wrap justify-end">
              <div className="relative w-full sm:w-[250px] xl:w-[290px]">
                <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#7A8B7E] pointer-events-none" />
                <input
                  type="text"
                  placeholder="Search subjects, notes or files..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="w-full h-9.5 pl-9 pr-8 rounded-full border border-[#E5DEC9] bg-white/95 text-[#15241A] placeholder:text-[#88988B] text-xs font-medium shadow-[0_3px_12px_-6px_rgba(80,60,20,0.18)] focus:outline-none focus:ring-2 focus:ring-[#248D37]/20 focus:border-[#248D37] transition-all"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#7A8B7E] hover:text-[#15241A] p-0.5 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Desktop Mail & Bell Action Box */}
              <div className="hidden lg:flex botanical-action-box p-1 items-center gap-1 relative shrink-0">
                {isHOD && (
                  <>
                    <button
                      type="button"
                      onClick={() => setIsMailModalOpen(true)}
                      className="w-8 h-8 rounded-full flex items-center justify-center text-[#2B4232] hover:bg-[#E7F0DF] hover:text-[#155C23] transition-colors cursor-pointer"
                      title="Compose Department Mail"
                    >
                      <Mail className="w-[17px] h-[17px] stroke-[1.9]" />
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
                    <Bell className={`w-[17px] h-[17px] stroke-[1.9] ${unreadCount > 0 ? "animate-[wiggle_1s_ease-in-out_infinite]" : ""}`} />
                    {unreadCount > 0 && (
                      <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-[16px] rounded-full flex items-center justify-center text-white font-bold leading-none bg-[#1F7D31] text-[9px] px-1 border-2 border-[#FBFDF8]">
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
                  onClick={() => openUploadModal()}
                  className="inline-flex items-center gap-1.5 px-4 h-9.5 rounded-full text-xs font-extrabold text-white bg-gradient-to-b from-[#34B444] to-[#137421] hover:brightness-105 shadow-[0_6px_16px_-4px_rgba(19,116,33,0.45)] transition-all active:scale-95 shrink-0 cursor-pointer"
                >
                  <CloudUpload className="w-4 h-4 stroke-[2.2]" />
                  <span>Upload Notes</span>
                </button>
              )}
            </div>
          </div>

          {/* Breadcrumb Pill + Quick Semester Switcher */}
          <div className="relative z-10 mt-3.5 flex flex-wrap items-center justify-between gap-3">
            <nav
              aria-label="Breadcrumb"
              className="inline-flex items-center gap-1.5 bg-white/95 border border-[#E5DEC9] px-3 py-1 rounded-full shadow-2xs text-xs"
            >
              <button
                type="button"
                onClick={() => navigate("/notes")}
                className="inline-flex items-center gap-1 text-[#5E6F63] hover:text-[#15241A] font-semibold transition-colors cursor-pointer px-1"
                title="Back to Study Library"
              >
                <Home className="w-3.5 h-3.5" />
              </button>
              <ChevronRight className="w-3.5 h-3.5 text-[#A5B2A8]" />
              <button
                type="button"
                onClick={() => navigate("/notes")}
                className="text-[#425448] hover:text-[#1D632B] font-semibold transition-colors cursor-pointer"
              >
                {yearMeta.level}
              </button>
              <ChevronRight className="w-3.5 h-3.5 text-[#A5B2A8]" />
              <span className="text-[#15241A] font-bold">{yearMeta.title}</span>
              <ChevronRight className="w-3.5 h-3.5 text-[#A5B2A8]" />
              <button
                type="button"
                onClick={() => handleSwitchSemester(activeSemester === 1 ? 2 : 1)}
                className="px-2.5 py-0.5 rounded-full bg-[#DCF4D3] text-[#156C24] font-extrabold hover:bg-[#CBEEC0] transition-colors cursor-pointer"
                title={`Switch to ${activeSemester === 1 ? "Even" : "Odd"} Semester`}
              >
                {activeSemester === 1 ? "Odd Semester" : "Even Semester"}
              </button>
            </nav>
          </div>
        </header>

        {/* ═══════════════════════════════════════════════════
             TABS BAR (Subjects | Units | All Files) + SECTION PILLS
           ═══════════════════════════════════════════════════ */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          {/* Segmented View Tabs */}
          <div className="inline-flex items-center p-1 bg-white/95 border border-[#E5DEC9] rounded-full shadow-xs gap-1">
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
                  className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-extrabold transition-all cursor-pointer ${
                    active
                      ? "bg-gradient-to-b from-[#34B444] to-[#167A25] text-white shadow-sm"
                      : "text-[#425448] hover:text-[#15241A] hover:bg-[#F5F2E6]"
                  }`}
                >
                  <TabIcon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Section Pills (when Year has two classes e.g. UG 3A & UG 3B) */}
          {yearClasses.length > 1 && (
            <div className="inline-flex items-center gap-1.5 bg-white/95 border border-[#E5DEC9] p-1 rounded-full shadow-xs">
              <button
                type="button"
                onClick={() => setSectionFilter("ALL")}
                className={`px-3 py-1 rounded-full text-xs font-bold transition-all cursor-pointer ${
                  sectionFilter === "ALL"
                    ? "bg-[#175123] text-white shadow-2xs"
                    : "text-[#4A5B4E] hover:bg-[#F3EFE2]"
                }`}
              >
                All Sections
              </button>
              {yearClasses.map(cn => (
                <button
                  key={cn}
                  type="button"
                  onClick={() => setSectionFilter(sectionFilter === cn ? "ALL" : cn)}
                  className={`px-3 py-1 rounded-full text-xs font-bold transition-all cursor-pointer ${
                    sectionFilter === cn
                      ? "bg-[#175123] text-white shadow-2xs"
                      : "text-[#4A5B4E] hover:bg-[#F3EFE2]"
                  }`}
                >
                  {cn.replace("_", " ")}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* ═══════════════════════════════════════════════════
             MAIN CONTENT (SEPARATED BY TWO CLASS SECTIONS)
           ═══════════════════════════════════════════════════ */}
        {isLoading ? (
          <div className="flex justify-center items-center py-24">
            <Spinner size="lg" />
          </div>
        ) : error ? (
          <div className="bg-red-50 border border-red-200 rounded-2xl p-8 text-center text-red-600">
            <AlertCircle className="w-10 h-10 mx-auto mb-2 opacity-80" />
            <p className="font-semibold">Failed to load notes</p>
          </div>
        ) : (
          <div className="space-y-7">
            {sectionGroups.map(group => {
              const classLabel = group.className.replace("_", " ");
              const facultySet = Array.from(
                new Set(group.subjects.map(s => s.created_by?.name).filter(Boolean))
              );

              return (
                <section key={group.className} className="space-y-3.5">
                  {/* Section Class Divider Header */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#E5DEC9]/80">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <span className="px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider text-white bg-gradient-to-r from-[#248D37] to-[#145E21] shadow-2xs">
                        {classLabel}
                      </span>
                      <span className="text-xs font-bold text-[#425448]">
                        {group.subjects.length} {group.subjects.length === 1 ? "Subject" : "Subjects"} · {group.totalUnits} Units · {group.totalFiles} Files
                      </span>
                      {facultySet.length > 0 && (
                        <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-semibold text-[#647769] bg-white/80 border border-[#E5DEC9] px-2.5 py-0.5 rounded-full">
                          <Users className="w-3 h-3 text-[#248D37]" />
                          {facultySet.join(", ")}
                        </span>
                      )}
                    </div>

                    {isStaff && (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openCreateModal(group.className)}
                          className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold text-[#1D632B] bg-[#EBF7DC] hover:bg-[#DCF0C8] border border-[#CBE2B8] transition-colors cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          Add Subject
                        </button>
                      </div>
                    )}
                  </div>

                  {/* TAB 1: SUBJECTS GRID (Matches Image 2) */}
                  {activeTab === "subjects" && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
                      {group.subjects.map((subject, idx) => (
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
                              className: group.className,
                              name: s.name,
                            })
                          }
                        />
                      ))}

                      {isStaff && (
                        <button
                          type="button"
                          onClick={() => openCreateModal(group.className)}
                          className="min-h-[82px] border-2 border-dashed border-[#B7D7AA] bg-[#FAFDF7]/75 hover:bg-[#EFF8E8] hover:border-[#248D37] rounded-2xl p-3.5 flex flex-col items-center justify-center gap-1 text-[#1D632B] transition-all cursor-pointer"
                        >
                          <span className="w-7 h-7 rounded-full border border-[#248D37]/40 bg-white flex items-center justify-center">
                            <Plus className="w-4 h-4 text-[#1D632B]" />
                          </span>
                          <span className="text-xs font-extrabold">Add Subject</span>
                        </button>
                      )}

                      {!isStaff && group.subjects.length === 0 && (
                        <div className="col-span-full py-8 text-center bg-white/80 border border-dashed border-[#D3E1C7] rounded-2xl">
                          <FolderOpen className="w-7 h-7 mx-auto mb-1.5 text-[#9EB3A2]" />
                          <p className="text-xs font-bold text-[#5E6F63]">
                            No subjects uploaded for {classLabel} in {activeSemester === 1 ? "Odd" : "Even"} Semester yet
                          </p>
                        </div>
                      )}
                    </div>
                  )}

                  {/* TAB 2: UNITS VIEW (Full Unit Tabs Cards) */}
                  {activeTab === "units" && (
                    group.subjects.length === 0 ? (
                      <EmptyState
                        icon={FolderOpen}
                        title={`No subjects in ${classLabel}`}
                        description={isStaff ? "Create a subject or upload notes for this section." : "No units available yet."}
                      />
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {group.subjects.map(subject => (
                          <RedesignedSubjectCard
                            key={subject.id}
                            subject={subject}
                            className={group.className}
                            canDeleteItem={canDeleteItem}
                            onDeleteSubject={setConfirmDelete}
                            onDeleteUnit={setConfirmDelete}
                            onDeleteFile={setConfirmDelete}
                            onPreviewFile={setPreviewFile}
                            onUploadToSubject={isStaff ? (s) => openUploadModal(group.className, s.id) : null}
                          />
                        ))}
                      </div>
                    )
                  )}

                  {/* TAB 3: ALL FILES VIEW */}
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
                        <div className="py-8 text-center bg-white/80 border border-dashed border-[#D3E1C7] rounded-2xl">
                          <FolderOpen className="w-7 h-7 mx-auto mb-1.5 text-[#9EB3A2]" />
                          <p className="text-xs font-bold text-[#5E6F63]">No files uploaded in {classLabel} yet</p>
                        </div>
                      );
                    }

                    return (
                      <div className="bg-white border border-[#E5DEC9] rounded-2xl divide-y divide-[#EEF4E7] overflow-hidden shadow-xs">
                        {classFiles.map(file => {
                          const fd = getFileTypeDetails(file.file_type);
                          const FIcon = fd.icon;
                          return (
                            <div
                              key={file.id}
                              className="px-4 py-3 flex items-center justify-between gap-3 hover:bg-[#FAFDF7] transition-colors"
                            >
                              <div className="flex items-center gap-3 min-w-0 flex-1">
                                <div className="w-9 h-9 rounded-xl bg-[#EBF7DC] text-[#1D632B] flex items-center justify-center shrink-0">
                                  <FIcon className="w-4 h-4" />
                                </div>
                                <div className="min-w-0 flex-1">
                                  <p className="text-xs font-extrabold text-[#15241A] truncate">
                                    {file.file_name}
                                  </p>
                                  <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                                    <span className={`text-[9.5px] font-black px-1.5 py-0.5 rounded border ${fd.badgeBg}`}>
                                      {fd.label}
                                    </span>
                                    <span className="text-[11px] font-bold text-[#1D632B]">
                                      {file.subjectName}
                                    </span>
                                    <span className="text-[11px] font-semibold text-[#647769]">
                                      · {file.unitName} · by {file.uploaded_by?.name || "Faculty"}
                                    </span>
                                  </div>
                                </div>
                              </div>

                              <div className="flex items-center gap-1 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => setPreviewFile(file)}
                                  className="p-2 text-[#5E6F63] hover:text-[#1D632B] hover:bg-[#EBF7DC] rounded-lg transition-colors cursor-pointer"
                                  title="Preview"
                                >
                                  <Eye className="w-4 h-4" />
                                </button>
                                <a
                                  href={file.file_url}
                                  download
                                  target="_blank"
                                  rel="noreferrer"
                                  className="p-2 text-[#5E6F63] hover:text-[#1D632B] hover:bg-[#EBF7DC] rounded-lg transition-colors"
                                  title="Download"
                                >
                                  <Download className="w-4 h-4" />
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
                                    className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                                    title="Delete"
                                  >
                                    <Trash2 className="w-4 h-4" />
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

            {/* Recent Files Strip (Matches bottom section of Image 2) */}
            {activeTab === "subjects" && recentFiles.length > 0 && (
              <section className="pt-2 space-y-3">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-[#1D632B]" />
                  <h2 className="text-sm font-extrabold text-[#15241A]">Recent Files</h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
                  {recentFiles.slice(0, 6).map(file => (
                    <div
                      key={`${file.className}-${file.id}`}
                      className="bg-white border border-[#E5DEC9] rounded-2xl p-3 flex items-center justify-between gap-2.5 shadow-2xs"
                    >
                      <div className="flex items-center gap-2.5 min-w-0 flex-1">
                        <div className="w-9 h-9 rounded-xl bg-[#EBF7DC] text-[#1D632B] flex items-center justify-center shrink-0">
                          <BookOpen className="w-4 h-4" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-extrabold text-[#15241A] truncate">
                            {file.file_name}
                          </p>
                          <p className="text-[10.5px] font-semibold text-[#5E6F63] truncate">
                            {file.className.replace("_", " ")} · {file.subjectName} · {file.unitName}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => setPreviewFile(file)}
                          className="p-1.5 text-[#5E6F63] hover:text-[#1D632B] hover:bg-[#EBF7DC] rounded-lg transition-colors cursor-pointer"
                          title="Preview"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        <a
                          href={file.file_url}
                          download
                          target="_blank"
                          rel="noreferrer"
                          className="p-1.5 text-[#5E6F63] hover:text-[#1D632B] hover:bg-[#EBF7DC] rounded-lg transition-colors"
                          title="Download"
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
      </div>

      {/* ═══════════════════════════════════════════════════
           SUBJECT DETAIL MODAL (Units 1-5 + Files)
         ═══════════════════════════════════════════════════ */}
      <Modal
        open={!!activeSubjectModalObj}
        onClose={() => setSelectedSubjectId(null)}
        title={
          activeSubjectModalObj
            ? `${activeSubjectModalObj.name} — ${activeSubjectModalObj.class_name.replace("_", " ")}`
            : ""
        }
        size="lg"
      >
        {activeSubjectModalObj && (
          <RedesignedSubjectCard
            subject={activeSubjectModalObj}
            className={activeSubjectModalObj.class_name}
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
