import { memo } from "react";

/**
 * Seamless Botanical Alabaster backdrop with flowing sage curves
 * and a perspective-lit honey-oak wooden tabletop along the bottom.
 */
export const HiveTvSceneBackdrop = memo(function HiveTvSceneBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
    >
      {/* Flowing Soft Mint-Sage Waves blending seamlessly into #F4F7F0 */}
      <svg
        viewBox="0 0 1440 820"
        preserveAspectRatio="none"
        className="absolute inset-0 w-full h-full opacity-80"
      >
        <path
          d="M0 95 C160 155, 290 45, 430 0 L0 0 Z"
          fill="#E5F1DA"
        />
        <path
          d="M0 530 C165 445, 310 510, 440 650 L0 650 Z"
          fill="#E4F1D9"
        />
        <path
          d="M1060 660 C1165 480, 1300 410, 1440 435 L1440 680 Z"
          fill="#DDEFD0"
        />
        <path
          d="M1120 0 C1225 100, 1345 120, 1440 65 L1440 0 Z"
          fill="#E9F4DF"
        />
      </svg>

      {/* Subtle warm radial light behind TV */}
      <div
        className="absolute inset-x-0 top-[14%] h-[62%]"
        style={{
          background:
            "radial-gradient(ellipse 55% 65% at 54% 52%, rgba(255, 255, 255, 0.85) 0%, transparent 75%)",
        }}
      />

      {/* 3D Perspective Honey-Oak Wooden Desk Tabletop */}
      <div
        className="absolute inset-x-0 bottom-0 h-[178px] lg:h-[196px]"
        style={{
          background:
            "linear-gradient(180deg, rgba(244,247,240,0) 0%, rgba(164,102,48,0.18) 4%, #C28047 6%, #AD6932 22%, #8C4D20 62%, #683310 92%, #471F06 100%)",
        }}
      >
        {/* Crisp Desk Back Edge Highlight + Soft Wall-Desk Contact */}
        <div
          className="absolute inset-x-0 top-[6px] h-[4px] opacity-65"
          style={{
            background:
              "linear-gradient(90deg, rgba(255,228,180,0.2) 0%, rgba(255,235,195,0.7) 52%, rgba(255,228,180,0.25) 100%)",
          }}
        />

        {/* Warm Sunlit Reflection Pool Across Center-Right Tabletop */}
        <div
          className="absolute inset-x-0 top-3 bottom-4"
          style={{
            background:
              "radial-gradient(ellipse 48% 85% at 58% 35%, rgba(255, 224, 162, 0.44) 0%, rgba(255, 195, 108, 0.14) 55%, transparent 78%)",
          }}
        />

        {/* Realistic Subtle Wood Plank Grain Lines */}
        <svg
          className="w-full h-full opacity-25"
          preserveAspectRatio="none"
          viewBox="0 0 1200 180"
        >
          <path d="M0 34 Q 420 26, 1200 38" stroke="#3E1B07" strokeWidth="1.6" fill="none" />
          <path d="M0 70 Q 520 78, 1200 62" stroke="#3E1B07" strokeWidth="1.3" fill="none" />
          <path d="M0 108 Q 640 100, 1200 114" stroke="#2D1204" strokeWidth="1.8" fill="none" />
          <path d="M0 144 Q 480 152, 1200 138" stroke="#2D1204" strokeWidth="1.4" fill="none" />
        </svg>

        {/* Front Rounded Desk Edge Bevel */}
        <div
          className="absolute inset-x-0 bottom-0 h-4"
          style={{
            background:
              "linear-gradient(180deg, rgba(94,44,14,0.4) 0%, #4E2309 45%, #2B1103 100%)",
          }}
        />
      </div>
    </div>
  );
});
