import { format, formatDistanceToNow } from "date-fns";
import { Megaphone, Calendar, Trophy, LayoutGrid } from "lucide-react";
import { parseUpdateContent } from "../../../utils/updateContent";
import { parseUTCDate } from "../../../utils/dateUtils";

export const UPDATE_CATEGORIES = [
  {
    key: "all",
    label: "All",
    icon: LayoutGrid,
    badgeClass: "bg-slate-100 text-slate-700 border-slate-200",
    accentGrad: "from-emerald-600 to-teal-600",
    dotClass: "bg-emerald-500",
    pinHex: "#248D37",
    borderHover: "hover:border-[#9AD08E]",
  },
  {
    key: "announcements",
    label: "Announcements",
    icon: Megaphone,
    badgeClass: "bg-emerald-50 text-emerald-800 border-emerald-200",
    accentGrad: "from-[#1F7D31] to-[#155E24]",
    dotClass: "bg-emerald-600",
    pinHex: "#1F7D31",
    borderHover: "hover:border-[#8BC988]",
  },
  {
    key: "events",
    label: "Events",
    icon: Calendar,
    badgeClass: "bg-amber-50 text-amber-800 border-amber-200",
    accentGrad: "from-amber-500 to-orange-600",
    dotClass: "bg-amber-500",
    pinHex: "#D97706",
    borderHover: "hover:border-amber-300",
  },
  {
    key: "achievements",
    label: "Achievements",
    icon: Trophy,
    badgeClass: "bg-sky-50 text-sky-800 border-sky-200",
    accentGrad: "from-sky-600 to-indigo-600",
    dotClass: "bg-sky-500",
    pinHex: "#0284C7",
    borderHover: "hover:border-sky-300",
  },
];

export function getCategoryMeta(updateType) {
  const normalized = (updateType || "").toLowerCase();
  if (normalized === "event") {
    return UPDATE_CATEGORIES[2];
  }
  if (normalized === "achievement") {
    return UPDATE_CATEGORIES[3];
  }
  return UPDATE_CATEGORIES[1];
}

export function formatTime(dateStr) {
  try {
    if (!dateStr) return "";
    return formatDistanceToNow(parseUTCDate(dateStr), { addSuffix: true });
  } catch {
    return "";
  }
}

export function formatShortDate(dateStr) {
  try {
    if (!dateStr) return "";
    return format(parseUTCDate(dateStr), "dd MMM yyyy");
  } catch {
    return "";
  }
}

export function formatEventDate(dt) {
  try {
    if (!dt) return "";
    return format(parseUTCDate(dt), "dd MMM yyyy · hh:mm a");
  } catch {
    return dt;
  }
}

export function getFileType(url) {
  if (!url) return "unknown";
  const lower = url.toLowerCase();
  if (
    lower.endsWith(".mp4") ||
    lower.endsWith(".mov") ||
    lower.endsWith(".webm") ||
    lower.endsWith(".avi")
  ) {
    return "video";
  }
  if (
    lower.endsWith(".pdf") ||
    lower.endsWith(".docx") ||
    lower.endsWith(".doc") ||
    lower.endsWith(".xls") ||
    lower.endsWith(".xlsx") ||
    lower.endsWith(".ppt") ||
    lower.endsWith(".pptx")
  ) {
    return "document";
  }
  return "image";
}

export function parseAnnouncementContent(contentStr) {
  const parsed = parseUpdateContent(contentStr);
  return {
    department: parsed.department || "PG Department of Computer Science",
    update_type: parsed.updateType || "Announcement",
    title:
      parsed.isStructured && parsed.title !== parsed.updateType
        ? parsed.title
        : "",
    description: parsed.description || "",
    date_time: parsed.dateTime || "",
    location: parsed.location || "",
    tags: parsed.tags || [],
    visibility: "All Hive",
    allow_comments: true,
  };
}

export function extractAttachmentUrls(update) {
  if (!update) return [];
  if (Array.isArray(update.attachment_urls)) {
    return update.attachment_urls.filter(Boolean);
  }
  if (typeof update.attachment_url === "string") {
    return update.attachment_url
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
  }
  return [];
}

/**
 * Extracts { day: "08", month: "DEC", time: "10:00 AM", dateObj } from an ISO/event datetime string.
 */
export function getDateBadgeParts(dtStr, fallbackCreatedStr = null) {
  const raw = dtStr || fallbackCreatedStr;
  if (!raw) return { day: "--", month: "TBD", time: "", dateObj: null };
  try {
    const parsed = parseUTCDate(raw);
    if (!parsed || Number.isNaN(parsed.getTime())) {
      return { day: "--", month: "TBD", time: "", dateObj: null };
    }
    const day = format(parsed, "dd");
    const month = format(parsed, "MMM").toUpperCase();
    const hasExplicitTime =
      typeof dtStr === "string" && (dtStr.includes("T") || dtStr.includes(":"));
    const time = hasExplicitTime ? format(parsed, "hh:mm a") : "";
    return { day, month, time, dateObj: parsed };
  } catch {
    return { day: "--", month: "TBD", time: "", dateObj: null };
  }
}

/**
 * Collects scheduled / event items for the "What's Coming Up?" sticky note and Calendar modal.
 */
export function buildUpcomingSchedule(updates = []) {
  const dated = [];
  updates.forEach((u) => {
    const parsed = parseAnnouncementContent(u.content);
    const isEvent = (parsed.update_type || "").toLowerCase() === "event";
    if (!parsed.date_time && !isEvent) return;
    const badge = getDateBadgeParts(parsed.date_time, u.created_at);
    dated.push({
      update: u,
      parsed,
      day: badge.day,
      month: badge.month,
      time: badge.time || (parsed.location ? "" : "All Day"),
      location: parsed.location || "",
      dateObj: badge.dateObj || parseUTCDate(u.created_at),
      isUpcoming: badge.dateObj ? badge.dateObj.getTime() >= Date.now() - 86400000 : true,
    });
  });

  dated.sort((a, b) => {
    if (a.isUpcoming !== b.isUpcoming) return a.isUpcoming ? -1 : 1;
    return (a.dateObj?.getTime() || 0) - (b.dateObj?.getTime() || 0);
  });

  return dated;
}
