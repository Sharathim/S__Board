import { motion } from "framer-motion";
import { Briefcase, CheckCircle2 } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

const FEATURE_ITEMS = [
  "AI Resume Analysis",
  "Skill Gap Detection",
  "Placement Insights",
];

function TrafficConeSVG({ className = "" }) {
  return (
    <svg viewBox="0 0 84 92" className={`select-none pointer-events-none ${className}`} aria-hidden="true">
      <defs>
        <linearGradient id="coneOrange" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#FF8A4C" />
          <stop offset="45%" stopColor="#F45D22" />
          <stop offset="100%" stopColor="#C43E0C" />
        </linearGradient>
        <linearGradient id="coneBase" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#FB7A3D" />
          <stop offset="55%" stopColor="#E65018" />
          <stop offset="100%" stopColor="#B83609" />
        </linearGradient>
        <linearGradient id="coneWhite" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="65%" stopColor="#F1F5F9" />
          <stop offset="100%" stopColor="#CBD5E1" />
        </linearGradient>
      </defs>

      {/* Contact Shadow */}
      <ellipse cx="42" cy="85" rx="34" ry="5.5" fill="rgba(25, 38, 28, 0.16)" />

      {/* Square Plastic Base */}
      <path d="M10 76 L74 76 L79 84 C79 86, 77 87, 74 87 L10 87 C7 87, 5 86, 5 84 Z" fill="url(#coneBase)" />
      <rect x="11" y="73" width="62" height="5" rx="2.5" fill="#FF894C" />

      {/* Cone Body */}
      <path d="M35 10 C36 6, 48 6, 49 10 L65 74 L19 74 Z" fill="url(#coneOrange)" />

      {/* Reflective White Bands */}
      <path d="M29 33 L55 33 L58 46 L26 46 Z" fill="url(#coneWhite)" />
      <path d="M23 55 L61 55 L63.5 66 L20.5 66 Z" fill="url(#coneWhite)" />

      {/* Specular Highlight */}
      <path d="M38 11 L26 73 L30 73 L41 11 Z" fill="rgba(255,255,255,0.2)" />
    </svg>
  );
}

function BarricadeSVG({ className = "" }) {
  return (
    <svg viewBox="0 0 180 112" className={`select-none pointer-events-none ${className}`} aria-hidden="true">
      <defs>
        <linearGradient id="barBeacon" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="55%" stopColor="#FACC15" />
          <stop offset="100%" stopColor="#D97706" />
        </linearGradient>
        <radialGradient id="barGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FDE047" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#FDE047" stopOpacity="0" />
        </radialGradient>
        <pattern id="barStripePattern" width="22" height="22" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
          <rect width="11" height="22" fill="#FACC15" />
          <rect x="11" width="11" height="22" fill="#FFFFFF" />
        </pattern>
      </defs>

      {/* Ground Contact Shadows */}
      <ellipse cx="42" cy="103" rx="18" ry="4" fill="rgba(25, 38, 28, 0.16)" />
      <ellipse cx="138" cy="103" rx="18" ry="4" fill="rgba(25, 38, 28, 0.16)" />

      {/* Left & Right A-Frame Metal Legs */}
      <path d="M40 30 L26 102 L34 102 L46 30 Z" fill="#94A3B8" />
      <path d="M44 30 L56 102 L48 102 L38 30 Z" fill="#64748B" />
      <rect x="29" y="72" width="24" height="5" rx="2" fill="#475569" />

      <path d="M136 30 L124 102 L132 102 L144 30 Z" fill="#64748B" />
      <path d="M140 30 L154 102 L146 102 L134 30 Z" fill="#94A3B8" />
      <rect x="127" y="72" width="24" height="5" rx="2" fill="#475569" />

      {/* Top Amber Beacon Lights */}
      <circle cx="42" cy="17" r="14" fill="url(#barGlow)" />
      <circle cx="138" cy="17" r="14" fill="url(#barGlow)" />
      <rect x="37" y="24" width="10" height="7" rx="1.5" fill="#475569" />
      <circle cx="42" cy="17" r="7" fill="url(#barBeacon)" stroke="#B45309" strokeWidth="0.8" />
      <rect x="133" y="24" width="10" height="7" rx="1.5" fill="#475569" />
      <circle cx="138" cy="17" r="7" fill="url(#barBeacon)" stroke="#B45309" strokeWidth="0.8" />

      {/* Striped Horizontal Barricade Board */}
      <rect x="16" y="30" width="148" height="32" rx="6" fill="#E2E8F0" />
      <rect x="16" y="30" width="148" height="30" rx="6" fill="url(#barStripePattern)" stroke="#F59E0B" strokeWidth="1" />
      <rect x="17" y="31" width="146" height="4" rx="3" fill="rgba(255,255,255,0.35)" />
    </svg>
  );
}

function CrossedToolsSVG({ className = "" }) {
  return (
    <svg viewBox="0 0 64 48" className={`select-none pointer-events-none ${className}`} aria-hidden="true">
      {/* Wrench (bottom-left to top-right) */}
      <g transform="rotate(42 32 24)">
        <rect x="28.5" y="10" width="7" height="30" rx="3.2" fill="#141916" />
        <path
          d="M23 8 C23 2, 41 2, 41 8 C41 12, 37.5 14, 35.5 14 L35.5 8 L28.5 8 L28.5 14 C26.5 14, 23 12, 23 8 Z"
          fill="#141916"
        />
      </g>
      {/* Hammer / Spanner (bottom-right to top-left) */}
      <g transform="rotate(-42 32 24)">
        <rect x="28.5" y="10" width="7" height="30" rx="3.2" fill="#141916" />
        <rect x="21" y="5" width="22" height="8" rx="2.5" fill="#141916" />
      </g>
    </svg>
  );
}

/**
 * Full-page Under Development stage for the Placement AI module across all roles,
 * rendering a blurred static preview behind diagonal hazard tapes, hanging sign,
 * feature pills, and traffic construction props.
 */
export default function PlacementUnderDevelopment({ isMobile = false }) {
  const { isDeveloper } = useAuth();
  return (
    <section
      aria-label="Placement AI Under Development"
      className={`relative overflow-hidden select-none flex flex-col justify-between ${
        isMobile
          ? "-mx-4 -mt-4 px-4 pt-5 pb-6 min-h-[calc(100vh-8.25rem)]"
          : `-mx-4 px-4 sm:px-6 lg:px-8 pt-6 pb-8 rounded-3xl ${
              isDeveloper
                ? "min-h-[calc(100vh-5rem)]"
                : "min-h-[calc(100vh-5.25rem)] lg:min-h-[calc(100vh-1.5rem)]"
            }`
      }`}
      style={{
        background:
          "radial-gradient(80% 60% at 50% 45%, #FFFFFF 0%, #FAF8F0 55%, #F2EFE3 100%)",
      }}
    >
      {/* 1. BLURRED STATIC PLACEMENT AI BACKDROP (Non-interactive, zero API data) */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none absolute inset-0 p-5 sm:p-8 blur-[6px] opacity-55 overflow-hidden"
      >
        <div className="max-w-6xl mx-auto space-y-6">
          {/* Fake Blurred Header */}
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-[#FDE4D8] flex items-center justify-center text-[#F05A2B]">
                <Briefcase className="w-6 h-6" />
              </div>
              <div>
                <div className="text-xl sm:text-2xl font-extrabold text-[#1F2D23]">
                  AI Placement Guidance
                </div>
                <div className="h-3 w-56 sm:w-72 rounded-full bg-[#DCE3D7] mt-1.5" />
              </div>
            </div>
            <div className="hidden sm:flex items-center gap-2.5">
              <div className="h-9 w-32 rounded-full bg-white border border-[#E2E6DC]" />
              <div className="h-9 w-36 rounded-full bg-[#F5A888]" />
            </div>
          </div>

          {/* Fake Blurred Role Chips */}
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-20 rounded-full bg-[#E3EAD9]" />
            <div className="h-8 w-24 rounded-full bg-white border border-[#E6EAE0]" />
            <div className="h-8 w-24 rounded-full bg-white border border-[#E6EAE0]" />
            <div className="h-8 w-24 rounded-full bg-white border border-[#E6EAE0] hidden sm:block" />
          </div>

          {/* Fake Blurred Content Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 pt-4">
            <div className="h-44 rounded-3xl bg-white/90 border border-[#E5E8DE] p-5 space-y-3">
              <div className="w-20 h-20 rounded-full border-8 border-[#F05A2B]/30 mx-auto" />
              <div className="h-3 w-28 bg-[#E4EAE0] rounded-full mx-auto" />
            </div>
            <div className="h-44 rounded-3xl bg-white/90 border border-[#E5E8DE] p-5 space-y-3 hidden sm:block">
              <div className="h-4 w-32 bg-[#E4EAE0] rounded-full" />
              <div className="h-3 w-full bg-[#EEF2EA] rounded-full" />
              <div className="h-3 w-4/5 bg-[#EEF2EA] rounded-full" />
              <div className="h-3 w-3/5 bg-[#EEF2EA] rounded-full" />
            </div>
            <div className="h-44 rounded-3xl bg-white/90 border border-[#E5E8DE] p-5 space-y-3 hidden sm:block">
              <div className="h-4 w-28 bg-[#E4EAE0] rounded-full" />
              <div className="h-10 w-full bg-[#EEF2EA] rounded-xl" />
              <div className="h-10 w-full bg-[#EEF2EA] rounded-xl" />
            </div>
          </div>
        </div>
      </div>

      {/* 2. SOFT CENTER SPOTLIGHT HALO */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 50% 48%, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0.75) 38%, rgba(250,248,240,0) 72%)",
        }}
      />

      {/* 3. DIAGONAL BLACK & YELLOW HAZARD TAPE RIBBONS */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {/* Top-Left to Center-Right Lower Ribbon */}
        <div
          className="absolute left-1/2 top-[34%] sm:top-[36%] w-[150%] h-5 sm:h-7 -translate-x-1/2 -translate-y-1/2 rotate-[16deg] sm:rotate-[13deg] opacity-90 shadow-md"
          style={{
            background:
              "repeating-linear-gradient(-45deg, #FACC15 0px, #FACC15 14px, #1D2320 14px, #1D2320 28px)",
            maskImage:
              "linear-gradient(90deg, rgba(0,0,0,0) 2%, rgba(0,0,0,0.88) 18%, rgba(0,0,0,0.18) 44%, rgba(0,0,0,0.18) 56%, rgba(0,0,0,0.88) 82%, rgba(0,0,0,0) 98%)",
            WebkitMaskImage:
              "linear-gradient(90deg, rgba(0,0,0,0) 2%, rgba(0,0,0,0.88) 18%, rgba(0,0,0,0.18) 44%, rgba(0,0,0,0.18) 56%, rgba(0,0,0,0.88) 82%, rgba(0,0,0,0) 98%)",
          }}
        />
        {/* Bottom-Left to Center-Right Upper Ribbon */}
        <div
          className="absolute left-1/2 top-[38%] sm:top-[40%] w-[150%] h-5 sm:h-7 -translate-x-1/2 -translate-y-1/2 -rotate-[16deg] sm:-rotate-[13deg] opacity-90 shadow-md"
          style={{
            background:
              "repeating-linear-gradient(45deg, #FACC15 0px, #FACC15 14px, #1D2320 14px, #1D2320 28px)",
            maskImage:
              "linear-gradient(90deg, rgba(0,0,0,0) 2%, rgba(0,0,0,0.88) 18%, rgba(0,0,0,0.18) 44%, rgba(0,0,0,0.18) 56%, rgba(0,0,0,0.88) 82%, rgba(0,0,0,0) 98%)",
            WebkitMaskImage:
              "linear-gradient(90deg, rgba(0,0,0,0) 2%, rgba(0,0,0,0.88) 18%, rgba(0,0,0,0.18) 44%, rgba(0,0,0,0.18) 56%, rgba(0,0,0,0.88) 82%, rgba(0,0,0,0) 98%)",
          }}
        />
      </div>

      {/* 4. FOREGROUND CENTER STAGE: HANGING SIGN + MESSAGE + FEATURE PILLS */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center text-center px-2 pt-4 pb-4">
        {/* Hanging Pin + Cords + Tilted Yellow Sign */}
        <div className="relative flex flex-col items-center mb-6 sm:mb-7">
          {/* Top Pin */}
          <div className="relative z-20 w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-gradient-to-b from-[#FDE047] to-[#D97706] shadow-[0_3px_8px_rgba(120,75,5,0.45)] border border-[#FEF08A]" />

          {/* Hanging Cords SVG */}
          <svg
            viewBox="0 0 220 58"
            className="w-[180px] sm:w-[220px] h-[44px] sm:h-[56px] -mt-2.5 overflow-visible pointer-events-none"
            aria-hidden="true"
          >
            <line x1="110" y1="6" x2="26" y2="54" stroke="#262C29" strokeWidth="2.6" strokeLinecap="round" />
            <line x1="110" y1="6" x2="194" y2="50" stroke="#262C29" strokeWidth="2.6" strokeLinecap="round" />
          </svg>

          {/* Hanging Metal Signboard */}
          <motion.div
            animate={{ rotate: [-2.4, -1.3, -2.4] }}
            transition={{ duration: 5.2, repeat: Infinity, ease: "easeInOut" }}
            style={{ transformOrigin: "50% -48px" }}
            className="relative -mt-2 w-[264px] sm:w-[348px] rounded-[18px] sm:rounded-[22px] overflow-hidden border-2 border-[#FEF08A]/85 shadow-[0_20px_38px_-12px_rgba(160,105,8,0.48),0_4px_12px_rgba(0,0,0,0.12)]"
          >
            {/* Yellow Metal Surface */}
            <div
              className="px-5 pt-4 pb-4 sm:px-7 sm:pt-5 sm:pb-5 flex flex-col items-center"
              style={{
                background: "linear-gradient(180deg, #FFE45E 0%, #FACC15 64%, #F59E0B 100%)",
              }}
            >
              {/* Top Corner Metal Rivets */}
              <span className="absolute top-2.5 left-3 w-2 h-2 rounded-full bg-[#3A3524] shadow-[inset_0_1px_1px_rgba(255,255,255,0.4)]" />
              <span className="absolute top-2.5 right-3 w-2 h-2 rounded-full bg-[#3A3524] shadow-[inset_0_1px_1px_rgba(255,255,255,0.4)]" />

              <CrossedToolsSVG className="w-11 h-8 sm:w-14 sm:h-11 mb-1" />

              <h1 className="text-[22px] sm:text-[31px] font-black text-[#121814] tracking-tight leading-none">
                Under Development
              </h1>
            </div>

            {/* Bottom Diagonal Black & Yellow Hazard Strip */}
            <div
              className="h-3 sm:h-3.5 w-full border-t border-[#D97706]/30"
              style={{
                background:
                  "repeating-linear-gradient(-45deg, #1B211E 0px, #1B211E 11px, #FACC15 11px, #FACC15 22px)",
              }}
            />
          </motion.div>
        </div>

        {/* Status Message */}
        <p className="text-[13.5px] sm:text-[16px] font-semibold text-[#3C473F] leading-relaxed max-w-md sm:max-w-xl">
          The <span className="font-extrabold text-[#15241A]">Placement AI</span> module is currently under development.
          <br className="hidden sm:inline" />{" "}
          We&apos;re building something exciting for you!
        </p>

        {/* Feature Preview Pill Bar */}
        <div className="mt-4 sm:mt-5 inline-flex flex-wrap items-center justify-center gap-x-3 gap-y-2 px-4 py-2 sm:px-5 sm:py-2.5 rounded-2xl sm:rounded-full bg-[#EAF4E3]/95 border border-[#CFE4C3] shadow-[0_6px_18px_-10px_rgba(30,85,35,0.22)]">
          {FEATURE_ITEMS.map((label, idx) => (
            <div
              key={label}
              className={`inline-flex items-center gap-1.5 text-[11.5px] sm:text-[12.5px] font-bold text-[#1D3523] ${
                idx > 0 ? "sm:pl-3 sm:border-l sm:border-[#C2DAB4]" : ""
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-[#1E8231] shrink-0 stroke-[2.3]" />
              <span>{label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* 5. BOTTOM GROUND SHADOW + CONES & BARRICADE */}
      <div className="relative z-10 mt-2 flex items-end justify-center gap-6 sm:gap-16 lg:gap-24 pt-2">
        {/* Soft Curved Ground Horizon */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-8 sm:h-10 rounded-t-[100%] opacity-75"
          style={{
            background: "linear-gradient(180deg, rgba(226, 232, 220, 0.35) 0%, rgba(214, 222, 208, 0.7) 100%)",
          }}
        />

        <TrafficConeSVG className="relative z-10 w-12 h-[54px] sm:w-16 sm:h-[74px]" />
        <BarricadeSVG className="relative z-10 w-28 h-[72px] sm:w-40 sm:h-[98px]" />
        <TrafficConeSVG className="relative z-10 w-12 h-[54px] sm:w-16 sm:h-[74px]" />
      </div>
    </section>
  );
}
