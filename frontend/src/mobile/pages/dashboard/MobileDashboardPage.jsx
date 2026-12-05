import { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Navigate, useNavigate } from "react-router-dom";
import {
  getProjectStats,
  getRecentActivity,
  listProjects,
  updateProjectStatus,
} from "../../../api/projects";
import { listClasses } from "../../../api/classes";
import { listFaculty } from "../../../api/faculty";
import { listUpdates } from "../../../api/updates";
import { Spinner } from "../../../components/ui/Spinner";
import { useAuth } from "../../../context/AuthContext";
import { parseUpdateContent } from "../../../utils/updateContent";
import { parseUTCDate } from "../../../utils/dateUtils";
import MobileStatGrid, { MobileStatCell } from "../../components/MobileStatGrid";
import MobileCard from "../../components/MobileCard";
import MobileSectionHeader from "../../components/MobileSectionHeader";
import { DashboardHeroBanner } from "../../../components/ui/DashboardHeroBanner";
import {
  STATUS_DOTS,
  getInitials,
  getProjectAvatarStyle,
} from "../../../components/projects/chatTheme";
import {
  FolderKanban,
  CheckCircle,
  Megaphone,
  BookOpen,
  GraduationCap,
  Building2,
  Clock,
  BarChart3,
  Zap,
  AlertTriangle,
  ChevronRight,
  Users,
} from "lucide-react";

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

function formatProjectMessageContent(rawContent, fallbackTitle = "") {
  if (!rawContent) return fallbackTitle || "Milestone update";
  if (typeof rawContent !== "string") return String(rawContent);
  const trimmed = rawContent.trim();
  if (trimmed.startsWith("{") && trimmed.endsWith("}")) {
    try {
      const parsed = JSON.parse(trimmed);
      const summary =
        parsed.accomplishment ||
        parsed.completed_this_week ||
        parsed.summary ||
        parsed.title ||
        fallbackTitle ||
        "";
      if (summary) {
        return parsed.percentage != null ? `${summary} (${parsed.percentage}%)` : summary;
      }
      if (parsed.percentage != null) {
        return `Progress updated to ${parsed.percentage}%`;
      }
      return "Milestone update";
    } catch {
      return rawContent;
    }
  }
  return rawContent;
}

const KANBAN_STAGES = [
  { key: "ALL", label: "All", dot: "#1D632B" },
  { key: "IN_PROGRESS", label: "In Progress", dot: "#248D37" },
  { key: "REVIEW", label: "In Review", dot: "#D97706" },
  { key: "NOT_STARTED", label: "Backlog", dot: "#64748B" },
  { key: "COMPLETED", label: "Completed", dot: "#059669" },
];

const STATUS_MOVE_OPTIONS = [
  { value: "NOT_STARTED", label: "Backlog" },
  { value: "IN_PROGRESS", label: "In Progress" },
  { value: "REVIEW", label: "In Review" },
  { value: "COMPLETED", label: "Completed" },
  { value: "ON_HOLD", label: "On Hold" },
];

function StatusProgressBar({ label, value, max, color, dotColor }) {
  const pct = max > 0 ? Math.round((value / max) * 100) : 0;
  return (
    <div className="flex items-center gap-3">
      <div className="flex items-center gap-1.5 min-w-[84px]">
        <span className={`w-2 h-2 rounded-full ${dotColor} shrink-0`} />
        <span className="text-xs font-semibold text-[#425448]">{label}</span>
      </div>
      <div className="flex-1 h-2 rounded-full bg-[#EAF1E2] overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-700"
          style={{ width: `${pct}%`, background: color }}
        />
      </div>
      <span className="text-xs font-bold text-[#15241A] tabular-nums w-6 text-right">
        {value}
      </span>
    </div>
  );
}

export default function MobileDashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const isHOD = !user || user.role === "HOD";
  const [activeStage, setActiveStage] = useState("ALL");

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
    queryFn: () => getRecentActivity(5).then((r) => r.data.activities),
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

  const projectsList = projectsData?.projects || [];
  const stageProjects = useMemo(
    () =>
      activeStage === "ALL"
        ? projectsList
        : projectsList.filter((p) => p.status === activeStage),
    [projectsList, activeStage]
  );

  if (user && user.role !== "HOD") {
    const dest = user.role === "FACULTY" ? "/faculty" : "/classes";
    return <Navigate to={dest} replace />;
  }

  if (statsLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Spinner />
      </div>
    );
  }

  const total = stats?.total ?? projectsList.length;
  const inProgress = stats?.in_progress ?? 0;
  const review = stats?.review ?? 0;
  const completed = stats?.completed ?? 0;
  const notStarted = stats?.not_started ?? 0;
  const activeWip = inProgress + review;
  const classesList = classesData?.classes || [];
  const totalStudents = classesList.reduce((s, c) => s + (c.student_count ?? 0), 0);
  const facultyList = facultyData || [];
  const facultyCount = facultyList.length;
  const updatesList = updatesData?.updates || [];

  const TAG_COLORS = {
    Notice: "bg-[#EFF7E5] text-[#1D632B]",
    Announcement: "bg-amber-50 text-amber-800",
    Event: "bg-emerald-50 text-emerald-800",
    Alert: "bg-rose-50 text-rose-700",
  };

  const STATUS_CHIPS = {
    not_started: "bg-slate-100 text-slate-700",
    "not started": "bg-slate-100 text-slate-700",
    in_progress: "bg-[#EBF7DC] text-[#1D632B]",
    "in progress": "bg-[#EBF7DC] text-[#1D632B]",
    review: "bg-amber-50 text-amber-800",
    completed: "bg-emerald-50 text-emerald-700",
    on_hold: "bg-orange-50 text-orange-800",
    low_activity: "bg-rose-50 text-rose-700",
    cancelled: "bg-slate-100 text-slate-600",
  };

  const STATUS_SELECT_STYLES = {
    NOT_STARTED: "bg-slate-100 text-slate-700 border-slate-200",
    IN_PROGRESS: "bg-[#EBF7DC] text-[#1D632B] border-[#CBE2B8]",
    REVIEW: "bg-amber-50 text-amber-800 border-amber-200",
    COMPLETED: "bg-emerald-50 text-emerald-800 border-emerald-200",
    ON_HOLD: "bg-orange-50 text-orange-800 border-orange-200",
  };

  const formattedDate = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

  return (
    <div className="mobile-fade-in pb-6 space-y-4 font-['Plus_Jakarta_Sans','Inter',sans-serif]">
      {/* Botanical Mobile Hero Card (Matches Mobile Reference) */}
      <DashboardHeroBanner
        variant="mobile"
        greeting={getGreeting()}
        firstName={user?.name?.split(" ")[0] ?? "Admin"}
        dateLabel={formattedDate}
      />

      {/* Compact Active WIP Strip */}
      <div
        onClick={() => navigate("/projects")}
        className="mobile-tappable rounded-2xl px-4 py-3 relative overflow-hidden flex items-center justify-between"
        style={{
          background: "linear-gradient(145deg, #4AB45B 0%, #248D37 48%, #0E6620 100%)",
          boxShadow:
            "0 8px 20px -6px rgba(16, 108, 35, 0.38), inset 0 1px 0 rgba(255,255,255,0.35)",
        }}
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white/20 border border-white/20 flex items-center justify-center shrink-0">
            <FolderKanban className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-white/85">
              Active Projects
            </p>
            <p className="text-[11px] font-semibold text-white/80">
              {activeWip} of {total} total
            </p>
          </div>
        </div>
        <p className="text-3xl font-black text-white leading-none tabular-nums">
          {activeWip}
        </p>
      </div>

      {/* 2x2 Stats Grid */}
      <MobileStatGrid>
        <MobileStatCell
          icon={CheckCircle}
          label="Completed"
          value={completed}
          iconBg="#EBF7DC"
          iconColor="#1E6E2D"
          onClick={() => navigate("/projects")}
        />
        <MobileStatCell
          icon={GraduationCap}
          label="Students"
          value={totalStudents}
          iconBg="#E6F4EC"
          iconColor="#185E36"
          onClick={() => navigate("/classes")}
        />
        <MobileStatCell
          icon={Building2}
          label="Faculty"
          value={facultyCount}
          iconBg="#FEF6E6"
          iconColor="#B45309"
          onClick={() => navigate("/faculty")}
        />
        <MobileStatCell
          icon={BookOpen}
          label="Classes"
          value={classesList.length}
          iconBg="#EFF7E5"
          iconColor="#256D32"
          onClick={() => navigate("/classes")}
        />
      </MobileStatGrid>

      {/* Mobile Kanban Pipeline — Unified Grouped Card */}
      <div>
        <MobileSectionHeader title="Project Kanban" count={total} viewAllTo="/projects" />
        <MobileCard noPadding className="mt-1 overflow-hidden">
          {/* Stage Filter Strip */}
          <div className="flex items-center gap-1.5 overflow-x-auto mobile-hide-scrollbar px-3 py-2.5 bg-[#FAFDF7] border-b border-[#EAF1E2]">
            {KANBAN_STAGES.map((stage) => {
              const count =
                stage.key === "ALL"
                  ? projectsList.length
                  : projectsList.filter((p) => p.status === stage.key).length;
              const active = activeStage === stage.key;
              return (
                <button
                  key={stage.key}
                  type="button"
                  onClick={() => setActiveStage(stage.key)}
                  className={`mobile-tappable px-2.5 py-1 rounded-full text-[11.5px] font-bold flex items-center gap-1.5 shrink-0 border transition-all ${
                    active
                      ? "bg-[#248D37] text-white border-[#196A29] shadow-xs"
                      : "bg-white text-[#425448] border-[#DCE8CE]"
                  }`}
                >
                  <span
                    className="w-1.5 h-1.5 rounded-full"
                    style={{ backgroundColor: active ? "#FFFFFF" : stage.dot }}
                  />
                  <span>{stage.label}</span>
                  <span
                    className={`text-[10px] px-1.5 rounded-full tabular-nums ${
                      active ? "bg-white/20 text-white" : "bg-[#EFF7E5] text-[#1D632B]"
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Grouped Project Rows */}
          {stageProjects.length > 0 ? (
            <>
              <div className="divide-y divide-[#EEF4E7]">
                {stageProjects.slice(0, 5).map((p) => {
                  const activityIso = p.last_message_time || p.updated_at || p.created_at;
                  const ageDays = daysSince(activityIso);
                  const isStale =
                    (p.status === "IN_PROGRESS" || p.status === "REVIEW") && ageDays >= 7;
                  const dotColor = STATUS_DOTS[p.status] || "#248D37";
                  const selectStyle =
                    STATUS_SELECT_STYLES[p.status] ||
                    "bg-[#F5F8F0] text-[#425448] border-[#DCE8CE]";
                  const memberCount = (p.members || []).length;

                  return (
                    <div
                      key={p.id}
                      onClick={() => navigate(`/projects/${p.id}`)}
                      className="mobile-tappable px-3.5 py-3 flex items-center justify-between gap-3 active:bg-[#F3F8EC] transition-colors cursor-pointer"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className="w-2 h-2 rounded-full shrink-0"
                            style={{ backgroundColor: dotColor }}
                          />
                          <p className="text-[13.5px] font-bold text-[#15241A] truncate">
                            {p.name}
                          </p>
                          {isStale && (
                            <span className="inline-flex items-center gap-0.5 text-[9.5px] font-bold px-1.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 shrink-0">
                              <AlertTriangle className="w-2.5 h-2.5" />
                              {ageDays}d
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2 text-[11px] text-[#5E6F63] mt-1 pl-4">
                          <span className="inline-flex items-center gap-1">
                            <Users className="w-3 h-3 text-[#7A8D80]" />
                            {memberCount} {memberCount === 1 ? "member" : "members"}
                          </span>
                          <span className="text-[#B8C7BA]">·</span>
                          <span className="inline-flex items-center gap-1">
                            <Clock className="w-3 h-3 text-[#7A8D80]" />
                            {timeAgo(activityIso)}
                          </span>
                        </div>
                      </div>

                      <select
                        aria-label={`Move ${p.name} stage`}
                        value={p.status}
                        disabled={statusMutation.isPending}
                        onClick={(e) => e.stopPropagation()}
                        onChange={(e) => {
                          e.stopPropagation();
                          statusMutation.mutate({ id: p.id, status: e.target.value });
                        }}
                        className={`text-[10.5px] font-bold border rounded-full px-2.5 py-1 focus:outline-none shrink-0 cursor-pointer ${selectStyle}`}
                      >
                        {STATUS_MOVE_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  );
                })}
              </div>

              {stageProjects.length > 5 && (
                <button
                  type="button"
                  onClick={() => navigate("/projects")}
                  className="mobile-tappable w-full px-3.5 py-2.5 bg-[#FAFDF7] border-t border-[#EEF4E7] flex items-center justify-center gap-1 text-xs font-bold text-[#1D632B] active:bg-[#EFF7E5] transition-colors"
                >
                  <span>View all {stageProjects.length} projects</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              )}
            </>
          ) : (
            <div className="py-7 px-4 text-center">
              <p className="text-xs font-semibold text-[#7A8D80]">
                No projects in this stage
              </p>
            </div>
          )}
        </MobileCard>
      </div>

      {/* Workflow Health Breakdown */}
      <MobileCard>
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-extrabold text-[#15241A] uppercase tracking-wider">
            Workflow Health
          </span>
          <BarChart3 className="w-4 h-4 text-[#1E6E2D]" />
        </div>
        <div className="space-y-3">
          <StatusProgressBar
            label="In Progress"
            value={inProgress}
            max={total}
            color="#248D37"
            dotColor="bg-[#248D37]"
          />
          <StatusProgressBar
            label="In Review"
            value={review}
            max={total}
            color="#D97706"
            dotColor="bg-amber-500"
          />
          <StatusProgressBar
            label="Backlog"
            value={notStarted}
            max={total}
            color="#64748B"
            dotColor="bg-slate-400"
          />
          <StatusProgressBar
            label="Completed"
            value={completed}
            max={total}
            color="#059669"
            dotColor="bg-emerald-600"
          />
        </div>
        <div className="mt-3 pt-3 border-t border-[#E6EFE0] flex items-center justify-between">
          <span className="text-[10.5px] font-semibold text-[#5E6F63]">Total Projects</span>
          <span className="text-sm font-black text-[#15241A] tabular-nums">{total}</span>
        </div>
      </MobileCard>

      {/* Recent Activity — Unified Grouped List Card */}
      <div>
        <MobileSectionHeader title="Recent Activity" viewAllTo="/projects" />
        <MobileCard noPadding className="mt-1 overflow-hidden">
          {recentActivity && recentActivity.length > 0 ? (
            <div className="divide-y divide-[#EEF4E7]">
              {recentActivity.map((act) => {
                const statusKey = (act.status || "").toLowerCase();
                const statusClass =
                  STATUS_CHIPS[statusKey] || "bg-slate-100 text-slate-600";
                const dotColor = STATUS_DOTS[act.status] || "#248D37";
                const activityTime = timeAgo(act.last_message?.created_at || act.updated_at);

                return (
                  <div
                    key={act.id}
                    onClick={() => navigate(`/projects/${act.id}`)}
                    className="mobile-tappable px-3.5 py-3 flex items-center gap-3 active:bg-[#F3F8EC] transition-colors cursor-pointer"
                  >
                    <div className="relative shrink-0">
                      <div
                        className="w-9 h-9 rounded-xl text-white font-extrabold text-xs flex items-center justify-center shadow-xs"
                        style={getProjectAvatarStyle(act.id)}
                      >
                        {getInitials(act.name)}
                      </div>
                      <span
                        className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-white"
                        style={{ backgroundColor: dotColor }}
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[13.5px] font-bold text-[#15241A] truncate">
                          {act.name}
                        </span>
                        <span
                          className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${statusClass} uppercase shrink-0`}
                        >
                          {(act.status || "").replace("_", " ")}
                        </span>
                      </div>

                      <div className="flex items-center justify-between gap-2 mt-0.5">
                        <p className="text-[11.5px] text-[#5E6F63] truncate flex-1">
                          {act.last_message ? (
                            <>
                              <span className="font-semibold text-[#324638]">
                                {act.last_message.sender_name}:{" "}
                              </span>
                              {formatProjectMessageContent(
                                act.last_message.content,
                                act.last_message.title
                              )}
                            </>
                          ) : (
                            "No progress messages logged yet"
                          )}
                        </p>
                        {activityTime && (
                          <span className="text-[10px] font-medium text-[#7D8F82] shrink-0 tabular-nums">
                            {activityTime}
                          </span>
                        )}
                      </div>
                    </div>

                    <ChevronRight className="w-4 h-4 text-[#A4B5A8] shrink-0" />
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="py-6 px-4 text-center">
              <p className="text-xs text-[#647769]">No recent project activity</p>
            </div>
          )}
        </MobileCard>
      </div>

      {/* Announcements — Unified Grouped List Card */}
      <div>
        <MobileSectionHeader title="Announcements" viewAllTo="/updates" />
        <MobileCard noPadding className="mt-1 overflow-hidden">
          {updatesList.length > 0 ? (
            <div className="divide-y divide-[#EEF4E7]">
              {updatesList.slice(0, 3).map((upd, idx) => {
                const parsed = parseUpdateContent(upd.content);
                const title = parsed.title || parsed.department || "Department Update";
                const desc = parsed.description || "Official department update.";
                const tag = parsed.updateType || "Notice";
                const tagCls = TAG_COLORS[tag] || "bg-slate-100 text-slate-600";

                return (
                  <div
                    key={upd.id || idx}
                    onClick={() => navigate("/updates")}
                    className="mobile-tappable px-3.5 py-3 flex items-start gap-3 active:bg-[#F3F8EC] transition-colors cursor-pointer"
                  >
                    <div className="w-8 h-8 rounded-xl bg-[#EBF7DC] border border-[#D4E9BC] flex items-center justify-center shrink-0 mt-0.5">
                      <Zap className="w-4 h-4 text-[#1E6E2D]" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[13.5px] font-bold text-[#15241A] truncate">
                          {title}
                        </span>
                        <span
                          className={`text-[9.5px] font-bold px-2 py-0.5 rounded-full shrink-0 ${tagCls}`}
                        >
                          {tag}
                        </span>
                      </div>
                      <p className="text-[11.5px] text-[#5E6F63] line-clamp-2 mt-0.5 leading-relaxed">
                        {desc}
                      </p>
                      <div className="flex items-center gap-1 text-[10px] text-[#7D8F82] mt-1">
                        <Clock className="w-3 h-3" />
                        {timeAgo(upd.created_at)}
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-[#A4B5A8] shrink-0 mt-1" />
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-6 px-4 text-center">
              <Megaphone className="w-8 h-8 text-[#96AA9A] mb-2" />
              <p className="text-xs font-bold text-[#5E6F63]">No announcements yet</p>
            </div>
          )}
        </MobileCard>
      </div>
    </div>
  );
}
