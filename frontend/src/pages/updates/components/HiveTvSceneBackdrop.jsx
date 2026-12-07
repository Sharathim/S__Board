import { memo } from "react";

/**
 * Lightweight CSS + SVG warm sunlit room & wooden desk backdrop for Hive TV.
 * Zero Three.js dependencies; purely decorative (aria-hidden).
 */
export const HiveTvSceneBackdrop = memo(function HiveTvSceneBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
    >
      {/* Warm Forest-Olive Ambient Room Wall */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 75% 65% at 88% 18%, rgba(255, 224, 152, 0.34) 0%, rgba(164, 134, 72, 0.14) 45%, transparent 72%), linear-gradient(155deg, #222B1B 0%, #344128 38%, #475335 66%, #2C3422 100%)",
        }}
      />

      {/* Right Window Frame & Soft Daylight Shafts (Desktop/Tablet) */}
      <div className="hidden md:block absolute top-0 right-0 w-[34%] h-[78%] opacity-75">
        {/* Sunlit windowpanes */}
        <div
          className="absolute -top-6 -right-4 w-56 h-[90%] rounded-tl-xl border-[6px] border-[#3F2E1E]/60 overflow-hidden"
          style={{
            background:
              "linear-gradient(135deg, rgba(255, 244, 210, 0.42) 0%, rgba(255, 219, 150, 0.22) 60%, rgba(255, 200, 120, 0.06) 100%)",
            transform: "perspective(500px) rotateY(-14deg)",
          }}
        >
          <div className="absolute inset-y-0 left-1/2 w-1.5 bg-[#3F2E1E]/45" />
          <div className="absolute inset-x-0 top-1/2 h-1.5 bg-[#3F2E1E]/45" />
        </div>
        {/* Diagonal Sunlight Bloom */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(218deg, rgba(255, 232, 168, 0.24) 0%, rgba(255, 210, 130, 0.08) 48%, transparent 74%)",
          }}
        />
      </div>

      {/* Overhanging Botanical Leaves Silhouette (Top Center-Right) */}
      <svg
        viewBox="0 0 420 140"
        className="hidden sm:block absolute -top-2 left-[42%] w-[300px] lg:w-[390px] h-auto opacity-85 drop-shadow-[0_6px_12px_rgba(0,0,0,0.28)]"
        fill="none"
      >
        <path
          d="M40 -10 C95 45, 165 65, 260 55"
          stroke="#2E4A1E"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <ellipse cx="92" cy="26" rx="22" ry="11" transform="rotate(-24 92 26)" fill="#4D7E2B" />
        <ellipse cx="132" cy="18" rx="20" ry="10" transform="rotate(18 132 18)" fill="#6EA43A" />
        <ellipse cx="155" cy="48" rx="24" ry="11" transform="rotate(-12 155 48)" fill="#3E6B23" />
        <ellipse cx="195" cy="34" rx="23" ry="11" transform="rotate(28 195 34)" fill="#7EB644" />
        <ellipse cx="228" cy="58" rx="21" ry="10" transform="rotate(-20 228 58)" fill="#588D31" />
        <ellipse cx="268" cy="40" rx="24" ry="11" transform="rotate(14 268 40)" fill="#89C34A" />
        <ellipse cx="305" cy="24" rx="18" ry="9" transform="rotate(-16 305 24)" fill="#659B38" />
        <ellipse cx="342" cy="14" rx="19" ry="8" transform="rotate(22 342 14)" fill="#4C7D2A" />
      </svg>

      {/* Wooden Desk / Tabletop Surface */}
      <div
        className="absolute inset-x-0 bottom-0 h-[126px] sm:h-[146px] lg:h-[164px] border-t border-[#C48C58]/50"
        style={{
          background:
            "radial-gradient(ellipse 60% 80% at 62% 20%, rgba(255, 206, 126, 0.35) 0%, transparent 65%), linear-gradient(180deg, #9C6234 0%, #834D25 32%, #673818 74%, #4D270E 100%)",
          boxShadow: "inset 0 6px 18px rgba(255, 219, 155, 0.18)",
        }}
      >
        {/* Subtle wood grain lines */}
        <svg
          className="w-full h-full opacity-20"
          preserveAspectRatio="none"
          viewBox="0 0 1200 160"
        >
          <path d="M0 24 Q 400 18, 1200 28" stroke="#361907" strokeWidth="2" fill="none" />
          <path d="M0 58 Q 520 66, 1200 52" stroke="#361907" strokeWidth="1.5" fill="none" />
          <path d="M0 98 Q 620 90, 1200 104" stroke="#2D1405" strokeWidth="2" fill="none" />
          <path d="M0 134 Q 480 142, 1200 130" stroke="#2D1405" strokeWidth="1.5" fill="none" />
        </svg>
      </div>

      {/* Left Prop: Striped Hive Popcorn Cup (Desktop) */}
      <svg
        viewBox="0 0 120 135"
        className="hidden lg:block absolute bottom-[48px] left-[2.5%] xl:left-[4%] w-[84px] xl:w-[96px] h-auto drop-shadow-[0_14px_16px_rgba(20,8,2,0.55)]"
      >
        {/* Popcorn puffs */}
        <circle cx="38" cy="36" r="13" fill="#FDE68A" />
        <circle cx="55" cy="28" r="15" fill="#FEF3C7" />
        <circle cx="74" cy="33" r="14" fill="#FCD34D" />
        <circle cx="88" cy="42" r="11" fill="#FEF08A" />
        <circle cx="28" cy="44" r="11" fill="#FEF3C7" />
        <circle cx="62" cy="41" r="14" fill="#FDE047" />
        {/* Cup body */}
        <polygon points="22,46 98,46 86,126 34,126" fill="#FFFBEB" />
        <polygon points="36,46 49,46 45,126 36,126" fill="#DC2626" />
        <polygon points="60,46 73,46 71,126 59,126" fill="#DC2626" />
        <polygon points="84,46 96,46 86,126 78,126" fill="#DC2626" />
        <polygon points="22,46 98,46 97,52 23,52" fill="#E5DEC9" />
        {/* Tiny Hive Hexagon Mark */}
        <polygon
          points="60,74 68,79 68,89 60,94 52,89 52,79"
          fill="#1F2421"
          stroke="#F59E0B"
          strokeWidth="1.8"
        />
      </svg>

      {/* Right Prop: Stacked Books & Warm Lamp Glow (Desktop) */}
      <div className="hidden lg:block absolute bottom-[78px] right-[1.5%] xl:right-[3%] w-[108px]">
        <div
          className="absolute -top-24 -right-6 w-36 h-36 rounded-full opacity-55"
          style={{
            background:
              "radial-gradient(circle, rgba(255, 224, 138, 0.6) 0%, rgba(255, 185, 80, 0.14) 55%, transparent 75%)",
          }}
        />
        <div className="space-y-1 drop-shadow-[0_12px_14px_rgba(20,8,2,0.5)]">
          <div className="h-4 w-[82px] ml-auto rounded-l-md bg-gradient-to-r from-[#2D5A36] to-[#1E3F24] border-l-4 border-[#DCE8CE]" />
          <div className="h-4 w-[94px] ml-auto rounded-l-md bg-gradient-to-r from-[#B84C27] to-[#8C3416] border-l-4 border-[#FDE8DF]" />
          <div className="h-5 w-[104px] ml-auto rounded-l-md bg-gradient-to-r from-[#C8893A] to-[#966121] border-l-4 border-[#FAF0DE]" />
        </div>
      </div>
    </div>
  );
});
