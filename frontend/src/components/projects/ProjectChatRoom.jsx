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
import { DevRoleSwitcher } from "../shared/DevRoleSwitcher";
import BottomSheet from "../../mobile/layout/BottomSheet";
import { ProjectFormCard } from "../../pages/projects/ProjectWorkflowPage";
import { parseUTCDate } from "../../utils/dateUtils";
import { format, isToday, isYesterday } from "date-fns";
import {
  STATUS_META,
  ROLE_BADGE_META,
  getInitials,
  getProjectAvatarStyle,
  getSenderColor,
  WHATSAPP_WALLPAPER_STYLE,
} from "./chatTheme";
import {
  ArrowLeft,
  SendHorizontal,
  Paperclip,
  X,
  CheckCheck,
  MoreVertical,
  Info,
  Edit2,
  Trash2,
  Eye,
  Download,
  FileText,
  FileArchive,
  File,
  CheckCircle,
  Flag,
  ExternalLink,
  Smile,
  Reply,
  Search,
  ChevronDown,
  PanelRightClose,
  Calendar,
  Users,
  Code2,
} from "lucide-react";

const STATUS_OPTIONS = [
  { value: "IN_PROGRESS", label: "In Progress" },
  { value: "REVIEW", label: "In Review" },
  { value: "NOT_STARTED", label: "Backlog" },
  { value: "COMPLETED", label: "Completed" },
  { value: "ON_HOLD", label: "On Hold" },
];

const REACTION_EMOJIS = ["👍", "❤️", "🔥"];
const QUICK_EMOJIS = ["👍", "✅", "🔥", "🚀", "👏", "📌", "🎉", "💡", "⚡", "👀", "🙌", "❤️"];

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
function isArchiveExt(ext) {
  return ["zip", "rar", "7z", "tar", "gz"].includes(ext);
}
function formatFileSize(bytes) {
  const num = Number(bytes);
  if (!Number.isFinite(num) || num <= 0) return "";
  if (num < 1024) return `${num} B`;
  if (num < 1024 * 1024) return `${(num / 1024).toFixed(1)} KB`;
  return `${(num / (1024 * 1024)).toFixed(1)} MB`;
}
function getFileTypeLabel(ext) {
  if (!ext) return "Attachment";
  const map = {
    pdf: "PDF Document",
    zip: "ZIP Archive",
    rar: "RAR Archive",
    "7z": "7Z Archive",
    doc: "Word Document",
    docx: "Word Document",
    xls: "Excel Sheet",
    xlsx: "Excel Sheet",
    ppt: "Presentation",
    pptx: "Presentation",
    csv: "CSV File",
    txt: "Text File",
  };
  return map[ext] || `${ext.toUpperCase()} File`;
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

function AvatarBadge({ name = "?", picture, size = "md", seed = 0 }) {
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
      className={`${cls} rounded-full text-white font-bold flex items-center justify-center shrink-0 shadow-2xs`}
      style={getProjectAvatarStyle(seed)}
    >
      {getInitials(name)}
    </div>
  );
}

function HighlightText({ text, query }) {
  const q = query ? query.trim() : "";
  if (!q || !text) return text;
  const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const parts = String(text).split(new RegExp(`(${escaped})`, "gi"));
  const lowerQ = q.toLowerCase();
  return parts.map((part, i) =>
    part.toLowerCase() === lowerQ ? (
      <mark key={i} className="bg-[#FEF08A] text-[#15241A] rounded px-0.5">
        {part}
      </mark>
    ) : (
      part
    )
  );
}

function renderFormattedText(text, query) {
  if (!text) return null;
  const str = String(text);
  const blockSegments = str.split(/(```[\s\S]*?```)/g);
  return blockSegments.map((seg, idx) => {
    if (seg.startsWith("```") && seg.endsWith("```") && seg.length >= 6) {
      const inner = seg.slice(3, -3).replace(/^\w*\n/, "").trim();
      return (
        <pre
          key={idx}
          className="my-1.5 px-3 py-2 rounded-xl bg-[#16211A] text-[#E6F4E7] font-mono text-[12px] leading-relaxed overflow-x-auto border border-black/10"
        >
          <code>{inner}</code>
        </pre>
      );
    }
    const inlineParts = seg.split(/(`[^`]+`)/g);
    return inlineParts.map((part, j) => {
      if (part.startsWith("`") && part.endsWith("`") && part.length >= 2) {
        return (
          <code
            key={`${idx}-${j}`}
            className="px-1.5 py-0.5 mx-0.5 rounded-md bg-black/[0.06] font-mono text-[12px] text-[#15301D]"
          >
            {part.slice(1, -1)}
          </code>
        );
      }
      return <HighlightText key={`${idx}-${j}`} text={part} query={query} />;
    });
  });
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

/* ─── Group Info / Roadmap / Media Content ───────────────────────────────── */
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

  useEffect(() => {
    setInfoTab(defaultTab);
  }, [defaultTab]);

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
      {/* Segmented Sub-tabs */}
      <div className="grid grid-cols-3 gap-1 p-1 rounded-2xl bg-[#EEF4E7] border border-[#DCE8CE]">
        {[
          { key: "info", label: "Overview" },
          { key: "media", label: `Media (${mediaAttachments.length})` },
          { key: "milestones", label: `Milestones (${milestones.length})` },
        ].map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setInfoTab(t.key)}
            className={`py-1.5 px-2 rounded-xl text-[11px] font-bold transition-all cursor-pointer truncate ${
              infoTab === t.key
                ? "bg-white text-[#176B2A] shadow-xs border border-[#DCE8CE]"
                : "text-[#54665A] hover:text-[#15241A]"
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
            <div
              className="w-16 h-16 mx-auto rounded-full text-white font-black text-xl flex items-center justify-center shadow-sm"
              style={getProjectAvatarStyle(project.id)}
            >
              {getInitials(project.name)}
            </div>
            <div>
              <h3 className="text-[15px] font-extrabold text-[#15241A]">{project.name}</h3>
              {project.created_by && (
                <p className="text-[11px] font-medium text-[#647769] mt-0.5">
                  Created by {project.created_by.name}
                </p>
              )}
            </div>
            {project.description && (
              <p className="text-xs text-[#4F6255] leading-relaxed bg-white/80 rounded-xl p-2.5 border border-[#E5EEDB] text-left">
                {project.description}
              </p>
            )}
            <div className="pt-0.5 flex items-center justify-center gap-2 flex-wrap">
              <span
                className={`inline-flex items-center gap-1.5 text-[10.5px] font-bold px-2.5 py-0.5 rounded-full border ${statusInfo.chip}`}
              >
                <span
                  className="w-1.5 h-1.5 rounded-full"
                  style={{ backgroundColor: statusInfo.dot }}
                />
                {statusInfo.label}
              </span>
            </div>
          </div>

          {/* Stage Switcher for HOD */}
          {isHOD && (
            <div className="p-3 rounded-2xl bg-white border border-[#DCE8CE] flex items-center justify-between gap-3">
              <span className="text-xs font-bold text-[#15241A]">Project Stage</span>
              <select
                value={project.status}
                onChange={(e) => onStatusChange(e.target.value)}
                className="text-xs font-bold text-[#1D632B] bg-[#EBF7DC] border border-[#CBE2B8] rounded-xl px-2.5 py-1.5 focus:outline-none cursor-pointer"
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
            <div className="text-[10.5px] font-bold uppercase tracking-wider text-[#5E6F63] px-1">
              Group Members ({members.length})
            </div>
            <div className="space-y-1.5 max-h-[250px] overflow-y-auto pr-0.5">
              {members.map((m, idx) => (
                <div
                  key={m.id || idx}
                  className="flex items-center justify-between gap-2.5 p-2 rounded-xl bg-white border border-[#E3ECD9]"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <AvatarBadge
                      name={m.name}
                      picture={m.profile_picture}
                      size="sm"
                      seed={m.id || idx}
                    />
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
                Edit Group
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
        <div className="space-y-2 max-h-[420px] overflow-y-auto pr-0.5">
          {mediaAttachments.length === 0 ? (
            <p className="text-xs text-[#647769] text-center py-10">No shared media or files yet</p>
          ) : (
            mediaAttachments.map((att, idx) => {
              const ext = getFileExt(att.name);
              const isImg = isImageExt(ext);
              return (
                <div
                  key={idx}
                  onClick={() => onPreviewAttachment(att)}
                  className="flex items-center justify-between gap-2.5 p-2.5 rounded-xl bg-white border border-[#E3ECD9] hover:border-[#BFE0AD] cursor-pointer transition-colors"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    {isImg ? (
                      <img
                        src={att.url}
                        alt={att.name}
                        className="w-10 h-10 rounded-lg object-cover border border-[#DCE8CE] shrink-0"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-lg bg-[#EFF7E5] flex items-center justify-center shrink-0">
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
        <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-0.5">
          {milestones.length === 0 ? (
            <p className="text-xs text-[#647769] text-center py-10">No milestones logged yet</p>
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
  const { user, isDeveloper } = useAuth();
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
  const [emojiOpen, setEmojiOpen] = useState(false);
  const [sendError, setSendError] = useState("");

  // Search & UI states
  const [chatSearchOpen, setChatSearchOpen] = useState(false);
  const [chatSearchQuery, setChatSearchQuery] = useState("");
  const [infoOpen, setInfoOpen] = useState(false);
  const [infoDefaultTab, setInfoDefaultTab] = useState("info");
  const [editProjectOpen, setEditProjectOpen] = useState(false);
  const [deleteProjectConfirm, setDeleteProjectConfirm] = useState(false);
  const [deleteMsgTarget, setDeleteMsgTarget] = useState(null);
  const [previewAttachment, setPreviewAttachment] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeBubbleMenuId, setActiveBubbleMenuId] = useState(null);
  const [showScrollBottom, setShowScrollBottom] = useState(false);

  const scrollContainerRef = useRef(null);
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

  // Reset states when switching chats
  useEffect(() => {
    setMessageText("");
    setMilestoneMode(false);
    setMilestoneTitle("");
    setMilestonePct(0);
    setQueuedFiles([]);
    setEditingMsg(null);
    setReplyTargetMsgId(null);
    setReplyText("");
    setEmojiOpen(false);
    setSendError("");
    setChatSearchOpen(false);
    setChatSearchQuery("");
    setInfoOpen(false);
    setMenuOpen(false);
    setActiveBubbleMenuId(null);
    if (textareaRef.current) textareaRef.current.style.height = "auto";
  }, [projectId]);

  // Auto scroll to bottom on initial load or new message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, projectId]);

  // Close menus on outside click
  useEffect(() => {
    const close = () => {
      setMenuOpen(false);
      setActiveBubbleMenuId(null);
      setEmojiOpen(false);
    };
    window.addEventListener("click", close);
    return () => window.removeEventListener("click", close);
  }, []);

  // Track scroll position for Scroll-to-Bottom FAB
  const handleMessagesScroll = () => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    setShowScrollBottom(distanceFromBottom > 140);
  };

  // Auto-grow textarea height smoothly
  const handleTextareaChange = (e) => {
    setMessageText(e.target.value);
    const el = e.target;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 112)}px`;
  };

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
      if (textareaRef.current) textareaRef.current.style.height = "auto";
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
      if (textareaRef.current) textareaRef.current.style.height = "auto";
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

  const handlePaste = (e) => {
    const items = Array.from(e.clipboardData?.items || []);
    const pastedFiles = items
      .filter((item) => item.kind === "file")
      .map((item) => item.getAsFile())
      .filter((f) => f && f.size <= 10 * 1024 * 1024);
    if (pastedFiles.length > 0 && !editingMsg) {
      setQueuedFiles((prev) => [...prev, ...pastedFiles]);
    }
  };

  const insertEmoji = (emoji) => {
    setMessageText((prev) => `${prev}${emoji}`);
    setEmojiOpen(false);
    textareaRef.current?.focus();
  };

  const insertCodeSnippet = () => {
    const el = textareaRef.current;
    if (!el) {
      setMessageText((prev) => `${prev}${prev ? "\n" : ""}\`\`\`\n\n\`\`\``);
      return;
    }
    const start = el.selectionStart ?? messageText.length;
    const end = el.selectionEnd ?? messageText.length;
    const selected = messageText.slice(start, end);
    const snippet = selected ? `\`${selected}\`` : "```\n\n```";
    const next = messageText.slice(0, start) + snippet + messageText.slice(end);
    setMessageText(next);
    requestAnimationFrame(() => {
      el.focus();
      const cursor = selected ? start + snippet.length : start + 4;
      el.setSelectionRange(cursor, cursor);
    });
  };

  const toggleInfoPanel = (tabKey) => {
    if (!isMobile && infoOpen && infoDefaultTab === tabKey) {
      setInfoOpen(false);
    } else {
      setInfoDefaultTab(tabKey);
      setInfoOpen(true);
    }
  };

  const rawVisibleMessages = useMemo(
    () => messages.filter((m) => !m.is_deleted),
    [messages]
  );

  const visibleMessages = useMemo(() => {
    const q = chatSearchQuery.trim().toLowerCase();
    if (!q) return rawVisibleMessages;
    return rawVisibleMessages.filter((m) => {
      const parsed = parseChatMessageContent(m.content);
      return (
        (parsed.text && parsed.text.toLowerCase().includes(q)) ||
        (m.title && m.title.toLowerCase().includes(q)) ||
        (m.sender?.name && m.sender.name.toLowerCase().includes(q))
      );
    });
  }, [rawVisibleMessages, chatSearchQuery]);

  if (projectLoading || messagesLoading) {
    return (
      <div className="flex-1 flex items-center justify-center h-full bg-[#F2F1EA]">
        <Spinner />
      </div>
    );
  }

  if (!project) return null;

  const members = project.members || [];
  const statusInfo = STATUS_META[project.status] || STATUS_META.IN_PROGRESS;
  const canEditProject = isHOD || project.created_by?.id === user?.id;
  const canSend =
    !sendMutation.isPending &&
    !editMutation.isPending &&
    Boolean(messageText.trim() || queuedFiles.length > 0 || milestoneTitle.trim());

  return (
    <div className="flex h-full w-full bg-[#F2F1EA] relative overflow-hidden font-['Plus_Jakarta_Sans','Inter',sans-serif]">
      {/* ── CENTER CHAT COLUMN ── */}
      <div className="flex-1 min-w-0 flex flex-col h-full relative overflow-hidden">
        {/* ── 1. WHATSAPP CHAT HEADER ── */}
        <header className="h-[64px] px-3 sm:px-5 bg-white/95 backdrop-blur-xs border-b border-[#E5EAE0] flex items-center justify-between gap-2 shrink-0 z-20">
          <div className="flex items-center gap-2 min-w-0 flex-1">
            {isMobile && onBack && (
              <button
                type="button"
                onClick={onBack}
                className="p-2 -ml-1.5 rounded-full text-[#2B4232] hover:bg-[#EDF3E8] active:bg-[#DCE8CE] transition-colors shrink-0 cursor-pointer"
                aria-label="Back to chats"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
            )}

            <button
              type="button"
              onClick={() => toggleInfoPanel("info")}
              className="flex items-center gap-3 min-w-0 text-left group cursor-pointer"
            >
              <div className="relative shrink-0">
                <div
                  className="w-10 h-10 rounded-full text-white font-extrabold text-sm flex items-center justify-center shadow-xs"
                  style={getProjectAvatarStyle(project.id)}
                >
                  {getInitials(project.name)}
                </div>
                <span
                  className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-white"
                  style={{ backgroundColor: statusInfo.dot }}
                />
              </div>

              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h2 className="text-[15.5px] font-bold text-[#142018] group-hover:text-[#0E8A3D] truncate transition-colors leading-tight">
                    {project.name}
                  </h2>
                  <span
                    className={`hidden sm:inline-flex items-center gap-1 text-[10.5px] font-semibold px-2.5 py-0.5 rounded-full border shrink-0 ${statusInfo.chip}`}
                  >
                    {statusInfo.label}
                  </span>
                </div>
                <p className="text-[12px] font-medium text-[#647569] truncate mt-0.5">
                  {members.length === 0
                    ? "Project Chat · Tap for info"
                    : `${members.length} ${members.length === 1 ? "member" : "members"} · Project Chat`}
                </p>
              </div>
            </button>
          </div>

          {/* Header Right Actions (no video/voice call controls) */}
          <div className="flex items-center gap-1.5 shrink-0">
            {isMobile && isDeveloper && <DevRoleSwitcher variant="chat" />}

            {isHOD && !isMobile && (
              <select
                aria-label="Project status"
                value={project.status}
                onChange={(e) => statusMutation.mutate(e.target.value)}
                className="h-9 text-[11.5px] font-semibold text-[#176B2A] bg-white hover:bg-[#F3F7EE] border border-[#E2E8DE] rounded-full px-3 focus:outline-none cursor-pointer transition-colors shadow-[0_1px_2px_rgba(15,23,42,0.04)]"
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
              onClick={() => toggleInfoPanel("info")}
              title={`${members.length} project ${members.length === 1 ? "member" : "members"}`}
              className={`h-9 px-3 rounded-full bg-white border border-[#E2E8DE] hover:bg-[#F3F7EE] text-[#1F2D24] items-center gap-1.5 text-[12.5px] font-bold transition-colors shadow-[0_1px_2px_rgba(15,23,42,0.04)] cursor-pointer ${
                isMobile && isDeveloper ? "hidden sm:flex" : "flex"
              }`}
            >
              <Users className="w-4 h-4 text-[#2B3D31]" />
              <span className="tabular-nums">{members.length}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setChatSearchOpen((v) => !v);
                if (chatSearchOpen) setChatSearchQuery("");
              }}
              title="Search in chat"
              className={`w-9 h-9 rounded-full border flex items-center justify-center transition-colors shadow-[0_1px_2px_rgba(15,23,42,0.04)] cursor-pointer ${
                chatSearchOpen
                  ? "bg-[#E6F4E7] border-[#BCE0C1] text-[#0E8A3D]"
                  : "bg-white border-[#E2E8DE] text-[#2B3D31] hover:bg-[#F3F7EE]"
              }`}
            >
              <Search className="w-[17px] h-[17px]" />
            </button>

            <button
              type="button"
              onClick={() => toggleInfoPanel("info")}
              title="Group Info, Media & Milestones"
              className={`w-9 h-9 rounded-full border flex items-center justify-center transition-colors shadow-[0_1px_2px_rgba(15,23,42,0.04)] cursor-pointer ${
                infoOpen && !isMobile
                  ? "bg-[#E6F4E7] border-[#BCE0C1] text-[#0E8A3D]"
                  : "bg-white border-[#E2E8DE] text-[#2B3D31] hover:bg-[#F3F7EE]"
              }`}
            >
              <Info className="w-[17px] h-[17px]" />
            </button>

            {(isHOD || canEditProject) && (
              <div className="relative" onClick={(e) => e.stopPropagation()}>
                <button
                  type="button"
                  onClick={() => setMenuOpen((v) => !v)}
                  className={`w-9 h-9 rounded-full border flex items-center justify-center transition-colors shadow-[0_1px_2px_rgba(15,23,42,0.04)] cursor-pointer ${
                    menuOpen
                      ? "bg-[#E6F4E7] border-[#BCE0C1] text-[#0E8A3D]"
                      : "bg-[#F3F5F0] border-[#E2E8DE] text-[#2B3D31] hover:bg-[#E8EDE4]"
                  }`}
                  aria-label="More options"
                >
                  <MoreVertical className="w-[17px] h-[17px]" />
                </button>

                {menuOpen && (
                  <div className="absolute right-0 top-full mt-1.5 w-48 rounded-2xl bg-white border border-[#DCE8CE] shadow-xl py-1.5 z-50">
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        toggleInfoPanel("milestones");
                      }}
                      className="w-full px-3.5 py-2 text-left text-xs font-bold text-[#15241A] hover:bg-[#F5F8F0] flex items-center gap-2 cursor-pointer"
                    >
                      <Flag className="w-3.5 h-3.5 text-[#248D37]" /> View Milestones
                    </button>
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
                      <Edit2 className="w-3.5 h-3.5" /> Edit Group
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
        </header>

        {/* Slide-down In-Chat Search Bar */}
        {chatSearchOpen && (
          <div className="px-3 sm:px-5 py-2 bg-[#FBFDF8] border-b border-[#DCE8CE] flex items-center gap-2.5 shrink-0 z-10 animate-fade-in">
            <div className="relative flex-1">
              <Search className="w-3.5 h-3.5 text-[#647769] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                autoFocus
                value={chatSearchQuery}
                onChange={(e) => setChatSearchQuery(e.target.value)}
                placeholder="Search messages or sender..."
                className="w-full bg-white border border-[#DCE8CE] focus:border-[#248D37] rounded-full py-1.5 pl-8.5 pr-3 text-xs font-medium text-[#15241A] placeholder:text-[#849589] focus:outline-none"
              />
            </div>
            {chatSearchQuery && (
              <span className="text-[11px] font-bold text-[#1D632B] shrink-0 tabular-nums">
                {visibleMessages.length} {visibleMessages.length === 1 ? "match" : "matches"}
              </span>
            )}
            <button
              type="button"
              onClick={() => {
                setChatSearchOpen(false);
                setChatSearchQuery("");
              }}
              className="p-1.5 rounded-full text-[#5E6F63] hover:bg-[#E7F0DF] cursor-pointer"
              aria-label="Close search"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* ── 2. CHAT MESSAGES AREA (Botanical WhatsApp Doodle Canvas) ── */}
        <div
          ref={scrollContainerRef}
          onScroll={handleMessagesScroll}
          className="flex-1 min-h-0 overflow-y-auto px-3 sm:px-6 lg:px-10 py-4 relative"
          style={WHATSAPP_WALLPAPER_STYLE}
        >
          {visibleMessages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <div className="px-4 py-2 rounded-2xl bg-[#FBFDF8]/95 border border-[#DCE8CE] shadow-xs text-xs font-semibold text-[#4D5F53] max-w-xs">
                {chatSearchQuery
                  ? `No messages matching "${chatSearchQuery}"`
                  : "No messages yet — send a message to start collaborating"}
              </div>
            </div>
          ) : (
            visibleMessages.map((msg, idx) => {
              const prevMsg = visibleMessages[idx - 1];
              const nextMsg = visibleMessages[idx + 1];

              const dateLabel = formatDateDivider(msg.created_at);
              const prevDateLabel = prevMsg ? formatDateDivider(prevMsg.created_at) : null;
              const showDatePill = dateLabel !== prevDateLabel;

              const isOwn = msg.sender?.id === user?.id;
              const sameSenderAsPrev =
                prevMsg &&
                !showDatePill &&
                prevMsg.sender?.id === msg.sender?.id &&
                Math.abs(
                  parseUTCDate(msg.created_at) - parseUTCDate(prevMsg.created_at)
                ) <
                  3 * 60 * 1000;
              const sameSenderAsNext =
                nextMsg &&
                formatDateDivider(nextMsg.created_at) === dateLabel &&
                nextMsg.sender?.id === msg.sender?.id &&
                Math.abs(
                  parseUTCDate(nextMsg.created_at) - parseUTCDate(msg.created_at)
                ) <
                  3 * 60 * 1000;

              const isFirstInCluster = !sameSenderAsPrev;
              const isLastInCluster = !sameSenderAsNext;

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
              const hasAnyAction =
                canEdit || canDelete || (canLeaveFeedback && msg.sender?.role === "STUDENT");

              return (
                <div key={msg.id} className={isFirstInCluster ? "mt-3.5" : "mt-1"}>
                  {showDatePill && (
                    <div className="flex justify-center py-2.5 sticky top-1 z-10 pointer-events-none">
                      <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/95 backdrop-blur-xs border border-[#E5EAE0] text-[11.5px] font-semibold text-[#1F2C23] shadow-[0_2px_6px_rgba(15,23,42,0.06)]">
                        <Calendar className="w-3.5 h-3.5 text-[#38493D] shrink-0" />
                        <span>{dateLabel}</span>
                      </span>
                    </div>
                  )}

                  <div
                    className={`flex items-start gap-2.5 ${
                      isOwn ? "justify-end" : "justify-start"
                    }`}
                  >
                    {/* Incoming Sender Avatar aligned at top of cluster like WhatsApp Web */}
                    {!isOwn && (
                      <div className="w-8 shrink-0 pt-0.5">
                        {isFirstInCluster ? (
                          <AvatarBadge
                            name={msg.sender?.name || "?"}
                            picture={msg.sender?.profile_picture}
                            size="md"
                            seed={msg.sender?.id || 0}
                          />
                        ) : null}
                      </div>
                    )}

                    {/* Message Bubble */}
                    <div
                      className={`group relative max-w-[84%] sm:max-w-[70%] lg:max-w-[58%] min-w-[120px] px-3.5 py-2.5 transition-shadow ${
                        isOwn
                          ? `bg-[#DCF8C6] border border-[#C6E8AE] text-[#112416] shadow-[0_1px_2px_rgba(15,23,42,0.06)] rounded-[18px] ${
                              isFirstInCluster ? "rounded-tr-[4px]" : ""
                            }`
                          : `bg-white border border-[#E7ECE3] text-[#142018] shadow-[0_1px_3px_rgba(15,23,42,0.06)] rounded-[18px] ${
                              isFirstInCluster ? "rounded-tl-[4px]" : ""
                            }`
                      }`}
                    >
                      {/* Subtle WhatsApp-style speech tail for first bubble in cluster */}
                      {isFirstInCluster && (
                        <svg
                          viewBox="0 0 8 13"
                          width="8"
                          height="13"
                          aria-hidden="true"
                          className={`absolute top-[-1px] pointer-events-none ${
                            isOwn ? "-right-[7px]" : "-left-[7px] -scale-x-100"
                          }`}
                        >
                          <path
                            d="M5.188 1H0v11.193l6.467-8.625C7.526 2.156 6.958 1 5.188 1z"
                            fill={isOwn ? "#DCF8C6" : "#FFFFFF"}
                          />
                        </svg>
                      )}

                      {/* Floating WhatsApp Hover Action Trigger */}
                      {hasAnyAction && (
                        <div
                          className={`absolute top-1.5 ${
                            isOwn ? "right-1.5" : "right-1.5"
                          } z-20`}
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            type="button"
                            onClick={() =>
                              setActiveBubbleMenuId((cur) => (cur === msg.id ? null : msg.id))
                            }
                            className={`w-6 h-6 rounded-full flex items-center justify-center transition-all cursor-pointer ${
                              activeBubbleMenuId === msg.id
                                ? "opacity-100 bg-black/10"
                                : "opacity-60 sm:opacity-0 sm:group-hover:opacity-100 bg-white/80 hover:bg-white shadow-2xs"
                            }`}
                            aria-label="Message options"
                          >
                            <ChevronDown className="w-3.5 h-3.5 text-[#354B3C]" />
                          </button>

                          {activeBubbleMenuId === msg.id && (
                            <div
                              className={`absolute ${
                                isOwn ? "right-0" : "right-0 sm:left-0"
                              } top-full mt-1 w-36 rounded-2xl bg-white border border-[#DCE8CE] shadow-xl py-1.5 z-40`}
                            >
                              {canLeaveFeedback && msg.sender?.role === "STUDENT" && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setReplyTargetMsgId(msg.id);
                                    setActiveBubbleMenuId(null);
                                  }}
                                  className="w-full px-3 py-1.5 text-left text-xs font-bold text-[#1D632B] hover:bg-[#EFF7E5] flex items-center gap-2 cursor-pointer"
                                >
                                  <Reply className="w-3.5 h-3.5" /> Reply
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
                                  className="w-full px-3 py-1.5 text-left text-xs font-bold text-[#15241A] hover:bg-[#F5F8F0] flex items-center gap-2 cursor-pointer"
                                >
                                  <Edit2 className="w-3.5 h-3.5" /> Edit
                                </button>
                              )}
                              {canDelete && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setDeleteMsgTarget(msg.id);
                                    setActiveBubbleMenuId(null);
                                  }}
                                  className="w-full px-3 py-1.5 text-left text-xs font-bold text-rose-600 hover:bg-rose-50 flex items-center gap-2 cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" /> Delete
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                      )}

                      {/* Incoming Sender Header (first bubble in cluster) */}
                      {!isOwn && isFirstInCluster && (
                        <div className="flex items-center gap-2 mb-1.5 pr-6">
                          <span
                            className="text-[12.5px] font-bold tracking-tight"
                            style={{ color: getSenderColor(msg.sender?.id || 0) }}
                          >
                            <HighlightText
                              text={msg.sender?.name || "Member"}
                              query={chatSearchQuery}
                            />
                          </span>
                          {msg.sender?.role && (
                            <span
                              className={`text-[9.5px] font-bold uppercase px-2 py-0.5 rounded-full tracking-wide ${
                                ROLE_BADGE_META[msg.sender.role] ||
                                "bg-[#E6F4E7] text-[#266E38] border border-[#CEE7D1]"
                              }`}
                            >
                              {msg.sender.role}
                            </span>
                          )}
                        </div>
                      )}

                      {/* Milestone Progress Card */}
                      {(displayTitle || parsed.percentage !== null) && (
                        <div className="mb-1.5 p-3 rounded-xl bg-[#EDF5EE] border border-[#D8E8D8] space-y-2.5 min-w-[210px] sm:min-w-[260px]">
                          <div className="flex items-center justify-between gap-3">
                            <div className="flex items-center gap-1.5 min-w-0">
                              <Flag className="w-4 h-4 text-[#0E8A3D] shrink-0" />
                              <span className="text-[13px] font-bold text-[#142018] truncate">
                                {displayTitle ? (
                                  <HighlightText text={displayTitle} query={chatSearchQuery} />
                                ) : (
                                  "Milestone Update"
                                )}
                              </span>
                            </div>
                            {parsed.percentage !== null && (
                              <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#0B8A38] text-white shrink-0 tabular-nums shadow-2xs">
                                {parsed.percentage}%
                              </span>
                            )}
                          </div>
                          {parsed.percentage !== null && (
                            <div className="h-2 rounded-full bg-[#D6E3D5] overflow-hidden">
                              <div
                                className="h-full rounded-full bg-[#0B8A38] transition-all duration-300"
                                style={{ width: `${parsed.percentage}%` }}
                              />
                            </div>
                          )}
                        </div>
                      )}

                      {/* Attachments */}
                      {attachments.length > 0 && (
                        <div className="mb-1.5 space-y-2">
                          {attachments.map((att, aIdx) => {
                            const ext = getFileExt(att.name);
                            const isImg = isImageExt(ext);
                            const isArchive = isArchiveExt(ext);
                            const fileMeta = formatFileSize(att.size) || getFileTypeLabel(ext);
                            if (isImg) {
                              return (
                                <div
                                  key={aIdx}
                                  onClick={() => setPreviewAttachment(att)}
                                  className="rounded-xl overflow-hidden border border-black/10 cursor-pointer max-w-[270px]"
                                >
                                  <img
                                    src={att.url}
                                    alt={att.name || "Image"}
                                    className="w-full max-h-[220px] object-cover hover:opacity-95 transition-opacity"
                                  />
                                </div>
                              );
                            }
                            return (
                              <div
                                key={aIdx}
                                className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-[#F4F5F2] border border-[#E4E7E0] min-w-[210px] sm:min-w-[255px]"
                              >
                                <button
                                  type="button"
                                  onClick={() => setPreviewAttachment(att)}
                                  className="flex items-center gap-2.5 min-w-0 flex-1 text-left cursor-pointer group/file"
                                >
                                  <div className="w-10 h-10 rounded-xl bg-[#D6F3E4] border border-[#BDEBD3] flex items-center justify-center shrink-0 text-[#0F9654]">
                                    {isArchive ? (
                                      <FileArchive className="w-5 h-5" />
                                    ) : (
                                      <FileText className="w-5 h-5" />
                                    )}
                                  </div>
                                  <div className="min-w-0">
                                    <p className="text-[13px] font-bold text-[#142018] group-hover/file:text-[#0E8A3D] truncate transition-colors">
                                      {att.name || "Attachment"}
                                    </p>
                                    <p className="text-[11px] font-medium text-[#647469] truncate">
                                      {fileMeta}
                                    </p>
                                  </div>
                                </button>
                                <div className="flex items-center gap-0.5 shrink-0">
                                  <button
                                    type="button"
                                    onClick={() => setPreviewAttachment(att)}
                                    className="p-1.5 rounded-lg text-[#4B5D51] hover:bg-black/5 hover:text-[#142018] transition-colors cursor-pointer"
                                    title="Preview"
                                  >
                                    <Eye className="w-4 h-4" />
                                  </button>
                                  <a
                                    href={att.url}
                                    download={att.name || true}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="p-1.5 rounded-lg text-[#2E4235] hover:bg-black/5 hover:text-[#0E8A3D] transition-colors"
                                    title="Download"
                                  >
                                    <Download className="w-4 h-4" />
                                  </a>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}

                      {/* Message Text + Inline WhatsApp Timestamp & Double Check */}
                      {parsed.text ? (
                        <div className="text-[13.5px] leading-[1.45] whitespace-pre-wrap break-words select-text pr-1">
                          {renderFormattedText(parsed.text, chatSearchQuery)}
                          <span className="inline-flex items-center gap-1 ml-2.5 translate-y-0.5 float-right text-[10.5px] font-medium text-[#5A6F60] select-none">
                            {msg.is_edited && <span>edited</span>}
                            <span className="tabular-nums">
                              {format(parseUTCDate(msg.created_at), "hh:mm a")}
                            </span>
                            {isOwn && (
                              <CheckCheck className="w-3.5 h-3.5 text-[#138A3E]" />
                            )}
                          </span>
                        </div>
                      ) : (
                        <div className="flex items-center justify-end gap-1 text-[10.5px] font-medium text-[#5A6F60] mt-1 select-none">
                          {msg.is_edited && <span>edited</span>}
                          <span className="tabular-nums">
                            {format(parseUTCDate(msg.created_at), "hh:mm a")}
                          </span>
                          {isOwn && <CheckCheck className="w-3.5 h-3.5 text-[#138A3E]" />}
                        </div>
                      )}

                      {/* Threaded Replies / Faculty Feedback */}
                      {comments.length > 0 && (
                        <div className="mt-2 pt-2 border-t border-black/10 space-y-1.5 clear-both">
                          {comments.map((c) => {
                            const counts = c.reaction_counts || {};
                            const userReacts = c.user_reactions || [];
                            const canDelComment = isHOD || c.author?.id === user?.id;
                            return (
                              <div
                                key={c.id}
                                className="pl-2.5 border-l-2 border-[#248D37] bg-black/[0.035] rounded-r-xl py-1.5 pr-2 text-[11px] space-y-1"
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
                                        className={`text-[10px] px-1.5 py-0.5 rounded-full border cursor-pointer transition-colors ${
                                          userReacts.includes(em)
                                            ? "bg-[#248D37] text-white border-[#248D37]"
                                            : "bg-white/90 border-[#DCE8CE] hover:bg-[#EBF7DC]"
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

                      {/* Inline Reply Input (HOD / Faculty) */}
                      {replyTargetMsgId === msg.id && (
                        <div className="mt-2 pt-2 border-t border-black/10 flex items-center gap-1.5 clear-both">
                          <input
                            type="text"
                            autoFocus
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
                            className="flex-1 bg-white border border-[#DCE8CE] rounded-full px-3 py-1.5 text-xs focus:outline-none focus:border-[#248D37]"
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
                            className="px-3 py-1.5 rounded-full bg-[#248D37] text-white text-[11px] font-bold cursor-pointer"
                          >
                            Reply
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
                    </div>
                  </div>
                </div>
              );
            })
          )}
          <div ref={messagesEndRef} />

          {/* Floating Scroll-to-Bottom Button */}
          {showScrollBottom && (
            <button
              type="button"
              onClick={() => messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })}
              className="sticky bottom-3 left-[calc(100%-44px)] w-9 h-9 rounded-full bg-white border border-[#DCE8CE] shadow-md flex items-center justify-center text-[#1D632B] hover:bg-[#EFF7E5] transition-all cursor-pointer z-20"
              aria-label="Scroll to latest message"
            >
              <ChevronDown className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* ── 3. BOTTOM WHATSAPP COMPOSER ── */}
        <div
          className={`bg-[#F6F8F4] border-t border-[#E5EAE0] shrink-0 relative ${
            isMobile ? "pb-[env(safe-area-inset-bottom,0px)]" : ""
          }`}
        >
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
              <div className="flex items-center gap-2 text-[#1D632B] font-bold truncate">
                <Edit2 className="w-3.5 h-3.5 shrink-0" />
                <span>Editing message</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setEditingMsg(null);
                  setMessageText("");
                  if (textareaRef.current) textareaRef.current.style.height = "auto";
                }}
                className="p-1 text-[#5E6F63] hover:text-[#15241A] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Optional Student Milestone Strip */}
          {milestoneMode && isStudent && !editingMsg && (
            <div className="px-4 py-2.5 bg-[#F2F7EB] border-b border-[#DCE8CE] flex flex-col sm:flex-row sm:items-center gap-2.5">
              <div className="flex items-center gap-2 flex-1">
                <Flag className="w-3.5 h-3.5 text-[#248D37] shrink-0" />
                <input
                  type="text"
                  value={milestoneTitle}
                  onChange={(e) => setMilestoneTitle(e.target.value)}
                  placeholder="Milestone title (optional)..."
                  className="flex-1 bg-white border border-[#DCE8CE] rounded-xl px-3 py-1.5 text-xs font-semibold text-[#15241A] focus:outline-none focus:border-[#248D37]"
                />
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="text-[11px] font-extrabold text-[#1D632B] tabular-nums w-9">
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
                  className="flex items-center gap-1.5 pl-2.5 pr-1.5 py-1 rounded-full bg-white border border-[#DCE8CE] text-[11px] font-semibold text-[#15241A] shrink-0 shadow-2xs"
                >
                  <Paperclip className="w-3 h-3 text-[#248D37]" />
                  <span className="max-w-[130px] truncate">{f.name}</span>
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

          {/* Quick Emoji Popover */}
          {emojiOpen && (
            <div
              onClick={(e) => e.stopPropagation()}
              className="absolute bottom-full left-3 mb-2 p-2 rounded-2xl bg-white border border-[#DCE8CE] shadow-xl flex items-center gap-1 flex-wrap max-w-[290px] z-40"
            >
              {QUICK_EMOJIS.map((em) => (
                <button
                  key={em}
                  type="button"
                  onClick={() => insertEmoji(em)}
                  className="w-8 h-8 rounded-xl hover:bg-[#EFF7E5] flex items-center justify-center text-base transition-transform hover:scale-110 cursor-pointer"
                >
                  {em}
                </button>
              ))}
            </div>
          )}

          {/* Elevated WhatsApp Composer Row */}
          <form onSubmit={handleSendSubmit} className="px-3 sm:px-5 py-2.5 flex items-end gap-2.5 bg-[#F6F8F4]">
            <div className="flex-1 bg-white border border-[#E2E7DD] focus-within:border-[#0E8A3D] focus-within:ring-2 focus-within:ring-[#0E8A3D]/10 rounded-full px-3 py-1.5 flex items-end gap-1 shadow-[0_2px_10px_rgba(15,23,42,0.05)] transition-all">
              {/* Emoji button */}
              <div className="relative" onClick={(e) => e.stopPropagation()}>
                <button
                  type="button"
                  onClick={() => setEmojiOpen((v) => !v)}
                  title="Emoji"
                  className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors shrink-0 cursor-pointer ${
                    emojiOpen
                      ? "bg-[#E6F4E7] text-[#0E8A3D]"
                      : "text-[#4D5D52] hover:bg-[#F2F6EE] hover:text-[#0E8A3D]"
                  }`}
                >
                  <Smile className="w-[19px] h-[19px]" />
                </button>
              </div>

              <textarea
                ref={textareaRef}
                rows={1}
                value={messageText}
                onChange={handleTextareaChange}
                onKeyDown={handleKeyDown}
                onPaste={handlePaste}
                placeholder="Type a message..."
                className="flex-1 bg-transparent py-1.5 px-1 text-[13.5px] text-[#142018] placeholder:text-[#7A8A7E] focus:outline-none resize-none max-h-28 leading-[1.4] select-text"
              />

              {/* Milestone toggle inside pill for students */}
              {isStudent && !editingMsg && (
                <button
                  type="button"
                  onClick={() => setMilestoneMode((v) => !v)}
                  title="Attach milestone progress"
                  className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors shrink-0 cursor-pointer ${
                    milestoneMode
                      ? "bg-[#0E8A3D] text-white"
                      : "text-[#4D5D52] hover:bg-[#F2F6EE] hover:text-[#0E8A3D]"
                  }`}
                >
                  <Flag className="w-[17px] h-[17px]" />
                </button>
              )}

              {/* Paperclip inside pill */}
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
                    className="w-8 h-8 rounded-full flex items-center justify-center text-[#4D5D52] hover:bg-[#F2F6EE] hover:text-[#0E8A3D] transition-colors shrink-0 cursor-pointer"
                  >
                    <Paperclip className="w-[18px] h-[18px]" />
                  </button>
                </>
              )}

              {/* Code snippet button inside pill */}
              <button
                type="button"
                onClick={insertCodeSnippet}
                title="Insert code snippet"
                className="w-8 h-8 rounded-full flex items-center justify-center text-[#4D5D52] hover:bg-[#F2F6EE] hover:text-[#0E8A3D] transition-colors shrink-0 cursor-pointer"
              >
                <Code2 className="w-[18px] h-[18px]" />
              </button>
            </div>

            {/* Crisp Send Button */}
            <button
              type="submit"
              disabled={!canSend}
              className={`w-11 h-11 rounded-full flex items-center justify-center shrink-0 transition-all ${
                canSend
                  ? "bg-[#0E8A3D] hover:bg-[#0B7332] active:scale-95 text-white shadow-[0_4px_12px_rgba(14,138,61,0.32)] cursor-pointer"
                  : "bg-[#DCE8DE] text-[#6E8274] cursor-default border border-[#CEE0D1]"
              }`}
              aria-label="Send message"
            >
              <SendHorizontal className="w-[19px] h-[19px] translate-x-0.5" />
            </button>
          </form>
        </div>
      </div>

      {/* ── DESKTOP INLINE 3RD PANE GROUP INFO DRAWER ── */}
      {!isMobile && infoOpen && (
        <aside className="w-[320px] xl:w-[340px] border-l border-[#DCE8CE] bg-[#FBFDF8] flex flex-col h-full shrink-0 z-20">
          <div className="h-[62px] px-4 border-b border-[#E6EFE0] flex items-center justify-between gap-2 shrink-0">
            <span className="text-sm font-extrabold text-[#15241A]">Group Info</span>
            <button
              type="button"
              onClick={() => setInfoOpen(false)}
              className="w-8 h-8 rounded-full flex items-center justify-center text-[#4D5F53] hover:bg-[#E7F0DF] cursor-pointer"
              aria-label="Close group info"
            >
              <PanelRightClose className="w-4 h-4" />
            </button>
          </div>
          <div className="flex-1 min-h-0 overflow-y-auto p-4">
            <GroupInfoContent
              project={project}
              messages={messages}
              isHOD={isHOD}
              canEditProject={canEditProject}
              defaultTab={infoDefaultTab}
              onStatusChange={(s) => statusMutation.mutate(s)}
              onEditProject={() => setEditProjectOpen(true)}
              onDeleteProject={() => setDeleteProjectConfirm(true)}
              onPreviewAttachment={(att) => setPreviewAttachment(att)}
            />
          </div>
        </aside>
      )}

      {/* ── MOBILE GROUP INFO BOTTOM SHEET ── */}
      {isMobile && (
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
