import { Plus } from "lucide-react";
import { createPortal } from "react-dom";

/**
 * Circular floating action button, positioned bottom-right above the tab bar.
 * Rendered using a portal to avoid parent stacking context/transform bugs.
 */
export default function MobileFAB({
  onClick,
  icon: Icon = Plus,
  label,
  className = "",
  variant = "primary",
  style = {},
}) {
  const bgClass =
    variant === "emerald"
      ? "botanical-emerald-btn"
      : "bg-gradient-to-br from-primary-600 to-violet-600 shadow-xl shadow-primary-500/25 hover:shadow-primary-500/40";

  return createPortal(
    <button
      type="button"
      onClick={onClick}
      className={`mobile-tappable fixed z-[90] w-14 h-14 rounded-full text-white flex items-center justify-center transition-all active:scale-90 cursor-pointer ${bgClass} ${className}`}
      style={{
        right: "16px",
        bottom: "calc(64px + env(safe-area-inset-bottom, 0px) + 16px)",
        ...(variant === "emerald"
          ? {
              background:
                "linear-gradient(180deg, #4AB45B 0%, #248D37 50%, #0E6620 100%)",
              boxShadow:
                "0 10px 24px -4px rgba(16, 108, 35, 0.45), 0 3px 8px rgba(16, 108, 35, 0.25)",
            }
          : {}),
        ...style,
      }}
      title={label}
      aria-label={label || "Action"}
    >
      <Icon className="w-6 h-6 stroke-[2.4]" />
    </button>,
    document.body
  );
}

