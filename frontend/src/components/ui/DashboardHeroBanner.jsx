import { useEffect, useState } from "react";
import { motion } from "framer-motion";

function LiveAnalogClock({ className = "" }) {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const seconds = now.getSeconds();
  const minutes = now.getMinutes() + seconds / 60;
  const hours = (now.getHours() % 12) + minutes / 60;

  const secAngle = seconds * 6;
  const minAngle = minutes * 6;
  const hourAngle = hours * 30;

  return (
    <div
      className={`select-none ${className}`}
      title={now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 84 84"
        className="w-[68px] h-[68px] drop-shadow-[0_6px_12px_rgba(24,52,26,0.16)]"
      >
        <defs>
          <linearGradient id="clockRimGrad" x1="15%" y1="10%" x2="85%" y2="90%">
            <stop offset="0%" stopColor="#F5F7F4" />
            <stop offset="50%" stopColor="#CBD4CC" />
            <stop offset="100%" stopColor="#8F9E93" />
          </linearGradient>
          <radialGradient id="clockFaceGrad" cx="45%" cy="38%" r="60%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#ECEFE9" />
          </radialGradient>
        </defs>

        {/* Outer metallic bezel */}
        <circle cx="42" cy="42" r="39" fill="url(#clockRimGrad)" />
        {/* Inner clock face */}
        <circle cx="42" cy="42" r="34.5" fill="url(#clockFaceGrad)" />
        <circle cx="42" cy="42" r="34.5" fill="none" stroke="rgba(0,0,0,0.06)" strokeWidth="0.8" />

        {/* Hour tick marks */}
        {Array.from({ length: 12 }).map((_, i) => {
          const angle = (i * 30 * Math.PI) / 180;
          const isMajor = i % 3 === 0;
          const r1 = isMajor ? 27.5 : 29.5;
          const r2 = 32;
          return (
            <line
              key={i}
              x1={42 + r1 * Math.sin(angle)}
              y1={42 - r1 * Math.cos(angle)}
              x2={42 + r2 * Math.sin(angle)}
              y2={42 - r2 * Math.cos(angle)}
              stroke={isMajor ? "#27352B" : "#7F8E83"}
              strokeWidth={isMajor ? "1.8" : "1.1"}
              strokeLinecap="round"
            />
          );
        })}

        {/* Hour hand */}
        <line
          x1="42"
          y1="42"
          x2="42"
          y2="24"
          stroke="#1D2B21"
          strokeWidth="2.6"
          strokeLinecap="round"
          transform={`rotate(${hourAngle} 42 42)`}
        />

        {/* Minute hand */}
        <line
          x1="42"
          y1="42"
          x2="42"
          y2="16"
          stroke="#2E4234"
          strokeWidth="1.9"
          strokeLinecap="round"
          transform={`rotate(${minAngle} 42 42)`}
        />

        {/* Second hand */}
        <line
          x1="42"
          y1="47"
          x2="42"
          y2="14"
          stroke="#248D37"
          strokeWidth="1.1"
          strokeLinecap="round"
          transform={`rotate(${secAngle} 42 42)`}
        />

        {/* Center cap */}
        <circle cx="42" cy="42" r="2.6" fill="#1D2B21" />
        <circle cx="42" cy="42" r="1.1" fill="#4AB45B" />
      </svg>
    </div>
  );
}

function BackgroundLeaves({ mobile = false }) {
  return (
    <svg
      viewBox="0 0 800 220"
      preserveAspectRatio="none"
      aria-hidden="true"
      className="absolute inset-0 w-full h-full pointer-events-none select-none"
    >
      {/* Top-center translucent sage leaf */}
      <path
        d={
          mobile
            ? "M 240,-10 C 310,5 375,45 430,10 C 375,-20 305,-30 240,-10 Z"
            : "M 430,-12 C 485,22 545,45 590,14 C 540,-18 480,-28 430,-12 Z"
        }
        fill="#9ECF76"
        opacity="0.34"
      />
      {/* Left soft wave curve */}
      <path
        d="M 0,145 C 120,70 250,155 410,95 C 530,50 670,95 800,35 L 800,220 L 0,220 Z"
        fill="#CBE5B5"
        opacity="0.22"
      />
      {/* Bottom-right botanical leaf */}
      <path
        d={
          mobile
            ? "M 690,82 C 735,45 775,30 810,50 C 785,95 735,115 690,82 Z"
            : "M 695,150 C 730,108 770,88 805,102 C 782,148 738,172 695,150 Z"
        }
        fill="#8FC464"
        opacity="0.36"
      />
    </svg>
  );
}

/**
 * Botanical Hero Banner with 3D desk illustration & live greeting/clock.
 * Adapts cleanly between wide desktop banner and compact mobile card layout.
 */
export function DashboardHeroBanner({
  greeting,
  firstName,
  dateLabel,
  subtitle = "Stay on top of your department tasks, monitor progress, and drive excellence.",
  rightSlot = null,
  variant = "responsive", // "responsive" | "mobile"
  className = "",
}) {
  const isMobileOnly = variant === "mobile";

  return (
    <motion.section
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
      className={`relative ${className}`}
    >
      {/* Top-right action slot outside overflow-hidden so dropdowns (NotificationsPanel) never clip */}
      {rightSlot && (
        <div className="absolute top-3 right-3 sm:top-3.5 sm:right-3.5 z-40">
          {rightSlot}
        </div>
      )}

      <div
        className={`relative overflow-hidden border border-[#D4E7C3] ${
          isMobileOnly ? "rounded-[22px]" : "rounded-[22px] md:rounded-[24px]"
        } shadow-[0_10px_28px_-14px_rgba(20,54,26,0.16)]`}
        style={{
          background:
            "linear-gradient(96deg, #FBFDF7 0%, #F1F7E7 42%, #D7ECC4 74%, #BEDDA3 100%)",
        }}
      >
        <BackgroundLeaves mobile={isMobileOnly} />

      {/* ── MOBILE / COMPACT CARD LAYOUT (matches reference mobile card) ── */}
      <div className={isMobileOnly ? "relative z-10 flex items-stretch min-h-[154px]" : "md:hidden relative z-10 flex items-stretch min-h-[156px]"}>
        <div className="w-[57%] py-4 pl-4 pr-1 flex flex-col justify-center">
          <p className="text-[11px] font-semibold text-[#4B5F50] tracking-[-0.01em]">
            {dateLabel}
          </p>
          <h1 className="text-[20px] sm:text-[22px] font-extrabold text-[#102617] tracking-[-0.03em] leading-[1.14] mt-1">
            {greeting},
            <br />
            <span className="inline-flex items-center gap-1.5">
              <span>{firstName}</span>
              <motion.span
                className="inline-block origin-[70%_70%]"
                animate={{ rotate: [0, 14, -8, 12, 0] }}
                transition={{ duration: 1.8, delay: 0.4, repeat: Infinity, repeatDelay: 4.5 }}
                aria-hidden="true"
              >
                👋
              </motion.span>
            </span>
          </h1>
          <p className="text-[10.5px] sm:text-[11px] font-medium text-[#465A4B] leading-[1.38] mt-2 max-w-[200px]">
            {subtitle}
          </p>
        </div>

        {/* Flush bottom-right 3D desk illustration */}
        <div className={`w-[43%] relative flex items-end justify-end pointer-events-none ${rightSlot ? "pt-12" : ""}`}>
          <img
            src="/dashboard-hero-desk.png"
            alt=""
            aria-hidden="true"
            className={`${
              rightSlot ? "w-[165px] sm:w-[195px]" : "w-[195px] sm:w-[225px]"
            } max-w-none h-auto object-contain object-bottom translate-x-2 translate-y-0.5 drop-shadow-[0_6px_14px_rgba(18,46,24,0.14)]`}
          />
        </div>
      </div>

      {/* ── DESKTOP WIDE BANNER LAYOUT (matches reference desktop banner) ── */}
      {!isMobileOnly && (
        <div className="hidden md:flex relative z-10 items-center justify-between min-h-[164px] lg:min-h-[178px]">
          <div className="py-6 pl-7 pr-4 max-w-[58%] lg:max-w-[54%]">
            <p className="text-[12px] lg:text-[12.5px] font-semibold text-[#4B5F50] tracking-[-0.01em]">
              {dateLabel}
            </p>
            <h1 className="text-[26px] lg:text-[31px] font-extrabold text-[#102617] tracking-[-0.03em] leading-tight mt-1 flex items-center gap-2">
              <span className="truncate">
                {greeting}, {firstName}
              </span>
              <motion.span
                className="inline-block origin-[70%_70%] shrink-0"
                animate={{ rotate: [0, 14, -8, 12, 0] }}
                transition={{ duration: 1.8, delay: 0.4, repeat: Infinity, repeatDelay: 4.5 }}
                aria-hidden="true"
              >
                👋
              </motion.span>
            </h1>
            <p className="text-[12.5px] lg:text-[13px] font-medium text-[#465A4B] mt-1.5 leading-snug">
              {subtitle}
            </p>
          </div>

          {/* Right Scene: Live Analog Wall Clock + Desk Illustration */}
          <div className="relative flex items-end justify-end self-stretch pr-5 lg:pr-8 flex-1 pointer-events-none">
            <LiveAnalogClock className="hidden xl:block self-start mt-4 mr-3" />
            <motion.img
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
              src="/dashboard-hero-desk.png"
              alt=""
              aria-hidden="true"
              className="h-[152px] lg:h-[168px] w-auto object-contain object-bottom drop-shadow-[0_8px_18px_rgba(18,46,24,0.14)]"
            />
          </div>
        </div>
      )}
      </div>
    </motion.section>
  );
}
