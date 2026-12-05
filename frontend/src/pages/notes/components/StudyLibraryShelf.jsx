import { Calendar, ChevronRight, GraduationCap, Laptop, Layers, LayoutGrid, List, Trophy } from "lucide-react";

/**
 * 3D-styled Open Green Book emblem for the Study Library header.
 */
export function OpenGreenBookLogo({ className = "w-11 h-9" }) {
  return (
    <svg viewBox="0 0 64 52" className={`shrink-0 select-none ${className}`} aria-hidden="true">
      <defs>
        <linearGradient id="slCoverGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#35BA4E" />
          <stop offset="55%" stopColor="#1E8E34" />
          <stop offset="100%" stopColor="#126822" />
        </linearGradient>
        <linearGradient id="slPageLeft" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="80%" stopColor="#F5FBF2" />
          <stop offset="100%" stopColor="#DCEAD7" />
        </linearGradient>
        <linearGradient id="slPageRight" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#DDECD8" />
          <stop offset="22%" stopColor="#F8FCF6" />
          <stop offset="100%" stopColor="#FFFFFF" />
        </linearGradient>
        <filter id="slBookDrop" x="-15%" y="-15%" width="130%" height="140%">
          <feDropShadow dx="0" dy="3" stdDeviation="2.2" floodColor="#145822" floodOpacity="0.22" />
        </filter>
      </defs>

      <g filter="url(#slBookDrop)">
        {/* Outer green hardcover */}
        <path
          d="M6 12 C6 9.5, 8 8, 10.5 8 L28 10.5 C30 10.8, 31.3 12, 32 13.5 C32.7 12, 34 10.8, 36 10.5 L53.5 8 C56 8, 58 9.5, 58 12 L58 41.5 C58 43.8, 56.2 45.3, 53.8 45 L35.5 42.5 C33.8 42.2, 32.8 43.2, 32 44.5 C31.2 43.2, 30.2 42.2, 28.5 42.5 L10.2 45 C7.8 45.3, 6 43.8, 6 41.5 Z"
          fill="url(#slCoverGrad)"
        />
        {/* Left page stack */}
        <path
          d="M9.5 11.5 C16.5 10.2, 24.5 10.8, 31 14.5 L31 40.5 C24.5 37.5, 16.5 37, 9.5 39 Z"
          fill="url(#slPageLeft)"
          stroke="#CBE0C5"
          strokeWidth="0.7"
        />
        {/* Right page stack */}
        <path
          d="M54.5 11.5 C47.5 10.2, 39.5 10.8, 33 14.5 L33 40.5 C39.5 37.5, 47.5 37, 54.5 39 Z"
          fill="url(#slPageRight)"
          stroke="#CBE0C5"
          strokeWidth="0.7"
        />
        {/* Subtle page text lines */}
        <path
          d="M14 18.5 Q21.5 18 27 20 M14 24 Q21.5 23.5 27 25.5 M14 29.5 Q21.5 29 27 31"
          stroke="#98C99D"
          strokeWidth="1.2"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="M50 18.5 Q42.5 18 37 20 M50 24 Q42.5 23.5 37 25.5 M50 29.5 Q42.5 29 37 31"
          stroke="#98C99D"
          strokeWidth="1.2"
          strokeLinecap="round"
          fill="none"
        />
        {/* Center spine crease */}
        <line x1="32" y1="14" x2="32" y2="42" stroke="#18772A" strokeWidth="1.3" opacity="0.65" />
      </g>
    </svg>
  );
}

/**
 * Ceiling brass pendant lamp suspended from the top edge, casting warm studio light.
 */
export function HangingCeilingLamp() {
  return (
    <div
      className="hidden lg:flex flex-col items-center pointer-events-none select-none absolute top-0 left-1/2 -translate-x-1/2 z-10"
      aria-hidden="true"
    >
      <svg viewBox="0 0 120 70" className="w-[104px] min-[1440px]:w-[120px] h-[56px] min-[1440px]:h-[64px] overflow-visible">
        <defs>
          <linearGradient id="lampShadeMetal" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#6E4A29" />
            <stop offset="32%" stopColor="#B88754" />
            <stop offset="60%" stopColor="#8F6237" />
            <stop offset="100%" stopColor="#4F331A" />
          </linearGradient>
          <radialGradient id="lampWarmCone" cx="50%" cy="0%" r="85%">
            <stop offset="0%" stopColor="#FFE39E" stopOpacity="0.46" />
            <stop offset="45%" stopColor="#FFE9B5" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#FFF7E2" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="lampBulbGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFFDF2" />
            <stop offset="55%" stopColor="#FFD87D" />
            <stop offset="100%" stopColor="#F5A623" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Ambient downward light cone */}
        <polygon points="32,48 88,48 165,170 -45,170" fill="url(#lampWarmCone)" />

        {/* Cord from ceiling */}
        <line x1="60" y1="0" x2="60" y2="18" stroke="#4D3420" strokeWidth="2.4" />
        {/* Brass socket */}
        <rect x="53" y="15" width="14" height="8" rx="3" fill="#6F4C2B" />
        {/* Dome shade */}
        <path
          d="M52 21 C34 24, 24 36, 20 48 L100 48 C96 36, 86 24, 68 21 Z"
          fill="url(#lampShadeMetal)"
        />
        {/* Rim highlight */}
        <ellipse cx="60" cy="48" rx="40" ry="3.2" fill="#E8BA7A" opacity="0.45" />
        {/* Warm glowing bulb */}
        <circle cx="60" cy="48.5" r="7" fill="url(#lampBulbGlow)" />
        <ellipse cx="60" cy="48.5" rx="6.5" ry="4" fill="#FFF7D6" />
      </svg>
    </div>
  );
}

/**
 * Top-right hanging trailing green vines + small floating oak shelf with decorative books.
 */
export function HangingVinesAndWallShelf() {
  return (
    <div
      className="hidden xl:block pointer-events-none select-none relative w-[250px] min-[1440px]:w-[280px] h-[68px] shrink-0"
      aria-hidden="true"
    >
      {/* Hanging Trailing Vines (top-left of this vignette, cascading from top edge) */}
      <svg
        viewBox="0 0 180 115"
        className="w-[155px] min-[1440px]:w-[175px] h-[96px] min-[1440px]:h-[108px] absolute -top-3 -left-6 overflow-visible z-20"
      >
        <defs>
          <linearGradient id="vineLeafHi" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#9CE05D" />
            <stop offset="100%" stopColor="#4A9B32" />
          </linearGradient>
          <linearGradient id="vineLeafDp" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#65B845" />
            <stop offset="100%" stopColor="#2A6E21" />
          </linearGradient>
          <filter id="vineShadow" x="-15%" y="-10%" width="130%" height="130%">
            <feDropShadow dx="0" dy="3" stdDeviation="2.5" floodColor="#1B3E17" floodOpacity="0.16" />
          </filter>
        </defs>
        <g filter="url(#vineShadow)">
          {/* Hanging stems */}
          <path d="M26 0 Q20 42 28 84 M56 0 Q52 48 58 96 M92 0 Q96 36 88 74 M124 0 Q128 28 122 56" stroke="#3B7F2A" strokeWidth="1.7" fill="none" />
          {/* Top dense canopy */}
          <path d="M12 4 C2 12, 6 26, 20 22 C24 14, 22 4, 12 4 Z" fill="url(#vineLeafDp)" />
          <path d="M40 2 C28 12, 34 26, 48 22 C54 14, 48 4, 40 2 Z" fill="url(#vineLeafHi)" />
          <path d="M68 2 C58 14, 62 28, 76 22 C82 12, 76 2, 68 2 Z" fill="url(#vineLeafDp)" />
          <path d="M98 4 C86 14, 92 28, 108 22 C112 12, 106 4, 98 4 Z" fill="url(#vineLeafHi)" />
          <path d="M126 2 C116 12, 122 24, 134 18 C138 10, 134 2, 126 2 Z" fill="url(#vineLeafDp)" />
          {/* Mid hanging leaves */}
          <path d="M18 30 C6 36, 8 50, 22 48 C28 40, 26 32, 18 30 Z" fill="url(#vineLeafHi)" />
          <path d="M32 46 C42 42, 46 56, 34 62 C26 56, 26 48, 32 46 Z" fill="url(#vineLeafDp)" />
          <path d="M52 34 C40 42, 44 58, 56 54 C64 46, 60 36, 52 34 Z" fill="url(#vineLeafHi)" />
          <path d="M64 56 C76 54, 78 68, 64 72 C56 66, 56 58, 64 56 Z" fill="url(#vineLeafDp)" />
          <path d="M88 30 C76 38, 82 52, 94 48 C100 40, 96 32, 88 30 Z" fill="url(#vineLeafHi)" />
          <path d="M100 48 C110 46, 112 58, 100 62 C92 58, 92 50, 100 48 Z" fill="url(#vineLeafDp)" />
          <path d="M122 26 C112 34, 116 46, 128 42 C132 34, 128 28, 122 26 Z" fill="url(#vineLeafHi)" />
          {/* Lower trailing tips */}
          <path d="M26 66 C16 74, 20 88, 30 84 C34 76, 32 68, 26 66 Z" fill="url(#vineLeafHi)" />
          <path d="M56 76 C46 84, 50 98, 60 94 C64 86, 62 78, 56 76 Z" fill="url(#vineLeafHi)" />
          <path d="M88 60 C80 68, 84 78, 92 74 C96 68, 94 62, 88 60 Z" fill="url(#vineLeafDp)" />
        </g>
      </svg>

      {/* Small Floating Wall Shelf with Books (center-right) */}
      <svg
        viewBox="0 0 185 64"
        className="w-[168px] min-[1440px]:w-[185px] h-[58px] min-[1440px]:h-[64px] absolute bottom-0 right-1 overflow-visible z-10"
      >
        <defs>
          <linearGradient id="wallShelfOak" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ECC187" />
            <stop offset="55%" stopColor="#D39954" />
            <stop offset="100%" stopColor="#B37734" />
          </linearGradient>
          <filter id="miniShelfDrop" x="-10%" y="-20%" width="120%" height="160%">
            <feDropShadow dx="0" dy="5" stdDeviation="3.5" floodColor="#6E4B20" floodOpacity="0.22" />
          </filter>
        </defs>
        <g filter="url(#miniShelfDrop)">
          {/* Lying books on left */}
          <rect x="20" y="38" width="46" height="8.5" rx="2" fill="#467A45" />
          <rect x="23" y="40" width="40" height="4.5" rx="1" fill="#F4EFE0" />
          <rect x="24" y="31" width="38" height="7" rx="1.8" fill="#E8E2D0" stroke="#CCC3AF" strokeWidth="0.6" />

          {/* Upright leaning books on right */}
          <g transform="rotate(-8 90 46)">
            <rect x="82" y="10" width="13" height="37" rx="2" fill="#2F6644" />
            <line x1="84" y1="16" x2="93" y2="16" stroke="#D2B679" strokeWidth="1.2" />
          </g>
          <rect x="97" y="12" width="12" height="35" rx="2" fill="#D4923B" />
          <rect x="110" y="16" width="11" height="31" rx="2" fill="#3B6B82" />
          <rect x="122" y="13" width="13" height="34" rx="2" fill="#638748" />
          <rect x="136" y="19" width="11" height="28" rx="2" fill="#C4B699" />

          {/* Oak wall shelf plank */}
          <rect x="6" y="47" width="168" height="9.5" rx="3" fill="url(#wallShelfOak)" />
          <line x1="8" y1="48" x2="172" y2="48" stroke="#FCE5C2" strokeWidth="1" opacity="0.7" />
        </g>
      </svg>
    </div>
  );
}

/**
 * Potted green plant resting on the left side of the Undergraduate shelf.
 */
function ShelfPottedPlant({ className = "" }) {
  return (
    <div className={`relative select-none pointer-events-none shrink-0 ${className}`} aria-hidden="true">
      <svg viewBox="0 0 96 122" className="w-full h-full overflow-visible">
        <defs>
          <linearGradient id="shPotGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="55%" stopColor="#F4F0E7" />
            <stop offset="100%" stopColor="#D6CFC0" />
          </linearGradient>
          <linearGradient id="shLeafHi" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#A0DF67" />
            <stop offset="55%" stopColor="#58A83B" />
            <stop offset="100%" stopColor="#2D6E22" />
          </linearGradient>
          <linearGradient id="shLeafDp" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#65B845" />
            <stop offset="100%" stopColor="#24571A" />
          </linearGradient>
          <filter id="shPlantDrop" x="-20%" y="-15%" width="140%" height="140%">
            <feDropShadow dx="0" dy="4" stdDeviation="3" floodColor="#3B2912" floodOpacity="0.2" />
          </filter>
        </defs>

        <ellipse cx="48" cy="119" rx="26" ry="3.8" fill="rgba(75,50,18,0.22)" />
        <g filter="url(#shPlantDrop)">
          {/* Back foliage */}
          <path d="M44 74 C28 54, 16 32, 22 18 C34 26, 44 48, 46 74 Z" fill="url(#shLeafDp)" />
          <path d="M52 74 C68 54, 80 32, 74 18 C62 26, 52 48, 50 74 Z" fill="url(#shLeafDp)" />
          <path d="M48 70 C40 38, 44 14, 50 6 C58 18, 58 42, 50 70 Z" fill="url(#shLeafHi)" />
          {/* Spreading side leaves */}
          <path d="M38 76 C18 62, 6 44, 10 34 C22 40, 34 58, 42 76 Z" fill="url(#shLeafHi)" />
          <path d="M58 76 C78 62, 90 44, 86 34 C74 40, 62 58, 54 76 Z" fill="url(#shLeafHi)" />
          {/* Trailing spilling leaves */}
          <path d="M32 82 C16 80, 6 88, 12 98 C22 98, 30 92, 36 82 Z" fill="url(#shLeafHi)" />
          <path d="M64 82 C80 80, 90 88, 84 98 C74 98, 66 92, 60 82 Z" fill="url(#shLeafHi)" />
          <path d="M36 92 C26 102, 24 114, 32 116 C38 112, 40 100, 38 92 Z" fill="url(#shLeafDp)" />
          {/* White ceramic pot */}
          <ellipse cx="48" cy="78" rx="22" ry="4" fill="#4A3929" />
          <path
            d="M25 78 L71 78 L64 115 C63.5 118.5, 32.5 118.5, 32 115 Z"
            fill="url(#shPotGrad)"
            stroke="#DCD5C6"
            strokeWidth="0.9"
          />
          <rect x="23" y="75.5" width="50" height="5.5" rx="2.75" fill="#FFFFFF" stroke="#E2DBCD" strokeWidth="0.7" />
        </g>
      </svg>
    </div>
  );
}

/**
 * Vintage brass-mounted desktop Globe sitting on the Postgraduate shelf.
 */
function DesktopGlobe({ className = "" }) {
  return (
    <div className={`relative select-none pointer-events-none shrink-0 ${className}`} aria-hidden="true">
      <svg viewBox="0 0 110 130" className="w-full h-full overflow-visible">
        <defs>
          <radialGradient id="globeSphere" cx="38%" cy="32%" r="65%">
            <stop offset="0%" stopColor="#FFF0C4" />
            <stop offset="50%" stopColor="#E6BC72" />
            <stop offset="88%" stopColor="#C18C43" />
            <stop offset="100%" stopColor="#946224" />
          </radialGradient>
          <linearGradient id="globeBrass" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#7C5324" />
            <stop offset="40%" stopColor="#D6A456" />
            <stop offset="75%" stopColor="#9E6E30" />
            <stop offset="100%" stopColor="#5C3B16" />
          </linearGradient>
          <filter id="globeDrop" x="-20%" y="-15%" width="140%" height="140%">
            <feDropShadow dx="0" dy="5" stdDeviation="3.5" floodColor="#4E3412" floodOpacity="0.24" />
          </filter>
        </defs>

        <ellipse cx="55" cy="126" rx="30" ry="4" fill="rgba(75,50,18,0.25)" />
        <g filter="url(#globeDrop)">
          {/* Stepped wooden/brass pedestal */}
          <ellipse cx="55" cy="121" rx="24" ry="5" fill="#6E461F" />
          <ellipse cx="55" cy="118.5" rx="21" ry="4" fill="#9E6C35" />
          <rect x="50" y="98" width="10" height="20" rx="2" fill="url(#globeBrass)" />
          <ellipse cx="55" cy="100" rx="11" ry="3.2" fill="#B8833D" />

          {/* Tilted Meridian arc */}
          <path
            d="M42 15 A41 41 0 1 1 38 94"
            fill="none"
            stroke="url(#globeBrass)"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
          <circle cx="55" cy="12" r="3" fill="#B8833D" />

          {/* Globe sphere */}
          <circle cx="55" cy="54" r="35" fill="url(#globeSphere)" stroke="#B5823B" strokeWidth="0.8" />

          {/* Subtle stylized continents */}
          <g fill="#B37835" opacity="0.45">
            <path d="M36 36 C42 30, 52 32, 54 40 C56 46, 48 52, 44 50 C38 48, 32 42, 36 36 Z" />
            <path d="M46 56 C52 54, 58 60, 56 70 C54 78, 46 80, 44 72 C42 64, 42 58, 46 56 Z" />
            <path d="M62 34 C72 30, 82 38, 78 48 C74 54, 66 52, 62 46 C60 40, 60 36, 62 34 Z" />
            <path d="M68 58 C76 56, 80 64, 74 70 C68 72, 64 64, 68 58 Z" />
          </g>

          {/* Latitude/longitude faint lines */}
          <ellipse cx="55" cy="54" rx="35" ry="11" fill="none" stroke="#8F5D22" strokeWidth="0.6" opacity="0.28" />
          <ellipse cx="55" cy="54" rx="16" ry="35" fill="none" stroke="#8F5D22" strokeWidth="0.6" opacity="0.28" />
          {/* Specular sphere highlight */}
          <ellipse cx="42" cy="36" rx="11" ry="7" transform="rotate(-25 42 36)" fill="#FFFFFF" opacity="0.34" />
        </g>
      </svg>
    </div>
  );
}

/**
 * Pair of leaning hardcover books resting on the right end of the Postgraduate shelf.
 */
function StandingBookStack({ className = "" }) {
  return (
    <div className={`relative select-none pointer-events-none shrink-0 ${className}`} aria-hidden="true">
      <svg viewBox="0 0 92 108" className="w-full h-full overflow-visible">
        <defs>
          <linearGradient id="stBookGreen" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#3B7A54" />
            <stop offset="65%" stopColor="#26593A" />
            <stop offset="100%" stopColor="#1B422A" />
          </linearGradient>
          <linearGradient id="stBookGold" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#EBB45A" />
            <stop offset="65%" stopColor="#CC8D34" />
            <stop offset="100%" stopColor="#A66B1D" />
          </linearGradient>
          <filter id="stBooksDrop" x="-20%" y="-15%" width="140%" height="140%">
            <feDropShadow dx="0" dy="4" stdDeviation="3" floodColor="#4E3412" floodOpacity="0.22" />
          </filter>
        </defs>

        <ellipse cx="48" cy="104" rx="34" ry="3.8" fill="rgba(75,50,18,0.22)" />
        <g filter="url(#stBooksDrop)">
          {/* Leaning forest green book */}
          <g transform="rotate(11 32 98)">
            <rect x="16" y="14" width="27" height="86" rx="3" fill="url(#stBookGreen)" />
            <rect x="40" y="17" width="4" height="80" fill="#F2EAD8" />
            <line x1="19" y1="25" x2="38" y2="25" stroke="#85B896" strokeWidth="1.3" opacity="0.6" />
            <line x1="19" y1="88" x2="38" y2="88" stroke="#85B896" strokeWidth="1.3" opacity="0.6" />
          </g>
          {/* Upright ochre-gold book */}
          <g transform="rotate(2 64 98)">
            <rect x="48" y="8" width="26" height="94" rx="3" fill="url(#stBookGold)" />
            <rect x="71" y="11" width="4" height="88" fill="#F7F0E2" />
            <line x1="51" y1="20" x2="69" y2="20" stroke="#FFE5B2" strokeWidth="1.4" opacity="0.7" />
            <line x1="51" y1="90" x2="69" y2="90" stroke="#FFE5B2" strokeWidth="1.4" opacity="0.7" />
          </g>
        </g>
      </svg>
    </div>
  );
}

const BOOK_THEMES = {
  ug1: {
    coverBg: "linear-gradient(155deg, #CAEEA9 0%, #A9DF7F 58%, #90CE63 100%)",
    spineBg: "linear-gradient(90deg, #4E9434 0%, #72BD52 32%, #59A33D 72%, #3E7B27 100%)",
    bandColor: "#F5C443",
    ribbonBg: "linear-gradient(180deg, #FBD24D 0%, #E79B12 100%)",
    titleColor: "#14351A",
    iconColor: "#1D7B30",
    borderColor: "rgba(92, 165, 62, 0.35)",
    shadowColor: "rgba(56, 110, 32, 0.24)",
    rowAccent: "hover:border-[#248D37]/50 hover:bg-[#F5FBF1]",
    Icon: GraduationCap,
  },
  ug2: {
    coverBg: "linear-gradient(155deg, #FFE4A1 0%, #FDD06B 58%, #F8BC45 100%)",
    spineBg: "linear-gradient(90deg, #CC7E12 0%, #F0AA37 32%, #DA8D1E 72%, #B36A0B 100%)",
    bandColor: "#FFF1C4",
    ribbonBg: "linear-gradient(180deg, #F79433 0%, #D95B16 100%)",
    titleColor: "#3D2203",
    iconColor: "#9B5608",
    borderColor: "rgba(218, 141, 30, 0.38)",
    shadowColor: "rgba(155, 92, 14, 0.24)",
    rowAccent: "hover:border-amber-400 hover:bg-amber-50/70",
    Icon: Layers,
  },
  ug3: {
    coverBg: "linear-gradient(155deg, #B5E0FC 0%, #83C7F8 58%, #65B2F1 100%)",
    spineBg: "linear-gradient(90deg, #2773C7 0%, #52A0ED 32%, #3484DB 72%, #1D5CA8 100%)",
    bandColor: "#D9EEFF",
    ribbonBg: "linear-gradient(180deg, #3A96F5 0%, #1765C2 100%)",
    titleColor: "#0E2D4C",
    iconColor: "#165A9C",
    borderColor: "rgba(52, 132, 219, 0.36)",
    shadowColor: "rgba(25, 88, 162, 0.24)",
    rowAccent: "hover:border-sky-400 hover:bg-sky-50/70",
    Icon: Trophy,
  },
  pg1: {
    coverBg: "linear-gradient(155deg, #DAC0FF 0%, #BD94FA 58%, #A576F3 100%)",
    spineBg: "linear-gradient(90deg, #6333C4 0%, #9262ED 32%, #7644D6 72%, #4E24A3 100%)",
    bandColor: "#EFE2FF",
    ribbonBg: "linear-gradient(180deg, #A26FF7 0%, #6D35D9 100%)",
    titleColor: "#291054",
    iconColor: "#5423A6",
    borderColor: "rgba(118, 68, 214, 0.36)",
    shadowColor: "rgba(86, 40, 172, 0.24)",
    rowAccent: "hover:border-violet-400 hover:bg-violet-50/70",
    Icon: Laptop,
  },
  pg2: {
    coverBg: "linear-gradient(155deg, #FFC2D4 0%, #FF96B5 58%, #F8749D 100%)",
    spineBg: "linear-gradient(90deg, #C73766 0%, #F26896 32%, #DC4779 72%, #A62651 100%)",
    bandColor: "#FFE2EB",
    ribbonBg: "linear-gradient(180deg, #F55B8B 0%, #C82559 100%)",
    titleColor: "#5B0C29",
    iconColor: "#9D1C49",
    borderColor: "rgba(220, 71, 121, 0.36)",
    shadowColor: "rgba(165, 36, 80, 0.24)",
    rowAccent: "hover:border-rose-400 hover:bg-rose-50/70",
    Icon: Layers,
  },
};

/**
 * Tactile 3D Hardcover Book Card resting on a wooden shelf.
 */
function TactileYearBook({
  title,
  themeKey,
  oddCount,
  evenCount,
  wide = false,
  dimmed = false,
  onOpenSemester,
}) {
  const theme = BOOK_THEMES[themeKey] || BOOK_THEMES.ug1;
  const EmblemIcon = theme.Icon;

  return (
    <div
      onClick={() => onOpenSemester(oddCount > 0 || evenCount === 0 ? 1 : 2)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onOpenSemester(oddCount > 0 || evenCount === 0 ? 1 : 2);
        }
      }}
      className={`group relative flex select-none cursor-pointer transition-all duration-300 ease-out hover:-translate-y-1.5 focus:outline-none ${
        dimmed ? "opacity-45 hover:opacity-90" : "opacity-100"
      }`}
      style={{
        filter: `drop-shadow(0 10px 14px ${theme.shadowColor})`,
      }}
    >
      {/* Left 3D Book Spine */}
      <div
        className="w-[18px] min-[1440px]:w-[22px] rounded-l-[7px] relative shrink-0 flex flex-col justify-between py-3.5"
        style={{
          background: theme.spineBg,
          boxShadow: "inset 1px 0 1px rgba(255,255,255,0.3), inset -2px 0 3px rgba(0,0,0,0.18)",
        }}
      >
        {/* Top spine bands */}
        <div className="space-y-1">
          <div className="h-[2.5px] w-full opacity-75" style={{ backgroundColor: theme.bandColor }} />
          <div className="h-[1.5px] w-full opacity-55" style={{ backgroundColor: theme.bandColor }} />
        </div>
        {/* Bottom spine bands */}
        <div className="space-y-1">
          <div className="h-[1.5px] w-full opacity-55" style={{ backgroundColor: theme.bandColor }} />
          <div className="h-[2.5px] w-full opacity-75" style={{ backgroundColor: theme.bandColor }} />
        </div>
      </div>

      {/* Main Book Cover */}
      <div
        className={`relative flex-1 rounded-r-[14px] border border-l-0 flex flex-col justify-between ${
          wide
            ? "px-3.5 py-2.5 min-[1440px]:px-4 min-[1440px]:py-3"
            : "px-3 py-2.5 min-[1440px]:px-3.5 min-[1440px]:py-3"
        }`}
        style={{
          background: theme.coverBg,
          borderColor: theme.borderColor,
          boxShadow:
            "inset 2px 0 4px rgba(0,0,0,0.08), inset 0 1.5px 0 rgba(255,255,255,0.65), inset -2px -2px 6px rgba(0,0,0,0.05)",
        }}
      >
        {/* Top-Right Ribbon Bookmark */}
        <div
          aria-hidden="true"
          className="absolute -top-1 right-4 w-[14px] h-[24px] min-[1440px]:w-[16px] min-[1440px]:h-[27px] shadow-sm transition-transform duration-300 group-hover:translate-y-0.5"
          style={{
            background: theme.ribbonBg,
            clipPath: "polygon(0 0, 100% 0, 100% 100%, 50% 76%, 0 100%)",
          }}
        />

        {/* Cover Header / Emblem */}
        {wide ? (
          <div className="flex items-center justify-between gap-2 pr-6 mb-2 min-[1440px]:mb-2.5">
            <h3
              className="text-[16px] min-[1440px]:text-[19px] font-extrabold tracking-tight leading-tight"
              style={{ color: theme.titleColor }}
            >
              {title}
            </h3>
            <EmblemIcon
              className="w-7 h-7 min-[1440px]:w-8 min-[1440px]:h-8 stroke-[1.7] shrink-0"
              style={{ color: theme.iconColor }}
            />
          </div>
        ) : (
          <div className="flex flex-col items-center text-center pt-0.5 mb-2 min-[1440px]:mb-2.5">
            <h3
              className="text-[16px] min-[1440px]:text-[19px] font-extrabold tracking-tight leading-tight"
              style={{ color: theme.titleColor }}
            >
              {title}
            </h3>
            <EmblemIcon
              className="w-7 h-7 min-[1440px]:w-8 min-[1440px]:h-8 stroke-[1.7] mt-1"
              style={{ color: theme.iconColor }}
            />
          </div>
        )}

        {/* Odd & Even Semester Interactive Rows */}
        <div className="space-y-1.5">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpenSemester(1);
            }}
            className={`w-full bg-white/95 backdrop-blur-xs border border-white/80 rounded-[9px] px-2.5 py-1.5 min-[1440px]:py-2 flex items-center justify-between gap-2 shadow-[0_2px_6px_rgba(0,0,0,0.06)] transition-all cursor-pointer ${theme.rowAccent}`}
          >
            <span className="flex items-center gap-1.5 text-[11px] min-[1440px]:text-[12px] font-bold text-[#1C2C20] truncate">
              <Calendar className="w-3.5 h-3.5 text-[#5D6D61] shrink-0" />
              <span>Odd Semester</span>
            </span>
            <span className="flex items-center gap-0.5 text-[10.5px] min-[1440px]:text-[11px] font-semibold text-[#5E6F63] shrink-0 tabular-nums">
              <span>{oddCount} {oddCount === 1 ? "Subject" : "Subjects"}</span>
              <ChevronRight className="w-3 h-3 text-[#829386]" />
            </span>
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpenSemester(2);
            }}
            className={`w-full bg-white/95 backdrop-blur-xs border border-white/80 rounded-[9px] px-2.5 py-1.5 min-[1440px]:py-2 flex items-center justify-between gap-2 shadow-[0_2px_6px_rgba(0,0,0,0.06)] transition-all cursor-pointer ${theme.rowAccent}`}
          >
            <span className="flex items-center gap-1.5 text-[11px] min-[1440px]:text-[12px] font-bold text-[#1C2C20] truncate">
              <Calendar className="w-3.5 h-3.5 text-[#5D6D61] shrink-0" />
              <span>Even Semester</span>
            </span>
            <span className="flex items-center gap-0.5 text-[10.5px] min-[1440px]:text-[11px] font-semibold text-[#5E6F63] shrink-0 tabular-nums">
              <span>{evenCount} {evenCount === 1 ? "Subject" : "Subjects"}</span>
              <ChevronRight className="w-3 h-3 text-[#829386]" />
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}

/**
 * Full Two-Shelf Study Library Component (Undergraduate & Postgraduate shelves).
 */
export function StudyLibraryShelf({
  ugFilterPills,
  pgFilterPills,
  selectedClassFilter,
  onSelectClassFilter,
  viewMode,
  onChangeViewMode,
  yearStats,
  onOpenYearSemester,
  showUgShelf,
  showPgShelf,
}) {
  const ugBooks = [
    { key: "UG_Y1", title: "1st Year", themeKey: "ug1", classes: ["UG_1A", "UG_1B"] },
    { key: "UG_Y2", title: "2nd Year", themeKey: "ug2", classes: ["UG_2A", "UG_2B"] },
    { key: "UG_Y3", title: "3rd Year", themeKey: "ug3", classes: ["UG_3A", "UG_3B"] },
  ];

  const pgBooks = [
    { key: "PG_Y1", title: "PG 1st Year", themeKey: "pg1", classes: ["PG_1A"] },
    { key: "PG_Y2", title: "PG 2nd Year", themeKey: "pg2", classes: ["PG_2A"] },
  ];

  return (
    <div className="space-y-3 min-[1440px]:space-y-4">
      {/* ═══════════════════════════════════════════════════
           SHELF 1 — UNDERGRADUATE
         ═══════════════════════════════════════════════════ */}
      {showUgShelf && (
        <section className="rounded-[22px] bg-[#FAF7EE] border border-[#E7DEC8] shadow-[0_10px_28px_-14px_rgba(95,70,28,0.16)] overflow-hidden">
          {/* Shelf Top Header Bar */}
          <div className="px-4 py-2 min-[1440px]:py-2.5 flex flex-wrap items-center justify-between gap-2.5 bg-[#FCFAF3] border-b border-[#EDE5D2]">
            <div className="flex items-center gap-2">
              <GraduationCap className="w-4.5 h-4.5 text-[#1A3321]" />
              <h2 className="text-[14px] min-[1440px]:text-[15.5px] font-extrabold text-[#15241A] tracking-tight">
                Undergraduate
              </h2>
            </div>

            {/* Class Filter Pills */}
            <div className="flex items-center gap-1.5 flex-wrap justify-center">
              <button
                type="button"
                onClick={() => onSelectClassFilter("ALL")}
                className={`px-3 py-1 rounded-full text-[11px] font-bold transition-all cursor-pointer border ${
                  selectedClassFilter === "ALL"
                    ? "bg-[#175123] text-white border-[#12401B] shadow-xs"
                    : "bg-white text-[#4A5B4E] border-[#E4DEC9] hover:bg-[#F3EFE2]"
                }`}
              >
                All Classes
              </button>
              {ugFilterPills.map((cls) => {
                const shortLabel = cls.replace("UG_", "");
                const active = selectedClassFilter === cls;
                return (
                  <button
                    key={cls}
                    type="button"
                    onClick={() => onSelectClassFilter(active ? "ALL" : cls)}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition-all cursor-pointer border ${
                      active
                        ? "bg-[#175123] text-white border-[#12401B] shadow-xs"
                        : "bg-white text-[#4A5B4E] border-[#E4DEC9] hover:bg-[#F3EFE2]"
                    }`}
                  >
                    {shortLabel}
                  </button>
                );
              })}
            </div>

            {/* Grid / List View Switcher */}
            <div className="flex items-center p-0.5 bg-white border border-[#E4DEC9] rounded-full shadow-2xs">
              <button
                type="button"
                onClick={() => onChangeViewMode("grid")}
                className={`w-7 h-7 rounded-full flex items-center justify-center transition-all cursor-pointer ${
                  viewMode === "grid"
                    ? "bg-[#248D37] text-white shadow-xs"
                    : "text-[#6D7D71] hover:text-[#15241A]"
                }`}
                title="Shelf View"
                aria-label="Shelf View"
              >
                <LayoutGrid className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onChangeViewMode("list")}
                className={`w-7 h-7 rounded-full flex items-center justify-center transition-all cursor-pointer ${
                  viewMode === "list"
                    ? "bg-[#248D37] text-white shadow-xs"
                    : "text-[#6D7D71] hover:text-[#15241A]"
                }`}
                title="List View"
                aria-label="List View"
              >
                <List className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Recessed Bookshelf Niche */}
          <div
            className="relative px-4 pt-3 min-[1440px]:pt-4"
            style={{
              background: "linear-gradient(180deg, #F1EAD8 0%, #FAF5E8 34%, #FDFBF3 100%)",
              boxShadow:
                "inset 0 10px 22px -10px rgba(105,76,30,0.20), inset 8px 0 16px -12px rgba(105,76,30,0.14), inset -8px 0 16px -12px rgba(105,76,30,0.14)",
            }}
          >
            {/* Warm soffit spotlight glows */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-16 opacity-85"
              style={{
                background:
                  "radial-gradient(130px 42px at 26% 0%, rgba(255,228,162,0.55), transparent 75%), radial-gradient(130px 42px at 53% 0%, rgba(255,228,162,0.55), transparent 75%), radial-gradient(130px 42px at 80% 0%, rgba(255,228,162,0.55), transparent 75%)",
              }}
            />

            {/* Shelf Contents: Left Plant + 3 UG Year Books */}
            <div className="relative z-10 flex items-end gap-3 xl:gap-5 px-1 md:px-3">
              <ShelfPottedPlant className="hidden lg:block w-[68px] h-[88px] min-[1440px]:w-[82px] min-[1440px]:h-[104px] -mb-0.5 mr-1" />

              <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-3.5 xl:gap-5 pb-1.5 items-end">
                {ugBooks.map((book) => {
                  const stats = yearStats[book.key] || { oddCount: 0, evenCount: 0 };
                  const isDimmed =
                    selectedClassFilter !== "ALL" && !book.classes.includes(selectedClassFilter);
                  return (
                    <TactileYearBook
                      key={book.key}
                      title={book.title}
                      themeKey={book.themeKey}
                      oddCount={stats.oddCount}
                      evenCount={stats.evenCount}
                      dimmed={isDimmed}
                      onOpenSemester={(sem) => onOpenYearSemester(book, sem)}
                    />
                  );
                })}
              </div>
            </div>

            {/* Warm Oak Wooden Shelf Plank */}
            <div className="relative -mx-4 mt-0.5">
              <div
                className="h-[13px] min-[1440px]:h-[15px] w-full border-t border-[#FAE3BB]"
                style={{
                  background: "linear-gradient(180deg, #EFC58C 0%, #D99F5B 52%, #B67A37 100%)",
                  boxShadow: "0 6px 14px -2px rgba(88, 55, 16, 0.28)",
                }}
              />
            </div>
          </div>
        </section>
      )}

      {/* ═══════════════════════════════════════════════════
           SHELF 2 — POSTGRADUATE
         ═══════════════════════════════════════════════════ */}
      {showPgShelf && (
        <section className="rounded-[22px] bg-[#FAF7EE] border border-[#E7DEC8] shadow-[0_10px_28px_-14px_rgba(95,70,28,0.16)] overflow-hidden">
          {/* Shelf Top Header Bar */}
          <div className="px-4 py-2 min-[1440px]:py-2.5 flex flex-wrap items-center justify-between gap-2.5 bg-[#FCFAF3] border-b border-[#EDE5D2]">
            <div className="flex items-center gap-2">
              <GraduationCap className="w-4.5 h-4.5 text-[#1A3321]" />
              <h2 className="text-[14px] min-[1440px]:text-[15.5px] font-extrabold text-[#15241A] tracking-tight">
                Postgraduate
              </h2>
            </div>

            {pgFilterPills.length > 0 && (
              <div className="flex items-center gap-1.5 flex-wrap">
                {pgFilterPills.map((cls) => {
                  const active = selectedClassFilter === cls;
                  return (
                    <button
                      key={cls}
                      type="button"
                      onClick={() => onSelectClassFilter(active ? "ALL" : cls)}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition-all cursor-pointer border ${
                        active
                          ? "bg-[#175123] text-white border-[#12401B] shadow-xs"
                          : "bg-white text-[#4A5B4E] border-[#E4DEC9] hover:bg-[#F3EFE2]"
                      }`}
                    >
                      {cls.replace("_", " ")}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Right balance spacer when PG pills present or when UG shelf hidden */}
            {!showUgShelf && (
              <div className="flex items-center p-0.5 bg-white border border-[#E4DEC9] rounded-full shadow-2xs">
                <button
                  type="button"
                  onClick={() => onChangeViewMode("grid")}
                  className={`w-7 h-7 rounded-full flex items-center justify-center transition-all cursor-pointer ${
                    viewMode === "grid"
                      ? "bg-[#248D37] text-white shadow-xs"
                      : "text-[#6D7D71] hover:text-[#15241A]"
                  }`}
                  title="Shelf View"
                >
                  <LayoutGrid className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onChangeViewMode("list")}
                  className={`w-7 h-7 rounded-full flex items-center justify-center transition-all cursor-pointer ${
                    viewMode === "list"
                      ? "bg-[#248D37] text-white shadow-xs"
                      : "text-[#6D7D71] hover:text-[#15241A]"
                  }`}
                  title="List View"
                >
                  <List className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>

          {/* Recessed Bookshelf Niche */}
          <div
            className="relative px-4 pt-3 min-[1440px]:pt-4"
            style={{
              background: "linear-gradient(180deg, #F1EAD8 0%, #FAF5E8 34%, #FDFBF3 100%)",
              boxShadow:
                "inset 0 10px 22px -10px rgba(105,76,30,0.20), inset 8px 0 16px -12px rgba(105,76,30,0.14), inset -8px 0 16px -12px rgba(105,76,30,0.14)",
            }}
          >
            {/* Warm soffit spotlight glows */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-16 opacity-85"
              style={{
                background:
                  "radial-gradient(150px 42px at 36% 0%, rgba(255,228,162,0.55), transparent 75%), radial-gradient(150px 42px at 66% 0%, rgba(255,228,162,0.55), transparent 75%)",
              }}
            />

            {/* Shelf Contents: Desktop Globe + 2 Wide PG Year Books + Standing Books */}
            <div className="relative z-10 flex items-end justify-between gap-4 xl:gap-6 px-2 md:px-4">
              <DesktopGlobe className="hidden lg:block w-[82px] h-[96px] min-[1440px]:w-[96px] min-[1440px]:h-[112px] -mb-0.5" />

              <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4 xl:gap-6 pb-1.5 max-w-[760px] mx-auto items-end">
                {pgBooks.map((book) => {
                  const stats = yearStats[book.key] || { oddCount: 0, evenCount: 0 };
                  const isDimmed =
                    selectedClassFilter !== "ALL" && !book.classes.includes(selectedClassFilter);
                  return (
                    <TactileYearBook
                      key={book.key}
                      title={book.title}
                      themeKey={book.themeKey}
                      oddCount={stats.oddCount}
                      evenCount={stats.evenCount}
                      wide
                      dimmed={isDimmed}
                      onOpenSemester={(sem) => onOpenYearSemester(book, sem)}
                    />
                  );
                })}
              </div>

              <StandingBookStack className="hidden lg:block w-[74px] h-[88px] min-[1440px]:w-[88px] min-[1440px]:h-[102px] -mb-0.5" />
            </div>

            {/* Warm Oak Wooden Shelf Plank */}
            <div className="relative -mx-4 mt-0.5">
              <div
                className="h-[13px] min-[1440px]:h-[15px] w-full border-t border-[#FAE3BB]"
                style={{
                  background: "linear-gradient(180deg, #EFC58C 0%, #D99F5B 52%, #B67A37 100%)",
                  boxShadow: "0 6px 14px -2px rgba(88, 55, 16, 0.28)",
                }}
              />
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
