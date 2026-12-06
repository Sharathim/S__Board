import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Trash2, X, Loader2, FolderOpen, AlertCircle, Search,
  GraduationCap, Layers, Trophy, Laptop, Calendar,
  ChevronRight, ArrowLeft, Lock
} from "lucide-react";
import {
  getAllNotes, deleteFile, deleteSubject, deleteUnit
} from "../../../api/notes";
import { useAuth } from "../../../context/AuthContext";
import BottomSheet from "../../layout/BottomSheet";
import MobileFAB from "../../components/MobileFAB";
import { OpenGreenBookLogo } from "../../../pages/notes/components/StudyLibraryShelf";
import {
  ALL_PG_CLASSES,
  ALL_UG_CLASSES,
  getStudentLevel,
  getStudentSection,
} from "../../../pages/notes/notesMeta";
import {
  useMobileToast,
  MobileToastStack,
  UploadSheet,
  MobileSubjectCard,
  FilePreviewSheet,
} from "./MobileNotesShared";

const MOBILE_BOOK_THEMES = {
  ug1: {
    coverBg: "linear-gradient(145deg, #CCF0AC 0%, #B1E487 56%, #95D267 100%)",
    backLipBg: "#7BBF4C",
    spineBg: "linear-gradient(90deg, #488E2F 0%, #76C355 36%, #5CA63E 74%, #3B7724 100%)",
    hingeColor: "rgba(38, 86, 22, 0.35)",
    bandColor: "#F6C445",
    ribbonBg: "linear-gradient(180deg, #FFD653 0%, #E79B12 100%)",
    titleColor: "#14351A",
    iconColor: "#1D7B30",
    borderColor: "rgba(92, 165, 62, 0.38)",
    shadowColor: "rgba(56, 110, 32, 0.2)",
    Icon: GraduationCap,
  },
  ug2: {
    coverBg: "linear-gradient(145deg, #FFE8AD 0%, #FED577 56%, #F9C04B 100%)",
    backLipBg: "#E39F27",
    spineBg: "linear-gradient(90deg, #C4760E 0%, #F3B03E 36%, #DC8F20 74%, #A86208 100%)",
    hingeColor: "rgba(128, 70, 6, 0.35)",
    bandColor: "#FFF3CC",
    ribbonBg: "linear-gradient(180deg, #FA9B3B 0%, #D95B16 100%)",
    titleColor: "#3D2203",
    iconColor: "#9B5608",
    borderColor: "rgba(218, 141, 30, 0.4)",
    shadowColor: "rgba(155, 92, 14, 0.2)",
    Icon: Layers,
  },
  ug3: {
    coverBg: "linear-gradient(145deg, #BCE5FE 0%, #8ACCF9 56%, #69B5F2 100%)",
    backLipBg: "#4998DF",
    spineBg: "linear-gradient(90deg, #226BBF 0%, #55A4EF 36%, #3586DC 74%, #1A569E 100%)",
    hingeColor: "rgba(18, 62, 118, 0.35)",
    bandColor: "#DCEFFF",
    ribbonBg: "linear-gradient(180deg, #429CF7 0%, #1765C2 100%)",
    titleColor: "#0E2D4C",
    iconColor: "#165A9C",
    borderColor: "rgba(52, 132, 219, 0.38)",
    shadowColor: "rgba(25, 88, 162, 0.2)",
    Icon: Trophy,
  },
  pg1: {
    coverBg: "linear-gradient(145deg, #DFC7FF 0%, #C29BFA 56%, #AA7DF4 100%)",
    backLipBg: "#8B5AE2",
    spineBg: "linear-gradient(90deg, #5C2DBE 0%, #9566EF 36%, #7846D8 74%, #49209B 100%)",
    hingeColor: "rgba(54, 20, 122, 0.35)",
    bandColor: "#EFE2FF",
    ribbonBg: "linear-gradient(180deg, #A775F9 0%, #6D35D9 100%)",
    titleColor: "#291054",
    iconColor: "#5423A6",
    borderColor: "rgba(118, 68, 214, 0.38)",
    shadowColor: "rgba(86, 40, 172, 0.2)",
    Icon: Laptop,
  },
  pg2: {
    coverBg: "linear-gradient(145deg, #FFC9DA 0%, #FF9DBB 56%, #FA79A1 100%)",
    backLipBg: "#E25A86",
    spineBg: "linear-gradient(90deg, #C23261 0%, #F46D9B 36%, #DE487B 74%, #9F224C 100%)",
    hingeColor: "rgba(124, 20, 56, 0.35)",
    bandColor: "#FFE2EB",
    ribbonBg: "linear-gradient(180deg, #F76291 0%, #C82559 100%)",
    titleColor: "#5B0C29",
    iconColor: "#9D1C49",
    borderColor: "rgba(220, 71, 121, 0.38)",
    shadowColor: "rgba(165, 36, 80, 0.2)",
    Icon: Layers,
  },
};

// ─── Decorative 3D Stacked Books + Leaves Vignette (Top-Right Header) ──────────
function MobileHeaderBooksVignette() {
  return (
    <svg
      viewBox="0 0 132 82"
      className="w-[100px] h-[62px] min-[400px]:w-[110px] min-[400px]:h-[68px] shrink-0 select-none pointer-events-none overflow-visible"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="mhLeafHi" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#B3EE66" />
          <stop offset="55%" stopColor="#65B83E" />
          <stop offset="100%" stopColor="#2F7420" />
        </linearGradient>
        <linearGradient id="mhLeafDp" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#58AA38" />
          <stop offset="100%" stopColor="#1D5015" />
        </linearGradient>
        <linearGradient id="mhGoldTop" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#F9CC72" />
          <stop offset="100%" stopColor="#DC9224" />
        </linearGradient>
        <linearGradient id="mhGoldSpine" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#C47916" />
          <stop offset="45%" stopColor="#F1B54A" />
          <stop offset="100%" stopColor="#A6610C" />
        </linearGradient>
        <linearGradient id="mhGreenTop" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#66CE58" />
          <stop offset="100%" stopColor="#278330" />
        </linearGradient>
        <linearGradient id="mhGreenSpine" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1E6B27" />
          <stop offset="45%" stopColor="#49AC47" />
          <stop offset="100%" stopColor="#16531D" />
        </linearGradient>
        <filter id="mhVigDrop" x="-15%" y="-15%" width="140%" height="150%">
          <feDropShadow dx="0" dy="4" stdDeviation="3" floodColor="#5C4418" floodOpacity="0.24" />
        </filter>
      </defs>

      <ellipse cx="72" cy="74" rx="48" ry="5" fill="rgba(85,58,18,0.18)" />

      <g filter="url(#mhVigDrop)">
        <path d="M34 52 C16 40, 6 24, 15 12 C28 16, 38 32, 38 52 Z" fill="url(#mhLeafDp)" />
        <path d="M44 46 C30 28, 28 8, 39 2 C50 10, 54 28, 46 46 Z" fill="url(#mhLeafHi)" />
        <path d="M28 56 C10 54, 2 43, 8 34 C18 36, 28 46, 32 56 Z" fill="url(#mhLeafHi)" />
        <path d="M96 44 C108 30, 120 18, 126 26 C122 38, 108 46, 94 46 Z" fill="url(#mhLeafDp)" />
        <path d="M88 40 C98 22, 110 10, 118 15 C114 28, 102 38, 88 42 Z" fill="url(#mhLeafHi)" />
        <path
          d="M17 16 Q26 30 34 48 M39 6 Q42 22 44 42 M11 36 Q20 44 28 53 M115 18 Q106 28 94 38"
          stroke="rgba(235,255,215,0.45)"
          strokeWidth="0.9"
          fill="none"
          strokeLinecap="round"
        />

        <path d="M26 62 L88 68 L120 56 L120 59 L88 71 L26 65 C22 64.5, 22 61.5, 26 62 Z" fill="#A8620C" />
        <polygon points="29,51 88,57 88,68 29,62" fill="#FFFDF6" />
        <polygon points="88,57 118,46 118,56 88,68" fill="#EAE0C8" />
        <path d="M32 55 L86 60.5 M32 58.5 L86 64 M90 60 L116 50 M90 63.5 L116 53.5" stroke="#D5C7AA" strokeWidth="0.8" />
        <polygon points="24,49 58,38 120,44 88,57" fill="url(#mhGoldTop)" stroke="#E3A134" strokeWidth="0.5" />
        <path d="M24 49 C19 52, 19 60, 26 65 L31 65 C27 61, 27 54, 30 51 Z" fill="url(#mhGoldSpine)" />

        <polygon points="34,47 58,39 106,44 82,53" fill="rgba(120,68,8,0.22)" />

        <path d="M36 42 L84 48 L112 37 L112 39.5 L84 50.5 L36 44.5 C33 44, 33 41.5, 36 42 Z" fill="#16531D" />
        <polygon points="39,32 84,38 84,48 39,42" fill="#FFFDF8" />
        <polygon points="84,38 110,28 110,37 84,48" fill="#E3ECDC" />
        <path d="M41 35.5 L82 41 M41 38.5 L82 44 M86 41 L108 32 M86 44 L108 35" stroke="#C7D6BE" strokeWidth="0.75" />
        <polygon points="35,30 64,20 112,26 84,38" fill="url(#mhGreenTop)" stroke="#3B9B3F" strokeWidth="0.5" />
        <polygon points="44,30 65,23 101,27.5 82,35.5" fill="none" stroke="rgba(255,255,255,0.28)" strokeWidth="0.7" />
        <path d="M35 30 C30 33, 30 40, 36 44.5 L41 44.5 C37 40.5, 37 35, 40 32 Z" fill="url(#mhGreenSpine)" />
        <path d="M93 34 L97 32.5 L97 44 L95 42 L93 44 Z" fill="#F59E0B" />
      </g>
    </svg>
  );
}

// ─── Mobile Horizontal 3D Year Book Card ───────────────────────────────────────
function MobileHorizontalYearBook({
  title,
  themeKey,
  oddCount,
  evenCount,
  locked = false,
  onLockedClick,
  onOpenSemester,
}) {
  const theme = MOBILE_BOOK_THEMES[themeKey] || MOBILE_BOOK_THEMES.ug1;
  const EmblemIcon = theme.Icon;
  const defaultSemester = oddCount > 0 || evenCount === 0 ? 1 : 2;
  const handleBookActivate = () => {
    if (locked) {
      onLockedClick?.();
      return;
    }
    onOpenSemester(defaultSemester);
  };

  return (
    <div
      onClick={handleBookActivate}
      role="button"
      tabIndex={0}
      aria-disabled={locked || undefined}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          handleBookActivate();
        }
      }}
      className={`mobile-tappable group relative flex flex-col select-none transition-transform pt-[5px] ${
        locked
          ? "cursor-not-allowed opacity-70 saturate-[0.55]"
          : "cursor-pointer active:scale-[0.985]"
      }`}
      style={{
        filter: `drop-shadow(0 6px 8px ${theme.shadowColor})`,
      }}
    >
      <div
        aria-hidden="true"
        className="absolute top-0 left-[14px] right-[4px] h-[7px] rounded-t-[7px] overflow-hidden z-0"
        style={{
          backgroundColor: theme.backLipBg,
          paddingTop: "2px",
          paddingRight: "2px",
        }}
      >
        <div
          className="w-full h-full rounded-tl-[4px] rounded-tr-[5px]"
          style={{
            background:
              "repeating-linear-gradient(180deg, #FFFDF8 0px, #FFFDF8 1.5px, #E9E2D2 1.5px, #E9E2D2 2.5px)",
          }}
        />
      </div>

      <div className="relative z-10 flex w-full">
        <div
          className="w-[20px] rounded-tl-[9px] rounded-bl-[7px] relative shrink-0 flex flex-col justify-between py-3 -mt-[2px]"
          style={{
            background: theme.spineBg,
            boxShadow:
              "inset 1.5px 1px 1.5px rgba(255,255,255,0.4), inset -2.5px 0 3px rgba(0,0,0,0.2)",
          }}
        >
          <div className="space-y-1">
            <div className="h-[2.5px] w-full opacity-85" style={{ backgroundColor: theme.bandColor }} />
            <div className="h-[1.5px] w-full opacity-60" style={{ backgroundColor: theme.bandColor }} />
          </div>
          <div className="space-y-1">
            <div className="h-[1.5px] w-full opacity-60" style={{ backgroundColor: theme.bandColor }} />
            <div className="h-[2.5px] w-full opacity-85" style={{ backgroundColor: theme.bandColor }} />
          </div>
        </div>

        <div
          aria-hidden="true"
          className="w-[2.5px] shrink-0"
          style={{
            background: `linear-gradient(90deg, ${theme.hingeColor} 0%, rgba(255,255,255,0.45) 100%)`,
          }}
        />

        <div
          className="relative flex-1 rounded-r-[13px] border border-l-0 px-3 py-2.5 flex items-center justify-between gap-2.5"
          style={{
            background: theme.coverBg,
            borderColor: theme.borderColor,
            boxShadow:
              "inset 0 1.5px 0 rgba(255,255,255,0.75), inset -3px -3px 6px rgba(0,0,0,0.08), 0 3px 0 " +
              theme.backLipBg,
          }}
        >
          <div
            aria-hidden="true"
            className="absolute -top-[6px] right-3.5 w-[13px] h-[23px] z-20"
            style={{
              background: theme.ribbonBg,
              clipPath: "polygon(0 0, 100% 0, 100% 100%, 50% 76%, 0 100%)",
              filter: "drop-shadow(0 2px 2px rgba(0,0,0,0.22))",
            }}
          />

          <div className="flex flex-col items-center justify-center text-center min-w-[92px] max-w-[108px] shrink-0 px-1">
            <h3
              className="text-[14.5px] font-extrabold tracking-tight leading-tight whitespace-nowrap"
              style={{ color: theme.titleColor }}
            >
              {title}
            </h3>
            <EmblemIcon
              className="w-6 h-6 stroke-[1.75] mt-1"
              style={{ color: theme.iconColor }}
            />
          </div>

          <div className="flex-1 min-w-0 bg-white/95 backdrop-blur-xs border border-white rounded-[11px] overflow-hidden shadow-[0_3px_10px_rgba(0,0,0,0.08)] divide-y divide-black/[0.06] pr-1">
            {[
              { sem: 1, label: "Odd Semester", count: oddCount },
              { sem: 2, label: "Even Semester", count: evenCount },
            ].map(({ sem, label, count }) => (
              <button
                key={sem}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  if (locked) {
                    onLockedClick?.();
                    return;
                  }
                  onOpenSemester(sem);
                }}
                className={`w-full px-2.5 py-2 flex items-center justify-between gap-1.5 transition-colors ${
                  locked ? "cursor-not-allowed" : "active:bg-[#F2F8EE] cursor-pointer"
                }`}
              >
                <span className="flex items-center gap-1.5 text-[11.5px] font-bold text-[#1C2C20] truncate">
                  <Calendar className="w-3.5 h-3.5 text-[#5D6D61] shrink-0" />
                  <span className="truncate">{label}</span>
                </span>
                {locked ? (
                  <span className="flex items-center gap-1 text-[10px] font-semibold text-[#7A8B7E] shrink-0">
                    <Lock className="w-3 h-3" />
                    <span>Restricted</span>
                  </span>
                ) : (
                  <span className="flex items-center gap-1 text-[10.5px] font-bold text-[#5E6F63] shrink-0 tabular-nums">
                    {count > 0 && (
                      <span className="px-1.5 py-[1px] rounded-full bg-[#EEF5EA] text-[#1D632B] text-[9.5px]">
                        {count}
                      </span>
                    )}
                    <ChevronRight className="w-3.5 h-3.5 text-[#5E6F63]" />
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Main Mobile Page ──────────────────────────────────────────────────────────
export default function MobileFacultyNotesPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const toast = useMobileToast();

  const [uploadOpen, setUploadOpen] = useState(false);
  const [previewFile, setPreviewFile] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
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

  const allSubjects = useMemo(
    () => classes.flatMap(c => c.subjects.map(s => ({ ...s, class_name: c.class_name }))),
    [classes]
  );

  const ugTargetClasses = useMemo(() => {
    if (isHOD || targetClasses.length === 0) return ALL_UG_CLASSES;
    return ALL_UG_CLASSES.filter(c => targetClasses.includes(c));
  }, [isHOD, targetClasses]);

  const pgTargetClasses = useMemo(() => {
    if (isHOD || targetClasses.length === 0) return ALL_PG_CLASSES;
    return ALL_PG_CLASSES.filter(c => targetClasses.includes(c));
  }, [isHOD, targetClasses]);

  const showUgShelf = isHOD || isStudent || ugTargetClasses.length > 0 || pgTargetClasses.length === 0;
  const showPgShelf = isHOD || isStudent || pgTargetClasses.length > 0 || ugTargetClasses.length === 0;
  const ugLocked = isStudent && studentLevel === "PG";
  const pgLocked = isStudent && studentLevel === "UG";
  const isBookLocked = (book) => {
    if (isHOD || isStudent || isLoading) return false;
    return !book.classes.some((c) => targetClasses.includes(c));
  };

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
      const matching = allSubjects.filter(s => groupClasses.includes(s.class_name));
      result[key] = {
        oddCount: matching.filter(s => Number(s.semester || 1) === 1).length,
        evenCount: matching.filter(s => Number(s.semester) === 2).length,
      };
    });
    return result;
  }, [allSubjects]);

  const ugBooks = [
    { key: "UG_Y1", title: "1st Year", themeKey: "ug1", classes: ["UG_1A", "UG_1B"] },
    { key: "UG_Y2", title: "2nd Year", themeKey: "ug2", classes: ["UG_2A", "UG_2B"] },
    { key: "UG_Y3", title: "3rd Year", themeKey: "ug3", classes: ["UG_3A", "UG_3B"] },
  ];

  const pgBooks = [
    { key: "PG_Y1", title: "PG 1st Year", themeKey: "pg1", classes: ["PG_1A"] },
    { key: "PG_Y2", title: "PG 2nd Year", themeKey: "pg2", classes: ["PG_2A"] },
  ];

  const handleDelete = async () => {
    if (!confirmDelete) return;
    setDeleting(true);
    try {
      const { type, id, className, subjectId, unitId } = confirmDelete;
      if (type === "subject") await deleteSubject(className, id);
      else if (type === "unit") await deleteUnit(className, subjectId, id);
      else if (type === "file") await deleteFile(className, subjectId, unitId, id);
      toast.add("Deleted successfully");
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

  const hasSearch = searchQuery.trim().length > 0;

  return (
    <div
      className="mobile-fade-in -mx-4 -mt-4 px-4 pt-3.5 pb-24 min-h-full space-y-3.5 font-['Plus_Jakarta_Sans','Inter',sans-serif]"
      style={{
        background: "linear-gradient(180deg, #FBF8EF 0%, #F7F3E7 100%)",
      }}
    >
      <MobileToastStack toasts={toast.toasts} />

      {/* ── Study Library Header ── */}
      <header className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <OpenGreenBookLogo className="w-12 h-10 shrink-0" />
            <div className="min-w-0">
              <p className="text-[9.5px] font-extrabold uppercase tracking-[0.16em] text-[#66786B] leading-none mb-1">
                Study Library
              </p>
              <h1 className="text-[22px] font-extrabold text-[#15241A] tracking-tight leading-none">
                Notes &amp; Docs
              </h1>
            </div>
          </div>

          <MobileHeaderBooksVignette />
        </div>

        {/* Full-Width Rounded Search Pill */}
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
              className="absolute right-3 p-1 text-[#7A8B7E] hover:text-[#15241A]"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </header>

      {/* ── Main Content: Study Library Book Cards OR Live Search Results ── */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-3">
          <Loader2 className="w-7 h-7 text-[#248D37] animate-spin" />
          <p className="text-xs text-[#647769] font-semibold">Loading study library...</p>
        </div>
      ) : error ? (
        <div className="bg-white border border-[#E7DEC9] rounded-3xl p-6 text-center">
          <AlertCircle className="w-8 h-8 mx-auto mb-2 text-red-500 opacity-80" />
          <p className="text-xs font-bold text-slate-700">Failed to load notes</p>
        </div>
      ) : hasSearch ? (
        <div className="space-y-3">
          <div className="flex items-center justify-between bg-white border border-[#E7DEC9] rounded-2xl px-3.5 py-2.5 shadow-2xs">
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="inline-flex items-center gap-1 text-xs font-bold text-[#1D632B]"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Library
            </button>
            <span className="text-[11px] font-bold text-[#1D632B] bg-[#EBF7DC] px-2.5 py-0.5 rounded-full">
              {filteredClasses.reduce((sum, c) => sum + c.subjects.length, 0)} subjects
            </span>
          </div>

          {filteredClasses.length === 0 ? (
            <div className="bg-white border border-[#E7DEC9] rounded-3xl p-8 text-center">
              <div className="w-12 h-12 rounded-2xl bg-[#EBF7DC] flex items-center justify-center mx-auto mb-3">
                <FolderOpen className="w-6 h-6 text-[#248D37]" />
              </div>
              <p className="text-sm font-extrabold text-[#15241A] mb-1">No matching notes</p>
              <p className="text-xs text-[#647769] font-medium">Try another subject, unit, or file name.</p>
            </div>
          ) : (
            filteredClasses.map(cls =>
              cls.subjects.map(subject => (
                <MobileSubjectCard
                  key={subject.id}
                  subject={subject}
                  className={cls.class_name}
                  canDeleteItem={canDeleteItem}
                  onDeleteSubject={setConfirmDelete}
                  onDeleteUnit={setConfirmDelete}
                  onDeleteFile={setConfirmDelete}
                  onPreviewFile={setPreviewFile}
                />
              ))
            )
          )}
        </div>
      ) : (
        <div className="space-y-3.5">
          {showUgShelf && (
            <section className="rounded-[22px] bg-[#FCF9F0]/90 border border-[#ECE4D1] p-3.5 shadow-[0_8px_22px_-14px_rgba(95,70,28,0.16)] space-y-2.5">
              <div className="flex items-center justify-between gap-2 px-0.5">
                <div className="flex items-center gap-2">
                  <GraduationCap className="w-5 h-5 text-[#15241A]" />
                  <h2 className="text-[15px] font-extrabold text-[#15241A] tracking-tight">
                    Undergraduate
                  </h2>
                </div>
                {ugLocked ? (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#EDE5D0] text-[#6E5C3B] border border-[#DDD1B5]">
                    <Lock className="w-2.5 h-2.5" />
                    UG Only
                  </span>
                ) : studentSection ? (
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#E6F4DF] text-[#1D632B] border border-[#C6E4BC]">
                    Section {studentSection}
                  </span>
                ) : null}
              </div>

              <div className="space-y-2.5">
                {ugBooks.map((book) => {
                  const s = yearStats[book.key] || { oddCount: 0, evenCount: 0 };
                  const bookLocked = ugLocked || isBookLocked(book);
                  return (
                    <MobileHorizontalYearBook
                      key={book.key}
                      title={book.title}
                      themeKey={book.themeKey}
                      oddCount={s.oddCount}
                      evenCount={s.evenCount}
                      locked={bookLocked}
                      onLockedClick={() =>
                        toast.add(
                          isStudent
                            ? "Undergraduate notes are restricted to UG students"
                            : `You are not assigned to any classes in ${book.title}`,
                          "error"
                        )
                      }
                      onOpenSemester={(sem) => navigate(`/notes/${book.key}/${sem}`)}
                    />
                  );
                })}
              </div>
            </section>
          )}

          {showPgShelf && (
            <section className="rounded-[22px] bg-[#FCF9F0]/90 border border-[#ECE4D1] p-3.5 shadow-[0_8px_22px_-14px_rgba(95,70,28,0.16)] space-y-2.5">
              <div className="flex items-center justify-between gap-2 px-0.5">
                <div className="flex items-center gap-2">
                  <GraduationCap className="w-5 h-5 text-[#15241A]" />
                  <h2 className="text-[15px] font-extrabold text-[#15241A] tracking-tight">
                    Postgraduate
                  </h2>
                </div>
                {pgLocked ? (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#EDE5D0] text-[#6E5C3B] border border-[#DDD1B5]">
                    <Lock className="w-2.5 h-2.5" />
                    PG Only
                  </span>
                ) : studentSection ? (
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#E6F4DF] text-[#1D632B] border border-[#C6E4BC]">
                    Section {studentSection}
                  </span>
                ) : null}
              </div>

              <div className="space-y-2.5">
                {pgBooks.map((book) => {
                  const s = yearStats[book.key] || { oddCount: 0, evenCount: 0 };
                  const bookLocked = pgLocked || isBookLocked(book);
                  return (
                    <MobileHorizontalYearBook
                      key={book.key}
                      title={book.title}
                      themeKey={book.themeKey}
                      oddCount={s.oddCount}
                      evenCount={s.evenCount}
                      locked={bookLocked}
                      onLockedClick={() =>
                        toast.add(
                          isStudent
                            ? "Postgraduate notes are restricted to PG students"
                            : `You are not assigned to any classes in ${book.title}`,
                          "error"
                        )
                      }
                      onOpenSemester={(sem) => navigate(`/notes/${book.key}/${sem}`)}
                    />
                  );
                })}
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
          onClick={() => setUploadOpen(true)}
        />
      )}

      {/* Upload Sheet */}
      <UploadSheet
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
        targetClasses={targetClasses}
        existingSubjects={allSubjects}
        onSuccess={() => queryClient.invalidateQueries({ queryKey: ["notes-all"] })}
        toast={toast}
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
