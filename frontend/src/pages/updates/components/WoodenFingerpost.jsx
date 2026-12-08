import { useId } from "react";
import { motion } from "framer-motion";
import { Calendar, Megaphone, Newspaper, Trophy } from "lucide-react";

const SIGNPOST_ITEMS = [
  { key: "all", label: "All Updates", icon: Megaphone, tilt: -2.4 },
  { key: "announcements", label: "Announcements", icon: Newspaper, tilt: 1.8 },
  { key: "events", label: "Events", icon: Calendar, tilt: -1.6 },
  { key: "achievements", label: "Achievements", icon: Trophy, tilt: 2.2 },
];

/**
 * Individual sculpted 3D wooden directional arrow plank.
 * Uses a unique `useId()` per instance so hidden responsive variants never
 * shadow visible SVG <linearGradient> definitions.
 */
function WoodenArrowPlank({
  item,
  count,
  isActive,
  onClick,
  reducedMotion = false,
  compact = false,
}) {
  const uid = useId();
  const Icon = item.icon;
  const oakId = `woodOak-${uid}`;
  const greenId = `woodGreen-${uid}`;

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
              rotate: compact ? 0 : isActive ? item.tilt * 0.4 : item.tilt,
              x: compact ? 0 : isActive ? 6 : 0,
              scale: isActive ? 1.03 : 1,
            }
      }
      transition={{ type: "spring", stiffness: 360, damping: 24 }}
      className={`group relative w-full text-left select-none cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2B7A1F] rounded-xl ${
        compact ? "h-[48px]" : "h-[56px]"
      }`}
      style={{
        filter: isActive
          ? "drop-shadow(0 10px 14px rgba(18, 62, 16, 0.26))"
          : "drop-shadow(0 7px 11px rgba(102, 62, 18, 0.2))",
      }}
    >
      {/* Sculpted Directional Wooden Arrow Plank */}
      <svg
        viewBox="0 0 248 60"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="absolute inset-0 w-full h-full overflow-visible"
      >
        <defs>
          <linearGradient id={oakId} x1="0" y1="0" x2="0.15" y2="1">
            <stop offset="0%" stopColor="#FDE5B7" />
            <stop offset="48%" stopColor="#F0C27C" />
            <stop offset="100%" stopColor="#D49849" />
          </linearGradient>
          <linearGradient id={greenId} x1="0" y1="0" x2="0.15" y2="1">
            <stop offset="0%" stopColor="#438F36" />
            <stop offset="50%" stopColor="#286D21" />
            <stop offset="100%" stopColor="#194B14" />
          </linearGradient>
        </defs>

        {/* Bottom 3D Carved Wood Bevel Edge */}
        <path
          d="M 14,9 L 216,9 Q 222,9 226,14 L 243,31 Q 245,34 243,37 L 226,53 Q 222,57 216,57 L 14,57 Q 5,57 5,48 L 5,18 Q 5,9 14,9 Z"
          fill={isActive ? "#10330D" : "#9E6624"}
        />

        {/* Sunlit Top Wooden Face */}
        <path
          d="M 14,3 L 216,3 Q 222,3 226,8 L 243,25 Q 245,28 243,31 L 226,47 Q 222,51 216,51 L 14,51 Q 5,51 5,42 L 5,12 Q 5,3 14,3 Z"
          fill={isActive ? `url(#${greenId})` : `url(#${oakId})`}
          stroke={isActive ? "#64B356" : "#FFF2D6"}
          strokeWidth="1.2"
        />

        {/* Subtle Top Edge Rim Specular Highlight */}
        <path
          d="M 15,5 L 215,5"
          fill="none"
          stroke={isActive ? "rgba(255,255,255,0.28)" : "rgba(255,255,255,0.65)"}
          strokeWidth="1.2"
          strokeLinecap="round"
        />

        {/* Organic Wood Grain Lines */}
        <path
          d="M 24,15 Q 96,12 192,16 M 20,28 Q 120,32 214,27 M 28,40 Q 114,37 204,41"
          fill="none"
          stroke={isActive ? "rgba(255,255,255,0.14)" : "rgba(138,80,22,0.16)"}
          strokeWidth="1.3"
          strokeLinecap="round"
        />

        {/* Small Recessed Brass Nail Rivets */}
        <circle
          cx="16"
          cy="15"
          r="2"
          fill={isActive ? "#8BD47B" : "#B07530"}
          opacity="0.75"
        />
        <circle
          cx="16"
          cy="39"
          r="2"
          fill={isActive ? "#8BD47B" : "#B07530"}
          opacity="0.75"
        />
      </svg>

      {/* Crisp Plank Content (Icon + Full Label + Live Count) */}
      <div
        className={`relative z-10 h-full flex items-center justify-between gap-1 ${
          compact ? "pl-3 pr-4 pb-1" : "pl-4 pr-6 pb-1.5"
        }`}
      >
        <div className="flex items-center gap-2 min-w-0">
          <Icon
            className={`shrink-0 ${
              compact ? "w-3.5 h-3.5" : "w-4 h-4"
            } ${
              isActive
                ? "text-white drop-shadow-[0_1px_1px_rgba(0,0,0,0.3)]"
                : "text-[#3A2009]"
            }`}
            strokeWidth={2.2}
          />
          <span
            className={`whitespace-nowrap font-extrabold tracking-tight ${
              compact ? "text-[10.5px] sm:text-[12px]" : "text-[13px]"
            } ${
              isActive
                ? "text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.3)]"
                : "text-[#2A1606]"
            }`}
          >
            {item.label}
          </span>
        </div>

        <span
          className={`shrink-0 px-1.5 py-0.5 rounded-full text-[9.5px] font-black tabular-nums ${
            isActive
              ? "bg-white/22 text-white"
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
  const uid = useId();

  if (variant === "compact") {
    return (
      <div className="relative rounded-2xl bg-white/70 backdrop-blur-xs border border-[#DCE5D1] p-2.5 shadow-xs">
        <div className="flex items-center justify-between gap-2 mb-2 px-1">
          <span className="text-[10px] font-extrabold uppercase tracking-[0.12em] text-[#4C624F]">
            Wooden Signpost
          </span>
          <span className="text-[10px] font-bold text-[#2B7A1F]">
            Tap a plank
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
      className="relative w-full max-w-[244px] mx-auto pt-4 pb-2 select-none"
    >
      {/* Back Vertical Timber Post + Top Cap + Base River Stones & Grass */}
      <svg
        viewBox="0 0 244 396"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 w-full h-full overflow-visible z-0"
      >
        <defs>
          <linearGradient id={`timberPost-${uid}`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#DF9E60" />
            <stop offset="30%" stopColor="#BD783C" />
            <stop offset="72%" stopColor="#8F5321" />
            <stop offset="100%" stopColor="#623412" />
          </linearGradient>
          <linearGradient id={`vineLeafHi-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#99EB5E" />
            <stop offset="100%" stopColor="#358B22" />
          </linearGradient>
          <linearGradient id={`vineLeafDp-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#5BB836" />
            <stop offset="100%" stopColor="#1D5A16" />
          </linearGradient>
          <radialGradient id={`stoneL-${uid}`} cx="38%" cy="32%" r="70%">
            <stop offset="0%" stopColor="#DFD8CB" />
            <stop offset="65%" stopColor="#A59D90" />
            <stop offset="100%" stopColor="#726B61" />
          </radialGradient>
          <radialGradient id={`stoneR-${uid}`} cx="38%" cy="32%" r="70%">
            <stop offset="0%" stopColor="#E6DFD2" />
            <stop offset="65%" stopColor="#B2AA9D" />
            <stop offset="100%" stopColor="#7D766A" />
          </radialGradient>
          <filter id={`postDrop-${uid}`} x="-20%" y="-10%" width="145%" height="125%">
            <feDropShadow dx="2" dy="8" stdDeviation="5" floodColor="#4E3114" floodOpacity="0.22" />
          </filter>
        </defs>

        {/* Ground Shadow */}
        <ellipse cx="120" cy="378" rx="68" ry="9" fill="rgba(56, 72, 34, 0.2)" />

        <g filter={`url(#postDrop-${uid})`}>
          {/* Back Grass Tufts */}
          <path d="M74 376 C66 350, 56 332, 46 328 C58 342, 64 358, 66 376 Z" fill="#469628" />
          <path d="M84 376 C78 344, 72 318, 62 308 C74 326, 78 352, 78 376 Z" fill="#63BD3C" />
          <path d="M156 376 C162 346, 170 324, 182 316 C170 336, 164 356, 162 376 Z" fill="#5CB537" />
          <path d="M168 376 C176 354, 186 338, 196 334 C184 348, 176 362, 174 376 Z" fill="#3B8421" />

          {/* Main Vertical Wooden Post (centered at x=120) */}
          <rect
            x="102"
            y="10"
            width="36"
            height="358"
            rx="12"
            fill={`url(#timberPost-${uid})`}
          />
          {/* Rounded Post Top Cap & Grain Ring */}
          <ellipse cx="120" cy="14" rx="18" ry="6.5" fill="#E8AA6D" stroke="#8C5121" strokeWidth="1" />
          <ellipse cx="120" cy="14" rx="10" ry="3.2" fill="none" stroke="#9C5D29" strokeWidth="0.9" opacity="0.65" />

          {/* Timber Bark Grooves */}
          <path
            d="M110 38 L110 354 M118 68 L118 346 M128 32 L128 356"
            stroke="rgba(72, 36, 8, 0.24)"
            strokeWidth="1.5"
            strokeLinecap="round"
          />

          {/* Top Botanical Crown Leaves Framing Post Cap */}
          <path d="M102 24 C84 18, 76 32, 94 38 C102 34, 105 28, 102 24 Z" fill={`url(#vineLeafHi-${uid})`} />
          <path d="M136 22 C154 14, 162 28, 144 34 C136 30, 134 26, 136 22 Z" fill={`url(#vineLeafDp-${uid})`} />

          {/* River Stones & Front Grass */}
          <path
            d="M74 376 C72 360, 86 350, 104 354 C116 357, 122 366, 120 376 Z"
            fill={`url(#stoneL-${uid})`}
          />
          <path
            d="M118 376 C118 362, 132 352, 150 354 C164 356, 170 366, 166 376 Z"
            fill={`url(#stoneR-${uid})`}
          />
          <path d="M66 376 C60 362, 54 354, 48 352 C58 360, 62 368, 62 376 Z" fill="#7DE04E" />
          <path d="M172 376 C178 362, 184 354, 190 352 C180 360, 176 368, 176 376 Z" fill="#7DE04E" />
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

      {/* Foreground Coiling Vine & Leaves Wrapping Cleanly Around Post & Left Edges */}
      <svg
        viewBox="0 0 244 396"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 w-full h-full overflow-visible z-20"
      >
        <defs>
          <linearGradient id={`fgLeafHi-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#99EB5E" />
            <stop offset="100%" stopColor="#358B22" />
          </linearGradient>
          <linearGradient id={`fgLeafDp-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#5BB836" />
            <stop offset="100%" stopColor="#1D5A16" />
          </linearGradient>
        </defs>
        {/* Coiling vine weaving along left edge & down into stones */}
        <path
          d="M 103,350 C 80,322 4,306 8,270 C 12,240 16,222 8,188 C 2,162 12,118 8,82 C 4,48 76,34 108,24"
          fill="none"
          stroke="#3E8F24"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        {/* Crisp foreground leaves hugging left plank edges & bottom post */}
        <path d="M 16,58 C 0,52 -2,68 12,73 C 20,69 21,62 16,58 Z" fill={`url(#fgLeafHi-${uid})`} />
        <path d="M 10,124 C -6,118 -8,134 6,139 C 14,135 16,128 10,124 Z" fill={`url(#fgLeafDp-${uid})`} />
        <path d="M 12,202 C -4,198 -6,214 8,218 C 16,214 17,207 12,202 Z" fill={`url(#fgLeafHi-${uid})`} />
        <path d="M 16,276 C 0,274 -2,290 12,293 C 20,289 21,281 16,276 Z" fill={`url(#fgLeafDp-${uid})`} />
        <path d="M 96,332 C 76,326 70,342 88,348 C 96,344 100,336 96,332 Z" fill={`url(#fgLeafHi-${uid})`} />
        <path d="M 142,326 C 160,320 164,336 146,342 C 138,338 138,330 142,326 Z" fill={`url(#fgLeafDp-${uid})`} />
      </svg>
    </nav>
  );
}
