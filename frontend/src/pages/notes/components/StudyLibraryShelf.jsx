import { Calendar, ChevronRight, GraduationCap, Laptop, Layers, LayoutGrid, List, Trophy } from "lucide-react";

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
            <stop offset="0%" stopColor="#FFE08B" stopOpacity="0.52" />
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

        {/* Soft warm ambient light cone */}
        <polygon points="44,54 116,54 220,210 -60,210" fill="url(#lampWarmCone)" />

        {/* Cord from ceiling */}
        <line x1="80" y1="0" x2="80" y2="20" stroke="#3D2817" strokeWidth="2.8" />
        {/* Brass socket neck */}
        <rect x="73" y="16" width="14" height="9" rx="3" fill="#6D4A28" />
        {/* Dome shade */}
        <path
          d="M71 23 C50 26, 37 39, 32 54 L128 54 C123 39, 110 26, 89 23 Z"
          fill="url(#lampShadeMetal)"
        />
        {/* Inner warm dome reflection */}
        <ellipse cx="80" cy="54" rx="46" ry="5.5" fill="#9E6F36" />
        <ellipse cx="80" cy="54" rx="42" ry="4" fill="#FFD980" opacity="0.72" />
        {/* Glowing tungsten bulb + halo */}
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
      {/* Cascading Trailing Pothos Vines */}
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
          {/* Delicate hanging vine stems */}
          <path d="M24 0 C18 28, 28 56, 22 86" stroke="#3D7C29" strokeWidth="1.6" fill="none" />
          <path d="M56 0 C50 34, 62 68, 54 104" stroke="#3D7C29" strokeWidth="1.7" fill="none" />
          <path d="M94 0 C98 28, 86 58, 92 84" stroke="#3D7C29" strokeWidth="1.6" fill="none" />
          <path d="M132 0 C128 24, 138 48, 132 70" stroke="#3D7C29" strokeWidth="1.5" fill="none" />
          <path d="M166 0 C170 18, 162 34, 166 48" stroke="#3D7C29" strokeWidth="1.4" fill="none" />

          {/* Heart-shaped pothos leaves — Strand 1 */}
          <path d="M23 12 C10 10, 6 24, 18 28 C26 24, 28 16, 23 12 Z" fill="url(#vLeafDark)" />
          <path d="M24 28 C36 26, 38 40, 26 44 C18 40, 18 32, 24 28 Z" fill="url(#vLeafBright)" />
          <path d="M22 48 C10 46, 6 60, 18 64 C26 60, 26 52, 22 48 Z" fill="url(#vLeafMid)" />
          <path d="M22 68 C32 68, 34 82, 22 88 C14 82, 16 72, 22 68 Z" fill="url(#vLeafBright)" />

          {/* Strand 2 (longest lush strand) */}
          <path d="M55 6 C40 6, 38 22, 52 24 C60 20, 62 10, 55 6 Z" fill="url(#vLeafBright)" />
          <path d="M56 24 C70 22, 72 38, 58 40 C50 36, 50 28, 56 24 Z" fill="url(#vLeafDark)" />
          <path d="M55 44 C40 42, 38 58, 52 60 C60 56, 60 48, 55 44 Z" fill="url(#vLeafBright)" />
          <path d="M56 64 C70 62, 72 78, 58 80 C50 76, 50 68, 56 64 Z" fill="url(#vLeafMid)" />
          <path d="M54 84 C42 84, 42 100, 54 106 C62 100, 62 88, 54 84 Z" fill="url(#vLeafBright)" />

          {/* Strand 3 */}
          <path d="M94 8 C80 8, 80 22, 92 26 C100 22, 100 12, 94 8 Z" fill="url(#vLeafMid)" />
          <path d="M92 28 C106 26, 108 40, 94 44 C86 40, 86 32, 92 28 Z" fill="url(#vLeafBright)" />
          <path d="M90 48 C78 48, 78 62, 90 66 C98 62, 96 52, 90 48 Z" fill="url(#vLeafDark)" />
          <path d="M92 66 C102 68, 102 80, 92 86 C84 80, 86 70, 92 66 Z" fill="url(#vLeafBright)" />

          {/* Strand 4 & 5 */}
          <path d="M132 6 C118 6, 118 20, 130 22 C138 18, 138 10, 132 6 Z" fill="url(#vLeafBright)" />
          <path d="M134 26 C146 24, 148 38, 134 40 C128 36, 128 30, 134 26 Z" fill="url(#vLeafMid)" />
          <path d="M132 46 C120 48, 122 64, 132 68 C140 62, 140 50, 132 46 Z" fill="url(#vLeafBright)" />
          <path d="M166 4 C154 6, 156 18, 166 20 C174 16, 174 8, 166 4 Z" fill="url(#vLeafDark)" />
          <path d="M166 24 C176 24, 176 38, 166 42 C158 38, 160 28, 166 24 Z" fill="url(#vLeafBright)" />

          {/* Leaf center veins */}
          <path
            d="M19 14 L18 24 M52 8 L52 20 M57 26 L58 36 M53 46 L52 56 M93 10 L92 22 M131 8 L130 19"
            stroke="rgba(235,255,215,0.45)"
            strokeWidth="0.9"
            strokeLinecap="round"
          />
        </g>
      </svg>

      {/* Floating Oak Wall Shelf with Books */}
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
          {/* Flat stacked book on left */}
          <rect x="20" y="42" width="48" height="8" rx="1.8" fill="#467A45" />
          <rect x="23" y="44" width="42" height="4" rx="1" fill="#F4EFE0" />
          <rect x="22" y="34.5" width="44" height="7" rx="1.6" fill="#EBE5D5" stroke="#CFC6B2" strokeWidth="0.6" />

          {/* Leaning + upright hardcover books on right */}
          <g transform="rotate(-10 92 50)">
            <rect x="84" y="13" width="13" height="38" rx="2" fill="#2F6644" />
            <line x1="86" y1="19" x2="95" y2="19" stroke="#D2B679" strokeWidth="1.2" />
          </g>
          <rect x="99" y="13" width="12" height="37" rx="2" fill="#D4923B" />
          <rect x="112" y="16" width="11" height="34" rx="2" fill="#3B6B82" />
          <rect x="124" y="12" width="13" height="38" rx="2" fill="#5D8742" />
          <rect x="138" y="18" width="11" height="32" rx="2" fill="#D1C3A5" />

          {/* Oak wall shelf plank */}
          <rect x="6" y="50" width="194" height="9.5" rx="3" fill="url(#wallShelfOak)" />
          <line x1="8" y1="51.2" x2="198" y2="51.2" stroke="#FDE8C8" strokeWidth="1" opacity="0.8" />
        </g>
      </svg>
    </div>
  );
}

/**
 * Lush potted green plant on the left end of the UG shelf, with leaves gently overhanging the oak lip.
 */
function ShelfPottedPlant({ className = "" }) {
  return (
    <div className={`relative select-none pointer-events-none shrink-0 z-20 ${className}`} aria-hidden="true">
      <svg viewBox="0 0 112 130" className="w-full h-full overflow-visible">
        <defs>
          <linearGradient id="shPotGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="55%" stopColor="#F3EFE6" />
            <stop offset="100%" stopColor="#D6CFC0" />
          </linearGradient>
          <linearGradient id="shLeafHi" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#A5E360" />
            <stop offset="55%" stopColor="#58A83B" />
            <stop offset="100%" stopColor="#2B6B1F" />
          </linearGradient>
          <linearGradient id="shLeafDp" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#65B845" />
            <stop offset="100%" stopColor="#235418" />
          </linearGradient>
          <filter id="shPlantDrop" x="-20%" y="-15%" width="140%" height="145%">
            <feDropShadow dx="0" dy="4" stdDeviation="3" floodColor="#3B2912" floodOpacity="0.24" />
          </filter>
        </defs>

        <ellipse cx="56" cy="116" rx="28" ry="4" fill="rgba(75,50,18,0.26)" />
        <g filter="url(#shPlantDrop)">
          {/* Back full foliage */}
          <path d="M52 72 C34 50, 20 26, 28 12 C42 20, 52 44, 54 72 Z" fill="url(#shLeafDp)" />
          <path d="M60 72 C78 50, 92 26, 84 12 C70 20, 60 44, 58 72 Z" fill="url(#shLeafDp)" />
          <path d="M56 68 C48 34, 52 10, 58 3 C66 15, 66 40, 58 68 Z" fill="url(#shLeafHi)" />

          {/* Broad side leaves */}
          <path d="M44 74 C22 58, 8 40, 14 28 C28 34, 40 54, 48 74 Z" fill="url(#shLeafHi)" />
          <path d="M68 74 C90 58, 104 40, 98 28 C84 34, 72 54, 64 74 Z" fill="url(#shLeafHi)" />
          <path d="M38 78 C18 70, 4 76, 8 86 C18 90, 30 86, 42 78 Z" fill="url(#shLeafDp)" />
          <path d="M74 78 C94 70, 108 76, 104 86 C94 90, 82 86, 70 78 Z" fill="url(#shLeafDp)" />

          {/* White ceramic pot */}
          <ellipse cx="56" cy="76" rx="24" ry="4.2" fill="#4A3929" />
          <path
            d="M32 76 L80 76 L73 113 C72.5 116.5, 39.5 116.5, 39 113 Z"
            fill="url(#shPotGrad)"
            stroke="#DCD5C6"
            strokeWidth="0.9"
          />
          <rect x="30" y="73.5" width="52" height="5.5" rx="2.75" fill="#FFFFFF" stroke="#E2DBCD" strokeWidth="0.7" />

          {/* Trailing pothos vine spilling over the front rim & shelf edge */}
          <path d="M36 82 C22 84, 16 96, 26 102 C34 98, 36 88, 36 82 Z" fill="url(#shLeafHi)" />
          <path d="M26 100 C18 106, 18 118, 28 124 C34 118, 34 106, 26 100 Z" fill="url(#shLeafHi)" />
          <path d="M26 116 C20 122, 22 132, 30 134 C34 128, 34 120, 26 116 Z" fill="url(#shLeafDp)" />
          <path d="M74 84 C88 86, 92 98, 82 104 C74 100, 74 90, 74 84 Z" fill="url(#shLeafHi)" />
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
      <svg viewBox="0 0 110 130" className="w-full h-full overflow-visible">
        <defs>
          <radialGradient id="globeSphere" cx="38%" cy="32%" r="65%">
            <stop offset="0%" stopColor="#FFF2CB" />
            <stop offset="48%" stopColor="#E7BC70" />
            <stop offset="86%" stopColor="#BF883D" />
            <stop offset="100%" stopColor="#8F5D20" />
          </radialGradient>
          <linearGradient id="globeBrass" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#7C5324" />
            <stop offset="40%" stopColor="#DAA85A" />
            <stop offset="75%" stopColor="#9E6E30" />
            <stop offset="100%" stopColor="#5C3B16" />
          </linearGradient>
          <filter id="globeDrop" x="-20%" y="-15%" width="140%" height="140%">
            <feDropShadow dx="0" dy="5" stdDeviation="3.5" floodColor="#4E3412" floodOpacity="0.26" />
          </filter>
        </defs>

        <ellipse cx="55" cy="126" rx="30" ry="4" fill="rgba(75,50,18,0.26)" />
        <g filter="url(#globeDrop)">
          <ellipse cx="55" cy="121" rx="24" ry="5" fill="#6E461F" />
          <ellipse cx="55" cy="118.5" rx="21" ry="4" fill="#9E6C35" />
          <rect x="50" y="98" width="10" height="20" rx="2" fill="url(#globeBrass)" />
          <ellipse cx="55" cy="100" rx="11" ry="3.2" fill="#B8833D" />

          <path
            d="M42 15 A41 41 0 1 1 38 94"
            fill="none"
            stroke="url(#globeBrass)"
            strokeWidth="4.6"
            strokeLinecap="round"
          />
          <circle cx="55" cy="12" r="3" fill="#B8833D" />

          <circle cx="55" cy="54" r="35" fill="url(#globeSphere)" stroke="#B5823B" strokeWidth="0.8" />

          <g fill="#AC712E" opacity="0.48">
            <path d="M36 36 C42 30, 52 32, 54 40 C56 46, 48 52, 44 50 C38 48, 32 42, 36 36 Z" />
            <path d="M46 56 C52 54, 58 60, 56 70 C54 78, 46 80, 44 72 C42 64, 42 58, 46 56 Z" />
            <path d="M62 34 C72 30, 82 38, 78 48 C74 54, 66 52, 62 46 C60 40, 60 36, 62 34 Z" />
            <path d="M68 58 C76 56, 80 64, 74 70 C68 72, 64 64, 68 58 Z" />
          </g>

          <ellipse cx="55" cy="54" rx="35" ry="11" fill="none" stroke="#8F5D22" strokeWidth="0.6" opacity="0.28" />
          <ellipse cx="55" cy="54" rx="16" ry="35" fill="none" stroke="#8F5D22" strokeWidth="0.6" opacity="0.28" />
          <ellipse cx="42" cy="36" rx="11" ry="7" transform="rotate(-25 42 36)" fill="#FFFFFF" opacity="0.38" />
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
    <div className={`relative select-none pointer-events-none shrink-0 z-20 ${className}`} aria-hidden="true">
      <svg viewBox="0 0 96 110" className="w-full h-full overflow-visible">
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
            <feDropShadow dx="0" dy="4" stdDeviation="3" floodColor="#4E3412" floodOpacity="0.24" />
          </filter>
        </defs>

        <ellipse cx="48" cy="105" rx="36" ry="4" fill="rgba(75,50,18,0.24)" />
        <g filter="url(#stBooksDrop)">
          <g transform="rotate(14 34 100)">
            <rect x="16" y="16" width="26" height="86" rx="3" fill="url(#stBookGreen)" />
            <rect x="39" y="19" width="4" height="80" fill="#F2EAD8" />
            <line x1="19" y1="27" x2="37" y2="27" stroke="#85B896" strokeWidth="1.3" opacity="0.65" />
            <line x1="19" y1="88" x2="37" y2="88" stroke="#85B896" strokeWidth="1.3" opacity="0.65" />
          </g>
          <g transform="rotate(2 66 100)">
            <rect x="50" y="9" width="26" height="94" rx="3" fill="url(#stBookGold)" />
            <rect x="73" y="12" width="4" height="88" fill="#F7F0E2" />
            <line x1="53" y1="21" x2="71" y2="21" stroke="#FFE5B2" strokeWidth="1.4" opacity="0.72" />
            <line x1="53" y1="91" x2="71" y2="91" stroke="#FFE5B2" strokeWidth="1.4" opacity="0.72" />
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
      {/* Recessed fixture rim + bright glowing LED core */}
      <div
        className="w-8 h-2.5 rounded-b-full flex items-center justify-center"
        style={{
          background: "linear-gradient(180deg, #E2CFA8 0%, #FFF8DE 100%)",
          boxShadow:
            "0 2px 10px 3px rgba(255, 224, 130, 0.92), 0 8px 26px 8px rgba(255, 214, 102, 0.45)",
        }}
      >
        <div className="w-5 h-1.5 rounded-full bg-[#FFFFFF] shadow-[0_0_8px_2px_#FFF6C2]" />
      </div>

      {/* Soft downward light wash cone */}
      <div
        className="w-40 h-28 -mt-1 opacity-80"
        style={{
          background:
            "radial-gradient(ellipse 65% 85% at 50% 0%, rgba(255, 232, 158, 0.58) 0%, rgba(255, 236, 179, 0.16) 55%, rgba(255, 248, 225, 0) 100%)",
        }}
      />
    </div>
  );
}

/**
 * Under-shelf warm LED glow dot along the top lip of the PG shelf (cast from beneath the UG plank).
 */
function UnderShelfGlowDot({ leftPercent }) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute -top-0.5 -translate-x-1/2 z-20"
      style={{ left: `${leftPercent}%` }}
    >
      <div
        className="w-6 h-1.5 rounded-b-full bg-[#FFFDF2]"
        style={{
          boxShadow: "0 2px 12px 4px rgba(255, 224, 130, 0.9), 0 6px 22px 6px rgba(255, 210, 95, 0.4)",
        }}
      />
    </div>
  );
}

const BOOK_THEMES = {
  ug1: {
    coverBg: "linear-gradient(155deg, #CCF0AC 0%, #A9DF7F 58%, #90CE63 100%)",
    spineBg: "linear-gradient(90deg, #4B9131 0%, #74C054 32%, #59A33D 72%, #3D7926 100%)",
    bandColor: "#F6C445",
    ribbonBg: "linear-gradient(180deg, #FBD24D 0%, #E79B12 100%)",
    titleColor: "#14351A",
    iconColor: "#1D7B30",
    borderColor: "rgba(92, 165, 62, 0.38)",
    shadowColor: "rgba(56, 110, 32, 0.25)",
    rowAccent: "hover:border-[#248D37]/50 hover:bg-[#F5FBF1]",
    Icon: GraduationCap,
  },
  ug2: {
    coverBg: "linear-gradient(155deg, #FFE6A6 0%, #FDD06B 58%, #F8BC45 100%)",
    spineBg: "linear-gradient(90deg, #C77A10 0%, #F1AC39 32%, #DA8D1E 72%, #AE6609 100%)",
    bandColor: "#FFF1C4",
    ribbonBg: "linear-gradient(180deg, #F79433 0%, #D95B16 100%)",
    titleColor: "#3D2203",
    iconColor: "#9B5608",
    borderColor: "rgba(218, 141, 30, 0.4)",
    shadowColor: "rgba(155, 92, 14, 0.25)",
    rowAccent: "hover:border-amber-400 hover:bg-amber-50/70",
    Icon: Layers,
  },
  ug3: {
    coverBg: "linear-gradient(155deg, #B9E3FD 0%, #83C7F8 58%, #63B0F0 100%)",
    spineBg: "linear-gradient(90deg, #246FC2 0%, #52A0ED 32%, #3484DB 72%, #1B59A3 100%)",
    bandColor: "#D9EEFF",
    ribbonBg: "linear-gradient(180deg, #3A96F5 0%, #1765C2 100%)",
    titleColor: "#0E2D4C",
    iconColor: "#165A9C",
    borderColor: "rgba(52, 132, 219, 0.38)",
    shadowColor: "rgba(25, 88, 162, 0.25)",
    rowAccent: "hover:border-sky-400 hover:bg-sky-50/70",
    Icon: Trophy,
  },
  pg1: {
    coverBg: "linear-gradient(155deg, #DCC3FF 0%, #BD94FA 58%, #A576F3 100%)",
    spineBg: "linear-gradient(90deg, #6030C0 0%, #9262ED 32%, #7644D6 72%, #4B229E 100%)",
    bandColor: "#EFE2FF",
    ribbonBg: "linear-gradient(180deg, #A26FF7 0%, #6D35D9 100%)",
    titleColor: "#291054",
    iconColor: "#5423A6",
    borderColor: "rgba(118, 68, 214, 0.38)",
    shadowColor: "rgba(86, 40, 172, 0.25)",
    rowAccent: "hover:border-violet-400 hover:bg-violet-50/70",
    Icon: Laptop,
  },
  pg2: {
    coverBg: "linear-gradient(155deg, #FFC6D7 0%, #FF96B5 58%, #F8749D 100%)",
    spineBg: "linear-gradient(90deg, #C43564 0%, #F26896 32%, #DC4779 72%, #A3244F 100%)",
    bandColor: "#FFE2EB",
    ribbonBg: "linear-gradient(180deg, #F55B8B 0%, #C82559 100%)",
    titleColor: "#5B0C29",
    iconColor: "#9D1C49",
    borderColor: "rgba(220, 71, 121, 0.38)",
    shadowColor: "rgba(165, 36, 80, 0.25)",
    rowAccent: "hover:border-rose-400 hover:bg-rose-50/70",
    Icon: Layers,
  },
};

/**
 * Tactile 3D Hardcover Book Card resting flush on a wooden shelf.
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
      className="group relative flex select-none cursor-pointer transition-all duration-300 ease-out hover:-translate-y-1.5 focus:outline-none w-full"
      style={{
        filter: `drop-shadow(0 8px 10px ${theme.shadowColor})`,
      }}
    >
      {/* Left 3D Book Spine */}
      <div
        className="w-[20px] min-[1440px]:w-[23px] rounded-l-[8px] relative shrink-0 flex flex-col justify-between py-3.5"
        style={{
          background: theme.spineBg,
          boxShadow: "inset 1.5px 0 1.5px rgba(255,255,255,0.35), inset -2px 0 3px rgba(0,0,0,0.2)",
        }}
      >
        <div className="space-y-1">
          <div className="h-[2.5px] w-full opacity-80" style={{ backgroundColor: theme.bandColor }} />
          <div className="h-[1.5px] w-full opacity-55" style={{ backgroundColor: theme.bandColor }} />
        </div>
        <div className="space-y-1">
          <div className="h-[1.5px] w-full opacity-55" style={{ backgroundColor: theme.bandColor }} />
          <div className="h-[2.5px] w-full opacity-80" style={{ backgroundColor: theme.bandColor }} />
        </div>
      </div>

      {/* Main Book Cover */}
      <div
        className={`relative flex-1 rounded-r-[15px] border border-l-0 flex flex-col justify-between ${
          wide
            ? "px-3.5 py-3 min-[1440px]:px-4 min-[1440px]:py-3.5"
            : "px-3 py-2.5 min-[1440px]:px-4 min-[1440px]:py-3.5"
        }`}
        style={{
          background: theme.coverBg,
          borderColor: theme.borderColor,
          boxShadow:
            "inset 2px 0 5px rgba(0,0,0,0.09), inset 0 1.5px 0 rgba(255,255,255,0.7), inset -2px -3px 6px rgba(0,0,0,0.07)",
        }}
      >
        {/* Top-Right Ribbon Bookmark */}
        <div
          aria-hidden="true"
          className="absolute -top-0.5 right-4 w-[14px] h-[25px] min-[1440px]:w-[16px] min-[1440px]:h-[28px] shadow-sm transition-transform duration-300 group-hover:translate-y-0.5"
          style={{
            background: theme.ribbonBg,
            clipPath: "polygon(0 0, 100% 0, 100% 100%, 50% 76%, 0 100%)",
          }}
        />

        {/* Cover Title + Emblem */}
        {wide ? (
          <div className="flex items-center justify-between gap-2 pr-6 mb-2.5 min-[1440px]:mb-3">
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
          <div className="flex flex-col items-center text-center pt-0.5 mb-2 min-[1440px]:mb-3">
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
        <section className="rounded-[24px] bg-[#FAF6EB] border border-[#EAE0CA] shadow-[0_12px_30px_-14px_rgba(95,70,28,0.18)] overflow-visible">
          {/* Shelf Header Strip */}
          <div className="px-5 py-2 min-[1440px]:py-2.5 flex items-center justify-between gap-3 rounded-t-[24px] bg-[#FCF9F0]">
            <div className="flex items-center gap-2.5">
              <GraduationCap className="w-5 h-5 text-[#1A3321]" />
              <h2 className="text-[15px] min-[1440px]:text-[16.5px] font-extrabold text-[#15241A] tracking-tight">
                Undergraduate
              </h2>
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

          {/* Outer Cream Frame + Recessed Illuminated Niche */}
          <div className="px-4 pb-3">
            <div
              className="relative rounded-t-[16px] pt-4 min-[1440px]:pt-5 px-3 md:px-6 overflow-visible"
              style={{
                background: "linear-gradient(180deg, #EDE3CE 0%, #F7F1E3 38%, #FCF8EE 100%)",
                boxShadow:
                  "inset 0 12px 24px -10px rgba(102,72,26,0.26), inset 10px 0 18px -12px rgba(102,72,26,0.18), inset -10px 0 18px -12px rgba(102,72,26,0.18)",
              }}
            >
              {/* Glowing LED Spotlight Bulbs along top soffit */}
              <ShelfSpotlightBulb leftPercent={26} />
              <ShelfSpotlightBulb leftPercent={54} />
              <ShelfSpotlightBulb leftPercent={82} />

              {/* Left Potted Plant + 3 UG Year Books resting flush on plank */}
              <div className="relative z-10 flex items-end gap-3 xl:gap-5">
                <ShelfPottedPlant className="hidden lg:block w-[82px] h-[96px] min-[1440px]:w-[96px] min-[1440px]:h-[112px] -mb-4 -ml-2" />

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

            {/* Warm Oak Wooden Shelf Plank extending across the niche */}
            <div className="relative -mx-2 z-10">
              <div
                className="h-[14px] min-[1440px]:h-[16px] w-full rounded-[4px] border-t border-[#FCE6BF]"
                style={{
                  background: "linear-gradient(180deg, #F0C68D 0%, #D99F5A 52%, #B57835 100%)",
                  boxShadow: "0 7px 14px -2px rgba(88, 55, 16, 0.30)",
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
        <section className="rounded-[24px] bg-[#FAF6EB] border border-[#EAE0CA] shadow-[0_12px_30px_-14px_rgba(95,70,28,0.18)] overflow-visible">
          {/* Shelf Header Strip */}
          <div className="px-5 py-2 min-[1440px]:py-2.5 flex items-center justify-between gap-3 rounded-t-[24px] bg-[#FCF9F0]">
            <div className="flex items-center gap-2.5">
              <GraduationCap className="w-5 h-5 text-[#1A3321]" />
              <h2 className="text-[15px] min-[1440px]:text-[16.5px] font-extrabold text-[#15241A] tracking-tight">
                Postgraduate
              </h2>
            </div>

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

          {/* Outer Cream Frame + Recessed Illuminated Niche */}
          <div className="px-4 pb-3">
            <div
              className="relative rounded-t-[16px] pt-4 min-[1440px]:pt-5 px-4 md:px-8 overflow-visible"
              style={{
                background: "linear-gradient(180deg, #EDE3CE 0%, #F7F1E3 38%, #FCF8EE 100%)",
                boxShadow:
                  "inset 0 12px 24px -10px rgba(102,72,26,0.26), inset 10px 0 18px -12px rgba(102,72,26,0.18), inset -10px 0 18px -12px rgba(102,72,26,0.18)",
              }}
            >
              {/* Glowing LED Spotlight Bulbs along top soffit */}
              <UnderShelfGlowDot leftPercent={15} />
              <ShelfSpotlightBulb leftPercent={38} />
              <ShelfSpotlightBulb leftPercent={63} />
              <UnderShelfGlowDot leftPercent={86} />

              {/* Globe + 2 Compact PG Year Books + Leaning Books */}
              <div className="relative z-10 flex items-end justify-between gap-4 xl:gap-6">
                <DesktopGlobe className="hidden lg:block w-[86px] h-[100px] min-[1440px]:w-[98px] min-[1440px]:h-[114px] -mb-0.5 ml-1" />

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

                <StandingBookStack className="hidden lg:block w-[78px] h-[92px] min-[1440px]:w-[90px] min-[1440px]:h-[104px] -mb-0.5 mr-1" />
              </div>
            </div>

            {/* Warm Oak Wooden Shelf Plank extending across the niche */}
            <div className="relative -mx-2 z-10">
              <div
                className="h-[14px] min-[1440px]:h-[16px] w-full rounded-[4px] border-t border-[#FCE6BF]"
                style={{
                  background: "linear-gradient(180deg, #F0C68D 0%, #D99F5A 52%, #B57835 100%)",
                  boxShadow: "0 7px 14px -2px rgba(88, 55, 16, 0.30)",
                }}
              />
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
