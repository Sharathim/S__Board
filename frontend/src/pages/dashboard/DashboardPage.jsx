import { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Navigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  FolderKanban,
  Users,
  CheckCircle,
  Megaphone,
  Mail,
  Bell,
  BookOpen,
  Zap,
  GraduationCap,
  Building2,
  Clock,
  BarChart3,
  MessageSquare,
  Plus,
  Search,
  ArrowUpRight,
  AlertTriangle,
  Layers,
  ShieldCheck,
} from "lucide-react";
import {
  getProjectStats,
  getRecentActivity,
  listProjects,
  updateProjectStatus,
} from "../../api/projects";
import { listClasses } from "../../api/classes";
import { listFaculty } from "../../api/faculty";
import { listUpdates } from "../../api/updates";
import { Spinner } from "../../components/ui/Spinner";
import { usePageTransition } from "../../context/TransitionContext";
import { useAuth } from "../../context/AuthContext";
import { useNotificationContext } from "../../context/NotificationContext";
import { NotificationsPanel } from "../../components/layout/NotificationsPanel";
import MailComposerModal from "./MailComposerModal";
import { parseUpdateContent } from "../../utils/updateContent";
import { parseUTCDate } from "../../utils/dateUtils";

/* ─── Helpers ───────────────────────────────────────────────────────────── */
function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

function timeAgo(isoStr) {
  if (!isoStr) return "";
  const diff = (Date.now() - parseUTCDate(isoStr)) / 1000;
  if (diff < 60) return "just now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

function daysSince(isoStr) {
  if (!isoStr) return 0;
  const ms = Date.now() - parseUTCDate(isoStr);
  return Math.max(0, Math.floor(ms / (1000 * 60 * 60 * 24)));
}

function getInitials(name) {
  if (!name) return "?";
  const parts = name.trim().split(" ");
  return parts.length >= 2
    ? (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
    : parts[0][0].toUpperCase();
}

function formatProjectMessageContent(rawContent) {
  if (!rawContent) return "";
  if (typeof rawContent !== "string") return String(rawContent);
  const trimmed = rawContent.trim();
  if (trimmed.startsWith("{") && trimmed.endsWith("}")) {
    try {
      const parsed = JSON.parse(trimmed);
      return (
        parsed.accomplishment ||
        parsed.completed_this_week ||
        parsed.summary ||
        parsed.title ||
        trimmed
      );
    } catch {
      return rawContent;
    }
  }
  return rawContent;
}

/* ─── Kanban Column Metadata ─────────────────────────────────────────────── */
const KANBAN_COLUMNS = [
  {
    key: "NOT_STARTED",
    title: "Backlog",
    subtitle: "Queued",
    dotColor: "#64748B",
    badgeBg: "bg-slate-100 text-slate-700 border-slate-200/80",
    headerTint: "bg-slate-100/70",
  },
  {
    key: "IN_PROGRESS",
    title: "In Progress",
    subtitle: "Active WIP",
    dotColor: "#248D37",
    badgeBg: "bg-[#EBF7DC] text-[#1D632B] border-[#CBE2B8]",
    headerTint: "bg-[#EBF7DC]/80",
  },
  {
    key: "REVIEW",
    title: "In Review",
    subtitle: "QA / Verify",
    dotColor: "#D97706",
    badgeBg: "bg-amber-50 text-amber-800 border-amber-200/80",
    headerTint: "bg-amber-50/70",
  },
  {
    key: "COMPLETED",
    title: "Completed",
    subtitle: "Shipped",
    dotColor: "#059669",
    badgeBg: "bg-emerald-50 text-emerald-800 border-emerald-200/80",
    headerTint: "bg-emerald-50/70",
  },
];

const STATUS_MOVE_OPTIONS = [
  { value: "NOT_STARTED", label: "Backlog" },
  { value: "IN_PROGRESS", label: "In Progress" },
  { value: "REVIEW", label: "In Review" },
  { value: "COMPLETED", label: "Completed" },
  { value: "ON_HOLD", label: "On Hold" },
];

const STATUS_CHIPS = {
  not_started: "bg-slate-100 text-slate-700 border-slate-200",
  "not started": "bg-slate-100 text-slate-700 border-slate-200",
  in_progress: "bg-[#EBF7DC] text-[#1D632B] border-[#CBE2B8]",
  "in progress": "bg-[#EBF7DC] text-[#1D632B] border-[#CBE2B8]",
  review: "bg-amber-50 text-amber-800 border-amber-200",
  completed: "bg-emerald-50 text-emerald-700 border-emerald-200",
  on_hold: "bg-orange-50 text-orange-700 border-orange-200",
  low_activity: "bg-rose-50 text-rose-700 border-rose-200",
};

const TAG_COLORS = {
  Notice: "bg-[#EFF7E5] text-[#1D632B] border-[#D4E9BC]",
  Announcement: "bg-amber-50 text-amber-800 border-amber-200",
  Event: "bg-emerald-50 text-emerald-800 border-emerald-200",
  Alert: "bg-rose-50 text-rose-700 border-rose-200",
};

/* ─── Thin horizontal bar for status breakdown ─────────────────────────── */
function StatusBar({ value, max, color }) {
  const pct = max > 0 ? Math.round((value / max) * 100) : 0;
  return (
    <div className="flex items-center gap-2.5">
      <div className="flex-1 h-2 rounded-full bg-[#EAF1E2] overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-700"
          style={{ width: `${pct}%`, background: color }}
        />
      </div>
      <span className="text-[11px] font-bold text-[#425448] tabular-nums w-7 text-right">
        {value}
      </span>
    </div>
  );
}

/* ─── Kanban Project Card ────────────────────────────────────────────────── */
function KanbanProjectCard({ project, onOpen, onStatusChange, isUpdating }) {
  const activityIso = project.last_message_time || project.updated_at || project.created_at;
  const ageDays = daysSince(activityIso);
  const isWIP = project.status === "IN_PROGRESS" || project.status === "REVIEW";
  const isStale = isWIP && ageDays >= 7;
  const members = project.members || [];
  const facultyLead = members.find((m) => m.role === "FACULTY");

  return (
    <div
      onClick={() => onOpen(project.id)}
      className="botanical-kanban-card p-3.5 cursor-pointer group"
    >
      {/* Top Row: Health Chip + Quick Stage Switcher */}
      <div className="flex items-center justify-between gap-2 mb-2">
        {isStale ? (
          <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
            <AlertTriangle className="w-2.5 h-2.5" />
            Stale · {ageDays}d
          </span>
        ) : project.status === "COMPLETED" ? (
          <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
            <CheckCircle className="w-2.5 h-2.5" />
            Verified
          </span>
        ) : project.status === "NOT_STARTED" ? (
          <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200">
            Queued
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#EBF7DC] text-[#1D632B] border border-[#CBE2B8]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#248D37]" />
            Active
          </span>
        )}

        <select
          aria-label={`Move ${project.name} stage`}
          value={project.status}
          disabled={isUpdating}
          onClick={(e) => e.stopPropagation()}
          onChange={(e) => {
            e.stopPropagation();
            onStatusChange(project.id, e.target.value);
          }}
          className="text-[10px] font-semibold text-[#425448] bg-[#F5F8F0] hover:bg-[#EBF4E2] border border-[#DCE8CE] rounded-lg px-1.5 py-0.5 focus:outline-none focus:ring-2 focus:ring-[#248D37]/25 cursor-pointer"
        >
          {STATUS_MOVE_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      {/* Title & Description */}
      <h4 className="text-[13.5px] font-bold text-[#15241A] group-hover:text-[#196A29] transition-colors leading-snug line-clamp-1">
        {project.name}
      </h4>
      <p className="text-[11.5px] text-[#5E6F63] mt-1 line-clamp-2 leading-relaxed min-h-[34px]">
        {project.description?.trim() || "No project brief added yet."}
      </p>

      {/* Mentor / Lead tag if present */}
      {(facultyLead || project.created_by) && (
        <div className="mt-2.5 flex items-center gap-1.5 text-[10.5px] text-[#536659] font-medium">
          <GraduationCap className="w-3 h-3 text-[#2A7C39] shrink-0" />
          <span className="truncate">
            {facultyLead
              ? `Mentor: ${facultyLead.name}`
              : `By: ${project.created_by?.name}`}
          </span>
        </div>
      )}

      {/* Footer: Member Avatar Stack + Last Activity */}
      <div className="mt-3 pt-2.5 border-t border-[#EDF3E6] flex items-center justify-between gap-2">
        <div className="flex items-center -space-x-1.5">
          {members.slice(0, 3).map((m) => (
            <div
              key={m.id}
              title={`${m.name} (${m.role})`}
              className="w-6 h-6 rounded-full ring-2 ring-white bg-[#248D37] text-white text-[9px] font-bold flex items-center justify-center overflow-hidden shrink-0"
            >
              {m.profile_picture ? (
                <img src={m.profile_picture} alt={m.name} className="w-full h-full object-cover" />
              ) : (
                getInitials(m.name)
              )}
            </div>
          ))}
          {members.length > 3 && (
            <div className="w-6 h-6 rounded-full ring-2 ring-white bg-[#EBF7DC] text-[#1D632B] text-[9px] font-bold flex items-center justify-center shrink-0">
              +{members.length - 3}
            </div>
          )}
          <span className="pl-2.5 text-[10px] font-semibold text-[#647769]">
            {members.length} {members.length === 1 ? "member" : "members"}
          </span>
        </div>

        <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#647769] whitespace-nowrap">
          <Clock className="w-2.5 h-2.5" />
          {timeAgo(activityIso)}
        </span>
      </div>
    </div>
  );
}

/* ─── Main Dashboard ─────────────────────────────────────────────────────── */
export default function DashboardPage() {
  const { user } = useAuth();
  const isHOD = !user || user.role === "HOD";
  const { navigateWithTransition } = usePageTransition();
  const { unreadCount } = useNotificationContext();
  const queryClient = useQueryClient();

  const [notifOpen, setNotifOpen] = useState(false);
  const [isMailModalOpen, setIsMailModalOpen] = useState(false);
  const [kanbanSearch, setKanbanSearch] = useState("");
  const [kanbanFilter, setKanbanFilter] = useState("ALL"); // ALL | STALE

  /* Real backend queries */
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ["project-stats"],
    queryFn: () => getProjectStats().then((r) => r.data),
    enabled: isHOD,
  });

  const { data: projectsData } = useQuery({
    queryKey: ["projects-dashboard"],
    queryFn: () => listProjects({ per_page: 100 }).then((r) => r.data),
    enabled: isHOD,
  });

  const { data: classesData } = useQuery({
    queryKey: ["classes"],
    queryFn: () => listClasses().then((r) => r.data),
    enabled: isHOD,
  });

  const { data: facultyData } = useQuery({
    queryKey: ["faculty"],
    queryFn: () => listFaculty().then((r) => r.data.faculty),
    enabled: isHOD,
  });

  const { data: updatesData } = useQuery({
    queryKey: ["updates"],
    queryFn: () => listUpdates().then((r) => r.data),
    enabled: isHOD,
  });

  const { data: recentActivity } = useQuery({
    queryKey: ["recent-activity-dashboard"],
    queryFn: () => getRecentActivity(8).then((r) => r.data.activities),
    enabled: isHOD,
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }) => updateProjectStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["projects-dashboard"] });
      queryClient.invalidateQueries({ queryKey: ["project-stats"] });
      queryClient.invalidateQueries({ queryKey: ["recent-activity-dashboard"] });
      queryClient.invalidateQueries({ queryKey: ["projects"] });
    },
  });

  /* Derived Kanban & Department Telemetry */
  const projectsList = projectsData?.projects || [];
  const total = stats?.total ?? projectsList.length;
  const notStarted = stats?.not_started ?? 0;
  const inProgress = stats?.in_progress ?? 0;
  const review = stats?.review ?? 0;
  const completed = stats?.completed ?? 0;
  const onHold = (stats?.on_hold ?? 0) + (stats?.low_activity ?? 0);
  const projectStudents = stats?.student_count ?? 0;

  const classesList = classesData?.classes || [];
  const studentRegistrationOpen = Boolean(classesData?.student_registration_open);
  const totalStudents = classesList.reduce((s, c) => s + (c.student_count ?? 0), 0);
  const assignedClassesCount = classesList.filter((c) => Boolean(c.incharge)).length;
  const facultyList = facultyData || [];
  const facultyCount = facultyList.length;
  const totalMembers = 1 + facultyCount + totalStudents;
  const updatesList = updatesData?.updates || [];

  const activeWip = inProgress + review;
  const wipPercent = total > 0 ? Math.round((activeWip / total) * 100) : 0;
  const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

  const staleCount = useMemo(
    () =>
      projectsList.filter((p) => {
        const isWIP = p.status === "IN_PROGRESS" || p.status === "REVIEW";
        return isWIP && daysSince(p.last_message_time || p.updated_at || p.created_at) >= 7;
      }).length,
    [projectsList]
  );

  const filteredProjects = useMemo(() => {
    const q = kanbanSearch.trim().toLowerCase();
    return projectsList.filter((p) => {
      if (kanbanFilter === "STALE") {
        const isWIP = p.status === "IN_PROGRESS" || p.status === "REVIEW";
        if (!isWIP || daysSince(p.last_message_time || p.updated_at || p.created_at) < 7) {
          return false;
        }
      }
      if (!q) return true;
      const inName = p.name?.toLowerCase().includes(q);
      const inDesc = p.description?.toLowerCase().includes(q);
      const inMember = (p.members || []).some((m) => m.name?.toLowerCase().includes(q));
      return inName || inDesc || inMember;
    });
  }, [projectsList, kanbanSearch, kanbanFilter]);

  const holdProjects = useMemo(
    () =>
      filteredProjects.filter((p) =>
        ["ON_HOLD", "LOW_ACTIVITY", "CANCELLED"].includes(p.status)
      ),
    [filteredProjects]
  );

  if (user && user.role !== "HOD") {
    const dest = user.role === "FACULTY" ? "/faculty" : "/classes";
    return <Navigate to={dest} replace />;
  }

  if (statsLoading) {
    return (
      <div className="flex items-center justify-center min-h-[70vh]">
        <Spinner />
      </div>
    );
  }

  return (
    <>
      {/* ── Root: Naturally Scrollable Botanical Kanban Dashboard ── */}
      <div className="py-3.5 space-y-5 select-none font-['Plus_Jakarta_Sans','Inter',sans-serif]">
        {/* ═══════════════════════════════════════════════════
             ROW 1 — Hero Section + Unified Email & Notification Box
             (No HOD / Email Profile Badge)
           ═══════════════════════════════════════════════════ */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-0.5"
        >
          <div>
            <p className="text-[11px] font-bold text-[#607266] uppercase tracking-[0.12em]">
              {new Date().toLocaleDateString("en-IN", {
                weekday: "long",
                day: "numeric",
                month: "long",
              })}
            </p>
            <h1 className="text-[26px] md:text-[31px] font-extrabold text-[#15241A] tracking-[-0.03em] leading-tight mt-0.5">
              {getGreeting()}, {user?.name?.split(" ")[0] ?? "Administrator"}
            </h1>
            <p className="text-[13px] text-[#5B6D61] font-medium mt-1">
              Track department Kanban stages, WIP health, classroom coverage, and live updates.
            </p>
          </div>

          {/* Right Controls: New Project CTA + Same-Box Email & Notification Pill */}
          <div className="flex items-center gap-2.5 self-start sm:self-center shrink-0">
            <button
              type="button"
              onClick={() => navigateWithTransition("/projects/new", "New Project", FolderKanban)}
              className="botanical-emerald-btn rounded-full px-4 py-2.5 text-[13px] font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4 stroke-[2.4]" />
              <span>New Project</span>
            </button>

            {/* Unified Email & Notification Box inside Dashboard View */}
            <div className="botanical-action-box p-1 flex items-center gap-1 relative">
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

              <div className="relative flex items-center">
                <button
                  id="navbar-notif-btn"
                  type="button"
                  onClick={() => setNotifOpen((o) => !o)}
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
        </motion.div>

        {/* ═══════════════════════════════════════════════════
             ROW 2 — 4 Botanical Executive KPI Cards
           ═══════════════════════════════════════════════════ */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.32, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
          className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5"
        >
          {/* KPI 1: Active WIP */}
          <div
            onClick={() => navigateWithTransition("/projects", "Projects", FolderKanban)}
            className="botanical-dash-card p-4 cursor-pointer group relative overflow-hidden"
          >
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#4AB45B] via-[#248D37] to-[#0E6620]" />
            <div className="flex items-center justify-between mb-2.5">
              <span className="text-[10.5px] font-extrabold uppercase tracking-[0.12em] text-[#1D632B]">
                Active WIP
              </span>
              <div className="w-8 h-8 rounded-xl bg-[#EBF7DC] border border-[#D4E9BC] flex items-center justify-center group-hover:scale-110 transition-transform">
                <FolderKanban className="w-4 h-4 text-[#1E6E2D]" />
              </div>
            </div>
            <div className="flex items-baseline gap-2.5">
              <p className="text-4xl font-black text-[#15241A] leading-none tabular-nums">
                {activeWip}
              </p>
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#EFF7E5] text-[#1D632B] border border-[#D4E9BC]">
                {review} in review
              </span>
            </div>
            <div className="mt-3">
              <div className="flex justify-between mb-1">
                <span className="text-[10.5px] font-semibold text-[#5E6F63]">
                  {wipPercent}% of {total} total projects
                </span>
              </div>
              <div className="h-1.5 rounded-full bg-[#EAF1E2] overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#4AB45B] to-[#196A29] transition-all duration-700"
                  style={{ width: `${wipPercent}%` }}
                />
              </div>
            </div>
          </div>

          {/* KPI 2: Completed & Verified */}
          <div
            onClick={() => navigateWithTransition("/projects", "Projects", FolderKanban)}
            className="botanical-dash-card p-4 cursor-pointer group"
          >
            <div className="flex items-center justify-between mb-2.5">
              <span className="text-[10.5px] font-extrabold uppercase tracking-[0.12em] text-[#5B6D61]">
                Completed
              </span>
              <div className="w-8 h-8 rounded-xl bg-emerald-50 border border-emerald-200/80 flex items-center justify-center group-hover:scale-110 transition-transform">
                <CheckCircle className="w-4 h-4 text-emerald-700" />
              </div>
            </div>
            <div className="flex items-baseline gap-2.5">
              <p className="text-4xl font-black text-[#15241A] leading-none tabular-nums">
                {completed}
              </p>
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/70">
                {completionRate}% shipped
              </span>
            </div>
            <p className="text-[11px] font-semibold text-[#1E6E2D] mt-3">
              Archived &amp; Verified milestones
            </p>
          </div>

          {/* KPI 3: Students & Classrooms */}
          <div
            onClick={() => navigateWithTransition("/classes", "Classes", BookOpen)}
            className="botanical-dash-card p-4 cursor-pointer group"
          >
            <div className="flex items-center justify-between mb-2.5">
              <span className="text-[10.5px] font-extrabold uppercase tracking-[0.12em] text-[#5B6D61]">
                Students &amp; Cohorts
              </span>
              <div className="w-8 h-8 rounded-xl bg-[#EEF6E7] border border-[#D4E6C5] flex items-center justify-center group-hover:scale-110 transition-transform">
                <GraduationCap className="w-4 h-4 text-[#256D32]" />
              </div>
            </div>
            <div className="flex items-baseline gap-2.5">
              <p className="text-4xl font-black text-[#15241A] leading-none tabular-nums">
                {totalStudents}
              </p>
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#F3F7EE] text-[#425448] border border-[#DCE8CE]">
                {projectStudents} in projects
              </span>
            </div>
            <p className="text-[11px] font-semibold text-[#5E6F63] mt-3">
              Across {classesList.length} classrooms · {assignedClassesCount}/{classesList.length || 8} incharges
            </p>
          </div>

          {/* KPI 4: Faculty & Governance */}
          <div
            onClick={() => navigateWithTransition("/faculty", "Faculty", Users)}
            className="botanical-dash-card p-4 cursor-pointer group"
          >
            <div className="flex items-center justify-between mb-2.5">
              <span className="text-[10.5px] font-extrabold uppercase tracking-[0.12em] text-[#5B6D61]">
                Faculty Board
              </span>
              <div className="w-8 h-8 rounded-xl bg-amber-50 border border-amber-200/80 flex items-center justify-center group-hover:scale-110 transition-transform">
                <Building2 className="w-4 h-4 text-amber-700" />
              </div>
            </div>
            <div className="flex items-baseline gap-2.5">
              <p className="text-4xl font-black text-[#15241A] leading-none tabular-nums">
                {facultyCount}
              </p>
              <span
                className={`text-[10.5px] font-bold px-2 py-0.5 rounded-full border ${
                  studentRegistrationOpen
                    ? "bg-[#EBF7DC] text-[#1D632B] border-[#CBE2B8]"
                    : "bg-slate-100 text-slate-600 border-slate-200"
                }`}
              >
                Reg {studentRegistrationOpen ? "Open" : "Closed"}
              </span>
            </div>
            <p className="text-[11px] font-semibold text-amber-700 mt-3">
              {totalMembers} total department members
            </p>
          </div>
        </motion.div>

        {/* ═══════════════════════════════════════════════════
             ROW 3 — Interactive Department Kanban Board
           ═══════════════════════════════════════════════════ */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.34, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          className="botanical-dash-card p-4 md:p-5"
        >
          {/* Kanban Toolbar */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-4 border-b border-[#E6EFE0]">
            <div className="flex items-center gap-2.5 flex-wrap">
              <div className="w-8 h-8 rounded-xl bg-[#EBF7DC] border border-[#D4E9BC] flex items-center justify-center">
                <Layers className="w-4 h-4 text-[#1E6E2D]" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-[15px] font-extrabold text-[#15241A] tracking-tight">
                    Project Kanban Board
                  </h2>
                  <span className="text-[10.5px] font-bold px-2 py-0.5 rounded-full bg-[#EFF7E5] text-[#1D632B] border border-[#D4E9BC]">
                    {total} total
                  </span>
                  {staleCount > 0 && (
                    <span className="text-[10.5px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                      {staleCount} stale WIP
                    </span>
                  )}
                </div>
                <p className="text-[11.5px] text-[#5E6F63]">
                  Track deliverables across stages, detect stale tasks, and move statuses directly.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              {/* Filter Chips */}
              <div className="flex items-center bg-[#F3F7EE] border border-[#DCE8CE] rounded-full p-0.5">
                <button
                  type="button"
                  onClick={() => setKanbanFilter("ALL")}
                  className={`px-3 py-1 rounded-full text-[11.5px] font-semibold transition-all cursor-pointer ${
                    kanbanFilter === "ALL"
                      ? "bg-[#248D37] text-white shadow-sm"
                      : "text-[#4D5F53] hover:text-[#15241A]"
                  }`}
                >
                  All Stages
                </button>
                <button
                  type="button"
                  onClick={() => setKanbanFilter("STALE")}
                  className={`px-3 py-1 rounded-full text-[11.5px] font-semibold transition-all cursor-pointer ${
                    kanbanFilter === "STALE"
                      ? "bg-amber-600 text-white shadow-sm"
                      : "text-[#4D5F53] hover:text-[#15241A]"
                  }`}
                >
                  Needs Attention ({staleCount})
                </button>
              </div>

              {/* Search Input */}
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-[#647769] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={kanbanSearch}
                  onChange={(e) => setKanbanSearch(e.target.value)}
                  placeholder="Filter projects or members..."
                  className="pl-8 pr-3 py-1.5 text-xs bg-white border border-[#DCE8CE] rounded-full text-[#15241A] placeholder:text-[#849589] focus:outline-none focus:border-[#248D37] focus:ring-2 focus:ring-[#248D37]/15 w-48 sm:w-56"
                />
              </div>

              <button
                type="button"
                onClick={() => navigateWithTransition("/projects", "Projects", FolderKanban)}
                className="inline-flex items-center gap-1 text-xs font-bold text-[#1D632B] hover:text-[#104A1B] px-2.5 py-1.5 rounded-full hover:bg-[#EBF7DC] transition-colors cursor-pointer"
              >
                <span>Full Registry</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* 4-Column Kanban Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3.5 mt-4">
            {KANBAN_COLUMNS.map((col) => {
              const colProjects = filteredProjects.filter((p) => p.status === col.key);
              return (
                <div
                  key={col.key}
                  className="botanical-kanban-col p-3 flex flex-col min-h-[260px]"
                >
                  {/* Column Header */}
                  <div
                    className={`flex items-center justify-between px-2.5 py-2 rounded-xl mb-2.5 ${col.headerTint}`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: col.dotColor }}
                      />
                      <div className="min-w-0">
                        <span className="text-xs font-extrabold text-[#15241A] block leading-none">
                          {col.title}
                        </span>
                        <span className="text-[10px] font-medium text-[#5E6F63]">
                          {col.subtitle}
                        </span>
                      </div>
                    </div>
                    <span
                      className={`text-[11px] font-extrabold px-2 py-0.5 rounded-full border tabular-nums ${col.badgeBg}`}
                    >
                      {colProjects.length}
                    </span>
                  </div>

                  {/* Column Cards */}
                  <div className="flex-1 space-y-2.5 max-h-[420px] overflow-y-auto scrollbar-none pr-0.5">
                    {colProjects.length > 0 ? (
                      colProjects.map((project) => (
                        <KanbanProjectCard
                          key={project.id}
                          project={project}
                          isUpdating={statusMutation.isPending}
                          onOpen={(id) =>
                            navigateWithTransition(`/projects/${id}`, project.name, FolderKanban)
                          }
                          onStatusChange={(id, status) =>
                            statusMutation.mutate({ id, status })
                          }
                        />
                      ))
                    ) : (
                      <div className="h-36 rounded-xl border border-dashed border-[#D3E1C7] flex flex-col items-center justify-center text-center px-3">
                        <p className="text-[11.5px] font-semibold text-[#647769]">
                          No projects in {col.title}
                        </p>
                        <p className="text-[10px] text-[#839588] mt-0.5">
                          Move or create a project to populate
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* On-Hold / Low Activity Strip (shown when present) */}
          {holdProjects.length > 0 && (
            <div className="mt-4 pt-3.5 border-t border-[#E6EFE0]">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-amber-800 flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  On Hold / Low Activity ({holdProjects.length})
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {holdProjects.map((p) => (
                  <div
                    key={p.id}
                    onClick={() => navigateWithTransition(`/projects/${p.id}`, p.name, FolderKanban)}
                    className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-amber-50/70 border border-amber-200/80 hover:bg-amber-50 cursor-pointer transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#15241A] truncate">{p.name}</p>
                      <p className="text-[10px] text-amber-800 font-medium">
                        {p.status.replace("_", " ")} · Updated {timeAgo(p.updated_at)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        statusMutation.mutate({ id: p.id, status: "IN_PROGRESS" });
                      }}
                      className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-white border border-amber-300 text-amber-900 hover:bg-[#248D37] hover:text-white hover:border-[#248D37] transition-colors shrink-0 cursor-pointer"
                    >
                      Resume WIP
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </motion.section>

        {/* ═══════════════════════════════════════════════════
             ROW 4 — Workflow Breakdown, Recent Activity & Announcements
           ═══════════════════════════════════════════════════ */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.36, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
          className="grid grid-cols-1 lg:grid-cols-12 gap-4"
        >
          {/* Left: Workflow Stage Distribution */}
          <div className="lg:col-span-4 botanical-dash-card p-4 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3.5">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-xl bg-[#EBF7DC] border border-[#D4E9BC] flex items-center justify-center">
                    <BarChart3 className="w-3.5 h-3.5 text-[#1E6E2D]" />
                  </div>
                  <div>
                    <h3 className="text-xs font-extrabold text-[#15241A] uppercase tracking-wider">
                      Workflow Health
                    </h3>
                    <p className="text-[10.5px] text-[#5E6F63]">Stage distribution</p>
                  </div>
                </div>
                <span className="text-xs font-black text-[#15241A] tabular-nums">
                  {total} total
                </span>
              </div>

              <div className="space-y-3">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[11px] font-bold text-[#425448] flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-[#248D37]" />
                      In Progress
                    </span>
                  </div>
                  <StatusBar value={inProgress} max={total} color="#248D37" />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[11px] font-bold text-[#425448] flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-amber-500" />
                      In Review
                    </span>
                  </div>
                  <StatusBar value={review} max={total} color="#D97706" />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[11px] font-bold text-[#425448] flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-slate-400" />
                      Backlog
                    </span>
                  </div>
                  <StatusBar value={notStarted} max={total} color="#64748B" />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[11px] font-bold text-[#425448] flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-emerald-600" />
                      Completed
                    </span>
                  </div>
                  <StatusBar value={completed} max={total} color="#059669" />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[11px] font-bold text-[#425448] flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-rose-500" />
                      On Hold / Low Activity
                    </span>
                  </div>
                  <StatusBar value={onHold} max={total} color="#DC5B35" />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 mt-4 pt-3.5 border-t border-[#E6EFE0]">
              <div className="p-2 rounded-xl bg-[#F5F8F0] border border-[#E2EBD9] text-center">
                <p className="text-[10px] font-semibold text-[#5E6F63]">Shipped</p>
                <p className="text-sm font-black text-[#15241A] tabular-nums">{completionRate}%</p>
              </div>
              <div className="p-2 rounded-xl bg-[#F5F8F0] border border-[#E2EBD9] text-center">
                <p className="text-[10px] font-semibold text-[#5E6F63]">Stale WIP</p>
                <p className="text-sm font-black text-amber-700 tabular-nums">{staleCount}</p>
              </div>
              <div className="p-2 rounded-xl bg-[#F5F8F0] border border-[#E2EBD9] text-center">
                <p className="text-[10px] font-semibold text-[#5E6F63]">Contributors</p>
                <p className="text-sm font-black text-[#1D632B] tabular-nums">{projectStudents}</p>
              </div>
            </div>
          </div>

          {/* Middle: Recent Project Activity Feed */}
          <div className="lg:col-span-4 botanical-dash-card p-4 flex flex-col">
            <div className="flex items-center justify-between mb-3 pb-2.5 border-b border-[#E6EFE0]">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-xl bg-[#EBF7DC] border border-[#D4E9BC] flex items-center justify-center">
                  <MessageSquare className="w-3.5 h-3.5 text-[#1E6E2D]" />
                </div>
                <div>
                  <h3 className="text-xs font-extrabold text-[#15241A] uppercase tracking-wider">
                    Recent Activity
                  </h3>
                  <p className="text-[10.5px] text-[#5E6F63]">Latest project logs</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => navigateWithTransition("/projects", "Projects", FolderKanban)}
                className="text-[11px] font-bold text-[#1D632B] hover:underline cursor-pointer"
              >
                View all
              </button>
            </div>

            <div className="space-y-2.5 flex-1 overflow-y-auto max-h-[320px] scrollbar-none pr-0.5">
              {recentActivity && recentActivity.length > 0 ? (
                recentActivity.map((act) => {
                  const statusKey = (act.status || "").toLowerCase();
                  const statusClass =
                    STATUS_CHIPS[statusKey] || "bg-slate-100 text-slate-600 border-slate-200";
                  return (
                    <div
                      key={act.id}
                      onClick={() =>
                        navigateWithTransition(`/projects/${act.id}`, act.name, FolderKanban)
                      }
                      className="p-3 rounded-xl bg-[#F7FAF3] border border-[#E3ECD9] hover:bg-white hover:border-[#BFE0AD] cursor-pointer transition-all duration-150 group"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-[#15241A] group-hover:text-[#196A29] transition-colors truncate">
                          {act.name}
                        </span>
                        <span
                          className={`text-[9px] font-bold px-2 py-0.5 rounded-full border uppercase shrink-0 ${statusClass}`}
                        >
                          {(act.status || "").replace("_", " ")}
                        </span>
                      </div>
                      <p className="text-[11px] font-medium text-[#5E6F63] truncate mt-1">
                        {act.last_message ? (
                          <>
                            <span className="font-bold text-[#324638]">
                              {act.last_message.sender_name}:{" "}
                            </span>
                            {formatProjectMessageContent(act.last_message.content)}
                          </>
                        ) : (
                          "No progress messages logged yet."
                        )}
                      </p>
                      <span className="text-[10px] font-medium text-[#7D8F82] mt-1 block">
                        {timeAgo(act.last_message?.created_at || act.updated_at)}
                      </span>
                    </div>
                  );
                })
              ) : (
                <div className="h-44 flex flex-col items-center justify-center text-center p-4">
                  <p className="text-xs font-bold text-[#5E6F63]">No project activity logged.</p>
                </div>
              )}
            </div>
          </div>

          {/* Right: Department Announcements */}
          <div className="lg:col-span-4 botanical-dash-card p-4 flex flex-col">
            <div className="flex items-center justify-between mb-3 pb-2.5 border-b border-[#E6EFE0]">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-xl bg-[#EBF7DC] border border-[#D4E9BC] flex items-center justify-center">
                  <Megaphone className="w-3.5 h-3.5 text-[#1E6E2D]" />
                </div>
                <div>
                  <h3 className="text-xs font-extrabold text-[#15241A] uppercase tracking-wider">
                    Announcements
                  </h3>
                  <p className="text-[10.5px] text-[#5E6F63]">
                    Latest {Math.min(6, updatesList.length)} updates
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => navigateWithTransition("/updates", "Announcements", Megaphone)}
                className="text-[11px] font-bold text-[#1D632B] hover:underline cursor-pointer"
              >
                View all
              </button>
            </div>

            <div className="flex-1 flex flex-col gap-2.5 overflow-y-auto max-h-[320px] scrollbar-none pr-0.5">
              {updatesList.length > 0 ? (
                updatesList.slice(0, 6).map((upd, idx) => {
                  const parsed = parseUpdateContent(upd.content);
                  const title = parsed.title || parsed.department || "Department Update";
                  const desc =
                    parsed.description || "Official update issued to department members.";
                  const tag = parsed.updateType || "Notice";
                  const tagCls =
                    TAG_COLORS[tag] || "bg-slate-100 text-slate-600 border-slate-200";

                  return (
                    <div
                      key={upd.id || idx}
                      onClick={() =>
                        navigateWithTransition("/updates", "Announcements", Megaphone)
                      }
                      className="flex items-start gap-2.5 p-3 rounded-xl bg-[#F7FAF3] border border-[#E3ECD9] hover:bg-white hover:border-[#BFE0AD] transition-all duration-150 cursor-pointer"
                    >
                      <div className="w-7 h-7 rounded-xl bg-[#EBF7DC] border border-[#D4E9BC] flex items-center justify-center shrink-0 mt-0.5">
                        <Zap className="w-3.5 h-3.5 text-[#1E6E2D]" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-[#15241A] truncate">
                            {title}
                          </span>
                          <span className="text-[9.5px] font-semibold text-[#647769] whitespace-nowrap shrink-0">
                            {timeAgo(upd.created_at)}
                          </span>
                        </div>
                        <span
                          className={`inline-flex text-[9px] font-bold px-2 py-0.5 rounded-full border mt-1 ${tagCls}`}
                        >
                          {tag}
                        </span>
                        <p className="text-[11px] text-[#5E6F63] font-medium line-clamp-2 mt-1 leading-relaxed">
                          {desc}
                        </p>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="h-44 flex flex-col items-center justify-center gap-2.5 text-center">
                  <div className="w-10 h-10 rounded-2xl bg-[#EFF7E5] flex items-center justify-center">
                    <Megaphone className="w-5 h-5 text-[#248D37]" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-[#425448]">No announcements yet</p>
                    <p className="text-[10.5px] text-[#7D8F82] mt-0.5">
                      Department updates will appear here
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </motion.div>

        {/* ═══════════════════════════════════════════════════
             ROW 5 — Classroom Cohort & Incharge Coverage
           ═══════════════════════════════════════════════════ */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.38, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
          className="botanical-dash-card p-4 md:p-5"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4 pb-3 border-b border-[#E6EFE0]">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-[#EBF7DC] border border-[#D4E9BC] flex items-center justify-center">
                <ShieldCheck className="w-4 h-4 text-[#1E6E2D]" />
              </div>
              <div>
                <h2 className="text-[14.5px] font-extrabold text-[#15241A] tracking-tight">
                  Classroom Cohort &amp; Incharge Coverage
                </h2>
                <p className="text-[11.5px] text-[#5E6F63]">
                  {assignedClassesCount} of {classesList.length} classrooms have an assigned faculty incharge.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => navigateWithTransition("/classes", "Classrooms", BookOpen)}
              className="inline-flex items-center gap-1 text-xs font-bold text-[#1D632B] hover:text-[#104A1B] px-3 py-1.5 rounded-full bg-[#EFF7E5] hover:bg-[#E1F1D0] border border-[#D4E9BC] transition-colors self-start sm:self-center cursor-pointer"
            >
              <span>Manage Classrooms</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5">
            {classesList.map((cls) => {
              const hasIncharge = Boolean(cls.incharge);
              return (
                <div
                  key={cls.class_name}
                  onClick={() =>
                    navigateWithTransition(
                      `/classes/${cls.class_name}`,
                      cls.class_name.replace("_", " "),
                      BookOpen
                    )
                  }
                  className="p-3 rounded-2xl bg-[#F7FAF3] border border-[#E2EBD9] hover:bg-white hover:border-[#BFE0AD] hover:-translate-y-0.5 transition-all cursor-pointer flex flex-col justify-between gap-2"
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-xs font-extrabold text-[#15241A]">
                      {cls.class_name.replace("_", " ")}
                    </span>
                    <span className="text-[10px] font-bold text-[#1D632B] bg-[#EBF7DC] px-1.5 py-0.5 rounded-full tabular-nums">
                      {cls.student_count ?? 0}
                    </span>
                  </div>
                  <div className="truncate">
                    {hasIncharge ? (
                      <span className="text-[10.5px] font-semibold text-[#425448] truncate block">
                        {cls.incharge.name}
                      </span>
                    ) : (
                      <span className="text-[10px] font-bold text-amber-700 bg-amber-50 border border-amber-200/80 px-1.5 py-0.5 rounded-md inline-block">
                        Unassigned
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </motion.section>
      </div>

      {/* Mail Composer Modal (Triggered from Dashboard Action Box) */}
      <MailComposerModal
        isOpen={isMailModalOpen}
        onClose={() => setIsMailModalOpen(false)}
      />
    </>
  );
}
