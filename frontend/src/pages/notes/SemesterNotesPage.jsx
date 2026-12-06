import { useState, useMemo, useEffect } from "react";
import { useParams, useNavigate, Navigate } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  FileText, Search, X, Mail, Bell, CloudUpload, ChevronRight,
  LayoutGrid, GraduationCap, Plus, FolderOpen, Folder, Trash2,
  AlertCircle, Eye, Download, Clock, BookOpen, Users, Layers,
  Calendar, List, ChevronDown, ArrowLeftRight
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
 * Floating sunlit oak shelf with a lush trailing planter and olive/sage books,
 * resting above the top-right edge of the semester hero banner.
 */
function ShelfPlanterAndBooks() {
  return (
    <svg
      viewBox="0 0 320 92"
      className="w-[295px] h-[85px] pointer-events-none select-none overflow-visible"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="spShelfWood" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F0BE7C" />
          <stop offset="55%" stopColor="#DCA057" />
          <stop offset="100%" stopColor="#B87D37" />
        </linearGradient>
        <linearGradient id="spPotCream" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#F5EFE2" />
          <stop offset="100%" stopColor="#DDD2BC" />
        </linearGradient>
        <linearGradient id="spLeafBright" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#8EE04F" />
          <stop offset="100%" stopColor="#3B8E26" />
        </linearGradient>
        <linearGradient id="spLeafDeep" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#5BB63D" />
          <stop offset="100%" stopColor="#235A1A" />
        </linearGradient>
      </defs>

      {/* Soft ambient wall shadow under shelf */}
      <ellipse cx="170" cy="76" rx="130" ry="7" fill="rgba(120, 88, 42, 0.14)" />

      {/* Books Standing on Right Half of Shelf */}
      <g>
        <rect x="178" y="20" width="14" height="51" rx="2.5" fill="#2B6E3A" />
        <rect x="180" y="26" width="10" height="2" fill="#A5D9A0" opacity="0.6" />
        <rect x="180" y="61" width="10" height="2" fill="#A5D9A0" opacity="0.6" />

        <rect x="193" y="26" width="12" height="45" rx="2" fill="#E8E4D3" />
        <rect x="195" y="32" width="8" height="2" fill="#BFB89E" />

        <rect x="206" y="18" width="15" height="53" rx="2.5" fill="#509446" />
        <rect x="208" y="25" width="11" height="2.5" fill="#D2EFC6" opacity="0.7" />

        <rect x="222" y="29" width="11" height="42" rx="2" fill="#A4C977" />
        <rect x="234" y="21" width="14" height="50" rx="2.5" fill="#68A456" />
        <rect x="236" y="62" width="10" height="2" fill="#D9F0CA" opacity="0.7" />

        <rect x="249" y="24" width="12" height="47" rx="2" fill="#DDF0CC" stroke="#B7D7A2" strokeWidth="0.8" />
        <rect x="262" y="28" width="11" height="43" rx="2" fill="#467E42" />
      </g>

      {/* Sunlit Wooden Shelf Board */}
      <rect x="42" y="69" width="256" height="9" rx="4.5" fill="url(#spShelfWood)" />
      <rect x="45" y="70" width="250" height="2" rx="1" fill="#FBE1B8" opacity="0.75" />

      {/* Back Foliage Behind Planter */}
      <g>
        <path d="M84 44 C72 22, 62 14, 70 8 C82 10, 88 26, 86 44 Z" fill="url(#spLeafDeep)" />
        <path d="M95 42 C88 18, 92 4, 102 4 C112 12, 108 28, 97 42 Z" fill="url(#spLeafBright)" />
        <path d="M108 44 C112 20, 124 8, 134 14 C132 28, 120 38, 108 44 Z" fill="url(#spLeafBright)" />
        <path d="M116 46 C128 30, 144 24, 148 34 C140 44, 126 48, 116 46 Z" fill="url(#spLeafDeep)" />
        <path d="M74 46 C58 32, 46 28, 48 38 C56 46, 66 48, 74 46 Z" fill="url(#spLeafBright)" />
      </g>

      {/* Ceramic Pot */}
      <path d="M72 44 L118 44 C116 62, 109 69, 104 69 L86 69 C81 69, 74 62, 72 44 Z" fill="url(#spPotCream)" stroke="#D4C7AE" strokeWidth="0.9" />
      <ellipse cx="95" cy="44" rx="23" ry="4" fill="#FDF9F0" stroke="#D7CCB6" strokeWidth="0.8" />

      {/* Trailing Front Vines */}
      <g>
        <path d="M76 47 C62 56, 56 68, 60 80" stroke="#3E8A29" strokeWidth="1.5" fill="none" strokeLinecap="round" />
        <ellipse cx="64" cy="56" rx="5.5" ry="3.5" transform="rotate(-25 64 56)" fill="url(#spLeafBright)" />
        <ellipse cx="58" cy="68" rx="5" ry="3.2" transform="rotate(-15 58 68)" fill="url(#spLeafDeep)" />
        <ellipse cx="61" cy="80" rx="4.5" ry="3" transform="rotate(15 61 80)" fill="url(#spLeafBright)" />

        <path d="M88 47 C82 60, 80 76, 82 88" stroke="#357A23" strokeWidth="1.5" fill="none" strokeLinecap="round" />
        <ellipse cx="83" cy="60" rx="5" ry="3.3" transform="rotate(20 83 60)" fill="url(#spLeafDeep)" />
        <ellipse cx="81" cy="74" rx="5" ry="3.2" transform="rotate(-20 81 74)" fill="url(#spLeafBright)" />
        <ellipse cx="83" cy="87" rx="4.2" ry="2.8" transform="rotate(10 83 87)" fill="url(#spLeafDeep)" />

        <path d="M114 46 C126 54, 134 64, 132 76" stroke="#3E8A29" strokeWidth="1.5" fill="none" strokeLinecap="round" />
        <ellipse cx="123" cy="54" rx="5.5" ry="3.5" transform="rotate(28 123 54)" fill="url(#spLeafBright)" />
        <ellipse cx="132" cy="66" rx="5" ry="3.2" transform="rotate(20 132 66)" fill="url(#spLeafDeep)" />
      </g>
    </svg>
  );
}

/**
 * Hero Banner Decorative Stack of Books, Graduation Cap, and Botanical Leaves.
 */
function BannerBooksGradCapArt() {
  return (
    <svg
      viewBox="0 0 210 135"
      className="w-[178px] h-[115px] lg:w-[200px] lg:h-[128px] pointer-events-none select-none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="bgGreenLeaf" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#94E24B" />
          <stop offset="100%" stopColor="#2C8923" />
        </linearGradient>
        <linearGradient id="bgLeafDark" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#56B53B" />
          <stop offset="100%" stopColor="#1D661A" />
        </linearGradient>
        <linearGradient id="bgOrangeBook" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#DF7C12" />
          <stop offset="50%" stopColor="#F59B23" />
          <stop offset="100%" stopColor="#E68816" />
        </linearGradient>
        <linearGradient id="bgCreamBook" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#D7B57E" />
          <stop offset="45%" stopColor="#F3DCAD" />
          <stop offset="100%" stopColor="#E4C68E" />
        </linearGradient>
        <linearGradient id="bgCapNavy" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#3B4559" />
          <stop offset="100%" stopColor="#1C2433" />
        </linearGradient>
      </defs>

      {/* Botanical Leaves Fanning Out Behind Books */}
      <g>
        <path d="M52 108 C30 92, 16 68, 22 48 C38 56, 52 80, 56 108 Z" fill="url(#bgGreenLeaf)" />
        <path d="M66 102 C44 80, 38 52, 50 36 C64 52, 72 78, 70 102 Z" fill="url(#bgLeafDark)" />
        <path d="M44 114 C22 108, 10 94, 14 82 C28 84, 42 98, 48 114 Z" fill="url(#bgLeafDark)" />
        <path d="M158 108 C178 86, 188 60, 182 40 C166 52, 156 78, 154 108 Z" fill="url(#bgGreenLeaf)" />
        <path d="M168 112 C188 100, 198 82, 192 70 C178 76, 168 94, 164 112 Z" fill="url(#bgLeafDark)" />
        <path d="M144 96 C154 68, 168 48, 178 48 C178 68, 164 88, 146 98 Z" fill="url(#bgLeafDark)" opacity="0.8" />
      </g>

      {/* Contact Shadow */}
      <ellipse cx="108" cy="119" rx="74" ry="8" fill="rgba(25, 75, 30, 0.16)" />

      {/* Bottom Orange Hardcover Book */}
      <g>
        <path d="M44 94 L164 94 C169 94, 172 98, 172 104 C172 110, 169 114, 164 114 L44 114 C38 114, 34 110, 34 104 C34 98, 38 94, 44 94 Z" fill="url(#bgOrangeBook)" />
        <path d="M47 97.5 L166 97.5 L166 110.5 L47 110.5 C43 110.5, 41 107.5, 41 104 C41 100.5, 43 97.5, 47 97.5 Z" fill="#FFFDF6" />
        <line x1="54" y1="102" x2="156" y2="102" stroke="#E8DEC8" strokeWidth="1.2" />
        <line x1="54" y1="106" x2="156" y2="106" stroke="#E8DEC8" strokeWidth="1.2" />
        <rect x="34" y="94" width="12" height="20" rx="5" fill="#C96A0A" />
      </g>

      {/* Middle Warm Cream Hardcover Book */}
      <g transform="translate(8, -21)">
        <path d="M46 94 L158 94 C163 94, 166 98, 166 104 C166 110, 163 114, 158 114 L46 114 C40 114, 36 110, 36 104 C36 98, 40 94, 46 94 Z" fill="url(#bgCreamBook)" />
        <path d="M49 97.5 L160 97.5 L160 110.5 L49 110.5 C45 110.5, 43 107.5, 43 104 C43 100.5, 45 97.5, 49 97.5 Z" fill="#FFFDF8" />
        <line x1="55" y1="102" x2="150" y2="102" stroke="#EADFC9" strokeWidth="1.2" />
        <line x1="55" y1="106" x2="150" y2="106" stroke="#EADFC9" strokeWidth="1.2" />
        <rect x="36" y="94" width="12" height="20" rx="5" fill="#C49A5E" />
      </g>

      {/* Graduation Cap Sitting on Top Book */}
      <g transform="translate(0, -4)">
        {/* Cap Crown Base */}
        <path d="M78 60 L140 60 L138 74 C138 78, 124 82, 109 82 C94 82, 80 78, 80 74 Z" fill="#1E2738" />
        {/* Cap Mortarboard */}
        <polygon points="109,32 162,51 109,69 56,51" fill="url(#bgCapNavy)" stroke="#4E5B74" strokeWidth="1.2" strokeLinejoin="round" />
        <polygon points="109,34 156,51 109,67 62,51" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="1" />
        {/* Top Button */}
        <circle cx="109" cy="50" r="3" fill="#F2B830" />
        {/* Golden Tassel */}
        <path d="M109 50 Q129 53 142 64 L142 82" fill="none" stroke="#EAA621" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M138 82 L146 82 L147 93 L137 93 Z" fill="#F4B732" />
      </g>
    </svg>
  );
}

/**
 * Natural numeric-aware unit name sort ("Unit 1", "Unit 2", ..., "Unit 10").
 */
function sortUnitsNaturally(units = []) {
  return [...units].sort((a, b) =>
    (a.name || "").localeCompare(b.name || "", undefined, { numeric: true, sensitivity: "base" })
  );
}

/**
 * Upgraded Subject Card / Row matching reference Image 2:
 * - Category icon badge
 * - Subject title + unit/file count
 * - Interactive Unit Chips (Unit 1, Unit 2, Unit 3, +N) that open directly to that unit
 * - Grid & List layout variants
 */
function SemesterSubjectTile({
  subject,
  index,
  viewMode = "grid",
  canDelete,
  onOpen,
  onDelete,
}) {
  const theme = getSubjectTheme(subject.name, index);
  const Icon = theme.Icon;
  const sortedUnits = useMemo(() => sortUnitsNaturally(subject.units || []), [subject.units]);
  const totalFiles = sortedUnits.reduce((acc, u) => acc + (u.files?.length || 0), 0);
  const visibleUnits = sortedUnits.slice(0, 3);
  const extraCount = Math.max(0, sortedUnits.length - 3);

  if (viewMode === "list") {
    return (
      <div
        onClick={() => onOpen(subject, sortedUnits[0]?.name || "Unit 1")}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onOpen(subject, sortedUnits[0]?.name || "Unit 1");
          }
        }}
        className={`group bg-white border border-[#E7E2D4] ${theme.borderHover} rounded-2xl px-4 py-3 shadow-[0_4px_14px_-10px_rgba(25,45,25,0.12)] hover:shadow-[0_10px_24px_-12px_rgba(25,75,30,0.18)] transition-all duration-200 cursor-pointer flex flex-wrap sm:flex-nowrap items-center justify-between gap-3`}
      >
        <div className="flex items-center gap-3.5 min-w-0 flex-1">
          <div className={`w-10 h-10 rounded-xl ${theme.iconBg} ${theme.iconColor} flex items-center justify-center shrink-0`}>
            <Icon className="w-5 h-5 stroke-[1.9]" />
          </div>
          <div className="min-w-0">
            <h3 className="text-[14.5px] font-extrabold text-[#142318] truncate group-hover:text-[#186B29] transition-colors">
              {subject.name}
            </h3>
            <p className="text-[11.5px] font-semibold text-[#5E6F63] mt-0.5 truncate">
              {sortedUnits.length} {sortedUnits.length === 1 ? "Unit" : "Units"} · {totalFiles} {totalFiles === 1 ? "File" : "Files"}
              {subject.created_by?.name ? ` · by ${subject.created_by.name}` : ""}
            </p>
          </div>
        </div>

        {/* Inline Unit Chips */}
        <div className="flex items-center gap-1.5 flex-wrap">
          {visibleUnits.map((unit) => (
            <button
              key={unit.id}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onOpen(subject, unit.name);
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#F4FAF2] hover:bg-[#E1F3DB] border border-[#D7EAD0] text-[#1A6228] text-[11px] font-bold transition-colors cursor-pointer"
            >
              <Folder className="w-3 h-3 shrink-0" />
              <span>{unit.name}</span>
            </button>
          ))}
          {extraCount > 0 && (
            <span className="px-2 py-1 rounded-lg bg-[#E4F4DF] text-[#176426] text-[11px] font-extrabold">
              +{extraCount}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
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
              <Trash2 className="w-4 h-4" />
            </button>
          )}
          <span className="w-7 h-7 rounded-full flex items-center justify-center text-[#5E6F63] group-hover:bg-[#196D29] group-hover:text-white transition-all">
            <ChevronRight className="w-4 h-4" />
          </span>
        </div>
      </div>
    );
  }

  return (
    <div
      onClick={() => onOpen(subject, sortedUnits[0]?.name || "Unit 1")}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onOpen(subject, sortedUnits[0]?.name || "Unit 1");
        }
      }}
      title={subject.created_by?.name ? `Faculty: ${subject.created_by.name}` : undefined}
      className={`group relative overflow-hidden bg-white border border-[#EAE5D7] ${theme.borderHover} rounded-2xl p-4 shadow-[0_6px_18px_-10px_rgba(25,45,25,0.12)] hover:shadow-[0_14px_28px_-12px_rgba(25,85,35,0.18)] hover:-translate-y-0.5 transition-all duration-200 cursor-pointer flex flex-col justify-between gap-3.5 min-h-[118px]`}
    >
      {/* Subtle Pastel Corner Glow on Hover */}
      <div
        className="pointer-events-none select-none absolute -right-10 -top-10 w-28 h-28 rounded-full opacity-0 group-hover:opacity-45 transition-opacity duration-300"
        style={{ background: theme.waveColor }}
        aria-hidden="true"
      />

      {/* Top Row: Icon + Subject Info + Actions */}
      <div className="relative z-10 flex items-start justify-between gap-3">
        <div className="flex items-center gap-3.5 min-w-0 flex-1">
          <div className={`w-11 h-11 rounded-xl ${theme.iconBg} ${theme.iconColor} flex items-center justify-center shrink-0`}>
            <Icon className="w-5.5 h-5.5 stroke-[1.9]" />
          </div>

          <div className="min-w-0 flex-1">
            <h3 className="text-[15px] font-extrabold text-[#142318] truncate group-hover:text-[#186B29] transition-colors">
              {subject.name}
            </h3>
            <p className="text-[12px] font-semibold text-[#5E6F63] mt-0.5 truncate">
              {sortedUnits.length} {sortedUnits.length === 1 ? "Unit" : "Units"} · {totalFiles} {totalFiles === 1 ? "File" : "Files"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0 pt-0.5">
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
          <span className="w-7 h-7 rounded-full flex items-center justify-center text-[#5E6F63] group-hover:bg-[#196D29] group-hover:text-white transition-all">
            <ChevronRight className="w-4 h-4" />
          </span>
        </div>
      </div>

      {/* Bottom Row: Interactive Unit Chips */}
      <div className="relative z-10 flex items-center gap-1.5 flex-wrap">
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
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#F5FAF3] hover:bg-[#E2F3DC] border border-[#DCECD5] text-[#1D5E29] text-[11px] font-bold transition-colors cursor-pointer"
              >
                <Folder className="w-3 h-3 shrink-0" />
                <span>{unit.name}</span>
              </button>
            ))}
            {extraCount > 0 && (
              <span className="px-2 py-1 rounded-lg bg-[#E4F4DF] text-[#176426] text-[11px] font-extrabold">
                +{extraCount}
              </span>
            )}
          </>
        ) : (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#FAF8F2] border border-[#EAE5D7] text-[#839487] text-[11px] font-semibold">
            <FolderOpen className="w-3 h-3 shrink-0" />
            No units yet
          </span>
        )}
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
  const [selectedSection, setSelectedSection] = useState("");
  const [sortBy, setSortBy] = useState("name"); // name | files | units | recent
  const [viewMode, setViewMode] = useState("grid"); // grid | list
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSubjectState, setSelectedSubjectState] = useState(null); // { id, unitName }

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

  // Keep selectedSection synced when switching academic years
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

  // Full unfiltered subjects & stats for the active Class + Semester (drives the Hero Banner metrics)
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
      contributorsList: Array.from(contributors),
    };
  }, [activeClassSubjectsRaw]);

  // Search-filtered & sorted subjects for the active class + semester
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

  // Flat list of files for the active class & semester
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

  const activeSubjectModalObj = useMemo(() => {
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
  const levelShort = yearMeta.level === "Undergraduate" ? "UG" : "PG";

  return (
    <>
      <div
        className="relative -mx-4 px-4 lg:px-6 pt-3 pb-12 min-h-screen font-['Plus_Jakarta_Sans','Inter',sans-serif]"
        style={{
          background:
            "radial-gradient(75% 40% at 75% 0%, rgba(235, 248, 224, 0.55) 0%, rgba(250, 247, 238, 0.94) 52%, #F8F5EC 100%)",
        }}
      >
        <ToastStack toasts={toast.toasts} />

        {/* ═══════════════════════════════════════════════════
             1. INLINE BREADCRUMB (Top-Left, Matches Image 2)
           ═══════════════════════════════════════════════════ */}
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs mb-3 flex-wrap">
          <button
            type="button"
            onClick={() => navigate("/notes")}
            className="text-[#5C6D60] hover:text-[#142318] font-semibold transition-colors cursor-pointer"
          >
            Notes &amp; Docs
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
            className="inline-flex items-center gap-1 text-[#197229] hover:text-[#10531C] font-extrabold transition-colors cursor-pointer"
            title={`Click to switch to ${activeSemester === 1 ? "Even" : "Odd"} Semester`}
          >
            <span>{semesterTitle}</span>
          </button>
        </nav>

        {/* ═══════════════════════════════════════════════════
             2. HEADER ROW (Title Left · Search, Actions, Upload Right)
           ═══════════════════════════════════════════════════ */}
        <header className="flex flex-col lg:flex-row lg:items-center justify-between gap-3.5 mb-5">
          {/* Left: Mint Icon Badge + Year & Semester Title */}
          <div className="flex items-center gap-3.5">
            <button
              type="button"
              onClick={() => navigate("/notes")}
              className="w-12 h-12 rounded-2xl bg-[#E3F5DE] border border-[#C5E4BC] flex items-center justify-center text-[#197229] shadow-2xs hover:scale-105 transition-transform shrink-0 cursor-pointer"
              title="Back to Study Library"
            >
              <BookOpen className="w-5.5 h-5.5 stroke-[2]" />
            </button>
            <div>
              <h1 className="text-[22px] min-[1440px]:text-[26px] font-extrabold text-[#142318] tracking-tight leading-tight">
                {yearMeta.title} &ndash; {semesterTitle}
              </h1>
              <p className="text-[12px] min-[1440px]:text-[13px] text-[#5B6D60] font-medium mt-0.5">
                Class-wise study materials for {levelShort} {yearMeta.title} {semesterTitle}.
              </p>
            </div>
          </div>

          {/* Right: Search + Mail/Bell + Upload Notes */}
          <div className="flex items-center gap-2.5 flex-wrap justify-end">
            <div className="relative w-full sm:w-[240px] xl:w-[270px]">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#7A8B7E] pointer-events-none" />
              <input
                type="text"
                placeholder="Search subjects, units or files..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full h-10 pl-9.5 pr-8 rounded-full border border-[#E5DEC9] bg-white text-[#142318] placeholder:text-[#88988B] text-xs font-medium shadow-[0_3px_12px_-6px_rgba(80,60,20,0.16)] focus:outline-none focus:ring-2 focus:ring-[#248D37]/20 focus:border-[#248D37] transition-all"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#7A8B7E] hover:text-[#142318] p-0.5 cursor-pointer"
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
                onClick={() => openUploadModal(activeClassName)}
                className="inline-flex items-center gap-1.5 px-4.5 h-10 rounded-full text-xs font-extrabold text-white bg-gradient-to-b from-[#34B444] to-[#137421] hover:brightness-105 shadow-[0_6px_16px_-4px_rgba(19,116,33,0.42)] transition-all active:scale-95 shrink-0 cursor-pointer"
              >
                <CloudUpload className="w-4 h-4 stroke-[2.2]" />
                <span>Upload Notes</span>
              </button>
            )}
          </div>
        </header>

        {/* ═══════════════════════════════════════════════════
             3. CLASS SWITCHER CAPSULE + FLOATING SHELF DECOR
           ═══════════════════════════════════════════════════ */}
        <div className="relative flex items-end justify-between gap-4 mb-3.5">
          {/* Class A / Class B Toggle Pill */}
          <div className="inline-flex items-center p-1 bg-white border border-[#E5DEC9] rounded-full shadow-[0_3px_12px_-6px_rgba(30,50,25,0.12)] gap-1 relative z-20">
            {yearClasses.map((cn) => {
              const active = cn === activeClassName;
              const classLetter = cn.slice(-1);
              const classLabel = cn.replace("_", " ");
              return (
                <button
                  key={cn}
                  type="button"
                  onClick={() => setSelectedSection(cn)}
                  className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs transition-all cursor-pointer ${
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

          {/* Right Hanging Planter + Books Shelf Illustration */}
          <div className="hidden lg:block -mb-5 mr-4 relative z-20">
            <ShelfPlanterAndBooks />
          </div>
        </div>

        {/* ═══════════════════════════════════════════════════
             4. HERO SEMESTER BANNER CARD (Matches Image 2)
           ═══════════════════════════════════════════════════ */}
        <section
          className="relative overflow-hidden rounded-[22px] border border-[#CBE6C2] px-5 py-4 lg:px-7 lg:py-5 mb-5 shadow-[0_12px_28px_-14px_rgba(30,95,40,0.2)]"
          style={{
            background: "linear-gradient(115deg, #F5FBF3 0%, #E7F6E2 54%, #D4EFC8 100%)",
          }}
        >
          {/* Soft Botanical Background Curves */}
          <div
            className="pointer-events-none select-none absolute -left-12 -bottom-16 w-52 h-52 rounded-full bg-white/45 blur-xl"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none select-none absolute right-24 -top-14 w-64 h-64 rounded-full bg-[#BEE8AF]/35 blur-xl"
            aria-hidden="true"
          />

          <div className="relative z-10 flex flex-wrap items-center justify-between gap-5 md:pr-44 lg:pr-52">
            {/* Left Calendar Icon + Active Class Badge + Semester Heading */}
            <div className="flex items-center gap-4">
              <div className="w-13 h-13 lg:w-14 lg:h-14 rounded-2xl bg-white/85 border border-[#C6E4BC] flex items-center justify-center text-[#197229] shadow-2xs shrink-0">
                <Calendar className="w-6.5 h-6.5 stroke-[1.9]" />
              </div>

              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-black uppercase tracking-wider text-white bg-[#196D29] shadow-2xs">
                    {activeClassLabel}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleSwitchSemester(activeSemester === 1 ? 2 : 1)}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-bold text-[#1D632B] bg-white/80 hover:bg-white border border-[#C7E2BE] transition-colors cursor-pointer"
                    title={`Switch to ${activeSemester === 1 ? "Even" : "Odd"} Semester`}
                  >
                    <ArrowLeftRight className="w-2.5 h-2.5" />
                    <span>{activeSemester === 1 ? "Even Sem" : "Odd Sem"}</span>
                  </button>
                </div>
                <h2 className="text-[22px] lg:text-[26px] font-black text-[#112416] tracking-tight leading-tight mt-0.5">
                  {semesterTitle}
                </h2>
              </div>
            </div>

            {/* Middle Stats Strip */}
            <div className="flex items-center gap-5 sm:gap-7 flex-wrap">
              <div className="hidden sm:block w-px h-10 bg-[#C2DEC0]" />

              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-white/75 border border-[#CBE6C3] flex items-center justify-center text-[#197229] shrink-0">
                  <Layers className="w-4.5 h-4.5 stroke-[2]" />
                </div>
                <div>
                  <p className="text-[19px] font-black text-[#122617] leading-none">
                    {heroMetrics.subjectsCount}
                  </p>
                  <p className="text-[11px] font-semibold text-[#546B59] mt-0.5">
                    {heroMetrics.subjectsCount === 1 ? "Subject" : "Subjects"}
                  </p>
                </div>
              </div>

              <div className="w-px h-9 bg-[#C2DEC0]" />

              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-white/75 border border-[#CBE6C3] flex items-center justify-center text-[#197229] shrink-0">
                  <FileText className="w-4.5 h-4.5 stroke-[2]" />
                </div>
                <div>
                  <p className="text-[19px] font-black text-[#122617] leading-none">
                    {heroMetrics.filesCount}
                  </p>
                  <p className="text-[11px] font-semibold text-[#546B59] mt-0.5">
                    {heroMetrics.filesCount === 1 ? "File" : "Files"}
                  </p>
                </div>
              </div>

              <div className="w-px h-9 bg-[#C2DEC0]" />

              <div
                className="flex items-center gap-2.5"
                title={heroMetrics.contributorsList.length ? heroMetrics.contributorsList.join(", ") : undefined}
              >
                <div className="w-9 h-9 rounded-xl bg-white/75 border border-[#CBE6C3] flex items-center justify-center text-[#197229] shrink-0">
                  <Users className="w-4.5 h-4.5 stroke-[2]" />
                </div>
                <div>
                  <p className="text-[19px] font-black text-[#122617] leading-none">
                    {heroMetrics.contributorsCount}
                  </p>
                  <p className="text-[11px] font-semibold text-[#546B59] mt-0.5">
                    {heroMetrics.contributorsCount === 1 ? "Contributor" : "Contributors"}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Books & Graduation Cap Artwork */}
          <div className="hidden md:block absolute right-3 lg:right-5 bottom-0 z-10 pointer-events-none select-none">
            <BannerBooksGradCapArt />
          </div>
        </section>

        {/* ═══════════════════════════════════════════════════
             5. VIEW TABS + SORT & GRID/LIST CONTROLS
           ═══════════════════════════════════════════════════ */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          {/* Segmented View Tabs */}
          <div className="inline-flex items-center p-1 bg-white border border-[#E5DEC9] rounded-full shadow-[0_3px_10px_-6px_rgba(30,50,25,0.12)] gap-1">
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
                      ? "bg-gradient-to-b from-[#237D34] to-[#145B21] text-white shadow-xs"
                      : "text-[#3D5042] hover:text-[#142318] hover:bg-[#F5F2E6]"
                  }`}
                >
                  <TabIcon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Sort Dropdown + Grid/List View Toggle */}
          <div className="flex items-center gap-2.5 flex-wrap">
            <div className="relative inline-flex items-center bg-white border border-[#E5DEC9] rounded-full shadow-[0_3px_10px_-6px_rgba(30,50,25,0.12)]">
              <span className="pl-3.5 text-xs font-medium text-[#6B7D6F] pointer-events-none select-none">
                Sort by:
              </span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="Sort subjects"
                className="appearance-none bg-transparent pl-1.5 pr-8 py-1.5 text-xs font-extrabold text-[#142318] focus:outline-none cursor-pointer"
              >
                <option value="name">Subject Name</option>
                <option value="files">Most Files</option>
                <option value="units">Most Units</option>
                <option value="recent">Recently Updated</option>
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-[#5E6F63] absolute right-3 pointer-events-none" />
            </div>

            <div className="inline-flex items-center p-1 bg-white border border-[#E5DEC9] rounded-full shadow-[0_3px_10px_-6px_rgba(30,50,25,0.12)] gap-0.5">
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                className={`w-7.5 h-7.5 rounded-full flex items-center justify-center transition-all cursor-pointer ${
                  viewMode === "grid"
                    ? "bg-[#196D29] text-white shadow-2xs"
                    : "text-[#5E6F63] hover:bg-[#F5F2E6]"
                }`}
                title="Grid view"
              >
                <LayoutGrid className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode("list")}
                className={`w-7.5 h-7.5 rounded-full flex items-center justify-center transition-all cursor-pointer ${
                  viewMode === "list"
                    ? "bg-[#196D29] text-white shadow-2xs"
                    : "text-[#5E6F63] hover:bg-[#F5F2E6]"
                }`}
                title="List view"
              >
                <List className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* ═══════════════════════════════════════════════════
             6. MAIN CONTENT AREA FOR ACTIVE CLASS SECTION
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
            {/* TAB 1: SUBJECTS GRID / LIST */}
            {activeTab === "subjects" && (
              <div
                className={
                  viewMode === "grid"
                    ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
                    : "space-y-2.5"
                }
              >
                {visibleSubjects.map((subject, idx) => (
                  <SemesterSubjectTile
                    key={subject.id}
                    subject={subject}
                    index={idx}
                    viewMode={viewMode}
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
                    onClick={() => openCreateModal(activeClassName)}
                    className={`${
                      viewMode === "grid"
                        ? "min-h-[118px] flex-col p-4"
                        : "min-h-[68px] flex-row px-5 py-3"
                    } border-2 border-dashed border-[#B7D7AA] bg-[#FAFDF7]/75 hover:bg-[#EFF8E8] hover:border-[#248D37] rounded-2xl flex items-center justify-center gap-2 text-[#196D29] transition-all cursor-pointer`}
                  >
                    <span className="w-8 h-8 rounded-full border-2 border-[#248D37]/45 bg-white flex items-center justify-center shadow-2xs">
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

            {/* TAB 2: UNITS VIEW */}
            {activeTab === "units" && (
              visibleSubjects.length === 0 ? (
                <EmptyState
                  icon={FolderOpen}
                  title={`No subjects in ${activeClassLabel}`}
                  description={isStaff ? "Create a subject or upload notes for this section." : "No units available yet."}
                />
              ) : (
                <div
                  className={
                    viewMode === "grid"
                      ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
                      : "space-y-4"
                  }
                >
                  {visibleSubjects.map(subject => (
                    <RedesignedSubjectCard
                      key={subject.id}
                      subject={subject}
                      className={activeClassName}
                      canDeleteItem={canDeleteItem}
                      onDeleteSubject={setConfirmDelete}
                      onDeleteUnit={setConfirmDelete}
                      onDeleteFile={setConfirmDelete}
                      onPreviewFile={setPreviewFile}
                      onUploadToSubject={isStaff ? (s) => openUploadModal(activeClassName, s.id) : null}
                    />
                  ))}
                </div>
              )
            )}

            {/* TAB 3: ALL FILES VIEW */}
            {activeTab === "files" && (
              classFiles.length === 0 ? (
                <div className="py-12 text-center bg-white/85 border border-dashed border-[#D3E1C7] rounded-2xl">
                  <FolderOpen className="w-9 h-9 mx-auto mb-2 text-[#9EB3A2]" />
                  <p className="text-sm font-bold text-[#495C4E]">
                    {searchQuery
                      ? `No files matched "${searchQuery}" in ${activeClassLabel}`
                      : `No files uploaded in ${activeClassLabel} yet`}
                  </p>
                </div>
              ) : viewMode === "grid" ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
                  {classFiles.map(file => {
                    const fd = getFileTypeDetails(file.file_type);
                    const FIcon = fd.icon;
                    return (
                      <div
                        key={file.id}
                        className="bg-white border border-[#EAE5D7] hover:border-[#9AD38A] rounded-2xl p-3.5 flex items-center justify-between gap-2.5 shadow-[0_4px_14px_-10px_rgba(25,45,25,0.12)] transition-all"
                      >
                        <div className="flex items-center gap-3 min-w-0 flex-1">
                          <div className="w-10 h-10 rounded-xl bg-[#EBF7DC] text-[#196D29] flex items-center justify-center shrink-0">
                            <FIcon className="w-4.5 h-4.5" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-extrabold text-[#142318] truncate">
                              {file.file_name}
                            </p>
                            <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                              <span className={`text-[9.5px] font-black px-1.5 py-0.5 rounded border ${fd.badgeBg}`}>
                                {fd.label}
                              </span>
                              <span className="text-[11px] font-bold text-[#196D29] truncate">
                                {file.subjectName}
                              </span>
                              <span className="text-[11px] font-semibold text-[#647769]">
                                · {file.unitName}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-0.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => setPreviewFile(file)}
                            className="p-1.5 text-[#5E6F63] hover:text-[#196D29] hover:bg-[#EBF7DC] rounded-lg transition-colors cursor-pointer"
                            title="Preview"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <a
                            href={file.file_url}
                            download
                            target="_blank"
                            rel="noreferrer"
                            className="p-1.5 text-[#5E6F63] hover:text-[#196D29] hover:bg-[#EBF7DC] rounded-lg transition-colors"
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
                                  className: activeClassName,
                                  subjectId: file.subjectId,
                                  unitId: file.unitId,
                                  name: file.file_name,
                                })
                              }
                              className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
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
              ) : (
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
                          <div className="w-9 h-9 rounded-xl bg-[#EBF7DC] text-[#196D29] flex items-center justify-center shrink-0">
                            <FIcon className="w-4 h-4" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-extrabold text-[#142318] truncate">
                              {file.file_name}
                            </p>
                            <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                              <span className={`text-[9.5px] font-black px-1.5 py-0.5 rounded border ${fd.badgeBg}`}>
                                {fd.label}
                              </span>
                              <span className="text-[11px] font-bold text-[#196D29]">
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
                            className="p-2 text-[#5E6F63] hover:text-[#196D29] hover:bg-[#EBF7DC] rounded-lg transition-colors cursor-pointer"
                            title="Preview"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <a
                            href={file.file_url}
                            download
                            target="_blank"
                            rel="noreferrer"
                            className="p-2 text-[#5E6F63] hover:text-[#196D29] hover:bg-[#EBF7DC] rounded-lg transition-colors"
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
                                  className: activeClassName,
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
              )
            )}

            {/* Recent Files Strip for active class (shown under Subjects tab) */}
            {activeTab === "subjects" && classFiles.length > 0 && (
              <section className="pt-2 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-[#196D29]" />
                    <h2 className="text-sm font-extrabold text-[#142318]">
                      Recent Files &middot; {activeClassLabel}
                    </h2>
                  </div>
                  {classFiles.length > 6 && (
                    <button
                      type="button"
                      onClick={() => setActiveTab("files")}
                      className="text-xs font-extrabold text-[#196D29] hover:underline cursor-pointer"
                    >
                      View all ({classFiles.length})
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {classFiles.slice(0, 6).map(file => (
                    <div
                      key={`${activeClassName}-${file.id}`}
                      className="bg-white border border-[#EAE5D7] hover:border-[#B6DAB0] rounded-2xl p-3 flex items-center justify-between gap-2.5 shadow-2xs transition-colors"
                    >
                      <div className="flex items-center gap-2.5 min-w-0 flex-1">
                        <div className="w-9 h-9 rounded-xl bg-[#EBF7DC] text-[#196D29] flex items-center justify-center shrink-0">
                          <BookOpen className="w-4 h-4" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-extrabold text-[#142318] truncate">
                            {file.file_name}
                          </p>
                          <p className="text-[11px] font-semibold text-[#5E6F63] truncate">
                            {file.subjectName} · {file.unitName}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => setPreviewFile(file)}
                          className="p-1.5 text-[#5E6F63] hover:text-[#196D29] hover:bg-[#EBF7DC] rounded-lg transition-colors cursor-pointer"
                          title="Preview"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        <a
                          href={file.file_url}
                          download
                          target="_blank"
                          rel="noreferrer"
                          className="p-1.5 text-[#5E6F63] hover:text-[#196D29] hover:bg-[#EBF7DC] rounded-lg transition-colors"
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
        onClose={() => setSelectedSubjectState(null)}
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
            initialUnitName={selectedSubjectState?.unitName || "Unit 1"}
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
