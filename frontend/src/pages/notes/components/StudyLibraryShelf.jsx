import { Calendar, ChevronRight, GraduationCap, Laptop, Layers, Trophy } from "lucide-react";

/**
 * 3D-styled Open Green Book emblem for the Study Library header.
 */
export function OpenGreenBookLogo({ className = "w-12 h-10" }) {
  return (
    <svg viewBox="0 0 64 52" className={`shrink-0 select-none ${className}`} aria-hidden="true">
      <defs>
        <linearGradient id="slCoverGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#3AC253" />
          <stop offset="55%" stopColor="#1E8E34" />
          <stop offset="100%" stopColor="#126822" />
        </linearGradient>
        <linearGradient id="slPageLeft" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="82%" stopColor="#F5FBF2" />
          <stop offset="100%" stopColor="#D8E8D3" />
        </linearGradient>
        <linearGradient id="slPageRight" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#D8E8D3" />
          <stop offset="20%" stopColor="#F8FCF6" />
          <stop offset="100%" stopColor="#FFFFFF" />
        </linearGradient>
        <filter id="slBookDrop" x="-15%" y="-15%" width="130%" height="140%">
          <feDropShadow dx="0" dy="3" stdDeviation="2.4" floodColor="#145822" floodOpacity="0.24" />
        </filter>
      </defs>

      <g filter="url(#slBookDrop)">
        <path
          d="M6 12 C6 9.5, 8 8, 10.5 8 L28 10.5 C30 10.8, 31.3 12, 32 13.5 C32.7 12, 34 10.8, 36 10.5 L53.5 8 C56 8, 58 9.5, 58 12 L58 41.5 C58 43.8, 56.2 45.3, 53.8 45 L35.5 42.5 C33.8 42.2, 32.8 43.2, 32 44.5 C31.2 43.2, 30.2 42.2, 28.5 42.5 L10.2 45 C7.8 45.3, 6 43.8, 6 41.5 Z"
          fill="url(#slCoverGrad)"
        />
        <path
          d="M9.5 11.5 C16.5 10.2, 24.5 10.8, 31 14.5 L31 40.5 C24.5 37.5, 16.5 37, 9.5 39 Z"
          fill="url(#slPageLeft)"
          stroke="#C7DEC1"
          strokeWidth="0.7"
        />
        <path
          d="M54.5 11.5 C47.5 10.2, 39.5 10.8, 33 14.5 L33 40.5 C39.5 37.5, 47.5 37, 54.5 39 Z"
          fill="url(#slPageRight)"
          stroke="#C7DEC1"
          strokeWidth="0.7"
        />
        <path
          d="M14 18.5 Q21.5 18 27 20 M14 24 Q21.5 23.5 27 25.5 M14 29.5 Q21.5 29 27 31"
          stroke="#92C798"
          strokeWidth="1.2"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="M50 18.5 Q42.5 18 37 20 M50 24 Q42.5 23.5 37 25.5 M50 29.5 Q42.5 29 37 31"
          stroke="#92C798"
          strokeWidth="1.2"
          strokeLinecap="round"
          fill="none"
        />
        <line x1="32" y1="14" x2="32" y2="42" stroke="#18772A" strokeWidth="1.3" opacity="0.65" />
      </g>
    </svg>
  );
}

/**
 * Ceiling brass pendant lamp suspended from top-center, with warm tungsten bulb & light beam.
 */
export function HangingCeilingLamp() {
  return (
    <div
      className="hidden lg:flex flex-col items-center pointer-events-none select-none absolute top-0 left-1/2 -translate-x-1/2 z-10"
      aria-hidden="true"
    >
      <svg viewBox="0 0 160 88" className="w-[140px] min-[1440px]:w-[160px] h-[72px] min-[1440px]:h-[84px] overflow-visible">
        <defs>
          <linearGradient id="lampShadeMetal" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#5C3D21" />
            <stop offset="28%" stopColor="#B88753" />
            <stop offset="52%" stopColor="#D6A972" />
            <stop offset="78%" stopColor="#8B5E34" />
            <stop offset="100%" stopColor="#4A2F17" />
          </linearGradient>
          <radialGradient id="lampWarmCone" cx="50%" cy="0%" r="88%">
            <stop offset="0%" stopColor="#FFE08B" stopOpacity="0.54" />
            <stop offset="45%" stopColor="#FFEBB4" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#FFF8E5" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="lampBulbGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="42%" stopColor="#FFE58F" />
            <stop offset="75%" stopColor="#FBBF24" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
          </radialGradient>
        </defs>

        <polygon points="44,54 116,54 220,210 -60,210" fill="url(#lampWarmCone)" />
        <line x1="80" y1="0" x2="80" y2="20" stroke="#3D2817" strokeWidth="2.8" />
        <rect x="73" y="16" width="14" height="9" rx="3" fill="#6D4A28" />
        <path
          d="M71 23 C50 26, 37 39, 32 54 L128 54 C123 39, 110 26, 89 23 Z"
          fill="url(#lampShadeMetal)"
        />
        <ellipse cx="80" cy="54" rx="46" ry="5.5" fill="#9E6F36" />
        <ellipse cx="80" cy="54" rx="42" ry="4" fill="#FFD980" opacity="0.72" />
        <circle cx="80" cy="56" r="14" fill="url(#lampBulbGlow)" />
        <ellipse cx="80" cy="55" rx="8" ry="5.5" fill="#FFFDF4" />
      </svg>
    </div>
  );
}

/**
 * Top-right cascading green pothos vines + floating warm oak shelf with miniature books.
 */
export function HangingVinesAndWallShelf() {
  return (
    <div
      className="hidden xl:block pointer-events-none select-none relative w-[290px] min-[1440px]:w-[320px] h-[78px] shrink-0"
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 220 120"
        className="w-[195px] min-[1440px]:w-[215px] h-[106px] min-[1440px]:h-[118px] absolute -top-3 -left-10 overflow-visible z-20"
      >
        <defs>
          <linearGradient id="vLeafBright" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#A6E45D" />
            <stop offset="60%" stopColor="#64B83E" />
            <stop offset="100%" stopColor="#3B8226" />
          </linearGradient>
          <linearGradient id="vLeafMid" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#77C94F" />
            <stop offset="100%" stopColor="#2D6E20" />
          </linearGradient>
          <linearGradient id="vLeafDark" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#4F9634" />
            <stop offset="100%" stopColor="#1F5216" />
          </linearGradient>
          <filter id="vineDrop" x="-15%" y="-10%" width="130%" height="135%">
            <feDropShadow dx="0" dy="3" stdDeviation="2.5" floodColor="#1D4415" floodOpacity="0.18" />
          </filter>
        </defs>

        <g filter="url(#vineDrop)">
          <path d="M24 0 C18 28, 28 56, 22 86" stroke="#3D7C29" strokeWidth="1.6" fill="none" />
          <path d="M56 0 C50 34, 62 68, 54 104" stroke="#3D7C29" strokeWidth="1.7" fill="none" />
          <path d="M94 0 C98 28, 86 58, 92 84" stroke="#3D7C29" strokeWidth="1.6" fill="none" />
          <path d="M132 0 C128 24, 138 48, 132 70" stroke="#3D7C29" strokeWidth="1.5" fill="none" />
          <path d="M166 0 C170 18, 162 34, 166 48" stroke="#3D7C29" strokeWidth="1.4" fill="none" />

          <path d="M23 12 C10 10, 6 24, 18 28 C26 24, 28 16, 23 12 Z" fill="url(#vLeafDark)" />
          <path d="M24 28 C36 26, 38 40, 26 44 C18 40, 18 32, 24 28 Z" fill="url(#vLeafBright)" />
          <path d="M22 48 C10 46, 6 60, 18 64 C26 60, 26 52, 22 48 Z" fill="url(#vLeafMid)" />
          <path d="M22 68 C32 68, 34 82, 22 88 C14 82, 16 72, 22 68 Z" fill="url(#vLeafBright)" />

          <path d="M55 6 C40 6, 38 22, 52 24 C60 20, 62 10, 55 6 Z" fill="url(#vLeafBright)" />
          <path d="M56 24 C70 22, 72 38, 58 40 C50 36, 50 28, 56 24 Z" fill="url(#vLeafDark)" />
          <path d="M55 44 C40 42, 38 58, 52 60 C60 56, 60 48, 55 44 Z" fill="url(#vLeafBright)" />
          <path d="M56 64 C70 62, 72 78, 58 80 C50 76, 50 68, 56 64 Z" fill="url(#vLeafMid)" />
          <path d="M54 84 C42 84, 42 100, 54 106 C62 100, 62 88, 54 84 Z" fill="url(#vLeafBright)" />

          <path d="M94 8 C80 8, 80 22, 92 26 C100 22, 100 12, 94 8 Z" fill="url(#vLeafMid)" />
          <path d="M92 28 C106 26, 108 40, 94 44 C86 40, 86 32, 92 28 Z" fill="url(#vLeafBright)" />
          <path d="M90 48 C78 48, 78 62, 90 66 C98 62, 96 52, 90 48 Z" fill="url(#vLeafDark)" />
          <path d="M92 66 C102 68, 102 80, 92 86 C84 80, 86 70, 92 66 Z" fill="url(#vLeafBright)" />

          <path d="M132 6 C118 6, 118 20, 130 22 C138 18, 138 10, 132 6 Z" fill="url(#vLeafBright)" />
          <path d="M134 26 C146 24, 148 38, 134 40 C128 36, 128 30, 134 26 Z" fill="url(#vLeafMid)" />
          <path d="M132 46 C120 48, 122 64, 132 68 C140 62, 140 50, 132 46 Z" fill="url(#vLeafBright)" />
          <path d="M166 4 C154 6, 156 18, 166 20 C174 16, 174 8, 166 4 Z" fill="url(#vLeafDark)" />
          <path d="M166 24 C176 24, 176 38, 166 42 C158 38, 160 28, 166 24 Z" fill="url(#vLeafBright)" />

          <path
            d="M19 14 L18 24 M52 8 L52 20 M57 26 L58 36 M53 46 L52 56 M93 10 L92 22 M131 8 L130 19"
            stroke="rgba(235,255,215,0.45)"
            strokeWidth="0.9"
            strokeLinecap="round"
          />
        </g>
      </svg>

      <svg
        viewBox="0 0 210 68"
        className="w-[186px] min-[1440px]:w-[205px] h-[60px] min-[1440px]:h-[66px] absolute bottom-0 right-1 overflow-visible z-10"
      >
        <defs>
          <linearGradient id="wallShelfOak" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#F0C68C" />
            <stop offset="50%" stopColor="#D79D57" />
            <stop offset="100%" stopColor="#B47632" />
          </linearGradient>
          <filter id="miniShelfDrop" x="-10%" y="-20%" width="120%" height="160%">
            <feDropShadow dx="0" dy="6" stdDeviation="4" floodColor="#6E4B20" floodOpacity="0.24" />
          </filter>
        </defs>

        <g filter="url(#miniShelfDrop)">
          <rect x="20" y="42" width="48" height="8" rx="1.8" fill="#467A45" />
          <rect x="23" y="44" width="42" height="4" rx="1" fill="#F4EFE0" />
          <rect x="22" y="34.5" width="44" height="7" rx="1.6" fill="#EBE5D5" stroke="#CFC6B2" strokeWidth="0.6" />

          <g transform="rotate(-10 92 50)">
            <rect x="84" y="13" width="13" height="38" rx="2" fill="#2F6644" />
            <line x1="86" y1="19" x2="95" y2="19" stroke="#D2B679" strokeWidth="1.2" />
          </g>
          <rect x="99" y="13" width="12" height="37" rx="2" fill="#D4923B" />
          <rect x="112" y="16" width="11" height="34" rx="2" fill="#3B6B82" />
          <rect x="124" y="12" width="13" height="38" rx="2" fill="#5D8742" />
          <rect x="138" y="18" width="11" height="32" rx="2" fill="#D1C3A5" />

          <rect x="6" y="50" width="194" height="9.5" rx="3" fill="url(#wallShelfOak)" />
          <line x1="8" y1="51.2" x2="198" y2="51.2" stroke="#FDE8C8" strokeWidth="1" opacity="0.8" />
        </g>
      </svg>
    </div>
  );
}

/**
 * Lush rounded white ceramic pot with realistic pothos plant and trailing vine spilling over the oak shelf.
 */
function ShelfPottedPlant({ className = "" }) {
  return (
    <div className={`relative select-none pointer-events-none shrink-0 z-20 ${className}`} aria-hidden="true">
      <svg viewBox="0 0 120 132" className="w-full h-full overflow-visible">
        <defs>
          <radialGradient id="potCeramic3D" cx="34%" cy="35%" r="70%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="55%" stopColor="#F3EFE6" />
            <stop offset="88%" stopColor="#DFD8CA" />
            <stop offset="100%" stopColor="#C9C0B0" />
          </radialGradient>
          <linearGradient id="pothosHi" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#B6EE6A" />
            <stop offset="55%" stopColor="#65B83B" />
            <stop offset="100%" stopColor="#2F7420" />
          </linearGradient>
          <linearGradient id="pothosMid" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#85CE4E" />
            <stop offset="100%" stopColor="#357A24" />
          </linearGradient>
          <linearGradient id="pothosDeep" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#4F9632" />
            <stop offset="100%" stopColor="#1F5215" />
          </linearGradient>
          <filter id="pothosDrop" x="-20%" y="-15%" width="145%" height="145%">
            <feDropShadow dx="1" dy="4" stdDeviation="3" floodColor="#462F10" floodOpacity="0.24" />
          </filter>
        </defs>

        {/* Contact shadow on oak plank */}
        <ellipse cx="64" cy="111" rx="26" ry="4" fill="rgba(75,48,14,0.28)" />

        <g filter="url(#pothosDrop)">
          {/* Deep back foliage canopy */}
          <path d="M56 62 C40 46, 28 32, 34 22 C46 24, 56 42, 60 62 Z" fill="url(#pothosDeep)" />
          <path d="M68 62 C84 44, 96 32, 92 20 C78 22, 68 40, 64 62 Z" fill="url(#pothosDeep)" />
          <path d="M46 66 C26 56, 16 44, 24 34 C36 36, 46 50, 50 66 Z" fill="url(#pothosMid)" />
          <path d="M78 66 C98 56, 108 44, 100 34 C88 36, 78 50, 74 66 Z" fill="url(#pothosMid)" />

          {/* Center sunlit crown heart-leaves */}
          <path d="M62 56 C52 34, 58 14, 68 12 C76 20, 74 40, 64 56 Z" fill="url(#pothosHi)" />
          <path d="M54 60 C38 42, 38 22, 48 18 C58 24, 60 44, 56 60 Z" fill="url(#pothosHi)" />
          <path d="M70 60 C86 44, 90 26, 80 20 C70 26, 68 44, 70 60 Z" fill="url(#pothosHi)" />
          <path d="M48 64 C30 56, 22 64, 28 74 C38 78, 48 72, 52 64 Z" fill="url(#pothosHi)" />
          <path d="M76 64 C94 56, 104 64, 96 74 C86 78, 76 72, 72 64 Z" fill="url(#pothosHi)" />
          <path d="M62 66 C52 54, 60 40, 70 42 C76 50, 72 62, 62 66 Z" fill="#9AE059" />

          {/* Leaf veins */}
          <path
            d="M66 15 Q65 35 63 54 M49 21 Q53 39 55 57 M79 23 Q74 41 71 58 M30 72 Q40 69 50 65 M94 72 Q84 69 74 65"
            stroke="rgba(240,255,220,0.45)"
            strokeWidth="0.9"
            fill="none"
            strokeLinecap="round"
          />

          {/* Rounded white ceramic pot */}
          <ellipse cx="64" cy="67" rx="23" ry="4.5" fill="#463425" />
          <path
            d="M40 66 C39 86, 44 106, 48 109 C54 111.5, 74 111.5, 80 109 C84 106, 89 86, 88 66 Z"
            fill="url(#potCeramic3D)"
            stroke="#D9D2C4"
            strokeWidth="0.8"
          />
          <ellipse cx="64" cy="66.5" rx="24.5" ry="4" fill="#FFFFFF" stroke="#E2DBCD" strokeWidth="0.7" />

          {/* Trailing pothos vine spilling gently over the front shelf lip */}
          <path d="M44 68 C32 72, 24 84, 30 92 C38 88, 42 78, 44 68 Z" fill="url(#pothosDeep)" />
          <path d="M36 74 C24 82, 22 96, 32 100 C40 96, 42 84, 36 74 Z" fill="url(#pothosHi)" />
          <path d="M34 94 C24 100, 22 114, 32 118 C40 112, 40 100, 34 94 Z" fill="url(#pothosMid)" />
          <path d="M42 98 C34 106, 36 122, 44 126 C50 118, 48 106, 42 98 Z" fill="url(#pothosHi)" />
          <path d="M32 114 C26 122, 28 134, 36 135 C40 128, 38 118, 32 114 Z" fill="url(#pothosDeep)" />
        </g>
      </svg>
    </div>
  );
}

/**
 * Vintage brass-mounted terrestrial Globe sitting on the left side of the PG shelf.
 */
function DesktopGlobe({ className = "" }) {
  return (
    <div className={`relative select-none pointer-events-none shrink-0 z-20 ${className}`} aria-hidden="true">
      <svg viewBox="0 0 112 132" className="w-full h-full overflow-visible">
        <defs>
          <radialGradient id="globeSphere" cx="35%" cy="30%" r="68%">
            <stop offset="0%" stopColor="#FFF5D4" />
            <stop offset="44%" stopColor="#EAC074" />
            <stop offset="84%" stopColor="#C18738" />
            <stop offset="100%" stopColor="#8C591B" />
          </radialGradient>
          <linearGradient id="globeBrass" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#5E3C18" />
            <stop offset="38%" stopColor="#C89347" />
            <stop offset="72%" stopColor="#8B5E26" />
            <stop offset="100%" stopColor="#4A2D10" />
          </linearGradient>
          <filter id="globeDrop" x="-20%" y="-15%" width="140%" height="140%">
            <feDropShadow dx="1" dy="5" stdDeviation="3.5" floodColor="#4E3412" floodOpacity="0.28" />
          </filter>
        </defs>

        <ellipse cx="56" cy="127" rx="28" ry="4" fill="rgba(75,48,14,0.28)" />
        <g filter="url(#globeDrop)">
          {/* Stepped antique bronze pedestal */}
          <ellipse cx="56" cy="123" rx="22" ry="4.8" fill="#593716" />
          <ellipse cx="56" cy="120.5" rx="19" ry="3.8" fill="#8E5F2B" />
          <rect x="51.5" y="99" width="9" height="21" rx="2" fill="url(#globeBrass)" />
          <ellipse cx="56" cy="101" rx="10" ry="3" fill="#AE7A36" />

          {/* Tilted dark bronze meridian cradle */}
          <path
            d="M44 13 A42 42 0 0 0 44 98"
            fill="none"
            stroke="url(#globeBrass)"
            strokeWidth="4.6"
            strokeLinecap="round"
          />
          <circle cx="44" cy="13" r="2.8" fill="#7D5121" />
          <circle cx="44" cy="98" r="2.8" fill="#7D5121" />

          {/* Globe sphere */}
          <circle cx="58" cy="55" r="35" fill="url(#globeSphere)" stroke="#B58038" strokeWidth="0.7" />

          {/* Crisp stylized continents */}
          <g fill="#A96B27" opacity="0.54">
            <path d="M36 37 C43 31, 53 33, 55 41 C57 47, 49 53, 45 51 C38 49, 32 43, 36 37 Z" />
            <path d="M47 57 C53 55, 59 61, 57 71 C55 79, 47 81, 45 73 C43 65, 43 59, 47 57 Z" />
            <path d="M64 34 C74 30, 84 38, 80 48 C76 54, 68 52, 64 46 C62 40, 62 36, 64 34 Z" />
            <path d="M70 59 C78 57, 82 65, 76 71 C70 73, 66 65, 70 59 Z" />
          </g>

          <ellipse cx="58" cy="55" rx="35" ry="11" fill="none" stroke="#8C591C" strokeWidth="0.6" opacity="0.26" />
          <ellipse cx="58" cy="55" rx="16" ry="35" fill="none" stroke="#8C591C" strokeWidth="0.6" opacity="0.26" />
          {/* Glossy specular highlight */}
          <ellipse cx="44" cy="36" rx="11" ry="7" transform="rotate(-24 44 36)" fill="#FFFFFF" opacity="0.42" />
        </g>
      </svg>
    </div>
  );
}

/**
 * Three realistic hardcover books (leaning forest green, leaning ivory, upright ochre-gold)
 * resting on the right end of the Postgraduate shelf.
 */
function StandingBookStack({ className = "" }) {
  return (
    <div className={`relative select-none pointer-events-none shrink-0 z-20 ${className}`} aria-hidden="true">
      <svg viewBox="0 0 110 112" className="w-full h-full overflow-visible">
        <defs>
          <linearGradient id="stBookGreen" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#3F7E58" />
            <stop offset="55%" stopColor="#275A3B" />
            <stop offset="100%" stopColor="#193E27" />
          </linearGradient>
          <linearGradient id="stBookIvory" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#FDF9EE" />
            <stop offset="70%" stopColor="#EAE0CA" />
            <stop offset="100%" stopColor="#CBBFA5" />
          </linearGradient>
          <linearGradient id="stBookGold" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#F0BC64" />
            <stop offset="60%" stopColor="#CE8E33" />
            <stop offset="100%" stopColor="#9E6518" />
          </linearGradient>
          <filter id="stBooksDrop" x="-20%" y="-15%" width="145%" height="145%">
            <feDropShadow dx="1" dy="4" stdDeviation="3" floodColor="#4E3412" floodOpacity="0.26" />
          </filter>
        </defs>

        <ellipse cx="58" cy="107" rx="40" ry="4" fill="rgba(75,48,14,0.28)" />
        <g filter="url(#stBooksDrop)">
          {/* 1. Tall upright ochre-gold book on far right */}
          <rect x="74" y="10" width="25" height="96" rx="2.5" fill="url(#stBookGold)" />
          <rect x="74" y="10" width="5" height="96" rx="1.5" fill="#F5CB7D" opacity="0.6" />
          <line x1="76" y1="22" x2="97" y2="22" stroke="#FFE7B8" strokeWidth="1.3" opacity="0.7" />
          <line x1="76" y1="94" x2="97" y2="94" stroke="#FFE7B8" strokeWidth="1.3" opacity="0.7" />

          {/* 2. Leaning ivory/cream middle book */}
          <g transform="rotate(14 58 104)">
            <rect x="46" y="20" width="20" height="84" rx="2" fill="url(#stBookIvory)" stroke="#D4C8AF" strokeWidth="0.6" />
            <rect x="48" y="22" width="3" height="80" fill="#FFFFFF" opacity="0.7" />
          </g>

          {/* 3. Leaning forest-green book in front */}
          <g transform="rotate(18 32 104)">
            <rect x="20" y="26" width="24" height="78" rx="2.5" fill="url(#stBookGreen)" />
            <rect x="41" y="29" width="4" height="72" fill="#F4ECDA" />
            <line x1="22" y1="36" x2="39" y2="36" stroke="#8FC19F" strokeWidth="1.2" opacity="0.65" />
            <line x1="22" y1="92" x2="39" y2="92" stroke="#8FC19F" strokeWidth="1.2" opacity="0.65" />
          </g>
        </g>
      </svg>
    </div>
  );
}

/**
 * Glowing warm LED cabinet puck light mounted along the top inner soffit of each shelf niche.
 */
function ShelfSpotlightBulb({ leftPercent }) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute top-0 -translate-x-1/2 z-20 flex flex-col items-center"
      style={{ left: `${leftPercent}%` }}
    >
      <div
        className="w-8 h-2.5 rounded-b-full flex items-center justify-center"
        style={{
          background: "linear-gradient(180deg, #E2CFA8 0%, #FFF8DE 100%)",
          boxShadow:
            "0 2px 12px 4px rgba(255, 224, 130, 0.95), 0 8px 28px 10px rgba(255, 214, 102, 0.48)",
        }}
      >
        <div className="w-5 h-1.5 rounded-full bg-[#FFFFFF] shadow-[0_0_8px_2px_#FFF6C2]" />
      </div>

      <div
        className="w-44 h-28 -mt-1 opacity-85"
        style={{
          background:
            "radial-gradient(ellipse 65% 85% at 50% 0%, rgba(255, 232, 158, 0.6) 0%, rgba(255, 236, 179, 0.16) 55%, rgba(255, 248, 225, 0) 100%)",
        }}
      />
    </div>
  );
}

/**
 * Glowing under-cabinet LED bulb mounted under the wooden shelf plank, spilling warm light onto the frame below.
 */
function UnderPlankGlowBulb({ leftPercent }) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute top-full -translate-x-1/2 z-20 flex flex-col items-center"
      style={{ left: `${leftPercent}%` }}
    >
      <div
        className="w-7 h-2 rounded-b-full bg-[#FFFDF2]"
        style={{
          boxShadow:
            "0 2px 12px 4px rgba(255, 224, 130, 0.95), 0 8px 24px 8px rgba(255, 210, 95, 0.45)",
        }}
      />
      <div
        className="w-36 h-12 -mt-1 opacity-80"
        style={{
          background:
            "radial-gradient(ellipse 65% 85% at 50% 0%, rgba(255, 230, 150, 0.55) 0%, rgba(255, 240, 195, 0) 100%)",
        }}
      />
    </div>
  );
}

const BOOK_THEMES = {
  ug1: {
    coverBg: "linear-gradient(155deg, #CCF0AC 0%, #B1E487 54%, #95D267 100%)",
    backLipBg: "#7BBF4C",
    spineBg: "linear-gradient(90deg, #488E2F 0%, #76C355 34%, #5CA63E 74%, #3B7724 100%)",
    hingeColor: "rgba(38, 86, 22, 0.35)",
    bandColor: "#F6C445",
    ribbonBg: "linear-gradient(180deg, #FFD653 0%, #E79B12 100%)",
    titleColor: "#14351A",
    iconColor: "#1D7B30",
    borderColor: "rgba(92, 165, 62, 0.38)",
    shadowColor: "rgba(56, 110, 32, 0.28)",
    rowAccent: "hover:bg-[#F3FAF0]",
    Icon: GraduationCap,
  },
  ug2: {
    coverBg: "linear-gradient(155deg, #FFE8AD 0%, #FED577 54%, #F9C04B 100%)",
    backLipBg: "#E39F27",
    spineBg: "linear-gradient(90deg, #C4760E 0%, #F3B03E 34%, #DC8F20 74%, #A86208 100%)",
    hingeColor: "rgba(128, 70, 6, 0.35)",
    bandColor: "#FFF3CC",
    ribbonBg: "linear-gradient(180deg, #FA9B3B 0%, #D95B16 100%)",
    titleColor: "#3D2203",
    iconColor: "#9B5608",
    borderColor: "rgba(218, 141, 30, 0.4)",
    shadowColor: "rgba(155, 92, 14, 0.28)",
    rowAccent: "hover:bg-amber-50/75",
    Icon: Layers,
  },
  ug3: {
    coverBg: "linear-gradient(155deg, #BCE5FE 0%, #8ACCF9 54%, #69B5F2 100%)",
    backLipBg: "#4998DF",
    spineBg: "linear-gradient(90deg, #226BBF 0%, #55A4EF 34%, #3586DC 74%, #1A569E 100%)",
    hingeColor: "rgba(18, 62, 118, 0.35)",
    bandColor: "#DCEFFF",
    ribbonBg: "linear-gradient(180deg, #429CF7 0%, #1765C2 100%)",
    titleColor: "#0E2D4C",
    iconColor: "#165A9C",
    borderColor: "rgba(52, 132, 219, 0.38)",
    shadowColor: "rgba(25, 88, 162, 0.28)",
    rowAccent: "hover:bg-sky-50/75",
    Icon: Trophy,
  },
  pg1: {
    coverBg: "linear-gradient(155deg, #DFC7FF 0%, #C29BFA 54%, #AA7DF4 100%)",
    backLipBg: "#8B5AE2",
    spineBg: "linear-gradient(90deg, #5C2DBE 0%, #9566EF 34%, #7846D8 74%, #49209B 100%)",
    hingeColor: "rgba(54, 20, 122, 0.35)",
    bandColor: "#EFE2FF",
    ribbonBg: "linear-gradient(180deg, #A775F9 0%, #6D35D9 100%)",
    titleColor: "#291054",
    iconColor: "#5423A6",
    borderColor: "rgba(118, 68, 214, 0.38)",
    shadowColor: "rgba(86, 40, 172, 0.28)",
    rowAccent: "hover:bg-violet-50/75",
    Icon: Laptop,
  },
  pg2: {
    coverBg: "linear-gradient(155deg, #FFC9DA 0%, #FF9DBB 54%, #FA79A1 100%)",
    backLipBg: "#E25A86",
    spineBg: "linear-gradient(90deg, #C23261 0%, #F46D9B 34%, #DE487B 74%, #9F224C 100%)",
    hingeColor: "rgba(124, 20, 56, 0.35)",
    bandColor: "#FFE2EB",
    ribbonBg: "linear-gradient(180deg, #F76291 0%, #C82559 100%)",
    titleColor: "#5B0C29",
    iconColor: "#9D1C49",
    borderColor: "rgba(220, 71, 121, 0.38)",
    shadowColor: "rgba(165, 36, 80, 0.28)",
    rowAccent: "hover:bg-rose-50/75",
    Icon: Layers,
  },
};

/**
 * Realistic 3D Hardcover Book Card with curved spine, recessed hinge groove,
 * visible top white page block, draped bookmark ribbon, and unified white semester card.
 */
function TactileYearBook({
  title,
  themeKey,
  oddCount,
  evenCount,
  wide = false,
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
      className="group relative flex flex-col select-none cursor-pointer transition-all duration-300 ease-out hover:-translate-y-1.5 focus:outline-none w-full pt-[6px]"
      style={{
        filter: `drop-shadow(0 8px 10px ${theme.shadowColor})`,
      }}
    >
      {/* ── Top 3D White Page Block & Back Cover Lip ── */}
      <div
        aria-hidden="true"
        className="absolute top-0 left-[14px] right-[4px] h-[9px] rounded-t-[8px] overflow-hidden z-0"
        style={{
          backgroundColor: theme.backLipBg,
          paddingTop: "2.5px",
          paddingRight: "2px",
        }}
      >
        <div
          className="w-full h-full rounded-tl-[5px] rounded-tr-[6px]"
          style={{
            background:
              "repeating-linear-gradient(180deg, #FFFDF8 0px, #FFFDF8 1.5px, #E9E2D2 1.5px, #E9E2D2 2.5px)",
            boxShadow: "inset 0 1px 2px rgba(0,0,0,0.16)",
          }}
        />
      </div>

      {/* ── Book Body (Left Curved Spine + Front Hardcover) ── */}
      <div className="relative z-10 flex w-full">
        {/* Left 3D Curved Spine */}
        <div
          className="w-[22px] min-[1440px]:w-[25px] rounded-tl-[10px] rounded-bl-[7px] relative shrink-0 flex flex-col justify-between py-3.5 -mt-[3px]"
          style={{
            background: theme.spineBg,
            boxShadow:
              "inset 2px 1px 2px rgba(255,255,255,0.4), inset -3px 0 4px rgba(0,0,0,0.22)",
          }}
        >
          {/* Top curved spine bands */}
          <div className="space-y-1">
            <div
              className="h-[3px] w-full opacity-85"
              style={{
                background: `linear-gradient(90deg, rgba(0,0,0,0.18) 0%, ${theme.bandColor} 35%, ${theme.bandColor} 70%, rgba(0,0,0,0.18) 100%)`,
              }}
            />
            <div
              className="h-[1.5px] w-full opacity-65"
              style={{
                background: `linear-gradient(90deg, rgba(0,0,0,0.15) 0%, ${theme.bandColor} 35%, ${theme.bandColor} 70%, rgba(0,0,0,0.15) 100%)`,
              }}
            />
          </div>

          {/* Bottom curved spine bands */}
          <div className="space-y-1">
            <div
              className="h-[1.5px] w-full opacity-65"
              style={{
                background: `linear-gradient(90deg, rgba(0,0,0,0.15) 0%, ${theme.bandColor} 35%, ${theme.bandColor} 70%, rgba(0,0,0,0.15) 100%)`,
              }}
            />
            <div
              className="h-[3px] w-full opacity-85"
              style={{
                background: `linear-gradient(90deg, rgba(0,0,0,0.18) 0%, ${theme.bandColor} 35%, ${theme.bandColor} 70%, rgba(0,0,0,0.18) 100%)`,
              }}
            />
          </div>
        </div>

        {/* Recessed Bookbinding Hinge Groove */}
        <div
          aria-hidden="true"
          className="w-[3px] shrink-0 -mt-[1px]"
          style={{
            background: `linear-gradient(90deg, ${theme.hingeColor} 0%, rgba(255,255,255,0.45) 100%)`,
          }}
        />

        {/* Front Hardcover Surface */}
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
              "inset 0 1.5px 0 rgba(255,255,255,0.75), inset -3px -3px 7px rgba(0,0,0,0.08)",
          }}
        >
          {/* Ribbon Bookmark draping from top page block onto cover */}
          <div
            aria-hidden="true"
            className="absolute -top-[7px] right-4 w-[15px] h-[30px] min-[1440px]:w-[17px] min-[1440px]:h-[33px] transition-transform duration-300 group-hover:translate-y-0.5 z-20"
            style={{
              background: theme.ribbonBg,
              clipPath: "polygon(0 0, 100% 0, 100% 100%, 50% 76%, 0 100%)",
              filter: "drop-shadow(0 2px 2px rgba(0,0,0,0.22))",
            }}
          />

          {/* Cover Title + Emblem */}
          {wide ? (
            <div className="flex items-center justify-between gap-2 pr-6 mb-2 min-[1440px]:mb-2.5">
              <h3
                className="text-[16.5px] min-[1440px]:text-[19px] font-extrabold tracking-tight leading-tight"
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
                className="text-[17px] min-[1440px]:text-[20px] font-extrabold tracking-tight leading-tight"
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

          {/* Unified White Semester Pill Card (with crisp hairline divider) */}
          <div className="w-full bg-white/95 backdrop-blur-xs border border-white rounded-[11px] overflow-hidden shadow-[0_3px_10px_rgba(0,0,0,0.08)] divide-y divide-black/[0.06]">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onOpenSemester(1);
              }}
              className={`w-full px-2.5 py-1.5 min-[1440px]:py-2 flex items-center justify-between gap-2 transition-colors cursor-pointer ${theme.rowAccent}`}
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
              className={`w-full px-2.5 py-1.5 min-[1440px]:py-2 flex items-center justify-between gap-2 transition-colors cursor-pointer ${theme.rowAccent}`}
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

      {/* Contact Ambient Shadow directly onto the oak shelf */}
      <div
        aria-hidden="true"
        className="mx-1 h-[3px] rounded-full bg-black/20 blur-[2px] -mt-[1px]"
      />
    </div>
  );
}

/**
 * Full Two-Shelf Study Library Component (Undergraduate & Postgraduate shelves).
 */
export function StudyLibraryShelf({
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
    <div className="space-y-3.5 min-[1440px]:space-y-4">
      {/* ═══════════════════════════════════════════════════
           SHELF 1 — UNDERGRADUATE
         ═══════════════════════════════════════════════════ */}
      {showUgShelf && (
        <section className="rounded-[24px] bg-[#FAF6EB] border border-[#EAE0CA] shadow-[0_12px_30px_-14px_rgba(95,70,28,0.18)] overflow-visible">
          {/* Shelf Header Strip */}
          <div className="px-5 py-2 min-[1440px]:py-2.5 flex items-center gap-2.5 rounded-t-[24px] bg-[#FCF9F0]">
            <GraduationCap className="w-5 h-5 text-[#1A3321]" />
            <h2 className="text-[15px] min-[1440px]:text-[16.5px] font-extrabold text-[#15241A] tracking-tight">
              Undergraduate
            </h2>
          </div>

          {/* Outer Cream Frame + Recessed Illuminated Niche */}
          <div className="px-4 pb-3.5">
            <div
              className="relative rounded-t-[18px] pt-4 min-[1440px]:pt-5 px-3 md:px-6 overflow-visible"
              style={{
                background: "linear-gradient(180deg, #E9DFC9 0%, #F6EFE0 40%, #FCF8EE 100%)",
                boxShadow:
                  "inset 0 12px 24px -10px rgba(102,72,26,0.28), inset 10px 0 18px -12px rgba(102,72,26,0.18), inset -10px 0 18px -12px rgba(102,72,26,0.18)",
              }}
            >
              {/* Glowing LED Spotlight Bulbs along top soffit */}
              <ShelfSpotlightBulb leftPercent={26} />
              <ShelfSpotlightBulb leftPercent={54} />
              <ShelfSpotlightBulb leftPercent={82} />

              {/* Left Potted Pothos + 3 UG Year Books resting flush on plank */}
              <div className="relative z-10 flex items-end gap-3 xl:gap-5">
                <ShelfPottedPlant className="hidden lg:block w-[86px] h-[98px] min-[1440px]:w-[100px] min-[1440px]:h-[114px] -mb-3 -ml-2" />

                <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-4 xl:gap-6 items-end">
                  {ugBooks.map((book) => {
                    const stats = yearStats[book.key] || { oddCount: 0, evenCount: 0 };
                    return (
                      <TactileYearBook
                        key={book.key}
                        title={book.title}
                        themeKey={book.themeKey}
                        oddCount={stats.oddCount}
                        evenCount={stats.evenCount}
                        onOpenSemester={(sem) => onOpenYearSemester(book, sem)}
                      />
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Warm Oak Wooden Shelf Plank + Under-Plank Glowing Bulbs */}
            <div className="relative -mx-2 z-10">
              <div
                className="h-[14px] min-[1440px]:h-[16px] w-full rounded-[4px] border-t border-[#FCE6BF]"
                style={{
                  background: "linear-gradient(180deg, #F0C68D 0%, #D99F5A 52%, #B57835 100%)",
                  boxShadow: "0 7px 14px -2px rgba(88, 55, 16, 0.30)",
                }}
              />
              <UnderPlankGlowBulb leftPercent={38} />
              <UnderPlankGlowBulb leftPercent={64} />
            </div>
          </div>
        </section>
      )}

      {/* ═══════════════════════════════════════════════════
           SHELF 2 — POSTGRADUATE
         ═══════════════════════════════════════════════════ */}
      {showPgShelf && (
        <section className="rounded-[24px] bg-[#FAF6EB] border border-[#EAE0CA] shadow-[0_12px_30px_-14px_rgba(95,70,28,0.18)] overflow-visible">
          {/* Shelf Header Strip */}
          <div className="px-5 py-2 min-[1440px]:py-2.5 flex items-center gap-2.5 rounded-t-[24px] bg-[#FCF9F0]">
            <GraduationCap className="w-5 h-5 text-[#1A3321]" />
            <h2 className="text-[15px] min-[1440px]:text-[16.5px] font-extrabold text-[#15241A] tracking-tight">
              Postgraduate
            </h2>
          </div>

          {/* Outer Cream Frame + Recessed Illuminated Niche */}
          <div className="px-4 pb-3.5">
            <div
              className="relative rounded-t-[18px] pt-4 min-[1440px]:pt-5 px-4 md:px-8 overflow-visible"
              style={{
                background: "linear-gradient(180deg, #E9DFC9 0%, #F6EFE0 40%, #FCF8EE 100%)",
                boxShadow:
                  "inset 0 12px 24px -10px rgba(102,72,26,0.28), inset 10px 0 18px -12px rgba(102,72,26,0.18), inset -10px 0 18px -12px rgba(102,72,26,0.18)",
              }}
            >
              {/* Glowing LED Spotlight Bulbs along top soffit */}
              <ShelfSpotlightBulb leftPercent={38} />
              <ShelfSpotlightBulb leftPercent={63} />

              {/* Globe + 2 Compact PG Year Books + 3 Standing Books */}
              <div className="relative z-10 flex items-end justify-between gap-4 xl:gap-6">
                <DesktopGlobe className="hidden lg:block w-[88px] h-[102px] min-[1440px]:w-[100px] min-[1440px]:h-[116px] -mb-0.5 ml-1" />

                <div className="flex-1 flex flex-col md:flex-row items-end justify-center gap-4 xl:gap-7">
                  {pgBooks.map((book) => {
                    const stats = yearStats[book.key] || { oddCount: 0, evenCount: 0 };
                    return (
                      <div key={book.key} className="w-full md:w-[258px] min-[1440px]:w-[292px] shrink-0">
                        <TactileYearBook
                          title={book.title}
                          themeKey={book.themeKey}
                          oddCount={stats.oddCount}
                          evenCount={stats.evenCount}
                          wide
                          onOpenSemester={(sem) => onOpenYearSemester(book, sem)}
                        />
                      </div>
                    );
                  })}
                </div>

                <StandingBookStack className="hidden lg:block w-[88px] h-[94px] min-[1440px]:w-[100px] min-[1440px]:h-[106px] -mb-0.5 mr-1" />
              </div>
            </div>

            {/* Warm Oak Wooden Shelf Plank + Under-Plank Glowing Bulbs */}
            <div className="relative -mx-2 z-10">
              <div
                className="h-[14px] min-[1440px]:h-[16px] w-full rounded-[4px] border-t border-[#FCE6BF]"
                style={{
                  background: "linear-gradient(180deg, #F0C68D 0%, #D99F5A 52%, #B57835 100%)",
                  boxShadow: "0 7px 14px -2px rgba(88, 55, 16, 0.30)",
                }}
              />
              <UnderPlankGlowBulb leftPercent={30} />
              <UnderPlankGlowBulb leftPercent={53} />
              <UnderPlankGlowBulb leftPercent={76} />
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
