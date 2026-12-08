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
      viewBox="0 0 220 190"
      aria-hidden="true"
      className={`select-none shrink-0 overflow-visible ${className}`}
    >
      <defs>
        {/* Dark matte charcoal rear cylinder & handle */}
        <linearGradient id={`charcoalBody-${uid}`} x1="0" y1="0" x2="0.2" y2="1">
          <stop offset="0%" stopColor="#6C6F6B" />
          <stop offset="42%" stopColor="#414441" />
          <stop offset="100%" stopColor="#232523" />
        </linearGradient>
        <linearGradient id={`handleBody-${uid}`} x1="0" y1="0" x2="1" y2="0.2">
          <stop offset="0%" stopColor="#3B3D3B" />
          <stop offset="65%" stopColor="#2A2C2A" />
          <stop offset="100%" stopColor="#4F524F" />
        </linearGradient>

        {/* Pistachio / lime-green smooth horn body */}
        <linearGradient id={`hornOuter-${uid}`} x1="0.15" y1="0" x2="0.3" y2="1">
          <stop offset="0%" stopColor="#DDF5A8" />
          <stop offset="45%" stopColor="#B5DF72" />
          <stop offset="82%" stopColor="#8EC24C" />
          <stop offset="100%" stopColor="#74A539" />
        </linearGradient>

        {/* Plump rounded front rim */}
        <linearGradient id={`hornRim-${uid}`} x1="0.1" y1="0" x2="0.8" y2="1">
          <stop offset="0%" stopColor="#E4F8B5" />
          <stop offset="50%" stopColor="#B6E173" />
          <stop offset="100%" stopColor="#85B645" />
        </linearGradient>

        {/* Deep olive-green inner cavity bowl */}
        <radialGradient id={`hornInner-${uid}`} cx="62%" cy="48%" r="60%">
          <stop offset="0%" stopColor="#3A551B" />
          <stop offset="52%" stopColor="#638E31" />
          <stop offset="85%" stopColor="#8CBD4E" />
          <stop offset="100%" stopColor="#A2D064" />
        </radialGradient>

        {/* Smooth cream-white inner acoustic cone */}
        <linearGradient id={`emitterCone-${uid}`} x1="0" y1="0" x2="0.1" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="55%" stopColor="#EDF4E1" />
          <stop offset="100%" stopColor="#B8CA9F" />
        </linearGradient>

        {/* Inner cavity clip path so center cone emerges cleanly from inside bowl */}
        <clipPath id={`innerBowlClip-${uid}`}>
          <ellipse cx="138" cy="82" rx="31.5" ry="50" />
        </clipPath>

        {/* Bright pastel glossy lavender-lilac bursts */}
        <linearGradient id={`lilacDrop-${uid}`} x1="0.2" y1="0" x2="0.8" y2="1">
          <stop offset="0%" stopColor="#FCEBFF" />
          <stop offset="45%" stopColor="#EBB7F7" />
          <stop offset="100%" stopColor="#CC7CE2" />
        </linearGradient>

        <filter id={`megaSoftShadow-${uid}`} x="-15%" y="-15%" width="135%" height="140%">
          <feDropShadow dx="0" dy="6" stdDeviation="4" floodColor="#23421A" floodOpacity="0.14" />
        </filter>
      </defs>

      <g filter={`url(#megaSoftShadow-${uid})`}>
        {/* Entire megaphone built horizontally on y=82, then rotated -14deg cleanly */}
        <g transform="rotate(-14 102 86)">
          {/* Angled Charcoal Pistol Handle */}
          <path
            d="M 52,102 L 73,102 L 78,146 C 78.4,149.5 76,152 72.5,153 L 61,156 C 57.5,157 55,154.5 54.5,151 C 51.5,134 51,118 52,102 Z"
            fill={`url(#handleBody-${uid})`}
          />
          {/* Crisp beveled right highlight facet on handle */}
          <path
            d="M 67,102 L 73,102 L 78,146 C 78.3,149 76.5,151.5 73.5,152.5 L 71,153 C 68.5,137 67.2,120 67,102 Z"
            fill="#5C605C"
          />
          {/* Cute pastel lime square button on handle */}
          <rect
            x="63"
            y="113"
            width="6.5"
            height="8.5"
            rx="1.6"
            fill="#AEE36D"
            stroke="#272A27"
            strokeWidth="0.9"
          />

          {/* Matte Charcoal Rear Housing Dome */}
          <path
            d="M 56,56 C 36,56 28,68 28,82 C 28,96 36,108 56,108 L 69,108 L 69,56 Z"
            fill={`url(#charcoalBody-${uid})`}
          />
          {/* Recessed Collar Ring */}
          <ellipse cx="68" cy="82" rx="10" ry="26" fill="#2A2C2A" />

          {/* Pistachio-Green Smooth Flared Horn (tangent at top (136,24) and bottom (136,140)) */}
          <path
            d="M 65,57 C 90,56 112,24 136,24 L 136,140 C 112,140 90,108 65,107 C 57,95 57,69 65,57 Z"
            fill={`url(#hornOuter-${uid})`}
          />

          {/* Thick Plump Rounded Front Rim */}
          <ellipse
            cx="136"
            cy="82"
            rx="38"
            ry="58"
            fill={`url(#hornRim-${uid})`}
          />

          {/* Deep Olive-Green Inner Acoustic Cavity */}
          <ellipse
            cx="138"
            cy="82"
            rx="31.5"
            ry="50"
            fill={`url(#hornInner-${uid})`}
          />

          {/* Center Cream-White Acoustic Emitter Cone clipped cleanly inside bowl */}
          <g clipPath={`url(#innerBowlClip-${uid})`}>
            <path
              d="M 102,65 L 142,72 C 147,73 150,77 150,82 C 150,87 147,91 142,92 L 102,99 Z"
              fill={`url(#emitterCone-${uid})`}
            />
            {/* Flush Charcoal Nose Cap */}
            <ellipse cx="144" cy="82" rx="4.5" ry="7.2" fill="#464946" />
          </g>
        </g>
      </g>

      {/* Clean Glossy Pastel Lilac 3D Sound Burst Droplets (spaced cleanly outside mouth) */}
      <g>
        {/* Upper-right cluster */}
        <path
          d="M 167,38 C 170,27 175,18 179,19 C 183,20 181,31 171,41 C 169,43 166,41 167,38 Z"
          fill={`url(#lilacDrop-${uid})`}
        />
        <path
          d="M 171,50 C 184,38 202,30 207,37 C 211,43 196,55 174,55 C 170,55 169,52 171,50 Z"
          fill={`url(#lilacDrop-${uid})`}
        />
        <path
          d="M 177,63 C 187,62 199,64 199,70 C 199,75 186,74 176,68 C 174,66 174,63 177,63 Z"
          fill={`url(#lilacDrop-${uid})`}
        />

        {/* Lower-right cluster */}
        <path
          d="M 169,111 C 180,109 191,112 191,117 C 191,122 178,121 168,116 C 166,114 166,111 169,111 Z"
          fill={`url(#lilacDrop-${uid})`}
        />
        <path
          d="M 160,115 C 173,122 189,138 182,146 C 175,154 160,139 156,118 C 155,115 157,113 160,115 Z"
          fill={`url(#lilacDrop-${uid})`}
        />
        <path
          d="M 151,123 C 155,134 156,146 150,147 C 144,148 143,136 147,123 C 148,121 150,121 151,123 Z"
          fill={`url(#lilacDrop-${uid})`}
        />

        {/* Tiny glossy white shine ticks on droplets */}
        <path
          d="M 182,45 L 198,38 M 168,125 L 177,139"
          stroke="rgba(255,255,255,0.65)"
          strokeWidth="2"
          strokeLinecap="round"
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
