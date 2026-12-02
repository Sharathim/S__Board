import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { listProjects, deleteProject } from "../../../api/projects";
import { useAuth } from "../../../context/AuthContext";
import { Spinner } from "../../../components/ui/Spinner";
import { ConfirmDialog } from "../../../components/ui/ConfirmDialog";
import MobileSearchBar from "../../components/MobileSearchBar";
import MobileEmptyState from "../../components/MobileEmptyState";
import MobileFAB from "../../components/MobileFAB";
import BottomSheet from "../../layout/BottomSheet";
import { ProjectFormCard } from "../../../pages/projects/ProjectWorkflowPage";
import {
  STATUS_FILTERS,
  STATUS_DOTS,
  getInitials,
  getProjectAvatarStyle,
  formatChatTime,
  formatLastPreview,
} from "../../../components/projects/chatTheme";
import {
  FolderKanban,
  Users,
  MessageSquare,
  MoreVertical,
  Trash2,
  Plus,
  Pencil,
  Paperclip,
} from "lucide-react";

export default function MobileProjectsPage() {
  const { user } = useAuth();
  const isHOD = user?.role === "HOD";
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [status, setStatus] = useState("");
  const [createSheetOpen, setCreateSheetOpen] = useState(false);
  const [editProjectId, setEditProjectId] = useState(null);
  const [actionSheet, setActionSheet] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(search);
    }, 180);
    return () => clearTimeout(handler);
  }, [search]);

  const { data, isLoading } = useQuery({
    queryKey: ["projects", { search: debouncedSearch, status }],
    queryFn: () =>
      listProjects({ page: 1, search: debouncedSearch, status, per_page: 100 }).then(
        (r) => r.data
      ),
  });

  const deleteMutation = useMutation({
    mutationFn: deleteProject,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["projects"] });
      queryClient.invalidateQueries({ queryKey: ["project-stats"] });
      setDeleteTarget(null);
      setActionSheet(null);
    },
  });

  const canCreateProject =
    isHOD ||
    (user?.role === "STUDENT" &&
      user?.student?.forum_role?.toLowerCase() === "placement coordinator");

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Spinner />
      </div>
    );
  }

  const projects = data?.projects || [];

  return (
    <div className="mobile-fade-in pt-1 pb-24 space-y-3 font-['Plus_Jakarta_Sans','Inter',sans-serif]">
      {/* Search */}
      <MobileSearchBar
        value={search}
        onChange={setSearch}
        placeholder="Search project chats..."
      />

      {/* Botanical Status Filter Chips */}
      <div className="-mx-4 px-4 flex gap-1.5 overflow-x-auto mobile-hide-scrollbar pb-0.5">
        {STATUS_FILTERS.map((opt) => {
          const active = status === opt.value;
          return (
            <button
              key={opt.value || "all"}
              type="button"
              onClick={() => setStatus(opt.value)}
              className={`mobile-tappable whitespace-nowrap px-3 py-1.5 rounded-full text-xs font-bold border transition-all shrink-0 flex items-center gap-1.5 ${
                active
                  ? "bg-[#248D37] text-white border-[#196A29] shadow-xs"
                  : "bg-white text-[#425448] border-[#DCE8CE]"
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

      {/* Edge-to-Edge Native WhatsApp Chat List */}
      {projects.length === 0 ? (
        <MobileEmptyState
          icon={FolderKanban}
          title="No project chats"
          description={search ? "Try a different search" : "Tap + to create a project."}
        />
      ) : (
        <div className="-mx-4 bg-white border-y border-[#E2EBD9] divide-y divide-[#EEF4E7]">
          {projects.map((project) => {
            const dotColor = STATUS_DOTS[project.status] || "#248D37";
            const lastTime = project.last_message?.created_at || project.updated_at;
            const preview = formatLastPreview(project.last_message);
            const memberCount = (project.members || []).length;

            return (
              <div
                key={project.id}
                onClick={() => navigate(`/projects/${project.id}`)}
                className="mobile-tappable px-4 py-3.5 flex items-center gap-3.5 active:bg-[#EFF7E5] transition-colors cursor-pointer"
              >
                {/* Avatar */}
                <div className="relative shrink-0">
                  <div
                    className="w-12 h-12 rounded-full text-white font-extrabold text-sm flex items-center justify-center shadow-xs"
                    style={getProjectAvatarStyle(project.id)}
                  >
                    {getInitials(project.name)}
                  </div>
                  <span
                    className="absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full border-2 border-white"
                    style={{ backgroundColor: dotColor }}
                  />
                </div>

                {/* Chat Content */}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-[15px] font-bold text-[#15241A] truncate leading-snug">
                      {project.name}
                    </h3>
                    <span className="text-[11px] font-semibold text-[#647769] shrink-0 tabular-nums">
                      {formatChatTime(lastTime)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2 mt-1">
                    <span className="text-[13px] text-[#55685B] truncate flex items-center gap-1">
                      {project.last_message?.has_attachment && (
                        <Paperclip className="w-3.5 h-3.5 text-[#248D37] shrink-0" />
                      )}
                      <span className="truncate">{preview}</span>
                    </span>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {project.message_count > 0 && (
                        <span className="text-[10.5px] font-bold px-1.5 py-0.5 rounded-full bg-[#248D37] text-white tabular-nums">
                          {project.message_count}
                        </span>
                      )}
                      <span className="inline-flex items-center gap-0.5 text-[10.5px] font-bold px-1.5 py-0.5 rounded-full bg-[#EFF7E5] text-[#1D632B] border border-[#D4E9BC]">
                        <Users className="w-2.5 h-2.5" />
                        {memberCount}
                      </span>

                      {(isHOD || canCreateProject) && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setActionSheet(project);
                          }}
                          className="p-1 -mr-1.5 rounded-full text-[#647769] hover:bg-[#EBF7DC]"
                          aria-label="Chat options"
                        >
                          <MoreVertical className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Glossy Emerald FAB */}
      {canCreateProject && (
        <MobileFAB
          onClick={() => setCreateSheetOpen(true)}
          icon={Plus}
          label="New Project Chat"
          variant="emerald"
        />
      )}

      {/* Create Project Bottom Sheet */}
      <BottomSheet
        open={createSheetOpen}
        onClose={() => setCreateSheetOpen(false)}
        className="mobile-botanical-sheet"
      >
        <ProjectFormCard
          onSuccess={(created) => {
            setCreateSheetOpen(false);
            if (created?.id) navigate(`/projects/${created.id}`);
          }}
          onCancel={() => setCreateSheetOpen(false)}
        />
      </BottomSheet>

      {/* Edit Project Bottom Sheet */}
      <BottomSheet
        open={Boolean(editProjectId)}
        onClose={() => setEditProjectId(null)}
        className="mobile-botanical-sheet"
      >
        {editProjectId && (
          <ProjectFormCard
            projectId={editProjectId}
            onSuccess={() => {
              setEditProjectId(null);
              queryClient.invalidateQueries({ queryKey: ["projects"] });
            }}
            onCancel={() => setEditProjectId(null)}
          />
        )}
      </BottomSheet>

      {/* Chat Row Action Bottom Sheet */}
      <BottomSheet
        open={Boolean(actionSheet)}
        onClose={() => setActionSheet(null)}
        title={actionSheet?.name}
        className="mobile-botanical-sheet"
        headerBorderClass="border-[#DCE6D3]"
      >
        {actionSheet && (
          <div className="space-y-1.5">
            <button
              type="button"
              onClick={() => {
                const targetId = actionSheet.id;
                setActionSheet(null);
                navigate(`/projects/${targetId}`);
              }}
              className="mobile-tappable botanical-nav-item !py-2.5 !px-4"
            >
              <MessageSquare className="botanical-nav-icon w-[18px] h-[18px]" />
              <span>Open Chat</span>
            </button>
            {isHOD && (
              <button
                type="button"
                onClick={() => {
                  const targetId = actionSheet.id;
                  setActionSheet(null);
                  setEditProjectId(targetId);
                }}
                className="mobile-tappable botanical-nav-item !py-2.5 !px-4"
              >
                <Pencil className="botanical-nav-icon w-[18px] h-[18px]" />
                <span>Edit Project</span>
              </button>
            )}
            {isHOD && (
              <button
                type="button"
                onClick={() => {
                  const target = actionSheet;
                  setActionSheet(null);
                  setDeleteTarget(target);
                }}
                className="mobile-tappable botanical-nav-item botanical-nav-danger !py-2.5 !px-4"
              >
                <Trash2 className="botanical-nav-icon w-[18px] h-[18px]" />
                <span>Delete Project</span>
              </button>
            )}
          </div>
        )}
      </BottomSheet>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteMutation.mutate(deleteTarget.id)}
        title="Delete Project"
        message={`Delete "${deleteTarget?.name}" and its chat history?`}
        confirmText="Delete"
        danger
      />
    </div>
  );
}
