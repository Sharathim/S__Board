import { useId } from "react";
import { motion } from "framer-motion";
import { Calendar, Megaphone, Newspaper, Trophy } from "lucide-react";

const SIGNPOST_ITEMS = [
  { key: "all", label: "All Updates", icon: Megaphone, tilt: -2.2 },
  { key: "announcements", label: "Announcements", icon: Newspaper, tilt: 1.6 },
  { key: "events", label: "Events", icon: Calendar, tilt: -1.5 },
  { key: "achievements", label: "Achievements", icon: Trophy, tilt: 2.0 },
];

/**
 * Individual sculpted 3D wooden directional arrow plank.
 * Uses unique `useId()` per instance so hidden responsive variants never
 * collide with visible desktop SVG gradient definitions.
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
              rotate: compact ? 0 : isActive ? item.tilt * 0.35 : item.tilt,
              x: compact ? 0 : isActive ? 5 : 0,
              scale: isActive ? 1.03 : 1,
            }
      }
      transition={{ type: "spring", stiffness: 360, damping: 24 }}
      className={`group relative w-full text-left select-none cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2B7A1F] rounded-xl ${
        compact ? "h-[48px]" : "h-[54px]"
      }`}
      style={{
        filter: isActive
          ? "drop-shadow(0 10px 15px rgba(18, 62, 16, 0.28))"
          : "drop-shadow(0 8px 12px rgba(96, 58, 18, 0.22))",
      }}
    >
      {/* Sculpted Directional Wooden Arrow Plank */}
      <svg
        viewBox="0 0 248 58"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="absolute inset-0 w-full h-full overflow-visible"
      >
        <defs>
          <linearGradient id={oakId} x1="0" y1="0" x2="0.12" y2="1">
            <stop offset="0%" stopColor="#FEEBC3" />
            <stop offset="45%" stopColor="#F0C27C" />
            <stop offset="100%" stopColor="#D39747" />
          </linearGradient>
          <linearGradient id={greenId} x1="0" y1="0" x2="0.12" y2="1">
            <stop offset="0%" stopColor="#459538" />
            <stop offset="50%" stopColor="#276C20" />
            <stop offset="100%" stopColor="#164612" />
          </linearGradient>
        </defs>

        {/* Bottom 3D Carved Timber Thickness Lip */}
        <path
          d="M 14,9 L 214,9 Q 220,9 224,14 L 241,29 Q 244,32 241,35 L 224,50 Q 220,54 214,54 L 14,54 Q 6,54 6,46 L 6,17 Q 6,9 14,9 Z"
          fill={isActive ? "#0E2E0B" : "#996121"}
        />

        {/* Sunlit Top Wooden Face */}
        <path
          d="M 14,3 L 214,3 Q 220,3 224,8 L 241,23 Q 244,26 241,29 L 224,44 Q 220,48 214,48 L 14,48 Q 6,48 6,40 L 6,11 Q 6,3 14,3 Z"
          fill={isActive ? `url(#${greenId})` : `url(#${oakId})`}
          stroke={isActive ? "#6BB95D" : "#FFF4DC"}
          strokeWidth="1.2"
        />

        {/* Subtle Inner Top Rim Bevel Highlight */}
        <path
          d="M 16,5.5 L 212,5.5"
          fill="none"
          stroke={isActive ? "rgba(255,255,255,0.28)" : "rgba(255,255,255,0.68)"}
          strokeWidth="1.2"
          strokeLinecap="round"
        />

        {/* Organic Wood Grain & Subtle Knot Curve */}
        <path
          d="M 20,14 Q 88,11 190,15 M 16,26 Q 112,30 212,25 M 24,38 Q 106,35 198,39"
          fill="none"
          stroke={isActive ? "rgba(255,255,255,0.14)" : "rgba(136,78,20,0.15)"}
          strokeWidth="1.25"
          strokeLinecap="round"
        />
      </svg>

      {/* Crisp Plank Content (Icon + Full Label + Balanced Count Pill) */}
      <div
        className={`relative z-10 h-full flex items-center justify-between gap-1.5 ${
          compact ? "pl-3 pr-4 pb-1" : "pl-4 pr-6 pb-1"
        }`}
      >
        <div className="flex items-center gap-2 min-w-0">
          <Icon
            className={`shrink-0 ${
              compact ? "w-3.5 h-3.5" : "w-4 h-4"
            } ${
              isActive
                ? "text-white drop-shadow-[0_1px_1px_rgba(0,0,0,0.28)]"
                : "text-[#3D2209]"
            }`}
            strokeWidth={2.2}
          />
          <span
            className={`whitespace-nowrap font-extrabold tracking-tight ${
              compact ? "text-[10.5px] sm:text-[12px]" : "text-[13px]"
            } ${
              isActive
                ? "text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.28)]"
                : "text-[#2B1706]"
            }`}
          >
            {item.label}
          </span>
        </div>

        <span
          className={`shrink-0 min-w-[20px] h-[20px] px-1.5 rounded-full flex items-center justify-center text-[10px] font-black tabular-nums ${
            isActive
              ? "bg-white/22 text-white border border-white/20"
              : "bg-[#6E3E11]/12 text-[#3D2209] border border-[#8E531F]/15"
          }`}
        >
          {count}
        </span>
      </div>
    </motion.button>
  );
}

/**
 * Interactive 3D Wooden Fingerpost Signpost with natural timber post,
 * tight post-coiling botanical vines with veined leaves, river stones,
 * and lush grass tufts. Selecting any plank updates the board.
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
      <div className="relative rounded-2xl bg-white/75 backdrop-blur-xs border border-[#DCE5D1] p-2.5 shadow-xs">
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
      {/* Back Layer: Vertical Timber Post, Tightly Coiled Vines, Leaves, River Stones & Grass */}
      <svg
        viewBox="0 0 244 396"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 w-full h-full overflow-visible z-0"
      >
        <defs>
          <linearGradient id={`timberPost-${uid}`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#E4A366" />
            <stop offset="28%" stopColor="#C17B3D" />
            <stop offset="72%" stopColor="#905220" />
            <stop offset="100%" stopColor="#5F3210" />
          </linearGradient>
          <linearGradient id={`vineLeafHi-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#A6F068" />
            <stop offset="55%" stopColor="#5BBF37" />
            <stop offset="100%" stopColor="#2D7E1D" />
          </linearGradient>
          <linearGradient id={`vineLeafDp-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#65C43E" />
            <stop offset="100%" stopColor="#1D5A16" />
          </linearGradient>
          <radialGradient id={`stoneL-${uid}`} cx="36%" cy="30%" r="72%">
            <stop offset="0%" stopColor="#E9E2D6" />
            <stop offset="60%" stopColor="#ABA396" />
            <stop offset="100%" stopColor="#726B61" />
          </radialGradient>
          <radialGradient id={`stoneR-${uid}`} cx="36%" cy="30%" r="72%">
            <stop offset="0%" stopColor="#EFE9DD" />
            <stop offset="60%" stopColor="#B8B0A3" />
            <stop offset="100%" stopColor="#7E776B" />
          </radialGradient>
          <filter id={`postDrop-${uid}`} x="-20%" y="-10%" width="145%" height="125%">
            <feDropShadow dx="1" dy="8" stdDeviation="4.5" floodColor="#4E3114" floodOpacity="0.2" />
          </filter>
        </defs>

        {/* Ground Contact Shadow */}
        <ellipse cx="122" cy="378" rx="74" ry="9" fill="rgba(56, 72, 34, 0.18)" />

        <g filter={`url(#postDrop-${uid})`}>
          {/* Back Lush Grass Tufts */}
          <path d="M 70,376 C 62,346 50,326 38,320 C 52,334 60,354 62,376 Z" fill="#469628" />
          <path d="M 80,376 C 74,340 66,312 56,300 C 69,320 74,348 74,376 Z" fill="#68C43F" />
          <path d="M 92,376 C 88,350 85,332 78,322 C 86,340 88,358 88,376 Z" fill="#3B8421" />
          <path d="M 154,376 C 160,344 169,318 182,308 C 170,330 163,352 161,376 Z" fill="#62BD3C" />
          <path d="M 168,376 C 176,350 186,332 198,326 C 185,342 177,358 175,376 Z" fill="#3D8722" />

          {/* Main Vertical Timber Post (centered at x=122) */}
          <rect
            x="103"
            y="10"
            width="38"
            height="358"
            rx="13"
            fill={`url(#timberPost-${uid})`}
          />
          {/* Top Chamfered Cap & Concentric Growth Rings */}
          <ellipse cx="122" cy="14" rx="19" ry="6.8" fill="#ECB074" stroke="#8C5121" strokeWidth="1" />
          <ellipse cx="122" cy="14" rx="11" ry="3.4" fill="none" stroke="#9C5D29" strokeWidth="0.9" opacity="0.65" />
          <ellipse cx="122" cy="14" rx="5" ry="1.6" fill="none" stroke="#9C5D29" strokeWidth="0.8" opacity="0.55" />

          {/* Vertical Timber Grain */}
          <path
            d="M 111,36 Q 113,180 110,354 M 120,66 Q 118,210 121,346 M 131,32 Q 129,190 132,356"
            fill="none"
            stroke="rgba(72, 36, 8, 0.24)"
            strokeWidth="1.4"
            strokeLinecap="round"
          />

          {/* Tightly Coiled Vine Wrapping Directly Around the Post Cylinder */}
          <path
            d="M 103,332 C 122,318 141,302 141,286 C 141,270 103,254 103,234 C 103,214 141,196 141,176 C 141,156 103,140 103,118 C 103,96 141,78 141,58 C 141,42 124,30 105,24"
            fill="none"
            stroke="#3B8B22"
            strokeWidth="3.2"
            strokeLinecap="round"
          />

          {/* Top Post Crown Leaves */}
          <g>
            <path d="M 103,24 C 82,16 74,34 94,40 C 103,35 106,28 103,24 Z" fill={`url(#vineLeafHi-${uid})`} />
            <path d="M 96,26 C 85,12 72,18 82,30 C 89,33 95,30 96,26 Z" fill={`url(#vineLeafDp-${uid})`} />
            <path d="M 80,31 Q 90,30 100,27" stroke="rgba(255,255,255,0.45)" strokeWidth="0.9" fill="none" strokeLinecap="round" />
          </g>
          <g>
            <path d="M 140,26 C 160,18 168,36 148,41 C 139,37 137,30 140,26 Z" fill={`url(#vineLeafHi-${uid})`} />
            <path d="M 145,29 Q 154,28 160,26" stroke="rgba(255,255,255,0.4)" strokeWidth="0.9" fill="none" strokeLinecap="round" />
          </g>

          {/* Mid-Post Leaves Sprouting Out Between Plank Gaps */}
          {/* Between Plank 1 & 2 (left) */}
          <path d="M 102,108 C 82,102 78,118 95,123 C 103,119 105,112 102,108 Z" fill={`url(#vineLeafHi-${uid})`} />
          {/* Between Plank 2 & 3 (right) */}
          <path d="M 141,176 C 161,168 165,184 148,190 C 140,186 138,180 141,176 Z" fill={`url(#vineLeafDp-${uid})`} />
          {/* Between Plank 3 & 4 (left) */}
          <path d="M 102,244 C 82,238 78,254 95,259 C 103,255 105,248 102,244 Z" fill={`url(#vineLeafHi-${uid})`} />

          {/* Lower Post Leaves Above Stones */}
          <g>
            <path d="M 103,328 C 82,320 74,338 94,344 C 103,340 106,332 103,328 Z" fill={`url(#vineLeafHi-${uid})`} />
            <path d="M 82,334 Q 92,334 100,331" stroke="rgba(255,255,255,0.4)" strokeWidth="0.9" fill="none" strokeLinecap="round" />
          </g>
          <g>
            <path d="M 141,316 C 162,308 168,326 149,332 C 140,328 138,320 141,316 Z" fill={`url(#vineLeafDp-${uid})`} />
          </g>

          {/* Sculpted Smooth 3D River Stones & Front Grass Blades */}
          <path
            d="M 74,376 C 72,359 87,348 106,352 C 118,355 124,365 122,376 Z"
            fill={`url(#stoneL-${uid})`}
          />
          <path
            d="M 119,376 C 119,361 134,350 153,352 C 167,354 173,365 169,376 Z"
            fill={`url(#stoneR-${uid})`}
          />
          {/* Small foreground accent pebble */}
          <path
            d="M 103,376 C 103,368 112,363 121,365 C 127,366 130,371 128,376 Z"
            fill="#9B9488"
          />
          <path d="M 65,376 C 59,360 53,352 46,350 C 57,358 61,367 61,376 Z" fill="#7DE04E" />
          <path d="M 176,376 C 182,360 188,352 195,350 C 184,358 180,367 180,376 Z" fill="#7DE04E" />
        </g>
      </svg>

      {/* 4 Stacked Interactive Directional Arrow Planks */}
      <div className="relative z-10 flex flex-col gap-3.5 pt-9 pb-16">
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
