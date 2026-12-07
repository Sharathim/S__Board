import { memo } from "react";

/**
 * Bright Botanical Alabaster background with subtle flowing sage-mint curves
 * and a rich honey-oak tabletop ledge at the bottom — matching the clean studio look.
 */
export const HiveTvSceneBackdrop = memo(function HiveTvSceneBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
    >
      {/* Seamless Botanical Alabaster Base + Soft Ambient Sun Glow */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 72% 28%, rgba(255, 255, 255, 0.85) 0%, rgba(244, 247, 240, 0.92) 55%, #EFF4E8 100%)",
        }}
      />

      {/* Soft Flowing Botanical Sage Waves (Left-Top & Right-Bottom) */}
      <svg
        viewBox="0 0 1440 820"
        preserveAspectRatio="none"
        className="absolute inset-0 w-full h-full opacity-70"
      >
        <path
          d="M-60 95 C140 165, 280 55, 420 -20 L-60 -20 Z"
          fill="#E4F1D8"
        />
        <path
          d="M-40 540 C160 440, 320 510, 440 660 L-40 660 Z"
          fill="#E5F2DA"
        />
        <path
          d="M1060 660 C1160 480, 1300 410, 1480 430 L1480 680 Z"
          fill="#DFF0D2"
        />
        <path
          d="M1140 -20 C1230 95, 1360 120, 1480 60 L1480 -20 Z"
          fill="#E9F4DF"
        />
      </svg>

      {/* Honey-Oak Wooden Tabletop Surface Along Bottom */}
      <div
        className="absolute inset-x-0 bottom-0 h-[158px] lg:h-[174px] border-t border-[#D69E67]/70"
        style={{
          background:
            "radial-gradient(ellipse 52% 85% at 54% 12%, rgba(255, 218, 148, 0.42) 0%, rgba(255, 190, 96, 0.14) 48%, transparent 74%), linear-gradient(180deg, #B6743D 0%, #995826 30%, #7B4018 72%, #592A0C 100%)",
          boxShadow:
            "inset 0 6px 14px rgba(255, 228, 178, 0.28), inset 0 -10px 18px rgba(42, 16, 4, 0.45)",
        }}
      >
        {/* Subtle horizontal wood grain streaks */}
        <svg
          className="w-full h-full opacity-22"
          preserveAspectRatio="none"
          viewBox="0 0 1200 150"
        >
          <path d="M0 24 Q 400 16, 1200 28" stroke="#3B1A06" strokeWidth="1.8" fill="none" />
          <path d="M0 58 Q 520 66, 1200 50" stroke="#3B1A06" strokeWidth="1.4" fill="none" />
          <path d="M0 96 Q 640 88, 1200 102" stroke="#2D1204" strokeWidth="1.8" fill="none" />
          <path d="M0 128 Q 480 136, 1200 124" stroke="#2D1204" strokeWidth="1.4" fill="none" />
        </svg>
        {/* Desk Front Lip Bevel */}
        <div className="absolute inset-x-0 bottom-0 h-3 bg-gradient-to-b from-[#4B2209]/60 to-[#2E1304]/90" />
      </div>
    </div>
  );
});
