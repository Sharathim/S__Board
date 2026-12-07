import { memo, useMemo } from "react";

/**
 * Generates a lightweight, one-time cached procedural honey-oak wood grain
 * texture on an offscreen canvas so the desktop table has real natural grain.
 */
function createOakTextureDataUrl() {
  if (typeof document === "undefined") return "";
  const w = 640;
  const h = 192;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  // Rich warm honey-oak base gradient
  const baseGrad = ctx.createLinearGradient(0, 0, 0, h);
  baseGrad.addColorStop(0, "#C78349");
  baseGrad.addColorStop(0.28, "#B46F38");
  baseGrad.addColorStop(0.68, "#965323");
  baseGrad.addColorStop(1, "#743B15");
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, w, h);

  // Subtle deterministic organic wood fibers
  for (let i = 0; i < 95; i++) {
    const y = (i / 95) * h;
    const isHighlight = i % 5 === 0;
    ctx.strokeStyle = isHighlight
      ? "rgba(255, 224, 172, 0.14)"
      : "rgba(68, 28, 6, 0.13)";
    ctx.lineWidth = (i % 3) + 0.7;
    ctx.beginPath();
    ctx.moveTo(0, y);
    const wave = Math.sin(i * 0.9) * 5;
    const wave2 = Math.cos(i * 0.6) * 4;
    ctx.bezierCurveTo(w * 0.33, y + wave, w * 0.66, y + wave2, w, y + (i % 2 === 0 ? 2 : -2));
    ctx.stroke();
  }

  // Soft knot / plank joint hints
  ctx.strokeStyle = "rgba(56, 22, 4, 0.2)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, h * 0.42);
  ctx.lineTo(w, h * 0.44);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0, h * 0.78);
  ctx.lineTo(w, h * 0.77);
  ctx.stroke();

  return canvas.toDataURL("image/png");
}

/**
 * Full-width Botanical Alabaster backdrop with soft flowing sage curves
 * and a realistic textured honey-oak tabletop across the bottom.
 */
export const HiveTvSceneBackdrop = memo(function HiveTvSceneBackdrop() {
  const oakPatternUrl = useMemo(() => createOakTextureDataUrl(), []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 top-16 lg:left-[248px] z-0 overflow-hidden select-none"
    >
      {/* Seamless Botanical Alabaster Studio Backdrop */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 68% 65% at 54% 48%, rgba(255, 255, 255, 0.88) 0%, #F4F7F0 70%)",
        }}
      />

      {/* Flowing Soft Mint-Sage Curves */}
      <svg
        viewBox="0 0 1440 820"
        preserveAspectRatio="none"
        className="absolute inset-0 w-full h-full opacity-75"
      >
        <path
          d="M-20 110 C150 175, 280 55, 420 -10 L-20 -10 Z"
          fill="#E4F1D8"
        />
        <path
          d="M-20 530 C165 445, 310 510, 440 660 L-20 660 Z"
          fill="#E4F1D9"
        />
        <path
          d="M1040 680 C1160 475, 1300 400, 1460 425 L1460 690 Z"
          fill="#DCEFD0"
        />
        <path
          d="M1110 -10 C1225 105, 1345 125, 1460 65 L1460 -10 Z"
          fill="#E9F4DF"
        />
      </svg>

      {/* Honey-Oak Wooden Tabletop Spanning Edge-to-Edge */}
      <div
        className="absolute inset-x-0 bottom-0 h-[164px] lg:h-[184px]"
        style={{
          backgroundImage: oakPatternUrl ? `url(${oakPatternUrl})` : undefined,
          backgroundSize: "640px 100%",
          backgroundRepeat: "repeat-x",
          backgroundColor: "#A6622E",
          boxShadow: "inset 0 6px 14px rgba(255, 224, 175, 0.32)",
        }}
      >
        {/* Top Desk Back Rim Highlight */}
        <div className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-[#E6B17A]/40 via-[#FFE5B8]/80 to-[#E6B17A]/40" />

        {/* Warm Sunlit Reflection Pool Across Tabletop */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 46% 85% at 54% 30%, rgba(255, 226, 168, 0.36) 0%, rgba(255, 190, 96, 0.12) 55%, transparent 78%)",
          }}
        />

        {/* Front Rounded Desk Edge Bevel */}
        <div
          className="absolute inset-x-0 bottom-0 h-4"
          style={{
            background:
              "linear-gradient(180deg, rgba(64,26,6,0.2) 0%, #522308 45%, #2D1103 100%)",
          }}
        />
      </div>
    </div>
  );
});
