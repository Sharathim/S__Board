import { Crown, Users, GraduationCap } from "lucide-react";

export const SETTINGS_ROLE_META = {
  HOD: {
    Icon: Crown,
    badgeLabel: "Administrator · HOD",
    shortLabel: "HOD",
    heroGradient:
      "linear-gradient(140deg, #072210 0%, #0E3A1C 48%, #1A5C2E 100%)",
    accentGlow: "rgba(67, 212, 88, 0.25)",
    pillBg: "bg-[#43D458]/20 text-[#D9FFE0] border-[#7CF093]/35",
  },
  FACULTY: {
    Icon: Users,
    badgeLabel: "Faculty Member",
    shortLabel: "Faculty",
    heroGradient:
      "linear-gradient(140deg, #0A251D 0%, #114436 52%, #1B6752 100%)",
    accentGlow: "rgba(52, 211, 153, 0.25)",
    pillBg: "bg-emerald-400/20 text-emerald-100 border-emerald-300/35",
  },
  STUDENT: {
    Icon: GraduationCap,
    badgeLabel: "Student",
    shortLabel: "Student",
    heroGradient:
      "linear-gradient(140deg, #0C2812 0%, #164C22 50%, #247834 100%)",
    accentGlow: "rgba(132, 230, 92, 0.25)",
    pillBg: "bg-lime-400/20 text-lime-100 border-lime-300/35",
  },
};

export function BotanicalSwitch({
  checked,
  onChange,
  disabled = false,
  loading = false,
  ariaLabel = "Toggle setting",
}) {
  const isBusy = disabled || loading;

  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      disabled={isBusy}
      onClick={(e) => {
        e.stopPropagation();
        onChange?.(!checked);
      }}
      className={`relative inline-flex items-center w-[50px] h-[28px] rounded-full p-[3px] transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#248D37] focus-visible:ring-offset-2 cursor-pointer select-none shrink-0 ${
        checked
          ? "bg-gradient-to-r from-[#34B84A] via-[#248D37] to-[#136923] shadow-[inset_0_1px_3px_rgba(0,0,0,0.22),0_4px_12px_-3px_rgba(36,141,55,0.45)]"
          : "bg-[#D5DFCD] shadow-[inset_0_2px_4px_rgba(20,40,26,0.14)]"
      } ${isBusy ? "opacity-60 cursor-not-allowed" : ""}`}
    >
      <span
        className={`w-[22px] h-[22px] rounded-full bg-white shadow-[0_2px_5px_rgba(12,32,16,0.22)] flex items-center justify-center transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] ${
          checked ? "translate-x-[22px]" : "translate-x-0"
        }`}
      >
        {loading && (
          <span className="w-3 h-3 rounded-full border-2 border-[#248D37] border-t-transparent animate-spin" />
        )}
      </span>
    </button>
  );
}

export function BotanicalPassBackdrop() {
  return (
    <>
      <div className="pointer-events-none absolute inset-0 opacity-[0.12] [background-image:radial-gradient(circle_at_1px_1px,#B7F5C2_1px,transparent_0)] [background-size:20px_20px]" />
      <svg
        viewBox="0 0 240 160"
        className="pointer-events-none select-none absolute -right-4 -top-4 w-48 h-32 opacity-20"
        aria-hidden="true"
      >
        <path
          d="M235,8 C175,18 125,52 96,108 C154,96 202,62 235,8 Z"
          fill="#62DA78"
        />
        <path
          d="M240,68 C196,74 162,98 142,138 C184,132 218,108 240,68 Z"
          fill="#3BB152"
          opacity="0.7"
        />
      </svg>
      <div className="pointer-events-none absolute -bottom-16 -left-10 w-52 h-52 rounded-full bg-[#4AE468]/10 blur-3xl" />
    </>
  );
}
