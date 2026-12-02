import { parseUTCDate } from "../../utils/dateUtils";
import { format, isToday, isYesterday } from "date-fns";

export const STATUS_FILTERS = [
  { value: "", label: "All" },
  { value: "IN_PROGRESS", label: "Active", dot: "#248D37" },
  { value: "REVIEW", label: "Review", dot: "#D97706" },
  { value: "COMPLETED", label: "Done", dot: "#059669" },
  { value: "NOT_STARTED", label: "New", dot: "#64748B" },
];

export const STATUS_META = {
  NOT_STARTED: {
    label: "Backlog",
    dot: "#64748B",
    chip: "bg-slate-100 text-slate-700 border-slate-200",
  },
  IN_PROGRESS: {
    label: "In Progress",
    dot: "#248D37",
    chip: "bg-[#EBF7DC] text-[#1D632B] border-[#CBE2B8]",
  },
  REVIEW: {
    label: "In Review",
    dot: "#D97706",
    chip: "bg-amber-50 text-amber-800 border-amber-200",
  },
  COMPLETED: {
    label: "Completed",
    dot: "#059669",
    chip: "bg-emerald-50 text-emerald-800 border-emerald-200",
  },
  ON_HOLD: {
    label: "On Hold",
    dot: "#EA580C",
    chip: "bg-orange-50 text-orange-800 border-orange-200",
  },
  LOW_ACTIVITY: {
    label: "Low Activity",
    dot: "#E11D48",
    chip: "bg-rose-50 text-rose-700 border-rose-200",
  },
  CANCELLED: {
    label: "Cancelled",
    dot: "#64748B",
    chip: "bg-slate-100 text-slate-600 border-slate-200",
  },
};

export const STATUS_DOTS = {
  NOT_STARTED: "#64748B",
  IN_PROGRESS: "#248D37",
  REVIEW: "#D97706",
  COMPLETED: "#059669",
  ON_HOLD: "#EA580C",
  LOW_ACTIVITY: "#E11D48",
  CANCELLED: "#64748B",
};

const AVATAR_GRADIENTS = [
  "linear-gradient(135deg, #3FAF54 0%, #0E6620 100%)",
  "linear-gradient(135deg, #0D9488 0%, #115E59 100%)",
  "linear-gradient(135deg, #16A34A 0%, #14532D 100%)",
  "linear-gradient(135deg, #65A30D 0%, #3F6212 100%)",
  "linear-gradient(135deg, #059669 0%, #064E3B 100%)",
  "linear-gradient(135deg, #0284C7 0%, #0C4A6E 100%)",
];

const SENDER_COLORS = [
  "#176B2A",
  "#0F766E",
  "#B45309",
  "#0369A1",
  "#7C2D12",
  "#4338CA",
  "#BE185D",
];

export function getProjectAvatarStyle(id = 0) {
  const idx = Math.abs(Number(id) || 0) % AVATAR_GRADIENTS.length;
  return { background: AVATAR_GRADIENTS[idx] };
}

export function getSenderColor(id = 0) {
  const idx = Math.abs(Number(id) || 0) % SENDER_COLORS.length;
  return SENDER_COLORS[idx];
}

export function getInitials(name = "?") {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  return parts.length >= 2
    ? (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
    : parts[0].charAt(0).toUpperCase();
}

export function formatChatTime(isoStr) {
  if (!isoStr) return "";
  const d = parseUTCDate(isoStr);
  if (isToday(d)) return format(d, "hh:mm a");
  if (isYesterday(d)) return "Yesterday";
  return format(d, "dd/MM/yy");
}

export function formatLastPreview(lastMessage) {
  if (!lastMessage) return "Tap to start chatting";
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
  if (!text && lastMessage.has_attachment) return `${sender}Shared an attachment`;
  return `${sender}${text || "Update"}`;
}

// Crisp WhatsApp-inspired subtle botanical SVG doodle wallpaper
const DOODLE_SVG = `<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160' viewBox='0 0 160 160' fill='none'>
  <g stroke='%23248D37' stroke-opacity='0.065' stroke-width='1.35' stroke-linecap='round' stroke-linejoin='round'>
    <path d='M22 30c6-8 16-8 20-2-4 8-14 10-20 2Z'/>
    <path d='M22 30c6-1 12-4 16-7'/>
    <rect x='94' y='18' width='22' height='16' rx='5'/>
    <path d='M99 34l-3 5 7-5'/>
    <circle cx='140' cy='48' r='7'/>
    <path d='M137 48l2 2 4-4'/>
    <path d='M48 76l-5 5 5 5M58 76l5 5-5 5'/>
    <path d='M104 82c4-6 12-6 15-1-3 6-11 7-15 1Z'/>
    <path d='M24 126l4-8 4 8M25.5 123h5'/>
    <circle cx='80' cy='128' r='8'/>
    <path d='M80 124v4l3 2'/>
    <path d='M126 118h16a4 4 0 0 1 4 4v8a4 4 0 0 1-4 4h-10l-5 4v-4h-1a4 4 0 0 1-4-4v-8a4 4 0 0 1 4-4Z'/>
    <circle cx='66' cy='38' r='1.5' fill='%23248D37' fill-opacity='0.07'/>
    <circle cx='132' cy='86' r='1.5' fill='%23248D37' fill-opacity='0.07'/>
    <circle cx='50' cy='144' r='1.5' fill='%23248D37' fill-opacity='0.07'/>
  </g>
</svg>`;

export const WHATSAPP_WALLPAPER_STYLE = {
  backgroundColor: "#EFEFE6",
  backgroundImage: `url("data:image/svg+xml,${encodeURIComponent(DOODLE_SVG)}")`,
  backgroundRepeat: "repeat",
  backgroundSize: "160px 160px",
};
