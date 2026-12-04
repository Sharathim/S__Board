import { GraduationCap, Star, TrendingUp, Award } from "lucide-react";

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
 * Returns styling metadata for any faculty designation while always preserving
 * the exact designation text typed by the faculty member.
 */
export function getDesignationMeta(designation) {
  const raw = (designation || "").trim();
  const displayLabel = raw || "Faculty";
  const lower = displayLabel.toLowerCase();

  if (lower.includes("associate")) {
    return {
      label: displayLabel,
      accentHex: "#1D4ED8",
      accentSoftBg: "#EFF6FF",
      accentText: "#1E40AF",
      badgeBg: "bg-[#EFF6FF]",
      badgeText: "text-[#1D4ED8]",
      badgeBorder: "border-[#BFDBFE]",
      photoRing: "ring-[#2563EB]/30",
      bandBg: "from-[#12263A] via-[#193550] to-[#204568]",
      icon: TrendingUp,
    };
  }

  if (lower.includes("assistant") || lower.includes("asst") || lower === "ap") {
    return {
      label: displayLabel,
      accentHex: "#F05A2B",
      accentSoftBg: "#FFF5F2",
      accentText: "#C93D14",
      badgeBg: "bg-[#FFF5F2]",
      badgeText: "text-[#C93D14]",
      badgeBorder: "border-[#FFDBD2]",
      photoRing: "ring-[#F05A2B]/30",
      bandBg: "from-[#2E1A14] via-[#452419] to-[#5E2E1D]",
      icon: GraduationCap,
    };
  }

  if (lower.includes("prof")) {
    return {
      label: displayLabel,
      accentHex: "#1F7D31",
      accentSoftBg: "#ECF7EE",
      accentText: "#145A21",
      badgeBg: "bg-[#F3EEFF]",
      badgeText: "text-[#6D28D9]",
      badgeBorder: "border-[#DDD6FE]",
      photoRing: "ring-[#248D37]/30",
      bandBg: "from-[#14291C] via-[#1B3A26] to-[#234C32]",
      icon: Star,
    };
  }

  // Custom / any other designation typed during onboarding
  return {
    label: displayLabel,
    accentHex: "#0F766E",
    accentSoftBg: "#F0FDFA",
    accentText: "#115E59",
    badgeBg: "bg-[#F0FDFA]",
    badgeText: "text-[#0F766E]",
    badgeBorder: "border-[#99F6E4]",
    photoRing: "ring-[#0F766E]/30",
    bandBg: "from-[#132A28] via-[#193A37] to-[#1F4B47]",
    icon: Award,
  };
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
    (fac.user_id != null && user.id != null && fac.user_id === user.id) ||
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
