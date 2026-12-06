import { BookOpen, GraduationCap, Lock, Users } from "lucide-react";
import { useState, useRef, useEffect } from "react";

/**
 * Upgraded botanical potted plant SVG with layered leaf veins, cast shadows,
 * and studio-lit ceramic pot.
 */
function PottedPlant({ variant = "tall", className = "" }) {
  if (variant === "planter") {
    return (
      <div className={`relative select-none pointer-events-none shrink-0 ${className}`} aria-hidden="true">
        <svg viewBox="0 0 130 82" className="w-full h-full overflow-visible">
          <defs>
            <linearGradient id="planterBody" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="55%" stopColor="#F3EFE6" />
              <stop offset="100%" stopColor="#DCD5C7" />
            </linearGradient>
            <linearGradient id="planterLip" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="100%" stopColor="#E6E0D3" />
            </linearGradient>
            <linearGradient id="plLeafBright" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#92D16B" />
              <stop offset="55%" stopColor="#5CA241" />
              <stop offset="100%" stopColor="#356D25" />
            </linearGradient>
            <linearGradient id="plLeafMid" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#72B652" />
              <stop offset="100%" stopColor="#2B5D20" />
            </linearGradient>
            <linearGradient id="plLeafDeep" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#4F913A" />
              <stop offset="100%" stopColor="#214A18" />
            </linearGradient>
            <filter id="plShadow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="4" stdDeviation="3.5" floodColor="#182C1C" floodOpacity="0.14" />
            </filter>
          </defs>
          {/* Ground ambient shadow */}
          <ellipse cx="65" cy="79" rx="52" ry="4" fill="rgba(22,38,25,0.18)" />
          <g filter="url(#plShadow)">
            {/* Back dark foliage */}
            <path d="M44 50 C34 26, 20 14, 10 17 C16 32, 29 43, 44 50 Z" fill="url(#plLeafDeep)" />
            <path d="M86 50 C96 26, 110 14, 120 17 C114 32, 101 43, 86 50 Z" fill="url(#plLeafDeep)" />
            <path d="M65 48 C56 18, 60 4, 65 2 C72 14, 72 30, 67 48 Z" fill="url(#plLeafDeep)" />
            {/* Mid layer leaves */}
            <path d="M52 50 C41 24, 30 12, 22 10 C25 26, 37 40, 50 50 Z" fill="url(#plLeafMid)" />
            <path d="M78 50 C89 24, 100 12, 108 10 C105 26, 93 40, 80 50 Z" fill="url(#plLeafMid)" />
            <path d="M36 51 C24 34, 8 28, 3 36 C12 45, 25 49, 36 51 Z" fill="url(#plLeafBright)" />
            <path d="M94 51 C106 34, 122 28, 127 36 C118 45, 105 49, 94 51 Z" fill="url(#plLeafBright)" />
            {/* Foreground bright broad leaves + veins */}
            <path d="M59 50 C48 28, 44 12, 50 6 C59 15, 62 32, 61 50 Z" fill="url(#plLeafBright)" />
            <path d="M71 50 C82 28, 86 12, 80 6 C71 15, 68 32, 69 50 Z" fill="url(#plLeafBright)" />
            <path d="M48 51 C36 37, 22 36, 17 44 C26 50, 38 51, 48 51 Z" fill="#82C65E" />
            <path d="M82 51 C94 37, 108 36, 113 44 C104 50, 92 51, 82 51 Z" fill="#82C65E" />
            {/* Leaf midribs */}
            <path d="M50 8 Q56 28 60 49 M80 8 Q74 28 70 49 M19 43 Q33 44 47 50 M111 43 Q97 44 83 50" stroke="rgba(235,252,220,0.45)" strokeWidth="0.9" fill="none" />
            {/* Soil rim */}
            <ellipse cx="65" cy="49" rx="44" ry="3.5" fill="#4D3D30" />
            {/* Modern trough planter */}
            <rect x="17" y="48" width="96" height="30" rx="6" fill="url(#planterBody)" stroke="#D5CEC0" strokeWidth="0.9" />
            <rect x="14" y="46" width="102" height="6" rx="3" fill="url(#planterLip)" stroke="#DFD9CC" strokeWidth="0.7" />
            {/* Subtle specular rim highlight */}
            <line x1="20" y1="47.5" x2="110" y2="47.5" stroke="#FFFFFF" strokeWidth="1" opacity="0.8" />
          </g>
        </svg>
      </div>
    );
  }

  const uid = variant;
  return (
    <div className={`relative select-none pointer-events-none shrink-0 ${className}`} aria-hidden="true">
      <svg viewBox="0 0 96 138" className="w-full h-full overflow-visible">
        <defs>
          <linearGradient id={`potStudio-${uid}`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="45%" stopColor="#F6F3EC" />
            <stop offset="82%" stopColor="#E4DDD0" />
            <stop offset="100%" stopColor="#D3CBBD" />
          </linearGradient>
          <linearGradient id={`leafHi-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#94D36C" />
            <stop offset="55%" stopColor="#5AA13F" />
            <stop offset="100%" stopColor="#326922" />
          </linearGradient>
          <linearGradient id={`leafMd-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#6FB44F" />
            <stop offset="100%" stopColor="#28581D" />
          </linearGradient>
          <linearGradient id={`leafDp-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#468532" />
            <stop offset="100%" stopColor="#1D4415" />
          </linearGradient>
          <filter id={`plantDrop-${uid}`} x="-25%" y="-15%" width="150%" height="140%">
            <feDropShadow dx="0" dy="5" stdDeviation="4" floodColor="#182B1B" floodOpacity="0.15" />
          </filter>
        </defs>

        {/* Ground ambient contact shadow */}
        <ellipse cx="48" cy="134" rx="25" ry="4" fill="rgba(22,38,25,0.2)" />

        <g filter={`url(#plantDrop-${uid})`}>
          {/* Woody/green stems */}
          <path
            d="M48 92 Q45 64 31 38 M48 92 Q48 56 49 18 M48 92 Q53 64 68 38 M48 92 Q36 74 22 62 M48 92 Q61 74 75 62"
            stroke="#2E6423"
            strokeWidth="2.4"
            fill="none"
            strokeLinecap="round"
          />

          {/* Back deep-shadow leaves */}
          <path d="M46 66 C30 50, 14 44, 9 54 C17 65, 32 68, 46 66 Z" fill={`url(#leafDp-${uid})`} />
          <path d="M50 66 C66 50, 82 44, 87 54 C79 65, 64 68, 50 66 Z" fill={`url(#leafDp-${uid})`} />
          <path d="M47 48 C34 28, 35 10, 42 5 C51 15, 52 32, 48 48 Z" fill={`url(#leafDp-${uid})`} />

          {/* Mid-layer lush leaves */}
          <path d="M43 55 C26 36, 15 24, 19 14 C31 19, 41 35, 45 55 Z" fill={`url(#leafMd-${uid})`} />
          <path d="M53 55 C70 36, 81 24, 77 14 C65 19, 55 35, 51 55 Z" fill={`url(#leafMd-${uid})`} />
          <path d="M42 75 C27 68, 12 71, 14 80 C22 83, 33 81, 42 75 Z" fill={`url(#leafMd-${uid})`} />
          <path d="M54 75 C69 68, 84 71, 82 80 C74 83, 63 81, 54 75 Z" fill={`url(#leafMd-${uid})`} />

          {/* Foreground sunlit leaves with veins */}
          <path d="M48 50 C40 26, 46 10, 52 7 C59 17, 57 34, 50 50 Z" fill={`url(#leafHi-${uid})`} />
          <path d="M44 64 C30 50, 20 42, 23 32 C34 36, 42 48, 46 64 Z" fill={`url(#leafHi-${uid})`} />
          <path d="M52 64 C66 50, 76 42, 73 32 C62 36, 54 48, 50 64 Z" fill={`url(#leafHi-${uid})`} />
          <path d="M45 79 C36 69, 25 65, 22 72 C29 79, 37 81, 45 79 Z" fill="#82C75D" />
          <path d="M51 79 C60 69, 71 65, 74 72 C67 79, 59 81, 51 79 Z" fill="#82C75D" />

          {/* Delicate leaf midrib highlights */}
          <path
            d="M51 9 Q51 29 49 48 M24 34 Q35 46 45 62 M72 34 Q61 46 51 62 M24 72 Q34 74 44 78 M72 72 Q62 74 52 78"
            stroke="rgba(235,252,222,0.48)"
            strokeWidth="0.9"
            fill="none"
            strokeLinecap="round"
          />

          {/* Ceramic pot with rim & soft underside shading */}
          <ellipse cx="48" cy="89.5" rx="20.5" ry="4" fill="#4D3B2D" />
          <path
            d="M27.5 90 L68.5 90 L62.5 131.5 C62 134 34 134 33.5 131.5 Z"
            fill={`url(#potStudio-${uid})`}
            stroke="#D6CFC1"
            strokeWidth="1"
          />
          {/* Ceramic lip */}
          <rect x="26" y="88" width="44" height="5.5" rx="2.75" fill="#FFFFFF" stroke="#E0D9CC" strokeWidth="0.7" />
          {/* Left studio light highlight on pot */}
          <path d="M32 95 L36 129" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" opacity="0.55" />
        </g>
      </svg>
    </div>
  );
}

/**
 * Upgraded architectural classroom hallway window with deep cream molding,
 * olive reveal, sunlit ceiling panels, whiteboard, and 3D-perspective desks.
 */
export function HallwayWindow({ cols = 2, className = "" }) {
  return (
    <div
      aria-hidden="true"
      className={`relative rounded-[20px] bg-gradient-to-b from-[#F8F4EC] via-[#EDE5D7] to-[#DED3C2] p-[7px] border border-[#DDD2C0] shadow-[0_12px_24px_-10px_rgba(30,45,32,0.22),inset_0_2px_4px_rgba(255,255,255,0.9)] select-none pointer-events-none ${className}`}
    >
      {/* Inner recessed olive/sage frame */}
      <div className="relative w-full h-full rounded-[14px] overflow-hidden border-[3px] border-[#8AA48F] bg-[#D9E7DA] shadow-[inset_0_5px_12px_rgba(32,56,36,0.24)]">
        <svg viewBox="0 0 220 160" preserveAspectRatio="xMidYMid slice" className="w-full h-full">
          <defs>
            <linearGradient id="studioCeiling" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#C8DACB" />
              <stop offset="100%" stopColor="#DCE9DD" />
            </linearGradient>
            <linearGradient id="studioBackWall" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#EAF2EA" />
              <stop offset="100%" stopColor="#D7E5D8" />
            </linearGradient>
            <linearGradient id="studioFloor" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#C3D5C5" />
              <stop offset="100%" stopColor="#AEC4B1" />
            </linearGradient>
            <linearGradient id="deskTop" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#DFC6A2" />
              <stop offset="100%" stopColor="#C4A47C" />
            </linearGradient>
          </defs>

          {/* Room background wall, ceiling & perspective floor */}
          <rect width="220" height="160" fill="url(#studioBackWall)" />
          <polygon points="0,0 220,0 192,28 28,28" fill="url(#studioCeiling)" />
          <polygon points="28,28 0,0 0,160 28,118" fill="#D4E3D5" />
          <polygon points="192,28 220,0 220,160 192,118" fill="#CFDFD0" />
          <polygon points="28,118 192,118 220,160 0,160" fill="url(#studioFloor)" />

          {/* Glowing ceiling LED troffer lights */}
          <g>
            <polygon points="44,8 88,8 84,17 48,17" fill="#FFFFFF" opacity="0.92" />
            <polygon points="132,8 176,8 172,17 136,17" fill="#FFFFFF" opacity="0.92" />
            <ellipse cx="66" cy="18" rx="28" ry="8" fill="#FFFFFF" opacity="0.25" />
            <ellipse cx="154" cy="18" rx="28" ry="8" fill="#FFFFFF" opacity="0.25" />
          </g>

          {/* Classroom whiteboard with subtle frame & marker tray */}
          <rect x="48" y="34" width="124" height="44" rx="4" fill="#F7FAF7" stroke="#A7BFAB" strokeWidth="2.2" />
          <rect x="52" y="38" width="116" height="34" rx="2" fill="#FFFFFF" opacity="0.72" />
          <rect x="86" y="77" width="48" height="3" rx="1.5" fill="#8FA893" />
          {/* Subtle presentation lines on board */}
          <line x1="62" y1="48" x2="108" y2="48" stroke="#C6D8C8" strokeWidth="2" strokeLinecap="round" />
          <line x1="62" y1="56" x2="94" y2="56" stroke="#D5E3D7" strokeWidth="2" strokeLinecap="round" />

          {/* Back row desks & chairs */}
          {[38, 94, 150].map((x) => (
            <g key={`back-${x}`}>
              {/* Chair back */}
              <rect x={x + 6} y="82" width="20" height="12" rx="3" fill="#6F8C74" />
              {/* Desk top */}
              <rect x={x} y="92" width="32" height="4.5" rx="1.5" fill="url(#deskTop)" />
              {/* Legs */}
              <rect x={x + 4} y="96.5" width="3" height="22" fill="#788E7B" />
              <rect x={x + 25} y="96.5" width="3" height="22" fill="#788E7B" />
            </g>
          ))}

          {/* Front row larger perspective desks & chairs */}
          {[22, 90, 158].map((x) => (
            <g key={`front-${x}`}>
              <ellipse cx={x + 20} cy="147" rx="20" ry="3" fill="rgba(40,65,45,0.18)" />
              <rect x={x + 8} y="102" width="24" height="15" rx="4" fill="#5D7B63" />
              <rect x={x} y="114" width="40" height="6" rx="2" fill="url(#deskTop)" stroke="#B8966C" strokeWidth="0.6" />
              <rect x={x + 5} y="120" width="3.5" height="26" rx="1" fill="#687F6C" />
              <rect x={x + 31.5} y="120" width="3.5" height="26" rx="1" fill="#687F6C" />
            </g>
          ))}
        </svg>

        {/* Crisp 3D-bevelled Window Mullions */}
        <div
          className={`absolute inset-0 grid ${
            cols === 3 ? "grid-cols-3" : "grid-cols-2"
          } grid-rows-2 pointer-events-none`}
        >
          {Array.from({ length: cols * 2 }).map((_, idx) => (
            <div
              key={idx}
              className="border border-white/75 shadow-[inset_0_1px_2px_rgba(30,55,35,0.1)]"
            />
          ))}
        </div>

        {/* Architectural diagonal window glass reflection + top inner shadow */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "linear-gradient(125deg, rgba(255,255,255,0.34) 0%, rgba(255,255,255,0.06) 42%, transparent 55%, rgba(255,255,255,0.16) 100%)",
          }}
        />
        <div className="absolute inset-x-0 top-0 h-3 bg-gradient-to-b from-[#2A472E]/20 to-transparent pointer-events-none" />
      </div>
    </div>
  );
}

/**
 * Upgraded Green Tufted Hallway Bench with plush cushion seams, piping,
 * oak apron, and angled tapered legs.
 */
function HallwayBench({ className = "" }) {
  return (
    <div className={`relative select-none pointer-events-none shrink-0 ${className}`} aria-hidden="true">
      <svg viewBox="0 0 200 84" className="w-full h-full overflow-visible">
        <defs>
          <linearGradient id="benchCushion" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#589D67" />
            <stop offset="35%" stopColor="#3B7E4B" />
            <stop offset="85%" stopColor="#265A32" />
            <stop offset="100%" stopColor="#1D4727" />
          </linearGradient>
          <linearGradient id="benchOak" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#E1AD74" />
            <stop offset="60%" stopColor="#C78A4E" />
            <stop offset="100%" stopColor="#9B622D" />
          </linearGradient>
          <filter id="benchDrop" x="-15%" y="-20%" width="130%" height="150%">
            <feDropShadow dx="0" dy="5" stdDeviation="3.5" floodColor="#1A301F" floodOpacity="0.16" />
          </filter>
        </defs>

        {/* Diffused floor contact shadow */}
        <ellipse cx="100" cy="80" rx="86" ry="4.5" fill="rgba(22,38,25,0.2)" />

        <g filter="url(#benchDrop)">
          {/* Back tapered legs */}
          <path d="M40 48 L36 74 L41 74 L46 48 Z" fill="#8C5625" />
          <path d="M160 48 L164 74 L159 74 L154 48 Z" fill="#8C5625" />
          {/* Front angled oak legs */}
          <path d="M24 46 L16 78 L23 78 L32 46 Z" fill="url(#benchOak)" />
          <path d="M176 46 L184 78 L177 78 L168 46 Z" fill="url(#benchOak)" />
          {/* Horizontal wooden rail */}
          <rect x="14" y="42" width="172" height="9" rx="3.5" fill="url(#benchOak)" />
          <line x1="18" y1="43.5" x2="182" y2="43.5" stroke="#F4CFA0" strokeWidth="1" opacity="0.6" />

          {/* 3 plush tufted cushion segments */}
          {[14, 72, 130].map((x) => (
            <g key={x}>
              <rect
                x={x}
                y="20"
                width="56"
                height="23"
                rx="7.5"
                fill="url(#benchCushion)"
                stroke="#1E4B28"
                strokeWidth="0.8"
              />
              {/* Top cushion highlight */}
              <rect x={x + 5} y="22.5" width="46" height="4" rx="2" fill="#8CD09B" opacity="0.4" />
              {/* Center tuft dimple */}
              <ellipse cx={x + 28} cy="31" rx="2.8" ry="1.8" fill="#183F20" opacity="0.55" />
              <circle cx={x + 28} cy="30.6" r="1.4" fill="#468C55" />
            </g>
          ))}
        </g>
      </svg>
    </div>
  );
}

/**
 * Pill-shaped Section Header matching "UNDERGRADUATE (6 CLASSES)" / "POSTGRADUATE (2 CLASSES)"
 */
export function CorridorSectionHeader({ title, count }) {
  return (
    <div className="flex items-center gap-3.5 mb-2">
      <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white border border-[#E4EAE0] shadow-[0_4px_12px_rgba(20,45,25,0.06)] shrink-0">
        <GraduationCap className="w-3.5 h-3.5 text-[#1E562A] shrink-0" />
        <span className="text-[10.5px] font-extrabold tracking-[0.06em] text-[#172B1C] uppercase">
          {title} ({count} {count === 1 ? "CLASS" : "CLASSES"})
        </span>
      </div>
      <div className="h-px flex-1 bg-gradient-to-r from-[#DCE4D8] via-[#E8EDE5] to-transparent" />
    </div>
  );
}

/**
 * Individual Classroom Door Card with 3D inward door-opening animation on click.
 * Intentionally omits Class Incharge on the exterior door plaque as requested.
 */
export function ClassroomDoor({ c, meta, isOpening, isDimmed, onOpenDoor, onRestrictedClick }) {
  const activeMeta = meta || {
    label: c.class_name?.replace("_", " "),
    level: c.class_name?.startsWith("PG") ? "PG" : "UG",
    year: 1,
  };
  const studentCount = c.student_count ?? 0;
  const isClickable = !!c.can_view_details;
  const handleDoorActivate = () => {
    if (isClickable) {
      onOpenDoor(c, activeMeta);
    } else {
      onRestrictedClick?.(c, activeMeta);
    }
  };

  return (
    <div
      role="button"
      tabIndex={0}
      aria-disabled={!isClickable || undefined}
      onClick={handleDoorActivate}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          handleDoorActivate();
        }
      }}
      className={`group relative flex flex-col items-center select-none w-full transition-all duration-300 ${
        isClickable ? "cursor-pointer" : "cursor-not-allowed opacity-85"
      } ${isDimmed ? "opacity-45 scale-[0.98]" : ""} ${isOpening ? "z-30" : ""}`}
    >
      {/* Overhead Brass/Cream Sconce Light + Warm Glow Cone */}
      <div className="relative z-20 flex flex-col items-center -mb-1.5 pointer-events-none">
        <div className="w-8 h-2 rounded-t-full bg-gradient-to-b from-[#9A957D] via-[#B4AE93] to-[#6E6A56] shadow-sm border border-[#7E7A65]/40 relative">
          <div
            className={`absolute -bottom-1 left-1/2 -translate-x-1/2 w-5 h-1.5 rounded-full bg-[#FFFBE3] transition-all duration-300 ${
              isOpening
                ? "shadow-[0_0_24px_10px_rgba(255,235,145,1)] scale-110"
                : "shadow-[0_0_12px_4px_rgba(255,242,185,0.85)] group-hover:shadow-[0_0_18px_7px_rgba(255,236,160,0.95)]"
            }`}
          />
        </div>
        <div
          className={`w-24 h-10 -mt-0.5 transition-opacity duration-300 ${
            isOpening ? "opacity-100" : "opacity-80 group-hover:opacity-100"
          }`}
          style={{
            background:
              "radial-gradient(ellipse 52% 95% at 50% 0%, rgba(255, 245, 200, 0.72) 0%, rgba(255, 244, 196, 0.22) 48%, transparent 80%)",
          }}
        />
      </div>

      {/* Outer Arched Cream Door Frame */}
      <div
        className={`relative z-10 w-full -mt-8 rounded-t-[24px] bg-gradient-to-b from-[#F4EDE2] via-[#ECE2D3] to-[#E1D5C3] p-[6px] pb-0 border border-[#DED2C0] shadow-[0_12px_24px_-10px_rgba(45,35,20,0.28),inset_0_2px_4px_rgba(255,255,255,0.85)] transition-transform duration-300 ${
          isOpening ? "scale-[1.03]" : isClickable ? "group-hover:-translate-y-0.5" : ""
        }`}
      >
        {/* Inner Door Cavity (with 3D perspective & glowing classroom interior when opening) */}
        <div
          className="relative w-full rounded-t-[18px] bg-[#5E3917] p-[2px] pb-0 overflow-hidden shadow-[inset_0_3px_8px_rgba(40,18,5,0.5)]"
          style={{ perspective: "920px" }}
        >
          {/* Warm Sunlit Classroom Interior Revealed Behind Swinging Door */}
          <div
            aria-hidden="true"
            className={`absolute inset-[2px] bottom-0 rounded-t-[16px] flex flex-col items-center justify-center overflow-hidden transition-opacity duration-300 ${
              isOpening ? "opacity-100" : isClickable ? "opacity-0 group-hover:opacity-90" : "opacity-0"
            }`}
            style={{
              background:
                "radial-gradient(circle at 68% 42%, #FFFDF5 0%, #F7F1DF 38%, #D7E5D8 82%, #B5CCB9 100%)",
            }}
          >
            {/* Subtle interior floor & light ray */}
            <div className="absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-[#B4C7B7]/70 to-transparent" />
            <div className="w-8 h-8 rounded-full bg-white/80 blur-md" />
          </div>

          {/* Wooden Door Slab (Swings inward on left hinge when opening!) */}
          <div
            className="relative w-full h-[170px] min-[1440px]:h-[192px] rounded-t-[16px] flex flex-col justify-between pt-2.5 pb-2 px-2 overflow-hidden transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{
              transformOrigin: "left center",
              transform: isOpening
                ? "rotateY(-72deg) translateZ(2px)"
                : "rotateY(0deg)",
              background:
                "linear-gradient(180deg, #DC9F5C 0%, #CE8E4A 48%, #BD7B3A 100%)",
              boxShadow: isOpening
                ? "14px 0 24px rgba(30,15,4,0.45), inset 2px 0 5px rgba(255,232,202,0.32)"
                : "inset 2px 0 5px rgba(255,232,202,0.32), inset -3px 0 7px rgba(92,48,14,0.28), inset 0 5px 10px rgba(90,46,12,0.2)",
            }}
          >
            {/* Subtle vertical wood-grain lines */}
            <div
              className="absolute inset-0 opacity-[0.14] pointer-events-none"
              style={{
                backgroundImage:
                  "repeating-linear-gradient(90deg, rgba(105,52,14,0.28) 0px, rgba(105,52,14,0.28) 1px, transparent 1px, transparent 9px, rgba(255,224,185,0.25) 9px, rgba(255,224,185,0.25) 10px, transparent 10px, transparent 22px)",
              }}
            />

            {/* Recessed door panel vertical stiles */}
            <div className="absolute inset-y-2 left-2 w-px bg-[#8A4D1A]/20 pointer-events-none" />
            <div className="absolute inset-y-2 right-2 w-px bg-[#8A4D1A]/20 pointer-events-none" />

            {/* Lock indicator if inaccessible */}
            {!isClickable && (
              <div
                title="Access restricted"
                className="absolute top-2 right-2 z-20 w-5 h-5 rounded-full bg-black/25 backdrop-blur-sm flex items-center justify-center text-white"
              >
                <Lock className="w-2.5 h-2.5" />
              </div>
            )}

            {/* Top Floating White Nameplate Pill */}
            <div className="relative z-10 mx-auto w-[78%] rounded-full bg-[#FCFBF8] py-1 px-2 text-center border border-white shadow-[0_4px_10px_rgba(78,42,12,0.28),inset_0_-1px_2px_rgba(0,0,0,0.05)] group-hover:scale-[1.03] transition-transform duration-300">
              <span className="block text-[12.5px] min-[1440px]:text-[13.5px] font-black tracking-tight text-[#1A241D] leading-tight truncate">
                {activeMeta.label}
              </span>
            </div>

            {/* Middle Row: Frosted Door Window & Metallic Lever Handle */}
            <div className="relative z-10 flex-1 flex items-center justify-end pr-1.5 my-0.5">
              {/* Small vertical frosted glass window */}
              <div className="relative mr-3 w-[22%] min-w-[22px] max-w-[28px] h-[46px] min-[1440px]:h-[54px] rounded-[6px] p-[2px] bg-[#A76A31] shadow-[inset_0_2px_4px_rgba(65,32,8,0.45),0_1px_0_rgba(255,225,190,0.3)]">
                <div className="w-full h-full rounded-[4px] bg-gradient-to-br from-[#DFECE2] via-[#C3D7C8] to-[#A6BFAD] relative overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/30 to-white/60" />
                  <div className="absolute bottom-1 inset-x-1 h-3.5 rounded-sm bg-[#8CA593]/35" />
                </div>
              </div>

              {/* Lever Door Handle (turns down smoothly when door opens) */}
              <div className="absolute right-0.5 top-[58%] -translate-y-1/2 flex items-center pointer-events-none">
                <div className="w-2.5 h-6 rounded-full bg-gradient-to-b from-[#696A63] to-[#3B3C37] shadow-[0_2px_4px_rgba(40,20,5,0.45)] flex items-center justify-center">
                  <div
                    className={`absolute right-0.5 w-4.5 h-1.5 rounded-full bg-gradient-to-b from-[#7E8078] to-[#474842] shadow-[0_2px_3px_rgba(0,0,0,0.4)] transition-transform duration-200 origin-right ${
                      isOpening ? "-rotate-[18deg]" : "group-hover:-rotate-[6deg]"
                    }`}
                  />
                </div>
              </div>
            </div>

            {/* Bottom Floating Cream Plaque (Students + Year ONLY, zero truncation) */}
            <div className="relative z-10 w-[92%] rounded-[10px] bg-[#F8F5EE]/95 backdrop-blur-sm px-2 py-1.5 border border-white/90 shadow-[0_6px_14px_rgba(70,38,10,0.3)] space-y-1 group-hover:bg-white transition-colors">
              <div className="flex items-center gap-1.5 min-w-0">
                <Users className="w-3.5 h-3.5 text-[#37473B] shrink-0" />
                <div className="flex items-baseline gap-1 min-w-0 leading-none whitespace-nowrap">
                  <span className="text-[11.5px] font-extrabold text-[#17241B] tabular-nums">
                    {studentCount}
                  </span>
                  <span className="text-[10px] font-semibold text-[#5A6A5E]">
                    {studentCount === 1 ? "Student" : "Students"}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-1.5 min-w-0">
                <BookOpen className="w-3.5 h-3.5 text-[#37473B] shrink-0" />
                <span className="text-[10.5px] font-bold text-[#223226] leading-none whitespace-nowrap">
                  Year {activeMeta.year}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Full Desktop Hallway View matching Image 2, sized so both UG & PG fit
 * cleanly on a single desktop viewport without scrolling (while gracefully
 * scrolling on smaller/zoomed screens).
 */
export function DesktopClassroomHallway({ ugList, pgList, classMeta, onNavigate, onRestrictedClick }) {
  const [openingDoor, setOpeningDoor] = useState(null);
  const timerRef = useRef(null);
  const navTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      if (navTimerRef.current) clearTimeout(navTimerRef.current);
    };
  }, []);

  const handleOpenDoor = (c, activeMeta) => {
    if (openingDoor) return;
    setOpeningDoor({ className: c.class_name, label: activeMeta.label });

    // Let the door swing open smoothly before gliding into the classroom
    timerRef.current = setTimeout(() => {
      onNavigate(`/classes/${c.class_name}`, activeMeta.label, BookOpen);
    }, 430);
  };

  return (
    <div className="relative space-y-2.5 min-[1440px]:space-y-3.5">
      {/* Subtle architectural entrance fade veil during final moment of door opening */}
      {openingDoor && (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-[80] pointer-events-none animate-[nd-fade-in_380ms_ease-out_forwards]"
          style={{
            background:
              "radial-gradient(circle at 50% 45%, rgba(255,253,246,0.2) 0%, rgba(247,250,244,0.85) 100%)",
          }}
        />
      )}

      {/* ── UNDERGRADUATE CORRIDOR ── */}
      {ugList.length > 0 && (
        <section>
          <CorridorSectionHeader title="Undergraduate" count={ugList.length} />

          <div className="relative">
            <div className="relative z-10 flex flex-col xl:flex-row xl:items-end xl:justify-between gap-3.5">
              {/* Left Classroom Window + Potted Plant */}
              <div className="hidden xl:flex flex-col items-center justify-end w-[92px] min-[1440px]:w-[108px] shrink-0 relative pb-0">
                <HallwayWindow cols={2} className="w-full h-[108px] min-[1440px]:h-[122px] mb-8" />
                <PottedPlant variant="ug-left" className="w-[50px] h-[74px] min-[1440px]:w-[58px] min-[1440px]:h-[84px] -mt-10 z-20 self-start ml-0.5" />
              </div>

              {/* UG Doors Row / Responsive Grid */}
              <div className="flex-1 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-3 xl:grid-cols-6 gap-x-3.5 gap-y-6 xl:gap-x-3 items-end">
                {ugList.map((c) => (
                  <div key={c.class_name} className="relative flex flex-col items-center">
                    <ClassroomDoor
                      c={c}
                      meta={classMeta[c.class_name]}
                      isOpening={openingDoor?.className === c.class_name}
                      isDimmed={!!openingDoor && openingDoor.className !== c.class_name}
                      onOpenDoor={handleOpenDoor}
                      onRestrictedClick={onRestrictedClick}
                    />
                    <div className="xl:hidden w-[106%] h-3 rounded-full bg-gradient-to-b from-[#E4EAE1] to-transparent border-t border-[#DCE3D8]" />
                  </div>
                ))}
              </div>

              {/* Right Classroom Window + Planter Box */}
              <div className="hidden xl:flex flex-col items-center justify-end w-[92px] min-[1440px]:w-[108px] shrink-0 relative pb-0">
                <HallwayWindow cols={2} className="w-full h-[108px] min-[1440px]:h-[122px] mb-6" />
                <PottedPlant variant="planter" className="w-[84px] h-[54px] min-[1440px]:w-[94px] min-[1440px]:h-[60px] -mt-8 z-20" />
              </div>
            </div>

            {/* Continuous Architectural Corridor Floor Ledge (xl+) */}
            <div className="hidden xl:block relative -mt-px z-0">
              <div className="h-[1.5px] w-full bg-gradient-to-r from-transparent via-[#D5DDD1] to-transparent" />
              <div className="h-4 w-full bg-gradient-to-b from-[#E9EEE6] via-[#F4F7F2] to-transparent shadow-[inset_0_4px_8px_-4px_rgba(30,45,30,0.12)]" />
            </div>
          </div>
        </section>
      )}

      {/* ── POSTGRADUATE CORRIDOR ── */}
      {pgList.length > 0 && (
        <section>
          <CorridorSectionHeader title="Postgraduate" count={pgList.length} />

          <div className="relative overflow-hidden rounded-b-3xl">
            {/* Soft Organic Sage Wall Waves on the right side */}
            <svg
              viewBox="0 0 1200 200"
              preserveAspectRatio="none"
              aria-hidden="true"
              className="hidden lg:block absolute bottom-3 inset-x-0 w-full h-[160px] pointer-events-none select-none z-0"
            >
              <path
                d="M0,145 C140,112 220,162 340,155 C470,148 560,180 720,150 C870,124 1010,68 1200,88 L1200,200 L0,200 Z"
                fill="#E3EEE0"
                opacity="0.72"
              />
              <path
                d="M780,200 C910,145 1030,52 1200,42 L1200,200 Z"
                fill="#D8E8D4"
                opacity="0.76"
              />
            </svg>

            <div className="relative z-10 flex flex-col lg:flex-row lg:items-end gap-4 xl:gap-5">
              {/* Left Wide Classroom Window + Plant */}
              <div className="hidden lg:flex items-end gap-2 shrink-0 pl-1">
                <HallwayWindow cols={3} className="w-[146px] min-[1440px]:w-[168px] h-[108px] min-[1440px]:h-[124px] mb-8" />
                <PottedPlant variant="pg-left" className="w-[52px] h-[78px] min-[1440px]:w-[60px] min-[1440px]:h-[88px] -ml-5 z-20" />
              </div>

              {/* PG Doors */}
              <div className="grid grid-cols-2 sm:grid-cols-2 lg:flex lg:items-end gap-3.5 xl:gap-4 shrink-0">
                {pgList.map((c) => (
                  <div
                    key={c.class_name}
                    className="relative flex flex-col items-center lg:w-[148px] min-[1440px]:w-[168px]"
                  >
                    <ClassroomDoor
                      c={c}
                      meta={classMeta[c.class_name]}
                      isOpening={openingDoor?.className === c.class_name}
                      isDimmed={!!openingDoor && openingDoor.className !== c.class_name}
                      onOpenDoor={handleOpenDoor}
                      onRestrictedClick={onRestrictedClick}
                    />
                    <div className="lg:hidden w-[106%] h-3 rounded-full bg-gradient-to-b from-[#E4EAE1] to-transparent border-t border-[#DCE3D8]" />
                  </div>
                ))}
              </div>

              {/* Right Corridor Area: Plant + Subtle "Hive Classrooms" Emblem + Green Bench + Tall Plant */}
              <div className="hidden lg:flex flex-1 items-end justify-between min-w-[220px] pl-1 pr-2">
                <PottedPlant variant="pg-mid" className="w-[58px] h-[88px] min-[1440px]:w-[66px] min-[1440px]:h-[100px] shrink-0" />

                {/* Subtle Wall Emblem & Bench */}
                <div className="flex-1 flex flex-col items-end justify-end gap-2.5 pl-4">
                  <div className="self-center xl:self-start xl:ml-6 mb-1.5 select-none pointer-events-none opacity-65">
                    <div className="flex items-center gap-2 text-[#8E9C91]">
                      <svg viewBox="0 0 28 30" className="w-5 h-5 fill-current">
                        <path d="M14 1.5L25.5 8V22L14 28.5L2.5 22V8L14 1.5ZM14 6.2L7 10.2V19.6L14 23.6L21 19.6V10.2L14 6.2ZM14 10.6L17.8 12.8V17.4L14 19.6L10.2 17.4V12.8L14 10.6Z" />
                      </svg>
                      <span className="text-[17px] font-extrabold tracking-tight text-[#849287]">
                        Hive
                      </span>
                    </div>
                    <p className="text-[17px] font-medium text-[#95A398] leading-tight mt-0.5">
                      Classrooms
                    </p>
                  </div>

                  {/* Green Bench + Tall Plant */}
                  <div className="flex items-end gap-1.5">
                    <HallwayBench className="w-[144px] min-[1440px]:w-[170px] h-[58px] min-[1440px]:h-[68px]" />
                    <PottedPlant variant="pg-right" className="w-[64px] h-[96px] min-[1440px]:w-[72px] min-[1440px]:h-[108px] -ml-2" />
                  </div>
                </div>
              </div>
            </div>

            {/* Continuous PG Hallway Floor Ledge (lg+) */}
            <div className="hidden lg:block relative -mt-px z-10">
              <div className="h-[1.5px] w-full bg-gradient-to-r from-transparent via-[#D5DDD1] to-transparent" />
              <div className="h-4 w-full bg-gradient-to-b from-[#E9EEE6] via-[#F4F7F2] to-transparent shadow-[inset_0_4px_8px_-4px_rgba(30,45,30,0.12)]" />
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
