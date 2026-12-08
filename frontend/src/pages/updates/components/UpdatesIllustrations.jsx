import { useId } from "react";
import { getDateBadgeParts } from "./updateHelpers";

/**
 * Exact pure-SVG recreation of the 3D pastel-lime, charcoal & cream megaphone
 * with glossy lilac sound bursts. Zero WebGL / Three.js overhead.
 */
export function HeroMegaphoneSvg({ className = "" }) {
  const uid = useId();

  return (
    <svg
      viewBox="0 0 220 200"
      aria-hidden="true"
      className={`select-none shrink-0 overflow-visible ${className}`}
    >
      <defs>
        {/* Dark matte charcoal rear cylinder & handle */}
        <linearGradient id={`charcoalBody-${uid}`} x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0%" stopColor="#656864" />
          <stop offset="42%" stopColor="#424542" />
          <stop offset="100%" stopColor="#262826" />
        </linearGradient>
        <linearGradient id={`handleSide-${uid}`} x1="0" y1="0" x2="1" y2="0.4">
          <stop offset="0%" stopColor="#585B58" />
          <stop offset="55%" stopColor="#383A38" />
          <stop offset="100%" stopColor="#212321" />
        </linearGradient>

        {/* Pistachio / lime-green horn body */}
        <linearGradient id={`hornOuter-${uid}`} x1="0.1" y1="0" x2="0.4" y2="1">
          <stop offset="0%" stopColor="#D7F29E" />
          <stop offset="48%" stopColor="#B6E172" />
          <stop offset="100%" stopColor="#82B342" />
        </linearGradient>

        {/* Rim ring */}
        <linearGradient id={`hornRim-${uid}`} x1="0" y1="0" x2="0.8" y2="1">
          <stop offset="0%" stopColor="#DFF6AD" />
          <stop offset="55%" stopColor="#B0DC6D" />
          <stop offset="100%" stopColor="#86B846" />
        </linearGradient>

        {/* Deep inner horn cavity */}
        <radialGradient id={`hornInner-${uid}`} cx="58%" cy="46%" r="58%">
          <stop offset="0%" stopColor="#436020" />
          <stop offset="58%" stopColor="#6E9A39" />
          <stop offset="100%" stopColor="#94C554" />
        </radialGradient>

        {/* Center cream-white acoustic emitter cone */}
        <linearGradient id={`emitterCone-${uid}`} x1="0.2" y1="0" x2="0.4" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="60%" stopColor="#EAF2DC" />
          <stop offset="100%" stopColor="#C4D3AF" />
        </linearGradient>

        {/* Glossy lilac 3D teardrop bursts */}
        <radialGradient id={`lilacDrop-${uid}`} cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#FDF0FF" />
          <stop offset="48%" stopColor="#E6B0F4" />
          <stop offset="100%" stopColor="#BE6DD4" />
        </radialGradient>

        <filter id={`megaDrop-${uid}`} x="-15%" y="-15%" width="140%" height="145%">
          <feDropShadow dx="1" dy="8" stdDeviation="5" floodColor="#23421A" floodOpacity="0.18" />
        </filter>
        <filter id={`dropletShadow-${uid}`} x="-25%" y="-25%" width="160%" height="160%">
          <feDropShadow dx="1" dy="3" stdDeviation="2" floodColor="#7D3B91" floodOpacity="0.22" />
        </filter>
      </defs>

      <g filter={`url(#megaDrop-${uid})`}>
        {/* Angled Charcoal Pistol Handle */}
        <path
          d="M 54,114 L 74,111 L 88,148 C 89,151 87,154 84,156 L 71,163 C 68,165 65,163 64,160 C 57,144 54,129 54,114 Z"
          fill={`url(#handleSide-${uid})`}
        />
        {/* Lighter beveled front chamfer of handle */}
        <path
          d="M 70,112 L 77,111 L 90,147 C 91,150 89,152 86,154 L 82,155 C 76,141 72,127 70,112 Z"
          fill="#555855"
        />
        {/* Cute lime-green square button on handle */}
        <rect
          x="67"
          y="124"
          width="7.5"
          height="9.5"
          rx="1.8"
          transform="rotate(-14 70 128)"
          fill="#A8DF66"
          stroke="#2E322E"
          strokeWidth="0.9"
        />

        {/* Rear Charcoal Cylinder Cap */}
        <path
          d="M 46,66 C 32,71 27,89 33,104 C 38,116 50,122 63,118 L 76,113 L 61,61 Z"
          fill={`url(#charcoalBody-${uid})`}
        />
        {/* Subtle collar ring between charcoal cap and green horn */}
        <ellipse
          cx="66"
          cy="87"
          rx="11"
          ry="27"
          transform="rotate(-15 66 87)"
          fill="#2D302D"
        />

        {/* Pistachio-Green Flared Horn Body */}
        <path
          d="M 55,68 C 72,62 96,47 118,28 L 151,134 C 122,126 92,118 67,114 C 54,104 49,81 55,68 Z"
          fill={`url(#hornOuter-${uid})`}
        />

        {/* Open Mouth Outer Rim */}
        <ellipse
          cx="135"
          cy="81"
          rx="39"
          ry="58"
          transform="rotate(-12 135 81)"
          fill={`url(#hornRim-${uid})`}
        />

        {/* Deep Olive-Green Inner Acoustic Cavity */}
        <ellipse
          cx="136"
          cy="81"
          rx="33"
          ry="50"
          transform="rotate(-12 136 81)"
          fill={`url(#hornInner-${uid})`}
        />

        {/* Center Cream-White Acoustic Emitter Cone */}
        <path
          d="M 102,69 L 138,71 C 145,72 148,77 148,82 C 148,87 144,91 137,92 L 101,97 C 96,89 96,77 102,69 Z"
          fill={`url(#emitterCone-${uid})`}
        />
        {/* Charcoal Rounded Nose Tip */}
        <ellipse
          cx="141"
          cy="82"
          rx="5.5"
          ry="8.5"
          transform="rotate(-10 141 82)"
          fill="#4A4D4A"
        />
      </g>

      {/* Glossy Pastel Lavender-Lilac 3D Sound Burst Droplets */}
      <g filter={`url(#dropletShadow-${uid})`}>
        {/* Upper cluster */}
        <path
          d="M 164,46 C 166,34 170,22 175,23 C 180,24 179,36 168,49 C 166,51 163,49 164,46 Z"
          fill={`url(#lilacDrop-${uid})`}
        />
        <path
          d="M 164,57 C 178,44 198,35 204,42 C 209,48 194,61 168,62 C 164,62 162,59 164,57 Z"
          fill={`url(#lilacDrop-${uid})`}
        />
        <path
          d="M 171,69 C 182,68 195,70 195,76 C 195,81 182,81 170,74 C 168,72 168,69 171,69 Z"
          fill={`url(#lilacDrop-${uid})`}
        />

        {/* Lower cluster */}
        <path
          d="M 163,115 C 174,113 186,115 186,121 C 186,126 173,125 162,120 C 160,118 160,115 163,115 Z"
          fill={`url(#lilacDrop-${uid})`}
        />
        <path
          d="M 154,118 C 168,125 185,142 178,151 C 171,159 156,144 150,121 C 149,118 151,116 154,118 Z"
          fill={`url(#lilacDrop-${uid})`}
        />
        <path
          d="M 146,125 C 150,136 152,148 145,150 C 139,151 138,139 142,125 C 143,123 145,123 146,125 Z"
          fill={`url(#lilacDrop-${uid})`}
        />
      </g>
    </svg>
  );
}

/**
 * Tactile 3D Glossy Botanical Green Pushpin pinned onto the "What's Coming Up?" sticky note.
 */
export function ClayPushpinSvg({ className = "" }) {
  const uid = useId();
  return (
    <svg
      viewBox="0 0 56 58"
      aria-hidden="true"
      className={`pointer-events-none select-none overflow-visible ${className}`}
    >
      <defs>
        <radialGradient id={`pinHeadTop-${uid}`} cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#B8F582" />
          <stop offset="45%" stopColor="#58BD32" />
          <stop offset="100%" stopColor="#1D6616" />
        </radialGradient>
        <linearGradient id={`pinNeckGrad-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#7ADF50" />
          <stop offset="60%" stopColor="#358C23" />
          <stop offset="100%" stopColor="#195212" />
        </linearGradient>
        <linearGradient id={`pinSteel-${uid}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#94A3B8" />
          <stop offset="50%" stopColor="#F8FAFC" />
          <stop offset="100%" stopColor="#475569" />
        </linearGradient>
        <filter id={`pinShadow-${uid}`} x="-30%" y="-20%" width="180%" height="180%">
          <feDropShadow dx="2" dy="6" stdDeviation="3.5" floodColor="#4E3914" floodOpacity="0.34" />
        </filter>
      </defs>

      <ellipse cx="22" cy="45" rx="9" ry="3.2" fill="rgba(78, 57, 20, 0.28)" />

      <g filter={`url(#pinShadow-${uid})`}>
        <path d="M25 32 L21 44 L24 44 L29 33 Z" fill={`url(#pinSteel-${uid})`} />
        <ellipse cx="28" cy="30" rx="11.5" ry="7.5" transform="rotate(-18 28 30)" fill="#1E6617" />
        <ellipse cx="28.5" cy="28.5" rx="11.5" ry="7.2" transform="rotate(-18 28.5 28.5)" fill={`url(#pinNeckGrad-${uid})`} />
        <path d="M25 18 L35 16 L33 27 L24 29 Z" fill={`url(#pinNeckGrad-${uid})`} />
        <ellipse cx="31.5" cy="14" rx="13.5" ry="10.5" transform="rotate(-18 31.5 14)" fill={`url(#pinHeadTop-${uid})`} />
        <ellipse cx="27" cy="10.5" rx="5.2" ry="2.6" transform="rotate(-24 27 10.5)" fill="#FFFFFF" opacity="0.58" />
      </g>
    </svg>
  );
}

/**
 * Pure-SVG 3D-shaded category artwork for updates without uploaded photo attachments.
 */
export function CategoryArtworkThumbnail({
  updateType = "Announcement",
  dateTime = null,
  createdAt = null,
  className = "",
}) {
  const uid = useId();
  const normalized = (updateType || "Announcement").toLowerCase();
  const badge = getDateBadgeParts(dateTime, createdAt);

  if (normalized === "event") {
    return (
      <div
        className={`relative overflow-hidden flex items-center justify-center select-none ${className}`}
        style={{
          background:
            "radial-gradient(circle at 30% 25%, #F2FAEB 0%, #D9EECA 58%, #BBE0A2 100%)",
        }}
      >
        <svg viewBox="0 0 140 130" aria-hidden="true" className="w-full h-full object-cover">
          <defs>
            <linearGradient id={`calLeafA-${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#93E258" />
              <stop offset="100%" stopColor="#358524" />
            </linearGradient>
            <linearGradient id={`calPaperFront-${uid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="100%" stopColor="#F1EBDC" />
            </linearGradient>
            <linearGradient id={`calHeaderBand-${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#3A8F2E" />
              <stop offset="100%" stopColor="#1B5A18" />
            </linearGradient>
            <filter id={`calDrop-${uid}`} x="-20%" y="-15%" width="145%" height="150%">
              <feDropShadow dx="1" dy="7" stdDeviation="4.5" floodColor="#2C521D" floodOpacity="0.28" />
            </filter>
          </defs>

          <ellipse cx="70" cy="108" rx="40" ry="6.5" fill="rgba(44, 82, 29, 0.22)" />
          <path d="M26 98 C12 86, 12 68, 24 64 C34 72, 36 88, 28 98 Z" fill={`url(#calLeafA-${uid})`} />
          <path d="M18 104 C6 102, 4 88, 16 84 C26 88, 28 98, 22 104 Z" fill="#5CB738" />
          <path d="M114 96 C128 84, 128 66, 116 62 C106 70, 104 86, 112 96 Z" fill={`url(#calLeafA-${uid})`} />

          <g filter={`url(#calDrop-${uid})`}>
            <polygon points="36,34 106,30 112,96 34,104" fill="#1C4F18" />
            <polygon points="100,26 108,30 112,96 102,99" fill="#DDD3BA" />
            <rect x="33" y="25" width="70" height="74" rx="9" fill={`url(#calPaperFront-${uid})`} stroke="#E5DAC0" strokeWidth="1" />
            <path d="M33 34 C33 28.5, 37 25, 42 25 L94 25 C99 25, 103 28.5, 103 34 L103 43 L33 43 Z" fill={`url(#calHeaderBand-${uid})`} />
            <rect x="46" y="18" width="5" height="14" rx="2.5" fill="#2A3A2D" />
            <rect x="85" y="18" width="5" height="14" rx="2.5" fill="#2A3A2D" />
            <text x="68" y="72" textAnchor="middle" fill="#17241B" fontSize="29" fontWeight="900" fontFamily="Inter, system-ui, sans-serif">
              {badge.day}
            </text>
            <text x="68" y="90" textAnchor="middle" fill="#2B7A1F" fontSize="12" fontWeight="900" letterSpacing="1.5" fontFamily="Inter, system-ui, sans-serif">
              {badge.month}
            </text>
          </g>
        </svg>
      </div>
    );
  }

  if (normalized === "achievement") {
    return (
      <div
        className={`relative overflow-hidden flex items-center justify-center select-none ${className}`}
        style={{
          background:
            "radial-gradient(circle at 30% 25%, #F6FAEE 0%, #DFEFD2 58%, #C4E2AE 100%)",
        }}
      >
        <svg viewBox="0 0 140 130" aria-hidden="true" className="w-full h-full">
          <defs>
            <linearGradient id={`trGold-${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FFE488" />
              <stop offset="50%" stopColor="#F0AF32" />
              <stop offset="100%" stopColor="#B87214" />
            </linearGradient>
            <linearGradient id={`trWood-${uid}`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#7C4B24" />
              <stop offset="50%" stopColor="#A96B38" />
              <stop offset="100%" stopColor="#5D3516" />
            </linearGradient>
            <filter id={`trDrop-${uid}`} x="-20%" y="-15%" width="145%" height="150%">
              <feDropShadow dx="1" dy="7" stdDeviation="4" floodColor="#3A501F" floodOpacity="0.28" />
            </filter>
          </defs>
          <ellipse cx="70" cy="109" rx="34" ry="6" fill="rgba(44, 82, 29, 0.22)" />
          <path d="M28 100 C16 90, 16 74, 28 70 C36 78, 36 92, 30 100 Z" fill="#68BF40" />
          <path d="M112 100 C124 90, 124 74, 112 70 C104 78, 104 92, 110 100 Z" fill="#4FA62E" />
          <g filter={`url(#trDrop-${uid})`}>
            <rect x="46" y="92" width="48" height="13" rx="4" fill={`url(#trWood-${uid})`} />
            <rect x="57" y="95" width="26" height="6" rx="2" fill="#F6D574" />
            <path d="M44 36 C28 36, 26 58, 44 62" fill="none" stroke={`url(#trGold-${uid})`} strokeWidth="6" strokeLinecap="round" />
            <path d="M96 36 C112 36, 114 58, 96 62" fill="none" stroke={`url(#trGold-${uid})`} strokeWidth="6" strokeLinecap="round" />
            <path d="M64 68 L76 68 L78 92 L62 92 Z" fill={`url(#trGold-${uid})`} />
            <path d="M40 26 L100 26 C100 56, 86 72, 70 72 C54 72, 40 56, 40 26 Z" fill={`url(#trGold-${uid})`} />
            <ellipse cx="70" cy="26" rx="30" ry="6" fill="#FCE59B" />
            <circle cx="70" cy="48" r="10.5" fill="#1F7D31" stroke="#FFF4C2" strokeWidth="1.8" />
            <path d="M70 41 L72.2 45.6 L77.2 46.3 L73.5 49.8 L74.4 54.8 L70 52.4 L65.6 54.8 L66.5 49.8 L62.8 46.3 L67.8 45.6 Z" fill="#FFE68A" />
          </g>
        </svg>
      </div>
    );
  }

  // Announcement thumbnail matching the hero pastel-lime & charcoal megaphone
  return (
    <div
      className={`relative overflow-hidden flex items-center justify-center select-none ${className}`}
      style={{
        background:
          "radial-gradient(circle at 30% 25%, #F2FAEB 0%, #D9EECA 58%, #BBE0A2 100%)",
      }}
    >
      <HeroMegaphoneSvg className="w-[104px] h-[96px]" />
    </div>
  );
}
