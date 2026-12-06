import { lazy, Suspense, useState } from "react";
import { Calendar, ChevronRight, GraduationCap, Laptop, Layers, Lock, Trophy } from "lucide-react";

const DesktopGlobe3D = lazy(() => import("./DesktopGlobe3D"));
const StandingBooks3D = lazy(() => import("./StandingBooks3D"));
const PottedPlant3D = lazy(() => import("./PottedPlant3D"));

/**
 * Studio 3D Open Green Book emblem for the Study Library header.
 */
export function OpenGreenBookLogo({ className = "w-14 h-12" }) {
  return (
    <svg viewBox="0 0 72 58" className={`shrink-0 select-none ${className}`} aria-hidden="true">
      <defs>
        <linearGradient id="slCoverGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#42CA5B" />
          <stop offset="55%" stopColor="#1E8E34" />
          <stop offset="100%" stopColor="#116220" />
        </linearGradient>
        <linearGradient id="slPageLeft" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="76%" stopColor="#F5FBF2" />
          <stop offset="100%" stopColor="#CFE3CA" />
        </linearGradient>
        <linearGradient id="slPageRight" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#CFE3CA" />
          <stop offset="24%" stopColor="#F8FCF6" />
          <stop offset="100%" stopColor="#FFFFFF" />
        </linearGradient>
        <filter id="slBookDrop" x="-15%" y="-15%" width="135%" height="145%">
          <feDropShadow dx="0" dy="4" stdDeviation="2.8" floodColor="#145822" floodOpacity="0.26" />
        </filter>
      </defs>

      <g filter="url(#slBookDrop)">
        {/* Outer 3D green hardcover */}
        <path
          d="M6 14 C6 11, 8.5 9.2, 11.5 9.6 L31 12.2 C33.2 12.5, 35 14, 36 16 C37 14, 38.8 12.5, 41 12.2 L60.5 9.6 C63.5 9.2, 66 11, 66 14 L66 46 C66 48.6, 63.8 50.4, 61 50 L40 47.2 C38.2 47, 37 48.2, 36 49.8 C35 48.2, 33.8 47, 32 47.2 L11 50 C8.2 50.4, 6 48.6, 6 46 Z"
          fill="url(#slCoverGrad)"
        />
        {/* Bottom-center green spine bevel */}
        <path d="M32 47.2 L36 49.8 L40 47.2 L36 45.2 Z" fill="#0F541B" opacity="0.65" />

        {/* Underlying paper stack layer (3D thickness) */}
        <path
          d="M9 14.5 C17 13, 27 13.5, 35 17 L35 45.8 C27 42.5, 17 42.2, 9 44.5 Z"
          fill="#DDE9D9"
          stroke="#BED4B8"
          strokeWidth="0.6"
        />
        <path
          d="M63 14.5 C55 13, 45 13.5, 37 17 L37 45.8 C45 42.5, 55 42.2, 63 44.5 Z"
          fill="#DDE9D9"
          stroke="#BED4B8"
          strokeWidth="0.6"
        />

        {/* Top open left & right pages */}
        <path
          d="M11 12.2 C18.5 10.6, 28 11.5, 35.2 15.8 L35.2 43.8 C28 40.2, 18.5 39.8, 11 42 Z"
          fill="url(#slPageLeft)"
          stroke="#C7DEC1"
          strokeWidth="0.7"
        />
        <path
          d="M61 12.2 C53.5 10.6, 44 11.5, 36.8 15.8 L36.8 43.8 C44 40.2, 53.5 39.8, 61 42 Z"
          fill="url(#slPageRight)"
          stroke="#C7DEC1"
          strokeWidth="0.7"
        />

        {/* Subtle crisp text lines */}
        <path
          d="M16 20 Q23.5 19.2 30.5 21.5 M16 25.5 Q23.5 24.7 30.5 27 M16 31 Q23.5 30.2 30.5 32.5 M16 36.5 Q22 36 27 37.5"
          stroke="#7EC088"
          strokeWidth="1.3"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="M56 20 Q48.5 19.2 41.5 21.5 M56 25.5 Q48.5 24.7 41.5 27 M56 31 Q48.5 30.2 41.5 32.5 M56 36.5 Q50 36 45 37.5"
          stroke="#7EC088"
          strokeWidth="1.3"
          strokeLinecap="round"
          fill="none"
        />
        {/* Spine center shadow line */}
        <line x1="36" y1="15.5" x2="36" y2="45.5" stroke="#18772A" strokeWidth="1.4" opacity="0.7" />
      </g>
    </svg>
  );
}

/**
 * Ceiling spun-brass pendant lamp with soft feathered radial light wash (no hard polygon edges).
 */
export function HangingCeilingLamp() {
  return (
    <div
      className="hidden lg:flex flex-col items-center pointer-events-none select-none absolute top-0 left-1/2 -translate-x-1/2 z-10"
      aria-hidden="true"
    >
      {/* Feathered soft ambient spotlight halo behind/below lamp */}
      <div
        className="absolute -top-2 w-[340px] h-[180px] pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 55% 65% at 50% 24%, rgba(255, 226, 146, 0.45) 0%, rgba(255, 236, 179, 0.16) 52%, rgba(255, 248, 225, 0) 85%)",
        }}
      />

      <svg viewBox="0 0 180 90" className="relative w-[156px] min-[1440px]:w-[176px] h-[74px] min-[1440px]:h-[84px] overflow-visible">
        <defs>
          <linearGradient id="lampShadeMetal" x1="0" y1="0" x2="1" y2="0.15">
            <stop offset="0%" stopColor="#57391E" />
            <stop offset="24%" stopColor="#9C6E40" />
            <stop offset="46%" stopColor="#DFB47C" />
            <stop offset="68%" stopColor="#A0703E" />
            <stop offset="100%" stopColor="#4A2F16" />
          </linearGradient>
          <linearGradient id="lampInnerGlow" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#7C5024" />
            <stop offset="100%" stopColor="#FFD980" />
          </linearGradient>
          <radialGradient id="lampBulbGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="35%" stopColor="#FFF0B8" />
            <stop offset="70%" stopColor="#FBBF24" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
          </radialGradient>
          <filter id="lampDrop" x="-20%" y="-10%" width="140%" height="140%">
            <feDropShadow dx="0" dy="4" stdDeviation="3" floodColor="#4E3317" floodOpacity="0.18" />
          </filter>
        </defs>

        <g filter="url(#lampDrop)">
          {/* Braided dark bronze cord */}
          <line x1="90" y1="0" x2="90" y2="19" stroke="#362313" strokeWidth="2.8" />
          {/* Turned brass neck collar */}
          <path d="M83 16 L97 16 L99 24 L81 24 Z" fill="#6F4A27" />
          <rect x="81" y="15" width="18" height="3.5" rx="1.5" fill="#9E7142" />
          {/* Spun metal dome shade */}
          <path
            d="M80 23 C56 26, 40 39, 34 54 L146 54 C140 39, 124 26, 100 23 Z"
            fill="url(#lampShadeMetal)"
          />
          {/* Subtle rolled lip highlight */}
          <path
            d="M34 54 Q90 61 146 54"
            fill="none"
            stroke="#EAD1A8"
            strokeWidth="1.1"
            opacity="0.7"
          />
          {/* Warm inner shade cavity */}
          <ellipse cx="90" cy="54" rx="53" ry="6.2" fill="url(#lampInnerGlow)" />
        </g>

        {/* Frosted glowing tungsten bulb + soft bloom */}
        <circle cx="90" cy="57" r="18" fill="url(#lampBulbGlow)" />
        <ellipse cx="90" cy="55.5" rx="7.5" ry="5.5" fill="#FFFDF5" />
      </svg>
    </div>
  );
}

/**
 * Top-right cascading organic pothos vines + floating oak wall shelf with realistic 3D mini books.
 * Vines are arranged cleanly above and left of the wall shelf so they never collide with controls below.
 */
export function HangingVinesAndWallShelf() {
  return (
    <div
      className="hidden xl:block pointer-events-none select-none relative w-[330px] min-[1440px]:w-[360px] h-[72px] shrink-0"
      aria-hidden="true"
    >
      {/* Natural Cascading Pothos Vines (strictly clear of lower button row) */}
      <svg
        viewBox="0 0 240 84"
        className="w-[215px] min-[1440px]:w-[235px] h-[74px] min-[1440px]:h-[80px] absolute -top-2.5 left-0 overflow-visible z-20"
      >
        <defs>
          <linearGradient id="vLeafHi" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#B8F064" />
            <stop offset="55%" stopColor="#6BC040" />
            <stop offset="100%" stopColor="#357A22" />
          </linearGradient>
          <linearGradient id="vLeafMd" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#85D250" />
            <stop offset="100%" stopColor="#2A6A1D" />
          </linearGradient>
          <linearGradient id="vLeafDp" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#4F9632" />
            <stop offset="100%" stopColor="#1D4E13" />
          </linearGradient>
          <filter id="vineDrop" x="-15%" y="-10%" width="130%" height="140%">
            <feDropShadow dx="0" dy="2.5" stdDeviation="2" floodColor="#1A3E12" floodOpacity="0.18" />
          </filter>
        </defs>

        <g filter="url(#vineDrop)">
          {/* Curved organic trailing stems */}
          <path d="M20 0 C14 20, 22 40, 16 62" stroke="#3B7928" strokeWidth="1.4" fill="none" />
          <path d="M52 0 C44 24, 58 46, 50 72" stroke="#3B7928" strokeWidth="1.5" fill="none" />
          <path d="M90 0 C96 22, 84 42, 92 64" stroke="#3B7928" strokeWidth="1.4" fill="none" />
          <path d="M128 0 C122 18, 134 36, 128 52" stroke="#3B7928" strokeWidth="1.4" fill="none" />
          <path d="M166 0 C172 14, 164 26, 170 38" stroke="#3B7928" strokeWidth="1.3" fill="none" />

          {/* Strand 1 — varied tilted heart leaves */}
          <path d="M18 4 C5 2, 2 18, 14 20 C22 16, 24 8, 18 4 Z" fill="url(#vLeafDp)" />
          <path d="M18 22 C30 18, 34 32, 20 36 C12 32, 12 24, 18 22 Z" fill="url(#vLeafHi)" />
          <path d="M16 38 C4 38, 4 52, 14 54 C22 50, 22 42, 16 38 Z" fill="url(#vLeafMd)" />
          <path d="M16 52 C24 54, 24 66, 14 68 C8 64, 10 54, 16 52 Z" fill="url(#vLeafHi)" />

          {/* Strand 2 — lush center cascade */}
          <path d="M50 2 C34 2, 32 18, 46 20 C56 16, 58 6, 50 2 Z" fill="url(#vLeafHi)" />
          <path d="M52 18 C68 16, 70 32, 54 34 C46 30, 46 22, 52 18 Z" fill="url(#vLeafDp)" />
          <path d="M50 32 C34 32, 34 48, 48 50 C58 46, 56 36, 50 32 Z" fill="url(#vLeafHi)" />
          <path d="M52 46 C66 46, 68 60, 54 62 C46 58, 46 50, 52 46 Z" fill="url(#vLeafMd)" />
          <path d="M50 60 C38 62, 40 74, 50 76 C58 72, 56 62, 50 60 Z" fill="url(#vLeafHi)" />

          {/* Strand 3 */}
          <path d="M90 3 C76 3, 74 18, 88 20 C96 16, 96 6, 90 3 Z" fill="url(#vLeafMd)" />
          <path d="M90 20 C104 18, 106 32, 92 36 C84 32, 84 24, 90 20 Z" fill="url(#vLeafHi)" />
          <path d="M88 36 C76 36, 76 50, 88 52 C96 48, 96 40, 88 36 Z" fill="url(#vLeafDp)" />
          <path d="M92 50 C102 52, 102 64, 92 66 C84 62, 86 52, 92 50 Z" fill="url(#vLeafHi)" />

          {/* Strand 4 & 5 framing shelf top */}
          <path d="M128 2 C114 2, 114 16, 126 18 C134 14, 134 6, 128 2 Z" fill="url(#vLeafHi)" />
          <path d="M128 18 C142 16, 142 30, 130 32 C122 28, 122 22, 128 18 Z" fill="url(#vLeafMd)" />
          <path d="M128 32 C116 34, 118 46, 128 48 C136 44, 134 36, 128 32 Z" fill="url(#vLeafHi)" />
          <path d="M166 2 C154 4, 154 16, 166 18 C174 14, 174 6, 166 2 Z" fill="url(#vLeafDp)" />
          <path d="M168 18 C180 18, 180 30, 168 32 C160 28, 162 20, 168 18 Z" fill="url(#vLeafHi)" />

          {/* Delicate leaf midrib veins */}
          <path
            d="M15 7 Q14 13 14 18 M20 24 Q22 29 20 34 M47 5 Q47 12 46 18 M54 20 Q55 26 54 32 M47 35 Q48 41 48 47 M87 6 Q87 12 88 18 M92 22 Q93 28 92 33 M125 5 Q125 11 126 16"
            stroke="rgba(240,255,220,0.45)"
            strokeWidth="0.85"
            fill="none"
            strokeLinecap="round"
          />
        </g>
      </svg>

      {/* Floating 3D Oak Wall Shelf with Realistic Mini Hardcover Books */}
      <svg
        viewBox="0 0 225 68"
        className="w-[205px] min-[1440px]:w-[222px] h-[62px] min-[1440px]:h-[68px] absolute bottom-0 right-0 overflow-visible z-10"
      >
        <defs>
          <linearGradient id="wallShelfTop" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#F5CFA0" />
            <stop offset="50%" stopColor="#DDA460" />
            <stop offset="100%" stopColor="#BE803B" />
          </linearGradient>
          <linearGradient id="miniGreenSpine" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#3B7A4E" />
            <stop offset="40%" stopColor="#4F9664" />
            <stop offset="100%" stopColor="#235232" />
          </linearGradient>
          <linearGradient id="miniGoldSpine" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#EBB864" />
            <stop offset="45%" stopColor="#F5CC84" />
            <stop offset="100%" stopColor="#BA7E2A" />
          </linearGradient>
          <linearGradient id="miniBlueSpine" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#3E748C" />
            <stop offset="45%" stopColor="#5893AD" />
            <stop offset="100%" stopColor="#274F62" />
          </linearGradient>
          <linearGradient id="miniSageSpine" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#659249" />
            <stop offset="45%" stopColor="#82B262" />
            <stop offset="100%" stopColor="#42672D" />
          </linearGradient>
          <filter id="miniShelfDrop" x="-10%" y="-20%" width="125%" height="170%">
            <feDropShadow dx="0" dy="6" stdDeviation="4" floodColor="#6E4B20" floodOpacity="0.24" />
          </filter>
        </defs>

        <g filter="url(#miniShelfDrop)">
          {/* Left horizontal stacked hardcover + cream notebook */}
          <rect x="20" y="42" width="52" height="8.5" rx="2" fill="#3A7144" />
          <rect x="24" y="43.8" width="46" height="4.8" rx="1" fill="#F8F3E6" />
          <rect x="24" y="45.8" width="45" height="0.7" fill="#DDD4BF" />
          {/* Top thin cream notebook */}
          <rect x="23" y="34" width="46" height="7.5" rx="1.8" fill="#EFE9D8" stroke="#CFC6B0" strokeWidth="0.6" />
          <rect x="26" y="35.6" width="41" height="4" rx="0.8" fill="#FFFDF8" />
          {/* Tiny red/gold ribbon peeking out */}
          <path d="M58 41.5 L62 41.5 L62 47 L60 45.5 L58 47 Z" fill="#D97706" />

          {/* Right upright & leaning 3D hardcover books */}
          {/* 1. Leaning forest green book */}
          <g transform="rotate(-11 94 50)">
            <rect x="85" y="12" width="13.5" height="39" rx="2" fill="url(#miniGreenSpine)" />
            <rect x="86.5" y="10.5" width="10.5" height="2.2" rx="1" fill="#FAF4E4" />
            <line x1="87" y1="18" x2="96.5" y2="18" stroke="#E2C478" strokeWidth="1.2" />
            <line x1="87" y1="45" x2="96.5" y2="45" stroke="#E2C478" strokeWidth="1.2" />
          </g>
          {/* 2. Upright ochre-gold book */}
          <rect x="101" y="10" width="13" height="40.5" rx="2" fill="url(#miniGoldSpine)" />
          <rect x="102.5" y="8.5" width="10" height="2" rx="0.8" fill="#FAF4E4" />
          <line x1="103" y1="17" x2="112" y2="17" stroke="#FFF1CE" strokeWidth="1.1" opacity="0.8" />
          {/* 3. Slate-teal book */}
          <rect x="115.5" y="14" width="12" height="36.5" rx="2" fill="url(#miniBlueSpine)" />
          <rect x="117" y="12.5" width="9" height="2" rx="0.8" fill="#FAF4E4" />
          {/* 4. Sage-olive book */}
          <rect x="129" y="11" width="13.5" height="39.5" rx="2" fill="url(#miniSageSpine)" />
          <rect x="130.5" y="9.5" width="10.5" height="2" rx="0.8" fill="#FAF4E4" />
          <line x1="131" y1="18" x2="140.5" y2="18" stroke="#DCEEC9" strokeWidth="1.1" opacity="0.7" />
          {/* 5. Ivory linen slim volume */}
          <rect x="144" y="17" width="11" height="33.5" rx="1.8" fill="#DDD2B9" stroke="#C4B699" strokeWidth="0.6" />
          <rect x="145.5" y="15.5" width="8" height="2" rx="0.8" fill="#FFFDF8" />

          {/* Floating Oak Plank */}
          <rect x="6" y="50" width="210" height="10" rx="3.2" fill="url(#wallShelfTop)" />
          <line x1="8" y1="51.3" x2="214" y2="51.3" stroke="#FEEBD0" strokeWidth="1.1" opacity="0.85" />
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
  locked = false,
  onLockedClick,
  onOpenSemester,
}) {
  const theme = BOOK_THEMES[themeKey] || BOOK_THEMES.ug1;
  const EmblemIcon = theme.Icon;
  const defaultSemester = oddCount > 0 || evenCount === 0 ? 1 : 2;
  const handleBookActivate = () => {
    if (locked) {
      onLockedClick?.();
      return;
    }
    onOpenSemester(defaultSemester);
  };

  return (
    <div
      onClick={handleBookActivate}
      role="button"
      tabIndex={0}
      aria-disabled={locked || undefined}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          handleBookActivate();
        }
      }}
      className={`group relative flex flex-col select-none transition-all duration-300 ease-out focus:outline-none w-full pt-[6px] ${
        locked
          ? "cursor-not-allowed opacity-70 saturate-[0.55]"
          : "cursor-pointer hover:-translate-y-1.5"
      }`}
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
            {[
              { sem: 1, label: "Odd Semester", count: oddCount },
              { sem: 2, label: "Even Semester", count: evenCount },
            ].map(({ sem, label, count }) => (
              <button
                key={sem}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  if (locked) {
                    onLockedClick?.();
                    return;
                  }
                  onOpenSemester(sem);
                }}
                className={`w-full px-2.5 py-1.5 min-[1440px]:py-2 flex items-center justify-between gap-2 transition-colors ${
                  locked ? "cursor-not-allowed" : `cursor-pointer ${theme.rowAccent}`
                }`}
              >
                <span className="flex items-center gap-1.5 text-[11px] min-[1440px]:text-[12px] font-bold text-[#1C2C20] truncate">
                  <Calendar className="w-3.5 h-3.5 text-[#5D6D61] shrink-0" />
                  <span>{label}</span>
                </span>
                {locked ? (
                  <span className="flex items-center gap-1 text-[10.5px] min-[1440px]:text-[11px] font-semibold text-[#7A8B7E] shrink-0">
                    <Lock className="w-3 h-3" />
                    <span>Restricted</span>
                  </span>
                ) : (
                  <span className="flex items-center gap-0.5 text-[10.5px] min-[1440px]:text-[11px] font-semibold text-[#5E6F63] shrink-0 tabular-nums">
                    <span>{count} {count === 1 ? "Subject" : "Subjects"}</span>
                    <ChevronRight className="w-3 h-3 text-[#829386]" />
                  </span>
                )}
              </button>
            ))}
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
  ugLocked = false,
  pgLocked = false,
  isBookLocked,
  studentSection = "",
  onLockedClick,
}) {
  const [useSvgGlobe, setUseSvgGlobe] = useState(false);
  const [useSvgBooks, setUseSvgBooks] = useState(false);
  const [useSvgPlant, setUseSvgPlant] = useState(false);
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
          <div className="px-5 py-2 min-[1440px]:py-2.5 flex items-center justify-between gap-2.5 rounded-t-[24px] bg-[#FCF9F0]">
            <div className="flex items-center gap-2.5">
              <GraduationCap className="w-5 h-5 text-[#1A3321]" />
              <h2 className="text-[15px] min-[1440px]:text-[16.5px] font-extrabold text-[#15241A] tracking-tight">
                Undergraduate
              </h2>
            </div>
            {ugLocked ? (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#EDE5D0] text-[#6E5C3B] border border-[#DDD1B5]">
                <Lock className="w-3 h-3" />
                Restricted · UG Only
              </span>
            ) : studentSection ? (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#E6F4DF] text-[#1D632B] border border-[#C6E4BC]">
                Section {studentSection} Access
              </span>
            ) : null}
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
              <div className="relative z-20 flex items-end gap-3 xl:gap-5">
                {useSvgPlant ? (
                  <ShelfPottedPlant className="hidden lg:block w-[86px] h-[98px] min-[1440px]:w-[100px] min-[1440px]:h-[114px] -mb-3 -ml-2" />
                ) : (
                  <Suspense
                    fallback={
                      <ShelfPottedPlant className="hidden lg:block w-[86px] h-[98px] min-[1440px]:w-[100px] min-[1440px]:h-[114px] -mb-3 -ml-2" />
                    }
                  >
                    <PottedPlant3D
                      className="hidden lg:block w-[104px] h-[104px] min-[1440px]:w-[118px] min-[1440px]:h-[118px] -mb-3 -ml-2.5"
                      onFallback={() => setUseSvgPlant(true)}
                    />
                  </Suspense>
                )}

                <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-4 xl:gap-6 items-end">
                  {ugBooks.map((book) => {
                    const stats = yearStats[book.key] || { oddCount: 0, evenCount: 0 };
                    const bookLocked = ugLocked || Boolean(isBookLocked?.(book));
                    return (
                      <TactileYearBook
                        key={book.key}
                        title={book.title}
                        themeKey={book.themeKey}
                        oddCount={stats.oddCount}
                        evenCount={stats.evenCount}
                        locked={bookLocked}
                        onLockedClick={() =>
                          onLockedClick?.(ugLocked ? "Undergraduate" : book.title)
                        }
                        onOpenSemester={(sem) => onOpenYearSemester(book, sem)}
                      />
                    );
                  })}
                </div>
              </div>
            </div>

            {/* 3D Warm Oak Wooden Shelf Plank */}
            <div className="relative -mx-2 z-10">
              <div
                className="h-[4px] mx-0.5 rounded-t-[3px]"
                style={{
                  background: "linear-gradient(180deg, #FBE2BA 0%, #ECC184 100%)",
                }}
              />
              <div
                className="h-[11px] min-[1440px]:h-[13px] w-full rounded-b-[4px] rounded-t-[1px] border-t border-[#F7D7A4]"
                style={{
                  background: "linear-gradient(180deg, #E2AA64 0%, #CE8E46 58%, #A96B2B 100%)",
                  boxShadow: "0 8px 16px -2px rgba(88, 55, 16, 0.34)",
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
          <div className="px-5 py-2 min-[1440px]:py-2.5 flex items-center justify-between gap-2.5 rounded-t-[24px] bg-[#FCF9F0]">
            <div className="flex items-center gap-2.5">
              <GraduationCap className="w-5 h-5 text-[#1A3321]" />
              <h2 className="text-[15px] min-[1440px]:text-[16.5px] font-extrabold text-[#15241A] tracking-tight">
                Postgraduate
              </h2>
            </div>
            {pgLocked ? (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#EDE5D0] text-[#6E5C3B] border border-[#DDD1B5]">
                <Lock className="w-3 h-3" />
                Restricted · PG Only
              </span>
            ) : studentSection ? (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#E6F4DF] text-[#1D632B] border border-[#C6E4BC]">
                Section {studentSection} Access
              </span>
            ) : null}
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
                {useSvgGlobe ? (
                  <DesktopGlobe className="hidden lg:block w-[88px] h-[102px] min-[1440px]:w-[100px] min-[1440px]:h-[116px] -mb-0.5 ml-1" />
                ) : (
                  <Suspense
                    fallback={
                      <DesktopGlobe className="hidden lg:block w-[88px] h-[102px] min-[1440px]:w-[100px] min-[1440px]:h-[116px] -mb-0.5 ml-1" />
                    }
                  >
                    <DesktopGlobe3D
                      className="hidden lg:block w-[104px] h-[104px] min-[1440px]:w-[116px] min-[1440px]:h-[116px] -mb-1.5 ml-0.5"
                      onFallback={() => setUseSvgGlobe(true)}
                    />
                  </Suspense>
                )}

                <div className="flex-1 flex flex-col md:flex-row items-end justify-center gap-4 xl:gap-7">
                  {pgBooks.map((book) => {
                    const stats = yearStats[book.key] || { oddCount: 0, evenCount: 0 };
                    const bookLocked = pgLocked || Boolean(isBookLocked?.(book));
                    return (
                      <div key={book.key} className="w-full md:w-[258px] min-[1440px]:w-[292px] shrink-0">
                        <TactileYearBook
                          title={book.title}
                          themeKey={book.themeKey}
                          oddCount={stats.oddCount}
                          evenCount={stats.evenCount}
                          wide
                          locked={bookLocked}
                          onLockedClick={() =>
                            onLockedClick?.(pgLocked ? "Postgraduate" : book.title)
                          }
                          onOpenSemester={(sem) => onOpenYearSemester(book, sem)}
                        />
                      </div>
                    );
                  })}
                </div>

                {useSvgBooks ? (
                  <StandingBookStack className="hidden lg:block w-[88px] h-[94px] min-[1440px]:w-[100px] min-[1440px]:h-[106px] -mb-0.5 mr-1" />
                ) : (
                  <Suspense
                    fallback={
                      <StandingBookStack className="hidden lg:block w-[88px] h-[94px] min-[1440px]:w-[100px] min-[1440px]:h-[106px] -mb-0.5 mr-1" />
                    }
                  >
                    <StandingBooks3D
                      className="hidden lg:block w-[108px] h-[108px] min-[1440px]:w-[120px] min-[1440px]:h-[120px] -mb-2 mr-0.5"
                      onFallback={() => setUseSvgBooks(true)}
                    />
                  </Suspense>
                )}
              </div>
            </div>

            {/* 3D Warm Oak Wooden Shelf Plank */}
            <div className="relative -mx-2 z-10">
              <div
                className="h-[4px] mx-0.5 rounded-t-[3px]"
                style={{
                  background: "linear-gradient(180deg, #FBE2BA 0%, #ECC184 100%)",
                }}
              />
              <div
                className="h-[11px] min-[1440px]:h-[13px] w-full rounded-b-[4px] rounded-t-[1px] border-t border-[#F7D7A4]"
                style={{
                  background: "linear-gradient(180deg, #E2AA64 0%, #CE8E46 58%, #A96B2B 100%)",
                  boxShadow: "0 8px 16px -2px rgba(88, 55, 16, 0.34)",
                }}
              />
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
