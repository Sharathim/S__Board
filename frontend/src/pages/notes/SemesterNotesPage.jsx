import { useState, useMemo, useEffect } from "react";
import { useParams, useNavigate, Navigate } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  FileText, Search, X, Mail, Bell, CloudUpload, ChevronRight,
  Plus, FolderOpen, Trash2, AlertCircle, Users, ArrowLeftRight, Home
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
 * Sunlit study desk scene rendered inside the right side of the Semester Hub banner:
 * warm window light, floating shelf with trailing plant & books, stacked books, and graduation cap.
 */
function SemesterHubDeskArt() {
  return (
    <svg
      viewBox="0 0 380 170"
      className="w-full h-full object-cover object-right pointer-events-none select-none"
      preserveAspectRatio="xMaxYMax slice"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="hubSkyLight" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFFDF5" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#FCE9B8" stopOpacity="0.95" />
        </linearGradient>
        <linearGradient id="hubSunRay" x1="1" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFF7DA" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#FFF7DA" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="hubDeskWood" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F5D39F" />
          <stop offset="55%" stopColor="#DFA563" />
          <stop offset="100%" stopColor="#BC7C3B" />
        </linearGradient>
        <linearGradient id="hubShelfOak" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#EEC184" />
          <stop offset="100%" stopColor="#BD8240" />
        </linearGradient>
        <linearGradient id="hubLeafBright" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#94E24B" />
          <stop offset="100%" stopColor="#358C23" />
        </linearGradient>
        <linearGradient id="hubLeafDark" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#5BB63D" />
          <stop offset="100%" stopColor="#1D6219" />
        </linearGradient>
        <linearGradient id="hubOrangeBook" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#DF7C12" />
          <stop offset="50%" stopColor="#F7A028" />
          <stop offset="100%" stopColor="#E48414" />
        </linearGradient>
        <linearGradient id="hubCreamBook" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#D7B57E" />
          <stop offset="50%" stopColor="#F5E0B6" />
          <stop offset="100%" stopColor="#E2C289" />
        </linearGradient>
        <linearGradient id="hubCapNavy" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#264C3B" />
          <stop offset="100%" stopColor="#132A20" />
        </linearGradient>
      </defs>

      {/* Sunlit Window on Far Right */}
      <g transform="translate(298, 6)">
        <rect x="0" y="0" width="76" height="106" rx="6" fill="#E6CFA7" />
        <rect x="6" y="6" width="64" height="94" rx="3" fill="url(#hubSkyLight)" />
        <line x1="38" y1="6" x2="38" y2="100" stroke="#D7B684" strokeWidth="3.5" />
        <line x1="6" y1="48" x2="70" y2="48" stroke="#D7B684" strokeWidth="3.5" />
      </g>

      {/* Diagonal Sunbeam Wash */}
      <polygon points="304,12 374,12 240,152 135,152" fill="url(#hubSunRay)" />

      {/* Wall Shelf with Planter on Top */}
      <g transform="translate(178, 18)">
        <rect x="0" y="34" width="96" height="7" rx="3.5" fill="url(#hubShelfOak)" />
        <path d="M28 16 L66 16 L62 34 L32 34 Z" fill="#F2ECE0" stroke="#D4C7AE" strokeWidth="0.9" />
        <ellipse cx="47" cy="16" rx="19" ry="3.2" fill="#FDF9F0" />
        <path d="M36 16 C22 2, 16 -4, 24 -8 C34 -4, 38 6, 38 16 Z" fill="url(#hubLeafDark)" />
        <path d="M46 15 C42 -2, 46 -12, 54 -10 C60 -2, 56 8, 48 15 Z" fill="url(#hubLeafBright)" />
        <path d="M56 16 C68 2, 78 -2, 82 6 C76 14, 64 16, 56 16 Z" fill="url(#hubLeafBright)" />
        <path d="M32 18 C20 26, 16 38, 22 48" stroke="#357A23" strokeWidth="1.5" fill="none" />
        <ellipse cx="22" cy="28" rx="4.5" ry="2.8" transform="rotate(-25 22 28)" fill="url(#hubLeafBright)" />
        <ellipse cx="19" cy="40" rx="4.2" ry="2.6" transform="rotate(15 19 40)" fill="url(#hubLeafDark)" />
        <path d="M62 17 C72 24, 78 34, 76 44" stroke="#357A23" strokeWidth="1.5" fill="none" />
        <ellipse cx="70" cy="27" rx="4.5" ry="2.8" transform="rotate(24 70 27)" fill="url(#hubLeafBright)" />
      </g>

      {/* Warm Wooden Study Desk Surface */}
      <rect x="20" y="144" width="360" height="26" rx="4" fill="url(#hubDeskWood)" />
      <rect x="22" y="145" width="356" height="2.5" fill="#FCE4BE" opacity="0.7" />

      {/* Standing Hardcover Books on Desk */}
      <g transform="translate(184, 88)">
        <g transform="rotate(-12 10 54)">
          <rect x="0" y="12" width="13" height="44" rx="2" fill="#2A6E3E" />
          <rect x="2" y="18" width="9" height="2" fill="#A5D9A0" opacity="0.65" />
        </g>
        <rect x="18" y="8" width="14" height="48" rx="2" fill="#E39D3A" />
        <rect x="34" y="13" width="12" height="43" rx="2" fill="#EFE8D6" />
        <rect x="48" y="6" width="15" height="50" rx="2" fill="#467C46" />
        <rect x="65" y="11" width="13" height="45" rx="2" fill="#3B6978" />
        <rect x="80" y="16" width="11" height="40" rx="2" fill="#C9724B" />
      </g>

      {/* Small Window Sill Potted Plant */}
      <g transform="translate(310, 108)">
        <path d="M16 14 C8 4, 2 2, 6 -4 C14 -2, 18 6, 18 14 Z" fill="url(#hubLeafDark)" />
        <path d="M22 14 C20 2, 24 -6, 30 -4 C34 2, 30 10, 24 14 Z" fill="url(#hubLeafBright)" />
        <path d="M27 14 C36 4, 42 4, 42 10 C36 14, 30 15, 27 14 Z" fill="url(#hubLeafBright)" />
        <path d="M12 14 L34 14 L31 36 L15 36 Z" fill="#FFFFFF" stroke="#DDD4C2" strokeWidth="0.9" />
      </g>

      {/* Stacked Books + Graduation Cap (Focal Study Emblem) */}
      <g transform="translate(26, 46)">
        <path d="M14 66 C-2 52, -8 34, -2 20 C12 28, 18 46, 20 66 Z" fill="url(#hubLeafBright)" />
        <path d="M24 62 C10 46, 8 28, 16 18 C26 28, 30 46, 28 62 Z" fill="url(#hubLeafDark)" />
        <path d="M118 66 C134 50, 140 30, 134 16 C120 26, 114 46, 112 66 Z" fill="url(#hubLeafBright)" />
        <path d="M124 72 C140 62, 146 48, 140 40 C128 46, 122 60, 118 72 Z" fill="url(#hubLeafDark)" />

        <ellipse cx="70" cy="98" rx="64" ry="6" fill="rgba(45, 28, 8, 0.22)" />

        {/* Bottom Orange Book */}
        <path d="M14 78 L124 78 C129 78, 132 82, 132 87 C132 92, 129 96, 124 96 L14 96 C8 96, 4 92, 4 87 C4 82, 8 78, 14 78 Z" fill="url(#hubOrangeBook)" />
        <path d="M16 81 L126 81 L126 93 L16 93 C12 93, 10 90, 10 87 C10 84, 12 81, 16 81 Z" fill="#FFFDF6" />
        <rect x="4" y="78" width="11" height="18" rx="4" fill="#C46609" />

        {/* Middle Cream Book */}
        <g transform="translate(8, -18)">
          <path d="M14 78 L116 78 C121 78, 124 82, 124 87 C124 92, 121 96, 116 96 L14 96 C8 96, 4 92, 4 87 C4 82, 8 78, 14 78 Z" fill="url(#hubCreamBook)" />
          <path d="M16 81 L118 81 L118 93 L16 93 C12 93, 10 90, 10 87 C10 84, 12 81, 16 81 Z" fill="#FFFDF8" />
          <rect x="4" y="78" width="11" height="18" rx="4" fill="#BA8F54" />
        </g>

        {/* Graduation Cap */}
        <g transform="translate(4, -2)">
          <path d="M40 44 L96 44 L94 56 C94 60, 82 64, 68 64 C54 64, 42 60, 42 56 Z" fill="#132A20" />
          <polygon points="68,18 118,35 68,52 18,35" fill="url(#hubCapNavy)" stroke="#487C64" strokeWidth="1.2" strokeLinejoin="round" />
          <circle cx="68" cy="34" r="2.8" fill="#F2B830" />
          <path d="M68 34 Q86 38 98 48 L98 66" fill="none" stroke="#EAA621" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M94 66 L102 66 L103 77 L93 77 Z" fill="#F4B732" />
        </g>
      </g>
    </svg>
  );
}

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
  const { user } = useAuth();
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

  const handleSwitchSemester = (nextSem) => {
    navigate(`/notes/${yearMeta.key}/${nextSem}`, { replace: true });
  };

  const semesterTitle = activeSemester === 1 ? "Odd Semester" : "Even Semester";

  return (
    <>
      <div
        className="relative -mx-4 px-4 sm:px-6 lg:px-7 pt-3 pb-12 min-h-screen font-['Plus_Jakarta_Sans','Inter',sans-serif]"
        style={{
          background:
            "radial-gradient(75% 40% at 75% 0%, rgba(235, 248, 224, 0.55) 0%, rgba(250, 247, 238, 0.94) 52%, #F8F5EC 100%)",
        }}
      >
        <ToastStack toasts={toast.toasts} />

        {/* ═══════════════════════════════════════════════════
             1. TOP HEADER ROW (Title Left · Search, Actions, Upload Right)
           ═══════════════════════════════════════════════════ */}
        <header className="flex flex-col lg:flex-row lg:items-center justify-between gap-3.5 mb-3.5">
          {/* Left: Circular Green Icon + Notes & Docs Title */}
          <div className="flex items-center gap-3.5 min-w-0">
            <button
              type="button"
              onClick={() => navigate("/notes")}
              className="w-11 h-11 rounded-full bg-[#DCF5D0] border border-[#C0E8B0] flex items-center justify-center text-[#1B842D] shadow-2xs hover:scale-105 transition-transform shrink-0 cursor-pointer"
              title="Back to Study Library"
            >
              <FileText className="w-5 h-5 stroke-[2]" />
            </button>
            <div className="min-w-0">
              <h1 className="text-[22px] sm:text-[26px] font-extrabold text-[#142318] tracking-tight leading-tight truncate">
                Notes &amp; Docs
              </h1>
              <p className="text-xs sm:text-[13px] text-[#5B6D60] font-medium mt-0.5 truncate">
                Your centralized study library &mdash; organized by year, semester, and subject.
              </p>
            </div>
          </div>

          {/* Right: Search + Mail/Bell + Upload Notes */}
          <div className="flex items-center gap-2.5 flex-wrap justify-between sm:justify-end">
            <div className="relative flex-1 sm:flex-initial w-full sm:w-[250px] xl:w-[290px]">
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
              {isHOD && (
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
             2. BREADCRUMB + CLASS SECTION SWITCHER (ROLE-AWARE)
           ═══════════════════════════════════════════════════ */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs flex-wrap">
            <button
              type="button"
              onClick={() => navigate("/notes")}
              className="inline-flex items-center text-[#5C6D60] hover:text-[#142318] transition-colors cursor-pointer"
              title="Notes & Docs Home"
            >
              <Home className="w-3.5 h-3.5" />
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-[#9FAE9F]" />
            <button
              type="button"
              onClick={() => navigate("/notes")}
              className="text-[#5C6D60] hover:text-[#142318] font-semibold transition-colors cursor-pointer"
            >
              {yearMeta.level}
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-[#9FAE9F]" />
            <span className="text-[#455849] font-semibold">{yearMeta.title}</span>
            <ChevronRight className="w-3.5 h-3.5 text-[#9FAE9F]" />
            <button
              type="button"
              onClick={() => handleSwitchSemester(activeSemester === 1 ? 2 : 1)}
              className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#DCF5D0] text-[#156925] hover:bg-[#CDECC0] font-extrabold transition-colors cursor-pointer"
              title={`Click to switch to ${activeSemester === 1 ? "Even" : "Odd"} Semester`}
            >
              <span>{semesterTitle}</span>
            </button>
          </nav>

          {/* Class A / Class B Capsule Switcher */}
          {yearClasses.length > 0 && (
            <div className="inline-flex items-center p-1 bg-white border border-[#E5DEC9] rounded-full shadow-[0_3px_12px_-6px_rgba(30,50,25,0.12)] gap-1">
              {yearClasses.map((cn) => {
                const active = cn === activeClassName;
                const classLetter = cn.slice(-1);
                const classLabel = cn.replace("_", " ");
                return (
                  <button
                    key={cn}
                    type="button"
                    onClick={() => setSelectedSection(cn)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs transition-all cursor-pointer ${
                      active
                        ? "bg-gradient-to-b from-[#237D34] to-[#145B21] text-white font-extrabold shadow-xs"
                        : "text-[#223426] hover:bg-[#F5F2E6] font-bold"
                    }`}
                  >
                    <Users className={`w-3.5 h-3.5 ${active ? "text-[#C5F2BB]" : "text-[#4D6352]"}`} />
                    <span>Class {classLetter}</span>
                    <span
                      className={`text-[11px] font-semibold ${
                        active ? "text-[#DCF8D5]" : "text-[#6B7E70]"
                      }`}
                    >
                      {classLabel}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* ═══════════════════════════════════════════════════
             3. HERO SEMESTER HUB BANNER (Matches Reference Design)
           ═══════════════════════════════════════════════════ */}
        <section
          className="relative overflow-hidden rounded-[22px] border border-[#2C6444]/25 mb-6 shadow-[0_14px_30px_-16px_rgba(20,62,38,0.34)] min-h-[144px] sm:min-h-[160px] flex items-center"
          style={{
            background:
              "linear-gradient(100deg, #133E28 0%, #1C5537 40%, #3E7454 64%, #D2E1BE 84%, #F2EBD7 100%)",
          }}
        >
          {/* Left Text Column */}
          <div className="relative z-10 w-full md:max-w-[62%] px-5 py-5 sm:px-7 sm:py-6">
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-white/15 text-white border border-white/25 backdrop-blur-xs">
                <span className="w-1.5 h-1.5 rounded-full bg-[#8DF07D]" />
                Semester Hub
              </span>

              {activeClassLabel && (
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-[#DCF5D0] text-[#144623] shadow-2xs">
                  {activeClassLabel}
                </span>
              )}

              <button
                type="button"
                onClick={() => handleSwitchSemester(activeSemester === 1 ? 2 : 1)}
                className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-white/15 hover:bg-white/25 text-white border border-white/20 transition-colors cursor-pointer"
                title={`Switch to ${activeSemester === 1 ? "Even" : "Odd"} Semester`}
              >
                <ArrowLeftRight className="w-3 h-3" />
                <span>{activeSemester === 1 ? "Even Sem" : "Odd Sem"}</span>
              </button>
            </div>

            <h2 className="text-[22px] sm:text-[26px] lg:text-[29px] font-black text-white tracking-tight leading-tight">
              {yearMeta.title} &ndash; {semesterTitle}
            </h2>
            <p className="text-xs sm:text-[13.5px] text-white/85 font-medium mt-1">
              All subjects, units, and study materials in one place.
            </p>
          </div>

          {/* Right Sunlit Study Desk Artwork */}
          <div className="hidden md:block absolute right-0 inset-y-0 w-[320px] lg:w-[390px] pointer-events-none select-none">
            <SemesterHubDeskArt />
          </div>
        </section>

        {/* ═══════════════════════════════════════════════════
             4. SUBJECT CARDS GRID (Multi-Color Pastel Wave Cards)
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
