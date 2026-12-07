import { format, formatDistanceToNow } from "date-fns";
import { Megaphone, Calendar, Trophy, LayoutGrid } from "lucide-react";
import { parseUpdateContent } from "../../../utils/updateContent";
import { parseUTCDate } from "../../../utils/dateUtils";

export const TV_CHANNELS = [
  {
    key: "announcements",
    label: "Announcements",
    shortLabel: "Announcements",
    icon: Megaphone,
    tabKey: "announcements",
    screenGradient:
      "linear-gradient(135deg, #0D3B26 0%, #15603D 45%, #1E7E52 75%, #2D9D68 100%)",
    accentColor: "#4ADE80",
    badgeBg: "rgba(34, 197, 94, 0.22)",
  },
  {
    key: "events",
    label: "Events",
    shortLabel: "Events",
    icon: Calendar,
    tabKey: "events",
    screenGradient:
      "linear-gradient(135deg, #2D1F14 0%, #5B3318 45%, #8D4A1F 75%, #C46828 100%)",
    accentColor: "#FBBF24",
    badgeBg: "rgba(251, 191, 36, 0.22)",
  },
  {
    key: "achievements",
    label: "Achievements",
    shortLabel: "Achievements",
    icon: Trophy,
    tabKey: "achievements",
    screenGradient:
      "linear-gradient(135deg, #172E28 0%, #1E4D42 45%, #27715F 75%, #34967D 100%)",
    accentColor: "#34D399",
    badgeBg: "rgba(52, 211, 153, 0.22)",
  },
  {
    key: "all",
    label: "All Updates",
    shortLabel: "All",
    icon: LayoutGrid,
    tabKey: "all",
    screenGradient:
      "linear-gradient(135deg, #132A3A 0%, #1D4A5E 45%, #286B78 75%, #378D86 100%)",
    accentColor: "#6EE7B7",
    badgeBg: "rgba(110, 231, 183, 0.22)",
  },
];

// Top filter bar order matches the visual reference: All, Announcements, Events, Achievements
export const FILTER_TABS = [
  { key: "all", label: "All", icon: LayoutGrid },
  { key: "announcements", label: "Announcements", icon: Megaphone },
  { key: "events", label: "Events", icon: Calendar },
  { key: "achievements", label: "Achievements", icon: Trophy },
];

export function getChannelConfig(channelKey, updateType) {
  const normalizedType = (updateType || "").toLowerCase();
  if (channelKey && channelKey !== "all") {
    return TV_CHANNELS.find((c) => c.key === channelKey) || TV_CHANNELS[0];
  }
  if (normalizedType === "event") {
    return TV_CHANNELS.find((c) => c.key === "events") || TV_CHANNELS[1];
  }
  if (normalizedType === "achievement") {
    return TV_CHANNELS.find((c) => c.key === "achievements") || TV_CHANNELS[2];
  }
  if (normalizedType === "announcement") {
    return TV_CHANNELS.find((c) => c.key === "announcements") || TV_CHANNELS[0];
  }
  return TV_CHANNELS[3];
}

export function formatTime(dateStr) {
  try {
    if (!dateStr) return "";
    return formatDistanceToNow(parseUTCDate(dateStr), { addSuffix: true });
  } catch {
    return "";
  }
}

export function formatBroadcastDate(dateStr) {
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
