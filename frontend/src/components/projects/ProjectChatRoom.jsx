import { useState, useEffect, useCallback, useRef, useMemo } from "react";
import { createPortal } from "react-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getProject,
  getMessages,
  postMessage,
  editMessage,
  deleteMessage,
  updateProjectStatus,
  deleteProject,
  postProgressComment,
  deleteProgressComment,
  reactToComment,
} from "../../api/projects";
import { useAuth } from "../../context/AuthContext";
import { useSocket } from "../../hooks/useSocket";
import { Spinner } from "../ui/Spinner";
import { Modal } from "../ui/Modal";
import { ConfirmDialog } from "../ui/ConfirmDialog";
import BottomSheet from "../../mobile/layout/BottomSheet";
import { ProjectFormCard } from "../../pages/projects/ProjectWorkflowPage";
import { parseUTCDate } from "../../utils/dateUtils";
import { format, isToday, isYesterday } from "date-fns";
import {
  ArrowLeft,
  Send,
  Paperclip,
  X,
  CheckCheck,
  MoreVertical,
  Users,
  Info,
  Map,
  Edit2,
  Trash2,
  Eye,
  Download,
  FileText,
  File,
  Image as ImageIcon,
  MessageSquare,
  CheckCircle,
  Flag,
  ExternalLink,
  Smile,
  Reply,
} from "lucide-react";

const STATUS_META = {
  NOT_STARTED: { label: "Backlog", dot: "#64748B", chip: "bg-slate-100 text-slate-700 border-slate-200" },
  IN_PROGRESS: { label: "In Progress", dot: "#248D37", chip: "bg-[#EBF7DC] text-[#1D632B] border-[#CBE2B8]" },
  REVIEW: { label: "In Review", dot: "#D97706", chip: "bg-amber-50 text-amber-800 border-amber-200" },
  COMPLETED: { label: "Completed", dot: "#059669", chip: "bg-emerald-50 text-emerald-800 border-emerald-200" },
  ON_HOLD: { label: "On Hold", dot: "#EA580C", chip: "bg-orange-50 text-orange-800 border-orange-200" },
  LOW_ACTIVITY: { label: "Low Activity", dot: "#E11D48", chip: "bg-rose-50 text-rose-700 border-rose-200" },
  CANCELLED: { label: "Cancelled", dot: "#64748B", chip: "bg-slate-100 text-slate-600 border-slate-200" },
};

const STATUS_OPTIONS = [
  { value: "IN_PROGRESS", label: "In Progress" },
  { value: "REVIEW", label: "In Review" },
  { value: "NOT_STARTED", label: "Backlog" },
  { value: "COMPLETED", label: "Completed" },
  { value: "ON_HOLD", label: "On Hold" },
];

const REACTION_EMOJIS = ["👍", "❤️", "🔥"];

function getFileExt(name) {
  if (!name) return "";
  return name.split(".").pop().toLowerCase();
}
function isImageExt(ext) {
  return ["png", "jpg", "jpeg", "webp", "gif", "bmp", "svg"].includes(ext);
}
function isPdfExt(ext) {
  return ext === "pdf";
}

function getInitials(name = "?") {
  const parts = String(name).trim().split(" ");
  return parts.length >= 2
    ? (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
    : parts[0].charAt(0).toUpperCase();
}

function formatDateDivider(isoStr) {
  const d = parseUTCDate(isoStr);
  if (isToday(d)) return "Today";
  if (isYesterday(d)) return "Yesterday";
  return format(d, "dd MMM yyyy");
}

function parseChatMessageContent(rawContent) {
  if (!rawContent) return { text: "", percentage: null, structuredTitle: "" };
  const trimmed = String(rawContent).trim();
  if (trimmed.startsWith("{") && trimmed.endsWith("}")) {
    try {
      const parsed = JSON.parse(trimmed);
      const text =
        parsed.accomplishment ||
        parsed.completed_this_week ||
        parsed.summary ||
        "";
      const pct =
        typeof parsed.percentage === "number" && parsed.percentage > 0
          ? parsed.percentage
          : null;
      return {
        text,
        percentage: pct,
        structuredTitle: parsed.title || "",
      };
    } catch {
      return { text: rawContent, percentage: null, structuredTitle: "" };
    }
  }
  return { text: rawContent, percentage: null, structuredTitle: "" };
}

function AvatarBadge({ name = "?", picture, size = "md" }) {
  const sizes = {
    xs: "w-6 h-6 text-[9px]",
    sm: "w-7 h-7 text-[10px]",
    md: "w-9 h-9 text-xs",
    lg: "w-11 h-11 text-sm",
  };
  const cls = sizes[size] || sizes.md;
  if (picture) {
    return (
      <img
        src={picture}
        alt={name}
        className={`${cls} rounded-full object-cover ring-1 ring-[#DCE8CE] shrink-0`}
      />
    );
  }
  return (
    <div
      className={`${cls} rounded-full bg-gradient-to-br from-[#3B9A48] to-[#135F22] text-white font-bold flex items-center justify-center shrink-0`}
    >
      {getInitials(name)}
    </div>
  );
}

/* ─── Lightbox Preview Modal ─────────────────────────────────────────────── */
function AttachmentPreviewModal({ attachment, onClose }) {
  useEffect(() => {
    if (!attachment) return;
    const onEsc = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onEsc);
    return () => window.removeEventListener("keydown", onEsc);
  }, [attachment, onClose]);

  if (!attachment) return null;
  const ext = getFileExt(attachment.name);
  const isImage = isImageExt(ext);
  const isPdf = isPdfExt(ext);

  return createPortal(
    <div
      className="fixed inset-0 z-[9999] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[90vh] rounded-2xl bg-[#111C14] border border-white/10 overflow-hidden flex flex-col shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-4 py-3 border-b border-white/10 text-white">
          <span className="text-sm font-bold truncate pr-4">
            {attachment.name || "Attachment"}
          </span>
          <div className="flex items-center gap-2 shrink-0">
            <a
              href={attachment.url}
              download={attachment.name || true}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 rounded-xl bg-white/10 hover:bg-white/20 transition-colors"
              title="Download"
            >
              <Download className="w-4 h-4" />
            </a>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl bg-white/10 hover:bg-white/20 transition-colors cursor-pointer"
              title="Close"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
        <div className="flex-1 overflow-auto p-4 flex items-center justify-center min-h-[280px]">
          {isImage && (
            <img
              src={attachment.url}
              alt={attachment.name}
              className="max-w-full max-h-[75vh] object-contain rounded-lg"
            />
          )}
          {isPdf && (
            <iframe
              src={attachment.url}
              title={attachment.name}
              className="w-full h-[75vh] border-none rounded-lg bg-white"
            />
          )}
          {!isImage && !isPdf && (
            <div className="text-center py-10 text-white space-y-3">
              <File className="w-12 h-12 mx-auto text-[#7AD669]" />
              <p className="text-sm font-bold">{attachment.name}</p>
              <a
                href={attachment.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#248D37] hover:bg-[#1C742C] text-xs font-bold"
              >
                <ExternalLink className="w-4 h-4" />
                Open File
              </a>
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}

/* ─── Group Info / Roadmap / Media Drawer Content ────────────────────────── */
function GroupInfoContent({
  project,
  messages,
  isHOD,
  canEditProject,
  onStatusChange,
  onEditProject,
  onDeleteProject,
  onPreviewAttachment,
  defaultTab = "info",
}) {
  const [infoTab, setInfoTab] = useState(defaultTab);
  const members = project?.members || [];
  const statusInfo = STATUS_META[project?.status] || STATUS_META.IN_PROGRESS;

  const mediaAttachments = useMemo(() => {
    const list = [];
    (messages || []).forEach((m) => {
      if (m.is_deleted) return;
      const atts =
        m.attachments && m.attachments.length > 0
          ? m.attachments
          : m.attachment_url
            ? [{ url: m.attachment_url, type: m.attachment_type, name: m.attachment_name }]
            : [];
      atts.forEach((a) => list.push({ ...a, date: m.created_at, sender: m.sender?.name }));
    });
    return list.reverse();
  }, [messages]);

  const milestones = useMemo(
    () =>
      (messages || [])
        .filter((m) => !m.is_deleted)
        .map((m) => {
          const parsed = parseChatMessageContent(m.content);
          return {
            id: m.id,
            title: m.title || parsed.structuredTitle,
            text: parsed.text,
            percentage: parsed.percentage,
            date: m.created_at,
            sender: m.sender?.name || "Member",
          };
        })
        .filter((item) => item.title || item.percentage !== null),
    [messages]
  );

  return (
    <div className="space-y-4 font-['Plus_Jakarta_Sans','Inter',sans-serif]">
      {/* Sub-tabs */}
      <div className="flex items-center gap-1 p-1 rounded-full bg-[#EFF4E8] border border-[#DCE8CE]">
        {[
          { key: "info", label: "Group Info" },
          { key: "media", label: `Media (${mediaAttachments.length})` },
          { key: "milestones", label: `Milestones (${milestones.length})` },
        ].map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setInfoTab(t.key)}
            className={`flex-1 py-1.5 px-2.5 rounded-full text-[11.5px] font-bold transition-all cursor-pointer ${
              infoTab === t.key
                ? "bg-[#248D37] text-white shadow-sm"
                : "text-[#4D5F53] hover:text-[#15241A]"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {infoTab === "info" && (
        <div className="space-y-4">
          {/* Header summary */}
          <div className="p-4 rounded-2xl bg-[#F7FAF3] border border-[#DCE8CE] text-center space-y-2">
            <div className="w-14 h-14 mx-auto rounded-full bg-gradient-to-br from-[#4AB45B] to-[#0E6620] text-white font-black text-xl flex items-center justify-center shadow-sm">
              {getInitials(project.name)}
            </div>
            <h3 className="text-base font-extrabold text-[#15241A]">{project.name}</h3>
            {project.description && (
              <p className="text-xs text-[#5E6F63] leading-relaxed">{project.description}</p>
            )}
            <div className="pt-1 flex items-center justify-center gap-2 flex-wrap">
              <span
                className={`inline-flex items-center gap-1.5 text-[10.5px] font-bold px-2.5 py-0.5 rounded-full border ${statusInfo.chip}`}
              >
                <span
                  className="w-1.5 h-1.5 rounded-full"
                  style={{ backgroundColor: statusInfo.dot }}
                />
                {statusInfo.label}
              </span>
              {project.created_by && (
                <span className="text-[11px] font-medium text-[#647769]">
                  Created by {project.created_by.name}
                </span>
              )}
            </div>
          </div>

          {/* Stage Switcher for HOD */}
          {isHOD && (
            <div className="p-3.5 rounded-2xl bg-white border border-[#DCE8CE] flex items-center justify-between gap-3">
              <span className="text-xs font-bold text-[#15241A]">Stage</span>
              <select
                value={project.status}
                onChange={(e) => onStatusChange(e.target.value)}
                className="text-xs font-bold text-[#1D632B] bg-[#EBF7DC] border border-[#CBE2B8] rounded-xl px-3 py-1.5 focus:outline-none cursor-pointer"
              >
                {STATUS_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Participants */}
          <div className="space-y-2">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#5E6F63] px-1">
              Participants ({members.length})
            </div>
            <div className="space-y-1.5 max-h-[260px] overflow-y-auto pr-0.5">
              {members.map((m, idx) => (
                <div
                  key={m.id || idx}
                  className="flex items-center justify-between gap-2.5 p-2.5 rounded-xl bg-white border border-[#E3ECD9]"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <AvatarBadge name={m.name} picture={m.profile_picture} size="sm" />
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#15241A] truncate">{m.name}</p>
                      <p className="text-[10px] text-[#647769] capitalize">
                        {(m.role_in_project || m.role || "member").replace("_", " ")}
                      </p>
                    </div>
                  </div>
                  <span className="text-[9.5px] font-bold uppercase px-2 py-0.5 rounded-full bg-[#EFF7E5] text-[#1D632B] border border-[#D4E9BC] shrink-0">
                    {m.role}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Manage Actions */}
          {(isHOD || canEditProject) && (
            <div className="flex items-center gap-2 pt-2 border-t border-[#E6EFE0]">
              <button
                type="button"
                onClick={onEditProject}
                className="flex-1 py-2.5 px-3 rounded-xl bg-[#EFF7E5] hover:bg-[#E1F1D0] border border-[#D4E9BC] text-[#1D632B] text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Edit2 className="w-3.5 h-3.5" />
                Edit Project
              </button>
              {isHOD && (
                <button
                  type="button"
                  onClick={onDeleteProject}
                  className="py-2.5 px-3.5 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Delete
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {infoTab === "media" && (
        <div className="space-y-2 max-h-[380px] overflow-y-auto pr-0.5">
          {mediaAttachments.length === 0 ? (
            <p className="text-xs text-[#647769] text-center py-8">No shared files yet</p>
          ) : (
            mediaAttachments.map((att, idx) => {
              const ext = getFileExt(att.name);
              const isImg = isImageExt(ext);
              return (
                <div
                  key={idx}
                  onClick={() => onPreviewAttachment(att)}
                  className="flex items-center justify-between gap-2.5 p-2.5 rounded-xl bg-white border border-[#E3ECD9] hover:border-[#BFE0AD] cursor-pointer"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    {isImg ? (
                      <img
                        src={att.url}
                        alt={att.name}
                        className="w-9 h-9 rounded-lg object-cover border border-[#DCE8CE] shrink-0"
                      />
                    ) : (
                      <div className="w-9 h-9 rounded-lg bg-[#EFF7E5] flex items-center justify-center shrink-0">
                        <FileText className="w-4 h-4 text-[#1E6E2D]" />
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#15241A] truncate">
                        {att.name || "Attachment"}
                      </p>
                      <p className="text-[10px] text-[#647769]">
                        {att.sender} · {format(parseUTCDate(att.date), "dd MMM")}
                      </p>
                    </div>
                  </div>
                  <Eye className="w-4 h-4 text-[#5E6F63] shrink-0" />
                </div>
              );
            })
          )}
        </div>
      )}

      {infoTab === "milestones" && (
        <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-0.5">
          {milestones.length === 0 ? (
            <p className="text-xs text-[#647769] text-center py-8">No milestones logged yet</p>
          ) : (
            milestones.map((m, idx) => (
              <div
                key={m.id}
                className="p-3 rounded-xl bg-white border border-[#E3ECD9] space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#EBF7DC] text-[#1D632B]">
                    #{idx + 1} {m.percentage !== null ? `· ${m.percentage}%` : ""}
                  </span>
                  <span className="text-[10px] text-[#647769]">
                    {format(parseUTCDate(m.date), "dd MMM, hh:mm a")}
                  </span>
                </div>
                {m.title && <p className="text-xs font-bold text-[#15241A]">{m.title}</p>}
                {m.text && <p className="text-[11px] text-[#5E6F63] line-clamp-2">{m.text}</p>}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}

/* ─── WhatsApp Chat Room Component ───────────────────────────────────────── */
export function ProjectChatRoom({
  projectId,
  isMobile = false,
  onBack,
  onDeleted,
}) {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const isHOD = user?.role === "HOD";
  const isFaculty = user?.role === "FACULTY";
  const isStudent = user?.role === "STUDENT";
  const canLeaveFeedback = isHOD || isFaculty;

  // Composer states
  const [messageText, setMessageText] = useState("");
  const [milestoneMode, setMilestoneMode] = useState(false);
  const [milestoneTitle, setMilestoneTitle] = useState("");
  const [milestonePct, setMilestonePct] = useState(0);
  const [queuedFiles, setQueuedFiles] = useState([]);
  const [editingMsg, setEditingMsg] = useState(null);
  const [replyTargetMsgId, setReplyTargetMsgId] = useState(null);
  const [replyText, setReplyText] = useState("");
  const [sendError, setSendError] = useState("");

  // UI states
  const [infoOpen, setInfoOpen] = useState(false);
  const [infoDefaultTab, setInfoDefaultTab] = useState("info");
  const [editProjectOpen, setEditProjectOpen] = useState(false);
  const [deleteProjectConfirm, setDeleteProjectConfirm] = useState(false);
  const [deleteMsgTarget, setDeleteMsgTarget] = useState(null);
  const [previewAttachment, setPreviewAttachment] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeBubbleMenuId, setActiveBubbleMenuId] = useState(null);

  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);
  const textareaRef = useRef(null);

  const { data: project, isLoading: projectLoading } = useQuery({
    queryKey: ["project", String(projectId)],
    queryFn: () => getProject(projectId).then((r) => r.data.project),
    enabled: Boolean(projectId),
  });

  const {
    data: messagesData,
    isLoading: messagesLoading,
    refetch: refetchMessages,
  } = useQuery({
    queryKey: ["messages", String(projectId)],
    queryFn: () => getMessages(projectId, { page: 1, per_page: 200 }).then((r) => r.data),
    enabled: Boolean(projectId),
  });

  const messages = messagesData?.messages || [];

  // Reset composer when switching chats
  useEffect(() => {
    setMessageText("");
    setMilestoneMode(false);
    setMilestoneTitle("");
    setMilestonePct(0);
    setQueuedFiles([]);
    setEditingMsg(null);
    setReplyTargetMsgId(null);
    setReplyText("");
    setSendError("");
    setInfoOpen(false);
    setMenuOpen(false);
    setActiveBubbleMenuId(null);
  }, [projectId]);

  // Auto scroll to bottom on messages load / new message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, projectId]);

  // Close menus on outside click
  useEffect(() => {
    const close = () => {
      setMenuOpen(false);
      setActiveBubbleMenuId(null);
    };
    window.addEventListener("click", close);
    return () => window.removeEventListener("click", close);
  }, []);

  // Real-time Socket handlers
  const onNewMessage = useCallback(
    (msg) => {
      queryClient.setQueryData(["messages", String(projectId)], (old) => {
        if (!old) return old;
        const exists = (old.messages || []).some((m) => m.id === msg.id);
        if (exists) return old;
        return {
          ...old,
          messages: [...(old.messages || []), msg],
          total: (old.total || 0) + 1,
        };
      });
      queryClient.invalidateQueries({ queryKey: ["projects"] });
    },
    [projectId, queryClient]
  );

  const onMessageUpdated = useCallback(
    (msg) => {
      queryClient.setQueryData(["messages", String(projectId)], (old) => {
        if (!old) return old;
        return {
          ...old,
          messages: (old.messages || []).map((m) => (m.id === msg.id ? msg : m)),
        };
      });
      queryClient.invalidateQueries({ queryKey: ["projects"] });
    },
    [projectId, queryClient]
  );

  const onMessageDeleted = useCallback(
    ({ id: msgId }) => {
      queryClient.setQueryData(["messages", String(projectId)], (old) => {
        if (!old) return old;
        return {
          ...old,
          messages: (old.messages || []).map((m) =>
            m.id === msgId ? { ...m, is_deleted: true, content: null, sender: null } : m
          ),
        };
      });
      queryClient.invalidateQueries({ queryKey: ["projects"] });
    },
    [projectId, queryClient]
  );

  const onProgressComment = useCallback(() => {
    refetchMessages();
  }, [refetchMessages]);

  const onCommentReaction = useCallback(() => {
    refetchMessages();
  }, [refetchMessages]);

  useSocket(
    projectId,
    onNewMessage,
    onMessageUpdated,
    onMessageDeleted,
    onProgressComment,
    onCommentReaction
  );

  // Mutations
  const sendMutation = useMutation({
    mutationFn: (formData) => postMessage(projectId, formData),
    onSuccess: () => {
      setMessageText("");
      setMilestoneTitle("");
      setMilestonePct(0);
      setMilestoneMode(false);
      setQueuedFiles([]);
      setSendError("");
      refetchMessages();
      queryClient.invalidateQueries({ queryKey: ["projects"] });
      queryClient.invalidateQueries({ queryKey: ["project", String(projectId)] });
      queryClient.invalidateQueries({ queryKey: ["project-stats"] });
    },
    onError: (err) => {
      setSendError(err.response?.data?.error || "Failed to send message.");
    },
  });

  const editMutation = useMutation({
    mutationFn: ({ messageId, title, content }) =>
      editMessage(projectId, messageId, { title, content }),
    onSuccess: () => {
      setEditingMsg(null);
      setMessageText("");
      setSendError("");
      refetchMessages();
      queryClient.invalidateQueries({ queryKey: ["projects"] });
    },
    onError: (err) => {
      setSendError(err.response?.data?.error || "Failed to update message.");
    },
  });

  const deleteMsgMutation = useMutation({
    mutationFn: (messageId) => deleteMessage(projectId, messageId),
    onSuccess: () => {
      setDeleteMsgTarget(null);
      refetchMessages();
      queryClient.invalidateQueries({ queryKey: ["projects"] });
    },
  });

  const statusMutation = useMutation({
    mutationFn: (status) => updateProjectStatus(projectId, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["project", String(projectId)] });
      queryClient.invalidateQueries({ queryKey: ["projects"] });
      queryClient.invalidateQueries({ queryKey: ["project-stats"] });
    },
  });

  const deleteProjectMutation = useMutation({
    mutationFn: () => deleteProject(projectId),
    onSuccess: () => {
      setDeleteProjectConfirm(false);
      setInfoOpen(false);
      queryClient.invalidateQueries({ queryKey: ["projects"] });
      queryClient.invalidateQueries({ queryKey: ["project-stats"] });
      onDeleted?.();
    },
  });

  const commentMutation = useMutation({
    mutationFn: ({ msgId, content }) => postProgressComment(projectId, msgId, { content }),
    onSuccess: () => {
      setReplyTargetMsgId(null);
      setReplyText("");
      refetchMessages();
    },
  });

  const deleteCommentMutation = useMutation({
    mutationFn: ({ msgId, commentId }) => deleteProgressComment(projectId, msgId, commentId),
    onSuccess: () => refetchMessages(),
  });

  const reactMutation = useMutation({
    mutationFn: ({ msgId, commentId, emoji }) =>
      reactToComment(projectId, msgId, commentId, emoji),
    onSuccess: () => refetchMessages(),
  });

  const handleSendSubmit = (e) => {
    e?.preventDefault();
    setSendError("");

    const trimmed = messageText.trim();
    if (!trimmed && queuedFiles.length === 0 && !milestoneTitle.trim()) return;

    if (editingMsg) {
      const parsedOld = parseChatMessageContent(editingMsg.content);
      const nextContent =
        parsedOld.percentage !== null
          ? JSON.stringify({ accomplishment: trimmed, percentage: parsedOld.percentage })
          : trimmed;
      editMutation.mutate({
        messageId: editingMsg.id,
        title: editingMsg.title || "",
        content: nextContent,
      });
      return;
    }

    const formData = new FormData();
    if (milestoneMode && isStudent) {
      formData.append("title", milestoneTitle.trim());
      formData.append(
        "content",
        JSON.stringify({ accomplishment: trimmed, percentage: Number(milestonePct) })
      );
    } else {
      formData.append("content", trimmed);
    }

    queuedFiles.forEach((f) => formData.append("attachments", f));
    sendMutation.mutate(formData);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendSubmit();
    }
  };

  const handlePickFiles = (e) => {
    const picked = Array.from(e.target.files || []);
    const valid = picked.filter((f) => {
      if (f.size > 10 * 1024 * 1024) {
        setSendError(`"${f.name}" exceeds 10MB limit.`);
        return false;
      }
      return true;
    });
    if (valid.length > 0) setQueuedFiles((prev) => [...prev, ...valid]);
    e.target.value = "";
  };

  if (projectLoading || messagesLoading) {
    return (
      <div className="flex-1 flex items-center justify-center h-full bg-[#F2F6EC]">
        <Spinner />
      </div>
    );
  }

  if (!project) return null;

  const members = project.members || [];
  const statusInfo = STATUS_META[project.status] || STATUS_META.IN_PROGRESS;
  const canEditProject = isHOD || project.created_by?.id === user?.id;
  const visibleMessages = messages.filter((m) => !m.is_deleted);

  return (
    <div className="flex flex-col h-full w-full bg-[#F2F6EC] relative overflow-hidden font-['Plus_Jakarta_Sans','Inter',sans-serif]">
      {/* ── 1. WHATSAPP CHAT HEADER ── */}
      <div className="h-[62px] px-3 sm:px-5 bg-[#FBFDF8] border-b border-[#DCE8CE] flex items-center justify-between gap-2 shrink-0 z-20">
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          {isMobile && onBack && (
            <button
              type="button"
              onClick={onBack}
              className="p-1.5 -ml-1 rounded-full text-[#2B4232] hover:bg-[#E7F0DF] transition-colors shrink-0 cursor-pointer"
              aria-label="Back to chats"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              setInfoDefaultTab("info");
              setInfoOpen(true);
            }}
            className="flex items-center gap-2.5 min-w-0 text-left group cursor-pointer"
          >
            <div className="relative shrink-0">
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#4AB45B] to-[#0E6620] text-white font-extrabold text-xs flex items-center justify-center shadow-xs">
                {getInitials(project.name)}
              </div>
              <span
                className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-[#FBFDF8]"
                style={{ backgroundColor: statusInfo.dot }}
              />
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-extrabold text-[#15241A] group-hover:text-[#1D632B] truncate transition-colors">
                  {project.name}
                </h2>
                <span
                  className={`hidden sm:inline-flex items-center gap-1 text-[9.5px] font-bold px-2 py-0.5 rounded-full border shrink-0 ${statusInfo.chip}`}
                >
                  {statusInfo.label}
                </span>
              </div>
              <p className="text-[11px] font-medium text-[#5E6F63] truncate">
                {members.length} {members.length === 1 ? "member" : "members"}
                {members.length > 0 &&
                  ` · ${members
                    .slice(0, 3)
                    .map((m) => m.name.split(" ")[0])
                    .join(", ")}${members.length > 3 ? ` +${members.length - 3}` : ""}`}
              </p>
            </div>
          </button>
        </div>

        {/* Header Right Actions */}
        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
          {isHOD && !isMobile && (
            <select
              aria-label="Project status"
              value={project.status}
              onChange={(e) => statusMutation.mutate(e.target.value)}
              className="text-[11px] font-bold text-[#1D632B] bg-[#EFF7E5] hover:bg-[#E1F1D0] border border-[#D4E9BC] rounded-full px-2.5 py-1.5 focus:outline-none cursor-pointer"
            >
              {STATUS_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          )}

          <button
            type="button"
            onClick={() => {
              setInfoDefaultTab("milestones");
              setInfoOpen(true);
            }}
            title="Milestones"
            className="w-9 h-9 rounded-full flex items-center justify-center text-[#2B4232] hover:bg-[#E7F0DF] hover:text-[#155C23] transition-colors cursor-pointer"
          >
            <Map className="w-[18px] h-[18px]" />
          </button>

          <button
            type="button"
            onClick={() => {
              setInfoDefaultTab("info");
              setInfoOpen(true);
            }}
            title="Group Info & Members"
            className="w-9 h-9 rounded-full flex items-center justify-center text-[#2B4232] hover:bg-[#E7F0DF] hover:text-[#155C23] transition-colors cursor-pointer"
          >
            <Info className="w-[18px] h-[18px]" />
          </button>

          {(isHOD || canEditProject) && (
            <div className="relative" onClick={(e) => e.stopPropagation()}>
              <button
                type="button"
                onClick={() => setMenuOpen((v) => !v)}
                className="w-9 h-9 rounded-full flex items-center justify-center text-[#2B4232] hover:bg-[#E7F0DF] transition-colors cursor-pointer"
                aria-label="More options"
              >
                <MoreVertical className="w-[18px] h-[18px]" />
              </button>

              {menuOpen && (
                <div className="absolute right-0 top-full mt-1.5 w-44 rounded-2xl bg-white border border-[#DCE8CE] shadow-xl py-1.5 z-50">
                  {isHOD && project.status !== "COMPLETED" && (
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        statusMutation.mutate("COMPLETED");
                      }}
                      className="w-full px-3.5 py-2 text-left text-xs font-bold text-[#1D632B] hover:bg-[#EFF7E5] flex items-center gap-2 cursor-pointer"
                    >
                      <CheckCircle className="w-3.5 h-3.5" /> Mark Completed
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      setEditProjectOpen(true);
                    }}
                    className="w-full px-3.5 py-2 text-left text-xs font-bold text-[#15241A] hover:bg-[#F5F8F0] flex items-center gap-2 cursor-pointer"
                  >
                    <Edit2 className="w-3.5 h-3.5" /> Edit Project
                  </button>
                  {isHOD && (
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        setDeleteProjectConfirm(true);
                      }}
                      className="w-full px-3.5 py-2 text-left text-xs font-bold text-rose-600 hover:bg-rose-50 flex items-center gap-2 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Delete Project
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* ── 2. CHAT MESSAGES AREA (WhatsApp Botanical Wallpaper) ── */}
      <div
        className="flex-1 min-h-0 overflow-y-auto px-3 sm:px-6 py-4 space-y-2 relative"
        style={{
          backgroundImage:
            "radial-gradient(rgba(36, 141, 55, 0.06) 1px, transparent 1px)",
          backgroundSize: "20px 20px",
        }}
      >
        {visibleMessages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center py-12">
            <div className="px-4 py-2 rounded-full bg-white/90 border border-[#DCE8CE] shadow-2xs text-xs font-semibold text-[#5E6F63]">
              No messages yet — say hello to start the project chat
            </div>
          </div>
        ) : (
          visibleMessages.map((msg, idx) => {
            const prevMsg = visibleMessages[idx - 1];
            const dateLabel = formatDateDivider(msg.created_at);
            const prevDateLabel = prevMsg ? formatDateDivider(prevMsg.created_at) : null;
            const showDatePill = dateLabel !== prevDateLabel;

            const isOwn = msg.sender?.id === user?.id;
            const canEdit = Boolean(msg.can_edit && isOwn);
            const canDelete = isOwn || isHOD;
            const parsed = parseChatMessageContent(msg.content);
            const displayTitle = msg.title || parsed.structuredTitle;
            const attachments =
              msg.attachments && msg.attachments.length > 0
                ? msg.attachments
                : msg.attachment_url
                  ? [
                      {
                        url: msg.attachment_url,
                        type: msg.attachment_type,
                        name: msg.attachment_name,
                      },
                    ]
                  : [];
            const comments = (msg.comments || []).filter((c) => !c.is_deleted);

            return (
              <div key={msg.id} className="space-y-2">
                {showDatePill && (
                  <div className="flex justify-center py-1.5">
                    <span className="px-3 py-1 rounded-full bg-[#FBFDF8]/95 border border-[#DCE8CE] text-[10.5px] font-bold text-[#5E6F63] shadow-2xs">
                      {dateLabel}
                    </span>
                  </div>
                )}

                <div className={`flex items-end gap-2 ${isOwn ? "justify-end" : "justify-start"}`}>
                  {!isOwn && (
                    <AvatarBadge
                      name={msg.sender?.name || "?"}
                      picture={msg.sender?.profile_picture}
                      size="xs"
                    />
                  )}

                  <div
                    className={`group relative max-w-[82%] sm:max-w-[70%] lg:max-w-[62%] px-3.5 py-2.5 shadow-[0_1px_3px_rgba(20,48,26,0.08)] ${
                      isOwn
                        ? "bg-[#DCF5CC] border border-[#C3E6AE] text-[#112416] rounded-2xl rounded-tr-[4px]"
                        : "bg-white border border-[#DCE8CE] text-[#15241A] rounded-2xl rounded-tl-[4px]"
                    }`}
                  >
                    {/* Sender Header (Incoming) */}
                    {!isOwn && (
                      <div className="flex items-center gap-1.5 mb-1">
                        <span className="text-[11px] font-extrabold text-[#1D632B]">
                          {msg.sender?.name || "Member"}
                        </span>
                        {msg.sender?.role && (
                          <span className="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded bg-[#EFF7E5] text-[#4D5F53]">
                            {msg.sender.role}
                          </span>
                        )}
                      </div>
                    )}

                    {/* Optional Structured Milestone Header */}
                    {(displayTitle || parsed.percentage !== null) && (
                      <div className="mb-1.5 pb-1.5 border-b border-black/10 space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          {displayTitle && (
                            <span className="text-xs font-extrabold text-[#15241A]">
                              {displayTitle}
                            </span>
                          )}
                          {parsed.percentage !== null && (
                            <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-[#248D37] text-white shrink-0">
                              {parsed.percentage}%
                            </span>
                          )}
                        </div>
                        {parsed.percentage !== null && (
                          <div className="h-1.5 rounded-full bg-black/10 overflow-hidden">
                            <div
                              className="h-full rounded-full bg-[#248D37]"
                              style={{ width: `${parsed.percentage}%` }}
                            />
                          </div>
                        )}
                      </div>
                    )}

                    {/* Message Text */}
                    {parsed.text && (
                      <p className="text-[13px] leading-relaxed whitespace-pre-wrap break-words select-text">
                        {parsed.text}
                      </p>
                    )}

                    {/* Attachments */}
                    {attachments.length > 0 && (
                      <div className="mt-2 space-y-1.5">
                        {attachments.map((att, aIdx) => {
                          const ext = getFileExt(att.name);
                          const isImg = isImageExt(ext);
                          if (isImg) {
                            return (
                              <div
                                key={aIdx}
                                onClick={() => setPreviewAttachment(att)}
                                className="rounded-xl overflow-hidden border border-black/10 cursor-pointer max-w-[260px]"
                              >
                                <img
                                  src={att.url}
                                  alt={att.name || "Image"}
                                  className="w-full max-h-[200px] object-cover hover:opacity-95 transition-opacity"
                                />
                              </div>
                            );
                          }
                          return (
                            <div
                              key={aIdx}
                              className="flex items-center justify-between gap-2 p-2 rounded-xl bg-black/[0.04] border border-black/[0.06]"
                            >
                              <div className="flex items-center gap-2 min-w-0">
                                <FileText className="w-4 h-4 text-[#1E6E2D] shrink-0" />
                                <span className="text-[11px] font-bold truncate">
                                  {att.name || "Attachment"}
                                </span>
                              </div>
                              <div className="flex items-center gap-1 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => setPreviewAttachment(att)}
                                  className="p-1 rounded hover:bg-black/10 cursor-pointer"
                                  title="Preview"
                                >
                                  <Eye className="w-3.5 h-3.5" />
                                </button>
                                <a
                                  href={att.url}
                                  download={att.name || true}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="p-1 rounded hover:bg-black/10"
                                  title="Download"
                                >
                                  <Download className="w-3.5 h-3.5" />
                                </a>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {/* Threaded Feedback / Replies */}
                    {comments.length > 0 && (
                      <div className="mt-2 pt-2 border-t border-black/10 space-y-1.5">
                        {comments.map((c) => {
                          const counts = c.reaction_counts || {};
                          const userReacts = c.user_reactions || [];
                          const canDelComment = isHOD || c.author?.id === user?.id;
                          return (
                            <div
                              key={c.id}
                              className="pl-2.5 border-l-2 border-[#248D37] bg-black/[0.03] rounded-r-lg py-1.5 pr-2 text-[11px] space-y-1"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-bold text-[#1D632B]">
                                  {c.author?.name || "Faculty"}
                                </span>
                                {canDelComment && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      deleteCommentMutation.mutate({
                                        msgId: msg.id,
                                        commentId: c.id,
                                      })
                                    }
                                    className="text-rose-500 hover:text-rose-700 cursor-pointer"
                                  >
                                    <X className="w-3 h-3" />
                                  </button>
                                )}
                              </div>
                              <p className="text-[#15241A] leading-snug">{c.content}</p>
                              <div className="flex items-center gap-1 flex-wrap pt-0.5">
                                {Object.entries(counts).map(([emoji, count]) => (
                                  <span
                                    key={emoji}
                                    className="text-[10px] px-1.5 py-0.5 rounded-full bg-white border border-[#DCE8CE]"
                                  >
                                    {emoji} {count}
                                  </span>
                                ))}
                                {isStudent &&
                                  REACTION_EMOJIS.map((em) => (
                                    <button
                                      key={em}
                                      type="button"
                                      onClick={() =>
                                        reactMutation.mutate({
                                          msgId: msg.id,
                                          commentId: c.id,
                                          emoji: em,
                                        })
                                      }
                                      className={`text-[10px] px-1.5 rounded-full border cursor-pointer transition-colors ${
                                        userReacts.includes(em)
                                          ? "bg-[#248D37] text-white border-[#248D37]"
                                          : "bg-white/80 border-[#DCE8CE] hover:bg-[#EBF7DC]"
                                      }`}
                                    >
                                      {em}
                                    </button>
                                  ))}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {/* Inline Reply Box (HOD / Faculty) */}
                    {replyTargetMsgId === msg.id && (
                      <div className="mt-2 flex items-center gap-1.5">
                        <input
                          type="text"
                          value={replyText}
                          onChange={(e) => setReplyText(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" && replyText.trim()) {
                              commentMutation.mutate({
                                msgId: msg.id,
                                content: replyText.trim(),
                              });
                            }
                          }}
                          placeholder="Write reply..."
                          className="flex-1 bg-white border border-[#DCE8CE] rounded-full px-3 py-1 text-xs focus:outline-none focus:border-[#248D37]"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            if (replyText.trim()) {
                              commentMutation.mutate({
                                msgId: msg.id,
                                content: replyText.trim(),
                              });
                            }
                          }}
                          className="px-2.5 py-1 rounded-full bg-[#248D37] text-white text-[10.5px] font-bold cursor-pointer"
                        >
                          Send
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setReplyTargetMsgId(null);
                            setReplyText("");
                          }}
                          className="p-1 text-[#5E6F63] cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}

                    {/* Footer: Time, Edited, Read Check + Quick Hover Actions */}
                    <div className="mt-1 flex items-center justify-end gap-1.5 text-[10px] text-[#5E6F63]">
                      {msg.is_edited && <span>edited</span>}
                      <span>{format(parseUTCDate(msg.created_at), "hh:mm a")}</span>
                      {isOwn && <CheckCheck className="w-3.5 h-3.5 text-[#1D632B]" />}

                      {(canEdit || canDelete || (canLeaveFeedback && msg.sender?.role === "STUDENT")) && (
                        <div
                          className="relative ml-1"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            type="button"
                            onClick={() =>
                              setActiveBubbleMenuId((cur) => (cur === msg.id ? null : msg.id))
                            }
                            className="p-0.5 rounded hover:bg-black/10 opacity-70 group-hover:opacity-100 cursor-pointer"
                            aria-label="Message actions"
                          >
                            <MoreVertical className="w-3 h-3" />
                          </button>

                          {activeBubbleMenuId === msg.id && (
                            <div
                              className={`absolute ${
                                isOwn ? "right-0" : "left-0"
                              } bottom-full mb-1 w-32 rounded-xl bg-white border border-[#DCE8CE] shadow-lg py-1 z-40`}
                            >
                              {canLeaveFeedback && msg.sender?.role === "STUDENT" && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setReplyTargetMsgId(msg.id);
                                    setActiveBubbleMenuId(null);
                                  }}
                                  className="w-full px-3 py-1.5 text-left text-[11px] font-bold text-[#1D632B] hover:bg-[#EFF7E5] flex items-center gap-1.5 cursor-pointer"
                                >
                                  <Reply className="w-3 h-3" /> Reply
                                </button>
                              )}
                              {canEdit && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingMsg(msg);
                                    setMessageText(parsed.text || "");
                                    setActiveBubbleMenuId(null);
                                    textareaRef.current?.focus();
                                  }}
                                  className="w-full px-3 py-1.5 text-left text-[11px] font-bold text-[#15241A] hover:bg-[#F5F8F0] flex items-center gap-1.5 cursor-pointer"
                                >
                                  <Edit2 className="w-3 h-3" /> Edit
                                </button>
                              )}
                              {canDelete && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setDeleteMsgTarget(msg.id);
                                    setActiveBubbleMenuId(null);
                                  }}
                                  className="w-full px-3 py-1.5 text-left text-[11px] font-bold text-rose-600 hover:bg-rose-50 flex items-center gap-1.5 cursor-pointer"
                                >
                                  <Trash2 className="w-3 h-3" /> Delete
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* ── 3. BOTTOM WHATSAPP COMPOSER ── */}
      <div className="bg-[#FBFDF8] border-t border-[#DCE8CE] shrink-0">
        {sendError && (
          <div className="px-4 py-1.5 bg-rose-50 text-rose-700 text-xs font-semibold flex items-center justify-between">
            <span>{sendError}</span>
            <button type="button" onClick={() => setSendError("")} className="cursor-pointer">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Editing Banner */}
        {editingMsg && (
          <div className="px-4 py-2 bg-[#EFF7E5] border-b border-[#DCE8CE] flex items-center justify-between gap-2 text-xs">
            <span className="font-bold text-[#1D632B] truncate">Editing message</span>
            <button
              type="button"
              onClick={() => {
                setEditingMsg(null);
                setMessageText("");
              }}
              className="p-1 text-[#5E6F63] hover:text-[#15241A] cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Optional Student Milestone Strip */}
        {milestoneMode && isStudent && !editingMsg && (
          <div className="px-4 py-2.5 bg-[#F4F8EE] border-b border-[#DCE8CE] flex flex-col sm:flex-row sm:items-center gap-2.5">
            <input
              type="text"
              value={milestoneTitle}
              onChange={(e) => setMilestoneTitle(e.target.value)}
              placeholder="Milestone title (optional)..."
              className="flex-1 bg-white border border-[#DCE8CE] rounded-xl px-3 py-1.5 text-xs font-semibold text-[#15241A] focus:outline-none focus:border-[#248D37]"
            />
            <div className="flex items-center gap-2 shrink-0">
              <span className="text-[11px] font-bold text-[#1D632B] tabular-nums w-9">
                {milestonePct}%
              </span>
              <input
                type="range"
                min="0"
                max="100"
                step="5"
                value={milestonePct}
                onChange={(e) => setMilestonePct(Number(e.target.value))}
                className="w-24 accent-[#248D37] cursor-pointer"
              />
            </div>
          </div>
        )}

        {/* Queued Attachments Preview */}
        {queuedFiles.length > 0 && (
          <div className="px-4 py-2 border-b border-[#E6EFE0] flex items-center gap-2 overflow-x-auto scrollbar-none">
            {queuedFiles.map((f, i) => (
              <div
                key={i}
                className="flex items-center gap-1.5 pl-2.5 pr-1.5 py-1 rounded-full bg-white border border-[#DCE8CE] text-[11px] font-semibold text-[#15241A] shrink-0"
              >
                <Paperclip className="w-3 h-3 text-[#248D37]" />
                <span className="max-w-[120px] truncate">{f.name}</span>
                <button
                  type="button"
                  onClick={() =>
                    setQueuedFiles((prev) => prev.filter((_, idx) => idx !== i))
                  }
                  className="p-0.5 rounded-full hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Composer Row */}
        <form onSubmit={handleSendSubmit} className="px-3 sm:px-4 py-2.5 flex items-end gap-2">
          {!editingMsg && (
            <>
              <input
                ref={fileInputRef}
                type="file"
                multiple
                className="hidden"
                onChange={handlePickFiles}
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                title="Attach files"
                className="w-10 h-10 rounded-full flex items-center justify-center text-[#2B4232] hover:bg-[#E7F0DF] transition-colors shrink-0 cursor-pointer"
              >
                <Paperclip className="w-5 h-5" />
              </button>
            </>
          )}

          {isStudent && !editingMsg && (
            <button
              type="button"
              onClick={() => setMilestoneMode((v) => !v)}
              title="Attach milestone progress"
              className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors shrink-0 cursor-pointer ${
                milestoneMode
                  ? "bg-[#248D37] text-white"
                  : "text-[#2B4232] hover:bg-[#E7F0DF]"
              }`}
            >
              <Flag className="w-[18px] h-[18px]" />
            </button>
          )}

          <div className="flex-1 bg-white border border-[#DCE8CE] focus-within:border-[#248D37] rounded-3xl px-4 py-2 flex items-center">
            <textarea
              ref={textareaRef}
              rows={1}
              value={messageText}
              onChange={(e) => setMessageText(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Type a message"
              className="w-full bg-transparent text-[13.5px] text-[#15241A] placeholder:text-[#7D8F82] focus:outline-none resize-none max-h-28 leading-snug select-text"
            />
          </div>

          <button
            type="submit"
            disabled={
              sendMutation.isPending ||
              editMutation.isPending ||
              (!messageText.trim() && queuedFiles.length === 0 && !milestoneTitle.trim())
            }
            className="botanical-emerald-btn w-10 h-10 rounded-full flex items-center justify-center shrink-0 disabled:opacity-45 cursor-pointer"
            aria-label="Send message"
          >
            <Send className="w-[18px] h-[18px]" />
          </button>
        </form>
      </div>

      {/* ── MODALS / SHEETS ── */}
      {isMobile ? (
        <BottomSheet
          open={infoOpen}
          onClose={() => setInfoOpen(false)}
          title={project.name}
          className="mobile-botanical-sheet"
          headerBorderClass="border-[#DCE6D3]"
        >
          <GroupInfoContent
            project={project}
            messages={messages}
            isHOD={isHOD}
            canEditProject={canEditProject}
            defaultTab={infoDefaultTab}
            onStatusChange={(s) => statusMutation.mutate(s)}
            onEditProject={() => {
              setInfoOpen(false);
              setEditProjectOpen(true);
            }}
            onDeleteProject={() => {
              setInfoOpen(false);
              setDeleteProjectConfirm(true);
            }}
            onPreviewAttachment={(att) => {
              setInfoOpen(false);
              setPreviewAttachment(att);
            }}
          />
        </BottomSheet>
      ) : (
        <Modal
          open={infoOpen}
          onClose={() => setInfoOpen(false)}
          title={project.name}
        >
          <GroupInfoContent
            project={project}
            messages={messages}
            isHOD={isHOD}
            canEditProject={canEditProject}
            defaultTab={infoDefaultTab}
            onStatusChange={(s) => statusMutation.mutate(s)}
            onEditProject={() => {
              setInfoOpen(false);
              setEditProjectOpen(true);
            }}
            onDeleteProject={() => {
              setInfoOpen(false);
              setDeleteProjectConfirm(true);
            }}
            onPreviewAttachment={(att) => {
              setInfoOpen(false);
              setPreviewAttachment(att);
            }}
          />
        </Modal>
      )}

      {/* Edit Project Modal / Sheet */}
      {isMobile ? (
        <BottomSheet open={editProjectOpen} onClose={() => setEditProjectOpen(false)}>
          <ProjectFormCard
            projectId={projectId}
            onCancel={() => setEditProjectOpen(false)}
            onSuccess={() => {
              setEditProjectOpen(false);
              queryClient.invalidateQueries({ queryKey: ["project", String(projectId)] });
              queryClient.invalidateQueries({ queryKey: ["projects"] });
            }}
          />
        </BottomSheet>
      ) : (
        <Modal open={editProjectOpen} onClose={() => setEditProjectOpen(false)} hideHeader size="lg">
          <ProjectFormCard
            projectId={projectId}
            onCancel={() => setEditProjectOpen(false)}
            onSuccess={() => {
              setEditProjectOpen(false);
              queryClient.invalidateQueries({ queryKey: ["project", String(projectId)] });
              queryClient.invalidateQueries({ queryKey: ["projects"] });
            }}
          />
        </Modal>
      )}

      {/* Preview Attachment */}
      <AttachmentPreviewModal
        attachment={previewAttachment}
        onClose={() => setPreviewAttachment(null)}
      />

      {/* Confirm Delete Message */}
      <ConfirmDialog
        open={Boolean(deleteMsgTarget)}
        onClose={() => setDeleteMsgTarget(null)}
        onConfirm={() => deleteMsgMutation.mutate(deleteMsgTarget)}
        title="Delete Message"
        message="Delete this message from the project chat?"
        confirmText="Delete"
        danger
      />

      {/* Confirm Delete Project */}
      <ConfirmDialog
        open={deleteProjectConfirm}
        onClose={() => setDeleteProjectConfirm(false)}
        onConfirm={() => deleteProjectMutation.mutate()}
        title="Delete Project"
        message={`Delete "${project.name}" and all its chat history?`}
        confirmText="Delete"
        danger
      />
    </div>
  );
}
