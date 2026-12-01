import { motion } from "framer-motion";

export function PottedPlantIllustration({ className = "w-11 h-11" }) {
  return (
    <svg
      viewBox="0 0 56 56"
      className={`${className} drop-shadow-[0_4px_6px_rgba(32,68,26,0.16)] select-none overflow-visible`}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="soilGrad" cx="50%" cy="45%" r="55%">
          <stop offset="0%" stopColor="#6B4226" />
          <stop offset="100%" stopColor="#3B2111" />
        </radialGradient>
        <linearGradient id="leafBackGrad" x1="35%" y1="0%" x2="65%" y2="100%">
          <stop offset="0%" stopColor="#8ED85B" />
          <stop offset="55%" stopColor="#46A139" />
          <stop offset="100%" stopColor="#266D24" />
        </linearGradient>
        <linearGradient id="leafLeftPlumpGrad" x1="15%" y1="0%" x2="85%" y2="100%">
          <stop offset="0%" stopColor="#99E166" />
          <stop offset="60%" stopColor="#4FA93F" />
          <stop offset="100%" stopColor="#2A7727" />
        </linearGradient>
        <linearGradient id="leafRightPlumpGrad" x1="25%" y1="0%" x2="75%" y2="100%">
          <stop offset="0%" stopColor="#82CE51" />
          <stop offset="55%" stopColor="#3D9433" />
          <stop offset="100%" stopColor="#1F601E" />
        </linearGradient>
        <linearGradient id="potPlumpGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#E49257" />
          <stop offset="32%" stopColor="#DC8146" />
          <stop offset="72%" stopColor="#C1642E" />
          <stop offset="100%" stopColor="#9B491D" />
        </linearGradient>
        <linearGradient id="potRimPlumpGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#EEA36C" />
          <stop offset="40%" stopColor="#E0874B" />
          <stop offset="100%" stopColor="#AD5625" />
        </linearGradient>
      </defs>

      {/* Soft ambient contact shadow under pot */}
      <ellipse cx="28" cy="49.5" rx="13" ry="2.6" fill="rgba(42, 78, 34, 0.16)" />

      {/* Gently swaying botanical leaves */}
      <motion.g
        style={{ transformOrigin: "28px 34px" }}
        animate={{ rotate: [-1.8, 1.8, -1.8] }}
        transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut" }}
      >
        {/* Center back plump oval leaf */}
        <path
          d="M28 33 C22.5 27, 21.5 14, 28 7 C34.5 14, 33.5 27, 28 33 Z"
          fill="url(#leafBackGrad)"
        />
        <path
          d="M28 11.5 C28 18, 28 25, 28 31"
          stroke="rgba(255,255,255,0.28)"
          strokeWidth="1"
          strokeLinecap="round"
        />

        {/* Left plump rounded leaf */}
        <path
          d="M26.5 34 C19 32, 13 24.5, 14.5 15.5 C20.5 16, 26 23, 26.5 34 Z"
          fill="url(#leafLeftPlumpGrad)"
        />
        <path
          d="M16.5 18.5 C19.5 22.5, 22.5 27, 25.2 32"
          stroke="rgba(255,255,255,0.32)"
          strokeWidth="1"
          strokeLinecap="round"
        />

        {/* Right plump rounded leaf */}
        <path
          d="M29.2 34 C37 32, 42.5 24, 41 14.5 C35 15.5, 30 22.5, 29.2 34 Z"
          fill="url(#leafRightPlumpGrad)"
        />
        <path
          d="M39 17.5 C36 22, 33 26.5, 30.4 32"
          stroke="rgba(255,255,255,0.22)"
          strokeWidth="1"
          strokeLinecap="round"
        />
      </motion.g>

      {/* Terracotta pot body */}
      <path
        d="M17.5 35 L38.5 35 L35.8 46.8 C35.5 48.2 34.2 49.2 32.7 49.2 L23.3 49.2 C21.8 49.2 20.5 48.2 20.2 46.8 Z"
        fill="url(#potPlumpGrad)"
      />
      {/* Subtle soil peeking inside rim */}
      <ellipse cx="28" cy="32.4" rx="10" ry="1.8" fill="url(#soilGrad)" />
      {/* Terracotta pot thick rounded rim */}
      <rect x="15.5" y="31.5" width="25" height="4.8" rx="2.2" fill="url(#potRimPlumpGrad)" />
      {/* Specular rim highlight */}
      <rect x="17.5" y="32.3" width="13.5" height="1.1" rx="0.55" fill="rgba(255,255,255,0.32)" />
    </svg>
  );
}

/**
 * Organic sage wave footer card with potted plant and version info.
 * Used in both the desktop sidebar and mobile More sheet.
 */
export function BotanicalFooterCard({
  compact = false,
  className = "",
  delay = 0.3,
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.38, delay, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -2 }}
      className={`botanical-footer-card group relative overflow-hidden shrink-0 cursor-default ${
        compact ? "pt-3.5 pb-3 px-4" : "pt-4 pb-3.5 px-4"
      } ${className}`}
    >
      {/* Organic wave silhouette — sweeping left hill + right shoulder */}
      <svg
        viewBox="0 0 212 146"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="absolute inset-0 w-full h-full pointer-events-none select-none"
      >
        <defs>
          <linearGradient id="waveBaseGrad" x1="20%" y1="0%" x2="85%" y2="100%">
            <stop offset="0%" stopColor="#ECF4E3" />
            <stop offset="55%" stopColor="#E1EED4" />
            <stop offset="100%" stopColor="#D3E6C3" />
          </linearGradient>
          <linearGradient id="waveFrontGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#DFECD3" />
            <stop offset="100%" stopColor="#C9E0B7" />
          </linearGradient>
        </defs>

        {/* Outer sweeping organic hill */}
        <path
          d="M 0,68 C 0,20 34,2 72,6 C 110,10 138,38 172,38 C 196,38 212,48 212,70 L 212,126 Q 212,146 192,146 L 20,146 Q 0,146 0,126 Z"
          fill="url(#waveBaseGrad)"
        />

        {/* Overlapping second inner sage wave with gentle breathing motion */}
        <motion.path
          d="M 0,102 C 48,70 102,48 152,62 C 182,70 200,84 212,96 L 212,126 Q 212,146 192,146 L 20,146 Q 0,146 0,126 Z"
          fill="url(#waveFrontGrad)"
          opacity="0.72"
          animate={{ y: [0, -2.5, 0] }}
          transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
        />
      </svg>

      {compact ? (
        <div className="relative z-10 flex items-center gap-3.5 pt-2">
          <div className="transition-transform duration-300 group-hover:scale-105 shrink-0">
            <PottedPlantIllustration className="w-10 h-10" />
          </div>
          <div className="min-w-0">
            <p className="text-[12.5px] font-bold leading-[1.3] text-[#17261C] tracking-[-0.01em]">
              Hive Department Management
            </p>
            <span className="text-[11px] font-medium text-[#647769]">
              v1.0.0
            </span>
          </div>
        </div>
      ) : (
        <div className="relative z-10 flex flex-col items-start">
          <div className="mb-1.5 ml-3 transition-transform duration-300 group-hover:scale-105">
            <PottedPlantIllustration />
          </div>
          <p className="text-[12.5px] font-bold leading-[1.3] text-[#17261C] tracking-[-0.01em]">
            Hive Department
            <br />
            Management
          </p>
          <span className="text-[11px] font-medium text-[#647769] mt-0.5">
            v1.0.0
          </span>
        </div>
      )}
    </motion.div>
  );
}
