import { motion } from "framer-motion";
import { Calendar, Megaphone, Newspaper, Trophy } from "lucide-react";

const SIGNPOST_ITEMS = [
  { key: "all", label: "All Updates", icon: Megaphone, tilt: -3.2 },
  { key: "announcements", label: "Announcements", icon: Newspaper, tilt: 2.1 },
  { key: "events", label: "Events", icon: Calendar, tilt: -1.8 },
  { key: "achievements", label: "Achievements", icon: Trophy, tilt: 2.8 },
];

/**
 * Individual sculpted 3D wooden directional arrow plank with wood grain texture,
 * 3D bottom bevel thickness, brass mount studs, and active green / idle oak switch.
 */
function WoodenArrowPlank({
  item,
  count,
  isActive,
  onClick,
  reducedMotion = false,
  compact = false,
}) {
  const Icon = item.icon;

  return (
    <motion.button
      type="button"
      onClick={onClick}
      aria-pressed={isActive}
      whileHover={reducedMotion ? undefined : { x: compact ? 0 : 6, scale: 1.025 }}
      whileTap={reducedMotion ? undefined : { scale: 0.97 }}
      animate={
        reducedMotion
          ? undefined
          : {
              rotate: compact ? 0 : isActive ? item.tilt * 0.45 : item.tilt,
              x: compact ? 0 : isActive ? 5 : 0,
              scale: isActive ? 1.03 : 1,
            }
      }
      transition={{ type: "spring", stiffness: 360, damping: 24 }}
      className={`group relative w-full text-left select-none cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2B7A1F] rounded-xl ${
        compact ? "min-h-[48px]" : "h-[58px]"
      }`}
      style={{
        filter: isActive
          ? "drop-shadow(0 10px 14px rgba(18, 62, 16, 0.28))"
          : "drop-shadow(0 7px 11px rgba(95, 58, 16, 0.22))",
      }}
    >
      {/* Sculpted Directional Wooden Arrow Plank SVG Background */}
      <svg
        viewBox="0 0 240 62"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="absolute inset-0 w-full h-full overflow-visible"
      >
        <defs>
          <linearGradient id={`woodOak-${item.key}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FBE1B2" />
            <stop offset="52%" stopColor="#E9B873" />
            <stop offset="100%" stopColor="#CD9249" />
          </linearGradient>
          <linearGradient id={`woodGreen-${item.key}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3D8732" />
            <stop offset="52%" stopColor="#23641F" />
            <stop offset="100%" stopColor="#164613" />
          </linearGradient>
        </defs>

        {/* Bottom 3D Carved Wood Extrusion Lip */}
        <path
          d="M 14,10 L 210,10 Q 216,10 220,15 L 236,34 Q 238,36 236,39 L 220,56 Q 216,60 210,60 L 14,60 Q 6,60 6,52 L 6,18 Q 6,10 14,10 Z"
          fill={isActive ? "#0D300B" : "#9E6627"}
        />

        {/* Top Sunlit Plank Face */}
        <path
          d="M 14,4 L 210,4 Q 216,4 220,9 L 236,28 Q 238,31 236,34 L 220,51 Q 216,54 210,54 L 14,54 Q 6,54 6,46 L 6,12 Q 6,4 14,4 Z"
          fill={
            isActive
              ? `url(#woodGreen-${item.key})`
              : `url(#woodOak-${item.key})`
          }
          stroke={isActive ? "#58A64A" : "#FFF1D4"}
          strokeWidth="1"
        />

        {/* Subtle Organic Wood Grain Lines */}
        <path
          d="M 22,16 Q 90,13 185,17 M 18,30 Q 115,34 205,29 M 26,43 Q 110,40 198,44"
          fill="none"
          stroke={isActive ? "rgba(255,255,255,0.12)" : "rgba(130,76,22,0.16)"}
          strokeWidth="1.2"
          strokeLinecap="round"
        />

        {/* Recessed Nail Rivets near Post Mount */}
        <circle
          cx="18"
          cy="17"
          r="2.1"
          fill={isActive ? "#72B862" : "#A66C2C"}
          opacity="0.7"
        />
        <circle
          cx="18"
          cy="41"
          r="2.1"
          fill={isActive ? "#72B862" : "#A66C2C"}
          opacity="0.7"
        />
      </svg>

      {/* Crisp Plank Content (Icon + Label + Live Count) */}
      <div
        className={`relative z-10 h-full flex items-center justify-between gap-1 ${
          compact ? "pl-2.5 pr-3.5 py-1.5" : "pl-4 pr-6 pb-1"
        }`}
      >
        <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
          <Icon
            className={`shrink-0 ${
              compact ? "w-3 h-3 sm:w-3.5 sm:h-3.5" : "w-4 h-4"
            } ${
              isActive
                ? "text-white drop-shadow-[0_1px_1px_rgba(0,0,0,0.3)]"
                : "text-[#3B210B]"
            }`}
            strokeWidth={2.2}
          />
          <span
            className={`whitespace-nowrap font-extrabold tracking-tight ${
              compact ? "text-[10.5px] sm:text-[12px]" : "text-[13px]"
            } ${
              isActive
                ? "text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.35)]"
                : "text-[#2A1707]"
            }`}
          >
            {item.label}
          </span>
        </div>

        <span
          className={`shrink-0 px-1.5 py-0.5 rounded-full text-[9px] sm:text-[9.5px] font-black tabular-nums ${
            isActive
              ? "bg-white/20 text-white"
              : "bg-[#6E3E11]/12 text-[#3D2209]"
          }`}
        >
          {count}
        </span>
      </div>
    </motion.button>
  );
}

/**
 * Interactive 3D Wooden Fingerpost Signpost with coiling botanical vines,
 * grass tufts, and river stones — selecting any wooden plank updates the board.
 */
export default function WoodenFingerpost({
  activeCategory,
  onSelectCategory,
  counts = { all: 0, announcements: 0, events: 0, achievements: 0 },
  reducedMotion = false,
  variant = "desktop", // "desktop" | "compact"
}) {
  if (variant === "compact") {
    return (
      <div className="relative rounded-2xl bg-white/65 backdrop-blur-xs border border-[#DCE5D1] p-2.5 shadow-xs">
        <div className="flex items-center justify-between gap-2 mb-2 px-1">
          <span className="text-[10px] font-extrabold uppercase tracking-[0.12em] text-[#4C624F]">
            Wooden Signpost
          </span>
          <span className="text-[10px] font-bold text-[#2B7A1F]">
            Tap to switch board
          </span>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {SIGNPOST_ITEMS.map((item) => (
            <WoodenArrowPlank
              key={item.key}
              item={item}
              count={counts[item.key] ?? 0}
              isActive={activeCategory === item.key}
              onClick={() => onSelectCategory(item.key)}
              reducedMotion={reducedMotion}
              compact
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <nav
      aria-label="Update category wooden signpost"
      className="relative w-full max-w-[238px] mx-auto pt-2 pb-3 select-none"
    >
      {/* Vertical 3D Carved Timber Post + Coiling Botanical Vines + River Stones */}
      <svg
        viewBox="0 0 180 390"
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 -translate-x-1/2 top-0 w-[166px] h-[396px] overflow-visible z-0"
      >
        <defs>
          <linearGradient id="timberPostGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#D79455" />
            <stop offset="28%" stopColor="#BA7539" />
            <stop offset="72%" stopColor="#8E5221" />
            <stop offset="100%" stopColor="#633512" />
          </linearGradient>
          <linearGradient id="vineLeafBright" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#99EB5E" />
            <stop offset="100%" stopColor="#358B22" />
          </linearGradient>
          <linearGradient id="vineLeafDark" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#5BB836" />
            <stop offset="100%" stopColor="#1D5A16" />
          </linearGradient>
          <radialGradient id="stoneLeft" cx="38%" cy="32%" r="70%">
            <stop offset="0%" stopColor="#D6CFC2" />
            <stop offset="65%" stopColor="#9E9689" />
            <stop offset="100%" stopColor="#6D665C" />
          </radialGradient>
          <radialGradient id="stoneRight" cx="38%" cy="32%" r="70%">
            <stop offset="0%" stopColor="#DFD7CA" />
            <stop offset="65%" stopColor="#ABA396" />
            <stop offset="100%" stopColor="#777064" />
          </radialGradient>
          <filter id="postDrop" x="-25%" y="-10%" width="150%" height="125%">
            <feDropShadow dx="2" dy="8" stdDeviation="5" floodColor="#4E3114" floodOpacity="0.24" />
          </filter>
        </defs>

        {/* Ground Shadow beneath Stones & Post */}
        <ellipse cx="90" cy="368" rx="68" ry="9" fill="rgba(56, 72, 34, 0.22)" />

        <g filter="url(#postDrop)">
          {/* Back Grass Tufts */}
          <path d="M44 366 C36 340, 26 322, 16 318 C28 332, 34 348, 36 366 Z" fill="#469628" />
          <path d="M54 366 C48 334, 42 308, 32 298 C44 316, 48 342, 48 366 Z" fill="#63BD3C" />
          <path d="M126 366 C132 336, 140 314, 152 306 C140 326, 134 346, 132 366 Z" fill="#5CB537" />
          <path d="M138 366 C146 344, 156 328, 166 324 C154 338, 146 352, 144 366 Z" fill="#3B8421" />

          {/* Main Vertical Wooden Post */}
          <rect
            x="72"
            y="14"
            width="36"
            height="346"
            rx="12"
            fill="url(#timberPostGrad)"
          />
          {/* Rounded Post Top Cap & Grain Ring */}
          <ellipse cx="90" cy="18" rx="18" ry="6.5" fill="#E3A569" stroke="#8C5121" strokeWidth="1" />
          <ellipse cx="90" cy="18" rx="10" ry="3.2" fill="none" stroke="#9C5D29" strokeWidth="0.9" opacity="0.65" />

          {/* Vertical Timber Bark Grooves */}
          <path
            d="M80 42 L80 344 M88 70 L88 336 M97 34 L97 348"
            stroke="rgba(72, 36, 8, 0.26)"
            strokeWidth="1.5"
            strokeLinecap="round"
          />

          {/* Coiling Organic Vine Stem */}
          <path
            d="M 74,344 C 52,312 114,274 72,226 C 48,198 118,154 74,106 C 54,84 108,54 88,24"
            fill="none"
            stroke="#368022"
            strokeWidth="3.6"
            strokeLinecap="round"
          />

          {/* Lush Botanical Leaves Along the Post */}
          <path d="M68 46 C48 40, 42 56, 58 62 C66 58, 70 50, 68 46 Z" fill="url(#vineLeafBright)" />
          <path d="M108 58 C126 50, 132 66, 114 72 C106 68, 104 62, 108 58 Z" fill="url(#vineLeafDark)" />
          <path d="M66 96 C44 92, 42 110, 60 114 C68 108, 70 100, 66 96 Z" fill="url(#vineLeafDark)" />
          <path d="M110 132 C128 124, 132 140, 114 146 C106 142, 106 136, 110 132 Z" fill="url(#vineLeafBright)" />
          <path d="M66 196 C46 190, 42 208, 60 212 C68 206, 70 200, 66 196 Z" fill="url(#vineLeafBright)" />
          <path d="M112 248 C130 242, 134 258, 116 264 C108 260, 108 252, 112 248 Z" fill="url(#vineLeafDark)" />
          <path d="M66 296 C46 292, 42 308, 60 314 C68 308, 70 300, 66 296 Z" fill="url(#vineLeafBright)" />

          {/* Smooth 3D River Stones at Foot of Post */}
          <path
            d="M44 366 C42 350, 56 340, 74 344 C86 347, 92 356, 90 366 Z"
            fill="url(#stoneLeft)"
          />
          <path
            d="M88 366 C88 352, 102 342, 120 344 C134 346, 140 356, 136 366 Z"
            fill="url(#stoneRight)"
          />
          {/* Front Crisp Grass Sprigs */}
          <path d="M36 366 C30 352, 24 344, 18 342 C28 350, 32 358, 32 366 Z" fill="#7DE04E" />
          <path d="M142 366 C148 352, 154 344, 160 342 C150 350, 146 358, 146 366 Z" fill="#7DE04E" />
        </g>
      </svg>

      {/* 4 Stacked Interactive Directional Arrow Planks */}
      <div className="relative z-10 flex flex-col gap-3.5 pt-8 pb-16">
        {SIGNPOST_ITEMS.map((item) => (
          <WoodenArrowPlank
            key={item.key}
            item={item}
            count={counts[item.key] ?? 0}
            isActive={activeCategory === item.key}
            onClick={() => onSelectCategory(item.key)}
            reducedMotion={reducedMotion}
          />
        ))}
      </div>
    </nav>
  );
}
