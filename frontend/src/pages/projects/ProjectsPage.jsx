import { useState, useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate, useParams } from "react-router-dom";
import { listProjects } from "../../api/projects";
import { useAuth } from "../../context/AuthContext";
import { Spinner } from "../../components/ui/Spinner";
import { Modal } from "../../components/ui/Modal";
import { ProjectChatRoom } from "../../components/projects/ProjectChatRoom";
import { ProjectFormCard } from "./ProjectWorkflowPage";
import { parseUTCDate } from "../../utils/dateUtils";
import { format, isToday, isYesterday } from "date-fns";
import {
  Search,
  Plus,
  MessageSquare,
  Paperclip,
  Users,
  X,
} from "lucide-react";

const STATUS_FILTERS = [
  { value: "", label: "All" },
  { value: "IN_PROGRESS", label: "Active", dot: "#248D37" },
  { value: "REVIEW", label: "Review", dot: "#D97706" },
  { value: "COMPLETED", label: "Done", dot: "#059669" },
  { value: "NOT_STARTED", label: "New", dot: "#64748B" },
];

const STATUS_DOTS = {
  NOT_STARTED: "#64748B",
  IN_PROGRESS: "#248D37",
  REVIEW: "#D97706",
  COMPLETED: "#059669",
  ON_HOLD: "#EA580C",
  LOW_ACTIVITY: "#E11D48",
  CANCELLED: "#64748B",
};

function getInitials(name = "?") {
  const parts = String(name).trim().split(" ");
  return parts.length >= 2
    ? (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
    : parts[0].charAt(0).toUpperCase();
}

function formatChatTime(isoStr) {
  if (!isoStr) return "";
  const d = parseUTCDate(isoStr);
  if (isToday(d)) return format(d, "hh:mm a");
  if (isYesterday(d)) return "Yesterday";
  return format(d, "dd MMM");
}

function formatLastPreview(lastMessage) {
  if (!lastMessage) return "No messages yet";
  const sender = lastMessage.sender_name ? `${lastMessage.sender_name.split(" ")[0]}: ` : "";
  const raw = lastMessage.content ? String(lastMessage.content).trim() : "";
  let text = raw;
  if (raw.startsWith("{") && raw.endsWith("}")) {
    try {
      const parsed = JSON.parse(raw);
      text =
        parsed.accomplishment ||
        parsed.completed_this_week ||
        parsed.summary ||
        lastMessage.title ||
        "";
    } catch {
      text = raw;
    }
  }
  if (!text && lastMessage.title) text = lastMessage.title;
  if (!text && lastMessage.has_attachment) return `${sender}Attachment`;
  return `${sender}${text || "Update"}`;
}

export default function ProjectsPage() {
  const { id: routeProjectId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const isHOD = user?.role === "HOD";
  const canCreateProject =
    isHOD ||
    (user?.role === "STUDENT" &&
      user?.student?.forum_role?.toLowerCase() === "placement coordinator");

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [status, setStatus] = useState("");
  const [selectedId, setSelectedId] = useState(routeProjectId ? Number(routeProjectId) : null);
  const [createModalOpen, setCreateModalOpen] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 180);
    return () => clearTimeout(t);
  }, [search]);

  useEffect(() => {
    if (routeProjectId) {
      setSelectedId(Number(routeProjectId));
    }
  }, [routeProjectId]);

  const { data, isLoading } = useQuery({
    queryKey: ["projects", { search: debouncedSearch, status }],
    queryFn: () =>
      listProjects({ page: 1, per_page: 100, search: debouncedSearch, status }).then(
        (r) => r.data
      ),
  });

  const projects = data?.projects || [];

  // Auto-select first chat on desktop when none selected
  useEffect(() => {
    if (!selectedId && projects.length > 0 && window.innerWidth >= 768) {
      setSelectedId(projects[0].id);
    }
  }, [selectedId, projects]);

  const handleSelectChat = (projectId) => {
    setSelectedId(projectId);
    if (routeProjectId) {
      navigate(`/projects/${projectId}`, { replace: true });
    }
  };

  const handleDeleted = () => {
    setSelectedId(null);
    if (routeProjectId) {
      navigate("/projects", { replace: true });
    }
    queryClient.invalidateQueries({ queryKey: ["projects"] });
  };

  return (
    <>
      <div className="h-[calc(100vh-88px)] min-h-[520px] rounded-[24px] border border-[#DCE8CE] bg-white shadow-[0_12px_34px_-14px_rgba(20,48,26,0.12)] overflow-hidden flex font-['Plus_Jakarta_Sans','Inter',sans-serif] select-none">
        {/* ── LEFT: WHATSAPP CHAT LIST ── */}
        <aside
          className={`${
            selectedId ? "hidden md:flex" : "flex"
          } w-full md:w-[310px] xl:w-[350px] border-r border-[#E2EBD9] bg-[#FBFDF8] flex-col shrink-0`}
        >
          {/* Chat List Header */}
          <div className="h-[62px] px-4 border-b border-[#E6EFE0] flex items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-2">
              <h1 className="text-[18px] font-extrabold text-[#15241A] tracking-tight">
                Projects
              </h1>
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#EBF7DC] text-[#1D632B] border border-[#D4E9BC] tabular-nums">
                {projects.length}
              </span>
            </div>

            {canCreateProject && (
              <button
                type="button"
                onClick={() => setCreateModalOpen(true)}
                title="New Project Chat"
                className="botanical-emerald-btn w-8 h-8 rounded-full flex items-center justify-center cursor-pointer"
              >
                <Plus className="w-4 h-4 stroke-[2.5]" />
              </button>
            )}
          </div>

          {/* Search & Status Filters */}
          <div className="p-3 space-y-2.5 border-b border-[#E6EFE0] shrink-0">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[#647769] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search project chats..."
                className="w-full bg-white border border-[#DCE8CE] focus:border-[#248D37] rounded-full py-2 pl-9 pr-8 text-xs font-medium text-[#15241A] placeholder:text-[#849589] focus:outline-none"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#7A8D80] hover:text-[#15241A] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-1 overflow-x-auto scrollbar-none">
              {STATUS_FILTERS.map((opt) => {
                const active = status === opt.value;
                return (
                  <button
                    key={opt.value || "all"}
                    type="button"
                    onClick={() => setStatus(opt.value)}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-bold flex items-center gap-1.5 shrink-0 border transition-colors cursor-pointer ${
                      active
                        ? "bg-[#248D37] text-white border-[#196A29]"
                        : "bg-white text-[#4D5F53] border-[#DCE8CE] hover:bg-[#EFF7E5]"
                    }`}
                  >
                    {opt.dot && (
                      <span
                        className="w-1.5 h-1.5 rounded-full"
                        style={{ backgroundColor: active ? "#FFFFFF" : opt.dot }}
                      />
                    )}
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Scrollable Chat List */}
          <div className="flex-1 min-h-0 overflow-y-auto divide-y divide-[#EDF3E6]">
            {isLoading ? (
              <div className="flex justify-center py-12">
                <Spinner />
              </div>
            ) : projects.length === 0 ? (
              <div className="py-16 px-4 text-center space-y-2">
                <MessageSquare className="w-8 h-8 text-[#96AA9A] mx-auto" />
                <p className="text-xs font-bold text-[#5E6F63]">No project chats</p>
              </div>
            ) : (
              projects.map((p) => {
                const isSelected = selectedId === p.id;
                const dotColor = STATUS_DOTS[p.status] || "#248D37";
                const lastTime = p.last_message?.created_at || p.updated_at;
                const preview = formatLastPreview(p.last_message);
                const memberCount = (p.members || []).length;

                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => handleSelectChat(p.id)}
                    className={`w-full px-3.5 py-3 flex items-center gap-3 text-left transition-colors cursor-pointer relative ${
                      isSelected
                        ? "bg-[#EBF7DC]"
                        : "bg-transparent hover:bg-[#F3F7EE]"
                    }`}
                  >
                    {isSelected && (
                      <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-[#248D37]" />
                    )}

                    {/* Avatar */}
                    <div className="relative shrink-0">
                      <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#4AB45B] to-[#0E6620] text-white font-extrabold text-xs flex items-center justify-center shadow-2xs">
                        {getInitials(p.name)}
                      </div>
                      <span
                        className="absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-[#FBFDF8]"
                        style={{ backgroundColor: dotColor }}
                      />
                    </div>

                    {/* Chat Preview Info */}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[13.5px] font-bold text-[#15241A] truncate">
                          {p.name}
                        </span>
                        <span className="text-[10.5px] font-semibold text-[#647769] shrink-0 tabular-nums">
                          {formatChatTime(lastTime)}
                        </span>
                      </div>

                      <div className="flex items-center justify-between gap-2 mt-0.5">
                        <span className="text-xs text-[#5E6F63] truncate flex items-center gap-1">
                          {p.last_message?.has_attachment && (
                            <Paperclip className="w-3 h-3 text-[#248D37] shrink-0" />
                          )}
                          <span className="truncate">{preview}</span>
                        </span>
                        <span className="inline-flex items-center gap-0.5 text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-white/90 border border-[#DCE8CE] text-[#425448] shrink-0">
                          <Users className="w-2.5 h-2.5 text-[#248D37]" />
                          {memberCount}
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </aside>

        {/* ── RIGHT: WHATSAPP CHAT ROOM ── */}
        <div
          className={`${
            selectedId ? "flex" : "hidden md:flex"
          } flex-1 min-w-0 h-full`}
        >
          {selectedId ? (
            <ProjectChatRoom
              projectId={selectedId}
              isMobile={false}
              onBack={() => setSelectedId(null)}
              onDeleted={handleDeleted}
            />
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center bg-[#F2F6EC] text-center p-6 space-y-3">
              <div className="w-16 h-16 rounded-full bg-[#EBF7DC] border border-[#D4E9BC] flex items-center justify-center text-[#1E6E2D]">
                <MessageSquare className="w-7 h-7" />
              </div>
              <h2 className="text-base font-extrabold text-[#15241A]">
                Select a project chat
              </h2>
              {canCreateProject && projects.length === 0 && (
                <button
                  type="button"
                  onClick={() => setCreateModalOpen(true)}
                  className="botanical-emerald-btn px-4 py-2 rounded-full text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4" /> Create Project
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Create Project Modal */}
      <Modal
        open={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        hideHeader
        size="lg"
      >
        <ProjectFormCard
          onCancel={() => setCreateModalOpen(false)}
          onSuccess={(created) => {
            setCreateModalOpen(false);
            queryClient.invalidateQueries({ queryKey: ["projects"] });
            queryClient.invalidateQueries({ queryKey: ["project-stats"] });
            if (created?.id) setSelectedId(created.id);
          }}
        />
      </Modal>
    </>
  );
}
