/**
 * Full-width card primitive with thumb-friendly padding and dark mode support.
 */
export default function MobileCard({ children, className = "", onClick, noPadding = false }) {
  return (
    <div
      onClick={onClick}
      className={`w-full bg-white border border-[#DCE8CE] rounded-2xl shadow-[0_4px_16px_-8px_rgba(20,48,26,0.08)] ${
        noPadding ? "" : "p-3.5"
      } ${onClick ? "mobile-tappable cursor-pointer active:scale-[0.98]" : ""} ${className}`}
    >
      {children}
    </div>
  );
}
