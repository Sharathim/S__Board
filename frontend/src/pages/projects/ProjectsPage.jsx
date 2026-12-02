import { useState, useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate, useParams } from "react-router-dom";
import { listProjects } from "../../api/projects";
import { useAuth } from "../../context/AuthContext";
import { Spinner } from "../../components/ui/Spinner";
import { Modal } from "../../components/ui/Modal";
import { ProjectChatRoom } from "../../components/projects/ProjectChatRoom";
import { ProjectFormCard } from "./ProjectWorkflowPage";
import {
  STATUS_FILTERS,
  STATUS_DOTS,
  getInitials,
  getProjectAvatarStyle,
  formatChatTime,
  formatLastPreview,
  WHATSAPP_WALLPAPER_STYLE,
} from "../../components/projects/chatTheme";
import {
  Search,
  Plus,
  MessageSquare,
  Paperclip,
  Users,
  X,
} from "lucide-react";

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
      <div className="flex-1 min-h-0 w-full rounded-[24px] border border-[#DCE8CE] bg-white shadow-[0_12px_34px_-12px_rgba(20,48,26,0.10),0_2px_8px_rgba(20,48,26,0.04)] overflow-hidden flex font-['Plus_Jakarta_Sans','Inter',sans-serif] select-none">
        {/* ── LEFT: WHATSAPP CHAT LIST ── */}
        <aside
          className={`${
            selectedId ? "hidden md:flex" : "flex"
          } w-full md:w-[300px] xl:w-[332px] border-r border-[#DCE8CE] bg-[#FBFDF8] flex-col shrink-0`}
        >
          {/* Chat List Header */}
          <div className="h-[62px] px-4 border-b border-[#E6EFE0] flex items-center justify-between gap-2 shrink-0 bg-[#F7FAF3]">
            <div className="flex items-center gap-2.5">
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
                className="botanical-emerald-btn px-3 h-8 rounded-full flex items-center justify-center gap-1.5 text-xs font-bold cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5 stroke-[2.6]" />
                <span>New</span>
              </button>
            )}
          </div>

          {/* Search & Status Filters */}
          <div className="p-3 space-y-2.5 border-b border-[#E6EFE0] shrink-0 bg-[#FBFDF8]">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[#647769] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search or start new chat"
                className="w-full bg-[#F2F6EC] focus:bg-white border border-transparent focus:border-[#248D37] rounded-xl py-2 pl-9 pr-8 text-xs font-medium text-[#15241A] placeholder:text-[#788B7D] focus:outline-none transition-colors"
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

            <div className="flex items-center gap-1 overflow-x-auto scrollbar-none pb-0.5">
              {STATUS_FILTERS.map((opt) => {
                const active = status === opt.value;
                return (
                  <button
                    key={opt.value || "all"}
                    type="button"
                    onClick={() => setStatus(opt.value)}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-bold flex items-center gap-1.5 shrink-0 border transition-colors cursor-pointer ${
                      active
                        ? "bg-[#248D37] text-white border-[#196A29] shadow-2xs"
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
          <div className="flex-1 min-h-0 overflow-y-auto divide-y divide-[#EFF4E8]">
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
                    className={`w-full px-3.5 py-3 flex items-center gap-3 text-left transition-colors cursor-pointer relative focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#248D37]/40 ${
                      isSelected
                        ? "bg-[#E9F5DA]"
                        : "bg-transparent hover:bg-[#F3F7EE]"
                    }`}
                  >
                    {isSelected && (
                      <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-[#248D37]" />
                    )}

                    {/* Multi-hue Botanical Avatar */}
                    <div className="relative shrink-0">
                      <div
                        className="w-12 h-12 rounded-full text-white font-extrabold text-[13px] flex items-center justify-center shadow-xs"
                        style={getProjectAvatarStyle(p.id)}
                      >
                        {getInitials(p.name)}
                      </div>
                      <span
                        className="absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full border-2 border-[#FBFDF8]"
                        style={{ backgroundColor: dotColor }}
                      />
                    </div>

                    {/* Chat Preview Info */}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`text-[14px] font-bold truncate ${
                            isSelected ? "text-[#0F4D1B]" : "text-[#15241A]"
                          }`}
                        >
                          {p.name}
                        </span>
                        <span
                          className={`text-[10.5px] font-semibold shrink-0 tabular-nums ${
                            isSelected ? "text-[#1D632B]" : "text-[#647769]"
                          }`}
                        >
                          {formatChatTime(lastTime)}
                        </span>
                      </div>

                      <div className="flex items-center justify-between gap-2 mt-0.5">
                        <span className="text-[12.5px] text-[#55685B] truncate flex items-center gap-1">
                          {p.last_message?.has_attachment && (
                            <Paperclip className="w-3 h-3 text-[#248D37] shrink-0" />
                          )}
                          <span className="truncate">{preview}</span>
                        </span>

                        <div className="flex items-center gap-1 shrink-0">
                          {p.message_count > 0 && (
                            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-[#248D37]/12 text-[#176B2A] tabular-nums">
                              {p.message_count}
                            </span>
                          )}
                          <span className="inline-flex items-center gap-0.5 text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-white border border-[#DCE8CE] text-[#425448]">
                            <Users className="w-2.5 h-2.5 text-[#248D37]" />
                            {memberCount}
                          </span>
                        </div>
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
            <div
              className="flex-1 flex flex-col items-center justify-center text-center p-8 space-y-4"
              style={WHATSAPP_WALLPAPER_STYLE}
            >
              <div className="w-20 h-20 rounded-full bg-white border border-[#DCE8CE] shadow-md flex items-center justify-center text-[#1E6E2D]">
                <MessageSquare className="w-9 h-9" />
              </div>
              <div className="space-y-1 max-w-xs">
                <h2 className="text-lg font-extrabold text-[#15241A]">
                  Hive Project Chats
                </h2>
                <p className="text-xs font-medium text-[#5E6F63]">
                  Select a project conversation on the left to chat, share files, or track milestones.
                </p>
              </div>
              {canCreateProject && projects.length === 0 && (
                <button
                  type="button"
                  onClick={() => setCreateModalOpen(true)}
                  className="botanical-emerald-btn px-5 py-2.5 rounded-full text-xs font-bold flex items-center gap-1.5 cursor-pointer"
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
