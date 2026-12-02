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
import { parseUTCDate } from "../../../utils/dateUtils";
import { format, isToday, isYesterday } from "date-fns";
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

const STATUS_OPTIONS = [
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
    <div className="mobile-fade-in pt-2 pb-10 space-y-3 font-['Plus_Jakarta_Sans','Inter',sans-serif]">
      {/* Search */}
      <MobileSearchBar
        value={search}
        onChange={setSearch}
        placeholder="Search project chats..."
      />

      {/* Botanical Status Filter Chips */}
      <div className="flex gap-1.5 overflow-x-auto mobile-hide-scrollbar pb-0.5">
        {STATUS_OPTIONS.map((opt) => {
          const active = status === opt.value;
          return (
            <button
              key={opt.value || "all"}
              type="button"
              onClick={() => setStatus(opt.value)}
              className={`mobile-tappable whitespace-nowrap px-3.5 py-1.5 rounded-full text-xs font-bold border transition-all shrink-0 flex items-center gap-1.5 ${
                active
                  ? "bg-[#248D37] text-white border-[#196A29] shadow-sm"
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

      {/* WhatsApp-Style Chat List */}
      {projects.length === 0 ? (
        <MobileEmptyState
          icon={FolderKanban}
          title="No project chats"
          description={search ? "Try a different search" : "Create a project to start chatting."}
        />
      ) : (
        <div className="rounded-2xl bg-white border border-[#DCE8CE] overflow-hidden divide-y divide-[#EDF3E6] shadow-[0_4px_16px_-8px_rgba(20,48,26,0.08)]">
          {projects.map((project) => {
            const dotColor = STATUS_DOTS[project.status] || "#248D37";
            const lastTime = project.last_message?.created_at || project.updated_at;
            const preview = formatLastPreview(project.last_message);
            const memberCount = (project.members || []).length;

            return (
              <div
                key={project.id}
                onClick={() => navigate(`/projects/${project.id}`)}
                className="mobile-tappable px-3.5 py-3 flex items-center gap-3 active:bg-[#EFF7E5] transition-colors cursor-pointer"
              >
                {/* Avatar */}
                <div className="relative shrink-0">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#4AB45B] to-[#0E6620] text-white font-extrabold text-sm flex items-center justify-center shadow-2xs">
                    {getInitials(project.name)}
                  </div>
                  <span
                    className="absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white"
                    style={{ backgroundColor: dotColor }}
                  />
                </div>

                {/* Middle Chat Preview */}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-[14.5px] font-bold text-[#15241A] truncate leading-snug">
                      {project.name}
                    </h3>
                    <span className="text-[10.5px] font-semibold text-[#647769] shrink-0 tabular-nums">
                      {formatChatTime(lastTime)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2 mt-1">
                    <span className="text-xs text-[#5E6F63] truncate flex items-center gap-1">
                      {project.last_message?.has_attachment && (
                        <Paperclip className="w-3 h-3 text-[#248D37] shrink-0" />
                      )}
                      <span className="truncate">{preview}</span>
                    </span>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="inline-flex items-center gap-0.5 text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-[#EFF7E5] text-[#1D632B] border border-[#D4E9BC]">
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
                          className="p-1 -mr-1 rounded-full text-[#647769] hover:bg-[#EBF7DC]"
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

      {/* Botanical Emerald FAB */}
      {canCreateProject && (
        <MobileFAB
          onClick={() => setCreateSheetOpen(true)}
          icon={Plus}
          label="New Project Chat"
          className="!bg-none botanical-emerald-btn"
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
