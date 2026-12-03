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
  "#1565A8",
  "#0F766E",
  "#176B2A",
  "#B45309",
  "#4338CA",
  "#7C2D12",
  "#BE185D",
];

export const ROLE_BADGE_META = {
  STUDENT: "bg-[#E6F4E7] text-[#266E38] border border-[#CEE7D1]",
  FACULTY: "bg-[#E7F0FD] text-[#1D55B2] border border-[#C9DDFB]",
  HOD: "bg-[#FEF3C7] text-[#92400E] border border-[#FDE68A]",
};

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

// Crisp WhatsApp-inspired subtle tech & project collaboration SVG doodle wallpaper
const DOODLE_SVG = `<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200' viewBox='0 0 200 200' fill='none'>
  <g stroke='%234A5D4E' stroke-opacity='0.065' stroke-width='1.35' stroke-linecap='round' stroke-linejoin='round'>
    <!-- Code brackets </> -->
    <path d='M26 28l-6 6 6 6M36 28l6 6-6 6M32 26l-2 16'/>
    <!-- Chat bubble -->
    <rect x='98' y='16' width='26' height='18' rx='5'/>
    <path d='M104 34l-3 5 7-5'/>
    <path d='M104 23h14M104 28h9'/>
    <!-- Laptop -->
    <rect x='152' y='22' width='24' height='15' rx='2'/>
    <path d='M148 40h32'/>
    <!-- Document -->
    <path d='M22 86h13l5 5v15a2 2 0 0 1-2 2H22a2 2 0 0 1-2-2V88a2 2 0 0 1 2-2Z'/>
    <path d='M35 86v5h5M25 97h10M25 102h7'/>
    <!-- Milestone flag -->
    <path d='M86 112V86'/>
    <path d='M86 87h14l-3 5 3 5H86'/>
    <!-- Folder -->
    <path d='M142 90h10l3 4h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-27a2 2 0 0 1-2-2V92a2 2 0 0 1 2-2Z'/>
    <!-- Checkmark circle -->
    <circle cx='34' cy='158' r='10'/>
    <path d='M29 158l3.5 3.5 6.5-7'/>
    <!-- Paperclip -->
    <path d='M98 156v11a5 5 0 0 0 10 0v-13a3.5 3.5 0 0 0-7 0v11a2 2 0 0 0 4 0v-9'/>
    <!-- Sparkle / Rocket star -->
    <path d='M158 148l2.5 6 6 2.5-6 2.5-2.5 6-2.5-6-6-2.5 6-2.5 2.5-6Z'/>
    <!-- Subtle dots & mini brackets -->
    <circle cx='68' cy='54' r='1.6' fill='%234A5D4E' fill-opacity='0.065'/>
    <circle cx='126' cy='68' r='1.6' fill='%234A5D4E' fill-opacity='0.065'/>
    <circle cx='66' cy='132' r='1.6' fill='%234A5D4E' fill-opacity='0.065'/>
    <circle cx='134' cy='176' r='1.6' fill='%234A5D4E' fill-opacity='0.065'/>
  </g>
</svg>`;

export const WHATSAPP_WALLPAPER_STYLE = {
  backgroundColor: "#F2F1EA",
  backgroundImage: `url("data:image/svg+xml,${encodeURIComponent(DOODLE_SVG)}")`,
  backgroundRepeat: "repeat",
  backgroundSize: "200px 200px",
};
