import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { listClasses, toggleStudentRegistration } from "../../../api/classes";
import {
  listForumMembers,
  listEligibleStudents,
  assignForumMember,
  removeForumMember,
} from "../../../api/forum";
import { useAuth } from "../../../context/AuthContext";
import { Spinner } from "../../../components/ui/Spinner";
import { Avatar } from "../../../components/ui/Avatar";
import { Switch } from "../../../components/ui/Switch";
import { SearchPicker } from "../../../components/shared/SearchPicker";
import MobileSearchBar from "../../components/MobileSearchBar";
import MobileEmptyState from "../../components/MobileEmptyState";
import BottomSheet from "../../layout/BottomSheet";
import { useNavigate, useLocation } from "react-router-dom";
import {
  Users,
  BookOpen,
  Plus,
  Trash2,
  Search,
  Lock,
  GraduationCap,
  ChevronDown,
  Calendar,
  X,
} from "lucide-react";
import { useState, useMemo, useRef, useEffect } from "react";

const CLASS_META = {
  UG_1A: { label: "UG 1A", short: "1A", level: "UG", year: 1 },
  UG_1B: { label: "UG 1B", short: "1B", level: "UG", year: 1 },
  UG_2A: { label: "UG 2A", short: "2A", level: "UG", year: 2 },
  UG_2B: { label: "UG 2B", short: "2B", level: "UG", year: 2 },
  UG_3A: { label: "UG 3A", short: "3A", level: "UG", year: 3 },
  UG_3B: { label: "UG 3B", short: "3B", level: "UG", year: 3 },
  PG_1A: { label: "PG 1A", short: "PG1A", level: "PG", year: 1 },
  PG_2A: { label: "PG 2A", short: "PG2A", level: "PG", year: 2 },
};

const FORUM_ROLE_COLORS = {
  President: "bg-orange-100 text-orange-700",
  "Vice President": "bg-amber-100 text-amber-700",
  Secretary: "bg-emerald-100 text-emerald-700",
  "Joint Secretary": "bg-teal-100 text-teal-700",
  Treasurer: "bg-rose-100 text-rose-700",
  Member: "bg-slate-100 text-slate-600",
};

/**
 * Compact side potted plant SVG accent beside each mobile classroom door.
 */
function MiniSidePlant({ uid }) {
  return (
    <svg
      viewBox="0 0 36 58"
      aria-hidden="true"
      className="w-[22px] h-[36px] shrink-0 pointer-events-none select-none overflow-visible"
    >
      <defs>
        <linearGradient id={`mpLeaf-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#86CA60" />
          <stop offset="100%" stopColor="#2F6A23" />
        </linearGradient>
        <linearGradient id={`mpPot-${uid}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#DAD3C5" />
        </linearGradient>
      </defs>
      <ellipse cx="18" cy="56" rx="9" ry="2" fill="rgba(20,38,24,0.16)" />
      <path d="M18 39 Q16 25 10 14 M18 39 Q18 22 19 8 M18 39 Q21 26 27 16" stroke="#2E6423" strokeWidth="1.4" fill="none" strokeLinecap="round" />
      <path d="M17 29 C10 21, 3 19, 2 24 C6 29, 12 31, 17 29 Z" fill={`url(#mpLeaf-${uid})`} />
      <path d="M19 28 C26 20, 33 19, 34 24 C30 29, 24 30, 19 28 Z" fill={`url(#mpLeaf-${uid})`} />
      <path d="M16 22 C11 13, 12 5, 16 3 C20 8, 20 16, 17 22 Z" fill="#70B650" />
      <path d="M19 22 C24 14, 28 11, 27 7 C22 9, 19 15, 18 22 Z" fill="#509439" />
      <path d="M10 38 L26 38 L24 55 C23.8 56 12.2 56 12 55 Z" fill={`url(#mpPot-${uid})`} stroke="#D5CEC0" strokeWidth="0.7" />
    </svg>
  );
}

/**
 * Individual Mobile Classroom Door Tile matching Image 1:
 * overhead sconce light, side plant, arched wooden door with nameplate,
 * frosted glass inset, handle, 3D door-swing tap animation, and overlapping info card.
 */
function MobileDoorTile({ c, meta, isOpening, isDimmed, onOpenDoor, onRestrictedClick }) {
  const activeMeta = meta || {
    label: c.class_name?.replace("_", " "),
    level: c.class_name?.startsWith("PG") ? "PG" : "UG",
    year: 1,
  };
  const studentCount = c.student_count ?? 0;
  const isClickable = !!c.can_view_details;

  return (
    <button
      type="button"
      aria-disabled={!isClickable || undefined}
      onClick={() => (isClickable ? onOpenDoor(c, activeMeta) : onRestrictedClick?.(c, activeMeta))}
      className={`group relative flex flex-col items-center w-full rounded-[18px] bg-gradient-to-b from-[#FAFBF8] to-[#F3F7F0] border border-[#E3EAE0] p-1.5 pb-1.5 shadow-[0_4px_12px_-6px_rgba(20,40,25,0.12)] transition-all duration-300 text-left overflow-hidden ${
        isClickable ? "active:scale-[0.97] cursor-pointer" : "opacity-75 cursor-not-allowed"
      } ${isDimmed ? "opacity-45 scale-[0.98]" : ""} ${isOpening ? "z-20 ring-2 ring-[#F05A2B]/35" : ""}`}
    >
      {/* Subtle organic sage backdrop curve inside tile */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-5 bottom-6 bg-gradient-to-br from-[#EAF2E5]/60 via-transparent to-[#E3EDE0]/50 pointer-events-none"
      />

      {/* Overhead Mini Sconce Lamp + Glow */}
      <div className="relative z-20 flex flex-col items-center pointer-events-none">
        <div className="w-5 h-1.5 rounded-t-full bg-gradient-to-b from-[#9A957D] to-[#6E6A56] relative">
          <div
            className={`absolute -bottom-0.5 left-1/2 -translate-x-1/2 w-3.5 h-1 rounded-full bg-[#FFFBE3] transition-all duration-300 ${
              isOpening
                ? "shadow-[0_0_16px_6px_rgba(255,235,145,1)]"
                : "shadow-[0_0_9px_3px_rgba(255,242,185,0.85)]"
            }`}
          />
        </div>
        <div
          className="w-16 h-5 -mt-0.5"
          style={{
            background:
              "radial-gradient(ellipse 55% 95% at 50% 0%, rgba(255, 244, 196, 0.72) 0%, rgba(255, 244, 196, 0.18) 55%, transparent 85%)",
          }}
        />
      </div>

      {/* Door + Side Plant Row */}
      <div className="relative z-10 w-full flex items-end justify-center -mt-3.5 px-0.5">
        {/* Side mini plant peeking on left */}
        <div className="-mr-2 mb-1 z-20">
          <MiniSidePlant uid={c.class_name} />
        </div>

        {/* Arched Cream Door Frame */}
        <div className="flex-1 max-w-[90px] rounded-t-[14px] bg-gradient-to-b from-[#F4EDE2] to-[#E3D7C5] p-[3.5px] pb-0 border border-[#DDD1BE] shadow-[0_6px_14px_-6px_rgba(45,35,20,0.28)]">
          <div
            className="relative w-full rounded-t-[11px] bg-[#5E3917] p-[1.5px] pb-0 overflow-hidden"
            style={{ perspective: "620px" }}
          >
            {/* Sunlit classroom glow revealed when swinging open */}
            <div
              aria-hidden="true"
              className={`absolute inset-[1.5px] bottom-0 rounded-t-[10px] transition-opacity duration-300 ${
                isOpening ? "opacity-100" : "opacity-0"
              }`}
              style={{
                background:
                  "radial-gradient(circle at 68% 42%, #FFFDF5 0%, #F7F1DF 45%, #D7E5D8 100%)",
              }}
            />

            {/* Wooden Door Slab */}
            <div
              className="relative w-full h-[78px] sm:h-[88px] rounded-t-[10px] flex flex-col justify-between pt-2 pb-4 px-1.5 overflow-hidden transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{
                transformOrigin: "left center",
                transform: isOpening ? "rotateY(-72deg)" : "rotateY(0deg)",
                background: "linear-gradient(180deg, #DC9F5C 0%, #CE8E4A 50%, #BD7B3A 100%)",
                boxShadow:
                  "inset 1.5px 0 3px rgba(255,232,202,0.32), inset -2px 0 4px rgba(92,48,14,0.28)",
              }}
            >
              {/* Wood grain */}
              <div
                className="absolute inset-0 opacity-[0.14] pointer-events-none"
                style={{
                  backgroundImage:
                    "repeating-linear-gradient(90deg, rgba(105,52,14,0.28) 0px, rgba(105,52,14,0.28) 1px, transparent 1px, transparent 7px)",
                }}
              />

              {!isClickable && (
                <div className="absolute top-1 right-1 z-20 w-3.5 h-3.5 rounded-full bg-black/30 flex items-center justify-center text-white">
                  <Lock className="w-2 h-2" />
                </div>
              )}

              {/* Top White Nameplate Pill */}
              <div className="relative z-10 mx-auto w-[88%] rounded-full bg-[#FCFBF8] py-0.5 px-1 text-center border border-white shadow-[0_2px_6px_rgba(78,42,12,0.28)]">
                <span className="block text-[9.5px] sm:text-[10.5px] font-black tracking-tight text-[#17241D] leading-tight truncate">
                  {activeMeta.label}
                </span>
              </div>

              {/* Frosted Glass Window + Lever Handle */}
              <div className="relative z-10 flex items-center justify-end pr-0.5 mt-1">
                <div className="relative mr-2 w-[14px] sm:w-[16px] h-[28px] sm:h-[32px] rounded-[4px] p-[1.5px] bg-[#A76A31] shadow-[inset_0_1px_2px_rgba(65,32,8,0.45)]">
                  <div className="w-full h-full rounded-[2.5px] bg-gradient-to-br from-[#DFECE2] via-[#C3D7C8] to-[#A6BFAD] relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/30 to-white/60" />
                  </div>
                </div>
                {/* Handle */}
                <div className="w-1.5 h-3.5 rounded-full bg-[#4A4B45] relative flex items-center">
                  <div
                    className={`absolute right-0.5 w-2.5 h-1 rounded-full bg-[#686A62] transition-transform duration-200 origin-right ${
                      isOpening ? "-rotate-[18deg]" : ""
                    }`}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Overlapping Cream Info Card (Students + Year, matches Image 1) */}
      <div className="relative z-20 w-full -mt-3.5 rounded-[12px] bg-[#FCFBF7] border border-[#E7E2D6] px-2 py-1.5 shadow-[0_4px_10px_-3px_rgba(25,35,25,0.12)] space-y-1">
        <div className="flex items-center gap-1 min-w-0">
          <Users className="w-3 h-3 text-[#415244] shrink-0" />
          <div className="flex items-baseline gap-0.5 min-w-0 leading-none whitespace-nowrap">
            <span className="text-[10px] sm:text-[11px] font-extrabold text-[#17241B] tabular-nums">
              {studentCount}
            </span>
            <span className="text-[9px] sm:text-[10px] font-semibold text-[#5A6A5E]">
              {studentCount === 1 ? "Student" : "Students"}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1 min-w-0">
          <Calendar className="w-3 h-3 text-[#415244] shrink-0" />
          <span className="text-[9.5px] sm:text-[10px] font-bold text-[#26362A] leading-none whitespace-nowrap">
            Year {activeMeta.year}
          </span>
        </div>
      </div>
    </button>
  );
}

/**
 * Collapsible Accordion Section matching Image 1 ("Undergraduate (6 Classes)" / "Postgraduate (2 Classes)").
 */
function CollapsibleCorridorSection({ title, items, isOpen, onToggle, openingDoor, onOpenDoor, onRestrictedClick }) {
  if (items.length === 0) return null;

  return (
    <section className="rounded-[22px] bg-white/80 border border-[#DCE8CE] shadow-[0_6px_20px_-10px_rgba(20,48,26,0.08)] overflow-hidden">
      {/* Accordion Header Pill Strip */}
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        className="mobile-tappable w-full flex items-center justify-between gap-2 px-3.5 py-2.5 bg-[#E3EFE0] active:bg-[#D7E8D3] transition-colors text-left"
      >
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-7 h-7 rounded-lg bg-white/75 border border-[#CFE0C8] flex items-center justify-center shrink-0">
            <GraduationCap className="w-4 h-4 text-[#165A25]" />
          </div>
          <div className="flex items-baseline gap-1.5 min-w-0 truncate">
            <span className="text-[13.5px] font-extrabold text-[#142619] tracking-tight">
              {title}
            </span>
            <span className="text-[11.5px] font-semibold text-[#4B6150]">
              ({items.length} {items.length === 1 ? "Class" : "Classes"})
            </span>
          </div>
        </div>

        <div className="w-7 h-7 rounded-full flex items-center justify-center text-[#24442B] shrink-0">
          <ChevronDown
            className={`w-4 h-4 transition-transform duration-300 ${
              isOpen ? "rotate-180" : "rotate-0"
            }`}
          />
        </div>
      </button>

      {/* Smooth CSS Grid-Rows Accordion Body */}
      <div
        className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
          isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
        }`}
      >
        <div className="overflow-hidden">
          <div className="p-2.5 sm:p-3 grid grid-cols-2 min-[350px]:grid-cols-3 gap-2 sm:gap-3">
            {items.map((c) => (
              <MobileDoorTile
                key={c.class_name}
                c={c}
                meta={CLASS_META[c.class_name]}
                isOpening={openingDoor?.className === c.class_name}
                isDimmed={!!openingDoor && openingDoor.className !== c.class_name}
                onOpenDoor={onOpenDoor}
                onRestrictedClick={onRestrictedClick}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export default function MobileClassesPage() {
  const { user } = useAuth();
  const isHOD = user?.role === "HOD";
  const isStudent = user?.role === "STUDENT";
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const location = useLocation();

  const [search, setSearch] = useState("");
  const [ugOpen, setUgOpen] = useState(true);
  const [pgOpen, setPgOpen] = useState(true);
  const [openingDoor, setOpeningDoor] = useState(null);
  const [restrictedMessage, setRestrictedMessage] = useState("");
  const timerRef = useRef(null);

  const [membersSheetOpen, setMembersSheetOpen] = useState(false);
  const [memberSearch, setMemberSearch] = useState("");
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pendingStudent, setPendingStudent] = useState(null);
  const [rolePreset, setRolePreset] = useState("President");
  const [customRole, setCustomRole] = useState("");

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const { data: raw, isLoading } = useQuery({
    queryKey: ["classes"],
    queryFn: () => listClasses().then((r) => r.data),
  });

  const { data: forumMembers } = useQuery({
    queryKey: ["forum-members"],
    queryFn: () => listForumMembers().then((r) => r.data.members),
  });

  const toggleRegMutation = useMutation({
    mutationFn: toggleStudentRegistration,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["classes"] }),
  });

  const removeMutation = useMutation({
    mutationFn: removeForumMember,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["forum-members"] }),
  });

  const assignMutation = useMutation({
    mutationFn: ({ studentId, role }) => assignForumMember(studentId, role),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["forum-members"] });
      setPendingStudent(null);
      setRolePreset("President");
      setCustomRole("");
    },
  });

  const memberList = forumMembers || [];
  const filteredMembers = useMemo(() => {
    if (!memberSearch.trim()) return memberList;
    const q = memberSearch.toLowerCase();
    return memberList.filter(
      (m) =>
        m.name?.toLowerCase().includes(q) ||
        m.role?.toLowerCase().includes(q) ||
        m.class_name?.toLowerCase().includes(q)
    );
  }, [memberList, memberSearch]);

  const handleOpenDoor = (c) => {
    if (openingDoor) return;
    setOpeningDoor({ className: c.class_name });
    timerRef.current = setTimeout(() => {
      navigate(`/classes/${c.class_name}`);
    }, 380);
  };

  const studentRegisteredClass = user?.student?.class_name || user?.student_profile?.class_name || "";

  useEffect(() => {
    const restrictedTarget = location.state?.restrictedClass;
    if (restrictedTarget) {
      const targetLabel = CLASS_META[restrictedTarget]?.label || restrictedTarget.replace("_", " ");
      const ownLabel = studentRegisteredClass
        ? (CLASS_META[studentRegisteredClass]?.label || studentRegisteredClass.replace("_", " "))
        : "your registered class";
      setRestrictedMessage(
        isStudent
          ? `Access restricted: Only your selected classroom (${ownLabel}) can be opened. You cannot open ${targetLabel}.`
          : `Access restricted: You do not have access to open ${targetLabel}.`
      );
    }
  }, [location.state, isStudent, studentRegisteredClass]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Spinner />
      </div>
    );
  }

  const classes = raw?.classes || [];
  const regOpen = raw?.student_registration_open || false;
  const ownClassName =
    studentRegisteredClass || classes.find((c) => c.can_view_details)?.class_name || "";

  const handleRestrictedClick = (c, meta) => {
    const targetLabel = meta?.label || c.class_name?.replace("_", " ");
    if (isStudent) {
      const ownLabel = ownClassName
        ? (CLASS_META[ownClassName]?.label || ownClassName.replace("_", " "))
        : "your registered class";
      setRestrictedMessage(
        `Access restricted: Only your selected classroom (${ownLabel}) can be opened. You cannot open ${targetLabel}.`
      );
    } else {
      setRestrictedMessage(
        `Access restricted: You can only open classrooms assigned to you. You do not have access to ${targetLabel}.`
      );
    }
    document.querySelector("main")?.scrollTo({ top: 0, behavior: "smooth" });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const isSearching = search.trim().length > 0;
  const filteredClasses = classes.filter((c) => {
    if (!isSearching) return true;
    const q = search.trim().toLowerCase();
    const meta = CLASS_META[c.class_name] || {
      label: c.class_name.replace("_", " "),
      level: c.class_name.startsWith("PG") ? "PG" : "UG",
      year: 1,
    };
    const levelLabel = meta.level === "UG" ? "undergraduate" : "postgraduate";
    return (
      meta.label.toLowerCase().includes(q) ||
      c.class_name.toLowerCase().includes(q) ||
      levelLabel.includes(q) ||
      `year ${meta.year}`.includes(q)
    );
  });

  const ugList = filteredClasses.filter((c) => c.class_name.startsWith("UG"));
  const pgList = filteredClasses.filter((c) => c.class_name.startsWith("PG"));

  return (
    <div className="mobile-fade-in pb-4 space-y-3">
      {/* Subtle light entrance overlay while door swings open */}
      {openingDoor && (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-[80] pointer-events-none animate-[nd-fade-in_340ms_ease-out_forwards]"
          style={{
            background:
              "radial-gradient(circle at 50% 45%, rgba(255,253,246,0.2) 0%, rgba(244,247,240,0.85) 100%)",
          }}
        />
      )}

      {restrictedMessage && (
        <div
          role="alert"
          className="flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-950 shadow-2xs"
        >
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-7 h-7 rounded-lg bg-amber-100 border border-amber-200 flex items-center justify-center text-amber-700 shrink-0">
              <Lock className="w-3.5 h-3.5" />
            </div>
            <p className="text-[11.5px] font-bold leading-snug">
              {restrictedMessage}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setRestrictedMessage("")}
            className="mobile-tappable p-1 rounded-lg text-amber-700 shrink-0"
            aria-label="Dismiss message"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Title & Subtitle (matches Image 1) */}
      <div className="px-0.5">
        <div className="flex items-center justify-between gap-2">
          <h1 className="text-[22px] font-extrabold text-[#142619] tracking-tight leading-tight">
            Classrooms
          </h1>
          <span className="px-2.5 py-0.5 rounded-full text-[10.5px] font-extrabold bg-[#FCEEE8] text-[#D85A30] border border-[#F8DCD0]/70">
            {classes.length} Classes
          </span>
        </div>
        <p className="text-[11.5px] font-medium text-[#5B6B5E] mt-0.5">
          Explore all classrooms and access class details.
        </p>
      </div>

      {/* Forum & HOD Registration Strip */}
      <div className="flex items-center justify-between gap-2 px-3.5 py-2 rounded-2xl bg-white border border-[#DCE8CE] shadow-[0_4px_14px_-8px_rgba(20,48,26,0.1)]">
        <button
          type="button"
          onClick={() => setMembersSheetOpen(true)}
          className="mobile-tappable inline-flex items-center gap-1.5 text-xs font-bold text-[#17241B]"
        >
          <Users className="w-4 h-4 text-[#F05A2B] shrink-0" />
          <span>Forum</span>
          {isHOD && (
            <span
              onClick={(e) => {
                e.stopPropagation();
                setPickerOpen(true);
              }}
              className="w-5 h-5 rounded-full bg-gradient-to-r from-[#FF8365] to-[#F05A2B] text-white flex items-center justify-center ml-0.5 shadow-sm"
              title="Appoint Forum Member"
            >
              <Plus className="w-3 h-3" />
            </span>
          )}
        </button>

        {isHOD ? (
          <div className="flex items-center gap-2 shrink-0">
            <span className="text-[11px] font-bold text-[#4A5A4E]">New Student</span>
            <Switch
              checked={regOpen}
              onChange={() => toggleRegMutation.mutate()}
              loading={toggleRegMutation.isPending}
              size="sm"
            />
          </div>
        ) : (
          <span className="text-[11px] font-mono font-bold text-[#647769]">
            {memberList.length} Members
          </span>
        )}
      </div>

      {/* Search Classroom */}
      <MobileSearchBar
        value={search}
        onChange={setSearch}
        placeholder="Search classroom..."
      />

      {/* Collapsible Undergraduate & Postgraduate Door Menus */}
      {filteredClasses.length === 0 ? (
        <MobileEmptyState
          icon={BookOpen}
          title="No classrooms found"
          description={search ? "Try a different search term." : "No classrooms available."}
        />
      ) : (
        <div className="space-y-3">
          <CollapsibleCorridorSection
            title="Undergraduate"
            items={ugList}
            isOpen={isSearching ? true : ugOpen}
            onToggle={() => setUgOpen((prev) => !prev)}
            openingDoor={openingDoor}
            onOpenDoor={handleOpenDoor}
            onRestrictedClick={handleRestrictedClick}
          />

          <CollapsibleCorridorSection
            title="Postgraduate"
            items={pgList}
            isOpen={isSearching ? true : pgOpen}
            onToggle={() => setPgOpen((prev) => !prev)}
            openingDoor={openingDoor}
            onOpenDoor={handleOpenDoor}
            onRestrictedClick={handleRestrictedClick}
          />
        </div>
      )}

      {/* Forum Members Bottom Sheet */}
      <BottomSheet
        open={membersSheetOpen}
        onClose={() => setMembersSheetOpen(false)}
        title="Forum Members"
      >
        <div className="relative mb-3">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            value={memberSearch}
            onChange={(e) => setMemberSearch(e.target.value)}
            placeholder="Search members..."
            className="w-full pl-9 pr-3 py-2 text-sm rounded-xl border border-gray-200 bg-gray-50 text-gray-900 focus:outline-none"
          />
        </div>
        <div className="space-y-2 max-h-[50vh] overflow-y-auto">
          {filteredMembers.length === 0 ? (
            <p className="text-xs text-gray-400 text-center py-6">No forum members found.</p>
          ) : (
            filteredMembers.map((m) => (
              <div key={m.id} className="flex items-center gap-3 p-2.5 rounded-xl bg-gray-50">
                <Avatar src={m.profile_picture} name={m.name} size="sm" className="w-8 h-8 shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-gray-900 truncate">{m.name}</p>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <span
                      className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full ${
                        FORUM_ROLE_COLORS[m.role] || FORUM_ROLE_COLORS.Member
                      }`}
                    >
                      {m.role}
                    </span>
                    {m.class_name && (
                      <span className="text-[9px] font-semibold text-gray-500">
                        {m.class_name.replace("_", " ")}
                      </span>
                    )}
                  </div>
                </div>
                {isHOD && (
                  <button
                    onClick={() => removeMutation.mutate(m.id)}
                    className="mobile-tappable p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      </BottomSheet>

      {/* Student Picker for Forum Assignment */}
      <SearchPicker
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        title="Add Forum Member"
        queryKey="eligible-students"
        fetchFn={(q) => listEligibleStudents(q).then((r) => r.data.students)}
        onPick={(student) => {
          setPendingStudent(student);
          setPickerOpen(false);
        }}
        placeholder="Search students by name, email, roll…"
        emptyText="No eligible students found."
      />

      {/* Role selection for pending student */}
      <BottomSheet
        open={!!pendingStudent}
        onClose={() => setPendingStudent(null)}
        title="Assign Role"
      >
        {pendingStudent && (
          <div className="space-y-3">
            <p className="text-xs text-gray-500">
              Assign a role to <span className="font-bold">{pendingStudent.name}</span>
            </p>
            <div className="grid grid-cols-2 gap-2">
              {[
                "President",
                "Vice President",
                "Secretary",
                "Joint Secretary",
                "Treasurer",
                "Executive Member",
                "Custom",
              ].map((role) => (
                <button
                  key={role}
                  onClick={() => {
                    setRolePreset(role);
                    if (role !== "Custom") setCustomRole("");
                  }}
                  className={`mobile-tappable px-3 py-2 rounded-xl text-xs font-bold border transition-all ${
                    rolePreset === role
                      ? "bg-[#F05A2B] text-white border-[#F05A2B]"
                      : "bg-white text-gray-600 border-gray-200"
                  }`}
                >
                  {role}
                </button>
              ))}
            </div>
            {rolePreset === "Custom" && (
              <input
                type="text"
                placeholder="Enter custom role..."
                value={customRole}
                onChange={(e) => setCustomRole(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-xl border border-gray-200 bg-white text-gray-900 focus:outline-none"
              />
            )}
            <button
              onClick={() => {
                const finalRole = rolePreset === "Custom" ? customRole.trim() : rolePreset;
                if (!finalRole) return;
                assignMutation.mutate({ studentId: pendingStudent.id, role: finalRole });
              }}
              disabled={assignMutation.isPending || (rolePreset === "Custom" && !customRole.trim())}
              className="mobile-tappable w-full py-3 rounded-2xl bg-gradient-to-r from-[#FF8365] to-[#F05A2B] text-white text-sm font-bold disabled:opacity-50"
            >
              {assignMutation.isPending ? "Assigning..." : "Confirm"}
            </button>
          </div>
        )}
      </BottomSheet>
    </div>
  );
}
