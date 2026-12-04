import { GraduationCap, Star, TrendingUp } from "lucide-react";

export const CLASSES = [
  "UG_1A",
  "UG_1B",
  "UG_2A",
  "UG_2B",
  "UG_3A",
  "UG_3B",
  "PG_1A",
  "PG_2A",
];

export const DESIGNATION_OPTIONS = [
  "Professor",
  "Associate Professor",
  "Assistant Professor",
];

/**
 * Color-coded identity themes per academic designation.
 * Uses explicit hex values so global CSS variable overrides never flatten distinction.
 */
export function getDesignationMeta(designation) {
  const key = designation || "Professor";
  const map = {
    Professor: {
      label: "Professor",
      shortLabel: "PROF",
      bandBg: "from-[#14291C] via-[#1B3A26] to-[#234C32]",
      accentHex: "#1F7D31",
      accentSoftBg: "#ECF7EE",
      accentBorder: "#B9DFC2",
      accentText: "#145A21",
      badgeBg: "bg-[#F3EEFF]",
      badgeText: "text-[#6D28D9]",
      badgeBorder: "border-[#DDD6FE]",
      photoRing: "ring-[#248D37]/30",
      icon: Star,
    },
    "Associate Professor": {
      label: "Associate Professor",
      shortLabel: "ASSOC",
      bandBg: "from-[#12263A] via-[#193550] to-[#204568]",
      accentHex: "#1D4ED8",
      accentSoftBg: "#EFF6FF",
      accentBorder: "#BFDBFE",
      accentText: "#1E40AF",
      badgeBg: "bg-[#EFF6FF]",
      badgeText: "text-[#1D4ED8]",
      badgeBorder: "border-[#BFDBFE]",
      photoRing: "ring-[#2563EB]/30",
      icon: TrendingUp,
    },
    "Assistant Professor": {
      label: "Assistant Professor",
      shortLabel: "ASST",
      bandBg: "from-[#2E1A14] via-[#452419] to-[#5E2E1D]",
      accentHex: "#F05A2B",
      accentSoftBg: "#FFF5F2",
      accentBorder: "#FFDBD2",
      accentText: "#C93D14",
      badgeBg: "bg-[#FFF5F2]",
      badgeText: "text-[#C93D14]",
      badgeBorder: "border-[#FFDBD2]",
      photoRing: "ring-[#F05A2B]/30",
      icon: GraduationCap,
    },
  };
  return map[key] || map["Professor"];
}

export function getInitials(name) {
  if (!name) return "?";
  const parts = name.trim().split(/\s+/);
  return parts.length >= 2
    ? (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
    : (parts[0]?.[0] || "?").toUpperCase();
}

export function formatFacultyCode(fac) {
  const num = Number(fac?.id || fac?.user_id || 1);
  return `FAC-${String(num).padStart(3, "0")}`;
}

export function formatClassCode(cls) {
  return cls ? cls.replace("_", " ") : "";
}

export function isCurrentUserFaculty(fac, user) {
  if (!user || !fac) return false;
  return Boolean(
    fac.user_id === user.id ||
      fac.id === user.id ||
      (fac.email && user.email && fac.email.toLowerCase() === user.email.toLowerCase())
  );
}

export function sortFacultyWithMeFirst(list, user) {
  if (!list || list.length === 0) return [];
  const copy = [...list];
  if (!user) return copy;
  copy.sort((a, b) => {
    const aMe = isCurrentUserFaculty(a, user);
    const bMe = isCurrentUserFaculty(b, user);
    if (aMe && !bMe) return -1;
    if (!aMe && bMe) return 1;
    return 0;
  });
  return copy;
}

/**
 * Generates deterministic Code-128 style bar widths & gaps from a seed string
 * so each faculty ID card displays a unique printed barcode.
 */
export function buildBarcodeBars(seedStr = "HIVE-FAC") {
  let hash = 2166136261;
  for (let i = 0; i < seedStr.length; i++) {
    hash ^= seedStr.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const bars = [];
  let x = 0;
  for (let i = 0; i < 28; i++) {
    hash = Math.imul(hash ^ (i + 7), 16777619);
    const width = ((hash >>> 0) % 3 === 0) ? 2.2 : ((hash >>> 1) % 2 === 0 ? 1.4 : 0.9);
    const gap = ((hash >>> 3) % 2 === 0) ? 1.4 : 2.1;
    bars.push({ x, width });
    x += width + gap;
  }
  return { bars, totalWidth: Math.ceil(x) };
}
