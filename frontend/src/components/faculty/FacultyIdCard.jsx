import { useState, useEffect, useRef, useId } from "react";
import {
  Mail,
  MoreVertical,
  Pencil,
  Trash2,
  UserCheck,
  UserX,
  FolderKanban,
  ShieldCheck,
  RotateCw,
  Copy,
  Check,
  BookOpen,
  BadgeCheck,
} from "lucide-react";
import {
  getDesignationMeta,
  getInitials,
  formatFacultyCode,
  formatClassCode,
  isCurrentUserFaculty,
  buildBarcodeBars,
} from "./facultyUtils";

/**
 * Deterministic printed barcode SVG generated from faculty identity.
 */
export function PrintedBarcode({ seed, className = "" }) {
  const { bars, totalWidth } = buildBarcodeBars(seed);
  return (
    <svg
      viewBox={`0 0 ${totalWidth} 16`}
      preserveAspectRatio="none"
      className={`h-[14px] ${className}`}
      aria-hidden="true"
    >
      {bars.map((bar, idx) => (
        <rect
          key={idx}
          x={bar.x}
          y="0"
          width={bar.width}
          height="16"
          rx="0.25"
          fill="#17241B"
          fillOpacity={idx % 3 === 0 ? 0.8 : 0.62}
        />
      ))}
    </svg>
  );
}

/**
 * Sleek horizontal CR80-proportioned Faculty ID Card.
 * Built around a 2-column identity layout (Portrait Left + Printed Specs Right)
 * with a role-colored left security spine, zero nested boxes, and a flippable back.
 */
export default function FacultyIdCard({
  fac,
  user,
  isHOD,
  variant = "desktop",
  onEdit,
  onDelete,
  onAssignIncharge,
  onRemoveIncharge,
  onOpenMobileActions,
  onInspectPass,
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [flipped, setFlipped] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const menuRef = useRef(null);
  const patternId = useId();

  const meta = getDesignationMeta(fac.designation);
  const DesignationIcon = meta.icon;
  const isMe = isCurrentUserFaculty(fac, user);
  const canSelfEdit =
    user?.role === "FACULTY" &&
    (user?.id === fac.user_id || user?.id === fac.id);
  const facultyCode = formatFacultyCode(fac);
  const classesHandling = Array.isArray(fac.classes_handling)
    ? fac.classes_handling
    : [];
  const maxFrontChips = variant === "mobile" ? 3 : 4;
  const visibleClasses = classesHandling.slice(0, maxFrontChips);
  const overflowCount = Math.max(0, classesHandling.length - maxFrontChips);

  useEffect(() => {
    if (!menuOpen) return;
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [menuOpen]);

  const handleCopyEmail = async (e) => {
    e.stopPropagation();
    if (!fac.email) return;
    try {
      await navigator.clipboard.writeText(fac.email);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 1600);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleCardSurfaceClick = () => {
    if (variant === "mobile" && onInspectPass) {
      onInspectPass(fac);
    }
  };

  return (
    <article
      onClick={handleCardSurfaceClick}
      className={`group relative flex rounded-[18px] bg-white transition-all duration-200 select-none ${
        variant === "mobile" ? "cursor-pointer active:scale-[0.99]" : ""
      } ${
        isMe
          ? "border border-[#F05A2B]/45 shadow-[0_10px_28px_-12px_rgba(240,90,43,0.22)] hover:shadow-[0_16px_34px_-12px_rgba(240,90,43,0.28)] hover:-translate-y-0.5"
          : "border border-[#DCE8CE] shadow-[0_8px_24px_-12px_rgba(20,48,26,0.12)] hover:border-[#A7CBA0] hover:shadow-[0_14px_30px_-12px_rgba(20,48,26,0.18)] hover:-translate-y-0.5"
      } ${menuOpen ? "z-40" : "z-10"}`}
    >
      {/* Left Vertical Security Spine (color-coded by designation) */}
      <div
        aria-hidden="true"
        className="w-[6px] shrink-0 rounded-l-[17px]"
        style={{ backgroundColor: meta.accentHex }}
      />

      {/* Main Card Surface */}
      <div className="relative flex-1 min-w-0 flex flex-col justify-between rounded-r-[17px]">
        {/* Subtle guilloché watermark texture on card face */}
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 w-full h-full opacity-[0.035] rounded-r-[17px]"
        >
          <defs>
            <pattern
              id={patternId}
              width="24"
              height="24"
              patternUnits="userSpaceOnUse"
            >
              <circle
                cx="12"
                cy="12"
                r="9"
                fill="none"
                stroke="#17241B"
                strokeWidth="0.7"
              />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill={`url(#${patternId})`} />
        </svg>

        {/* ── Card Top Header Hairline ── */}
        <div className="relative z-10 px-4 pt-3 pb-2 border-b border-[#EDF3E6] flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <img
              src="/LightModeLogo.png"
              alt="Hive"
              className="w-4 h-4 object-contain shrink-0"
            />
            <span className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#2B4232] whitespace-nowrap">
              HIVE · FACULTY
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {isMe && (
              <span className="px-1.5 py-[2px] rounded-md bg-[#F05A2B] text-white text-[9px] font-black uppercase tracking-wider leading-none">
                YOU
              </span>
            )}
            <span className="font-mono text-[10px] font-bold tracking-wider text-[#17241B] bg-[#F2F6EC] border border-[#DCE8CE] px-2 py-[2px] rounded-md">
              {facultyCode}
            </span>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setMenuOpen(false);
                setFlipped((prev) => !prev);
              }}
              className="w-6 h-6 rounded-md bg-[#F4F7F0] hover:bg-[#E4EED9] text-[#4A5A4E] hover:text-[#17241B] flex items-center justify-center transition-colors cursor-pointer"
              title={flipped ? "Show ID Front" : "Flip ID Card"}
              aria-label={flipped ? "Show ID Front" : "Flip ID Card"}
            >
              <RotateCw
                className={`w-3 h-3 transition-transform duration-300 ${
                  flipped ? "rotate-180" : ""
                }`}
              />
            </button>
          </div>
        </div>

        {/* ── FRONT FACE: Horizontal 2-Column ID Layout ── */}
        {!flipped ? (
          <div className="relative z-10 px-4 py-3 flex items-start gap-3.5 flex-1">
            {/* Left Portrait Column */}
            <div className="w-[70px] sm:w-[76px] shrink-0 flex flex-col items-center">
              <div
                className={`w-full h-[82px] sm:h-[88px] rounded-xl overflow-hidden bg-[#F4F7F0] border-2 border-white shadow-[0_3px_10px_rgba(20,48,26,0.12)] ring-1 ${meta.photoRing}`}
              >
                {fac.profile_picture ? (
                  <img
                    src={fac.profile_picture}
                    alt={fac.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div
                    className="w-full h-full flex items-center justify-center font-extrabold text-lg tracking-tight"
                    style={{
                      backgroundColor: meta.accentSoftBg,
                      color: meta.accentText,
                    }}
                  >
                    {getInitials(fac.name)}
                  </div>
                )}
              </div>

              <div className="mt-1.5 inline-flex items-center gap-0.5 text-[8.5px] font-mono font-bold uppercase tracking-wider text-[#1F7D31]">
                <BadgeCheck className="w-2.5 h-2.5 shrink-0" />
                Verified
              </div>
            </div>

            {/* Right Printed Details Column */}
            <div className="flex-1 min-w-0 flex flex-col justify-between gap-2">
              {/* Name, Rank & Email */}
              <div>
                <div className="flex items-center gap-1.5 flex-wrap">
                  <h3 className="text-[16px] sm:text-[17px] font-extrabold text-[#17241B] leading-tight tracking-tight truncate group-hover:text-[#155C23] transition-colors">
                    {fac.name}
                  </h3>
                </div>

                <div className="mt-1 flex items-center gap-1.5 flex-wrap">
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-[2px] rounded-md text-[9.5px] font-bold uppercase tracking-wider border ${meta.badgeBg} ${meta.badgeText} ${meta.badgeBorder}`}
                  >
                    <DesignationIcon className="w-2.5 h-2.5 shrink-0" />
                    {meta.label}
                  </span>
                </div>

                <div className="mt-1.5 flex items-center gap-1 min-w-0">
                  <span
                    className="font-mono text-[11px] text-[#5B6B5E] truncate"
                    title={fac.email}
                  >
                    {fac.email}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="p-0.5 rounded hover:bg-[#EEF4E7] text-[#7A8C7D] hover:text-[#17241B] shrink-0 transition-colors cursor-pointer"
                    title="Copy email"
                    aria-label="Copy email"
                  >
                    {copiedEmail ? (
                      <Check className="w-3 h-3 text-[#1F7D31]" />
                    ) : (
                      <Copy className="w-3 h-3" />
                    )}
                  </button>
                </div>
              </div>

              {/* Printed Key-Value Spec Row (Clean Hairline, Zero Nested Boxes) */}
              <div className="pt-2 border-t border-dashed border-[#DCE8CE] grid grid-cols-2 gap-3">
                <div className="min-w-0">
                  <div className="text-[8.5px] font-bold uppercase tracking-[0.12em] text-[#7A8C7D]">
                    Class Incharge
                  </div>
                  <div className="mt-0.5 flex items-center gap-1 min-w-0">
                    {fac.class_incharge_of ? (
                      <span className="inline-flex items-center gap-1 text-[11.5px] font-extrabold font-mono text-[#145A21] truncate">
                        <ShieldCheck className="w-3 h-3 text-[#248D37] shrink-0" />
                        {formatClassCode(fac.class_incharge_of)}
                      </span>
                    ) : (
                      <span className="text-[11px] font-mono font-medium text-[#9AA99C]">
                        Unassigned
                      </span>
                    )}
                  </div>
                </div>

                <div className="min-w-0">
                  <div className="text-[8.5px] font-bold uppercase tracking-[0.12em] text-[#7A8C7D]">
                    Projects
                  </div>
                  <div className="mt-0.5 flex items-center gap-1">
                    <FolderKanban
                      className={`w-3 h-3 shrink-0 ${
                        fac.project_count > 0
                          ? "text-[#F05A2B]"
                          : "text-[#9AA99C]"
                      }`}
                    />
                    <span
                      className={`font-mono text-[11.5px] font-extrabold ${
                        fac.project_count > 0
                          ? "text-[#17241B]"
                          : "text-[#9AA99C]"
                      }`}
                    >
                      {String(fac.project_count || 0).padStart(2, "0")} Active
                    </span>
                  </div>
                </div>
              </div>

              {/* Classes Handling Inline Row */}
              <div className="flex items-center gap-1 flex-wrap">
                <span className="text-[8.5px] font-bold uppercase tracking-[0.12em] text-[#7A8C7D] mr-0.5 shrink-0">
                  Classes:
                </span>
                {visibleClasses.length > 0 ? (
                  <>
                    {visibleClasses.map((cls) => (
                      <span
                        key={cls}
                        className="inline-flex items-center px-1.5 py-[1px] rounded text-[10px] font-mono font-bold bg-[#F4F7F0] border border-[#D4E2C6] text-[#223B29]"
                      >
                        {formatClassCode(cls)}
                      </span>
                    ))}
                    {overflowCount > 0 && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setFlipped(true);
                        }}
                        className="inline-flex items-center px-1.5 py-[1px] rounded text-[10px] font-mono font-bold bg-[#E9F3E0] text-[#155C23] hover:bg-[#DCECD0] cursor-pointer"
                        title="Flip card to view all classes"
                      >
                        +{overflowCount}
                      </button>
                    )}
                  </>
                ) : (
                  <span className="text-[10.5px] font-mono text-[#9AA99C] italic">
                    None assigned
                  </span>
                )}
              </div>
            </div>
          </div>
        ) : (
          /* ── BACK FACE: Magnetic Stripe & Full Class Roster ── */
          <div className="relative z-10 flex flex-col justify-between flex-1">
            <div className="mt-2 bg-[#162D1E] px-4 py-1.5 flex items-center justify-between">
              <span className="font-mono text-[8.5px] tracking-[0.18em] text-white/60 uppercase">
                AUTH · {facultyCode}
              </span>
              <span className="font-mono text-[8.5px] tracking-widest text-[#8ED85B] uppercase">
                HIVE CREDENTIAL
              </span>
            </div>

            <div className="px-4 py-3 space-y-2.5 flex-1">
              <div>
                <div className="flex items-center gap-1 text-[8.5px] font-bold uppercase tracking-[0.12em] text-[#7A8C7D] mb-1.5">
                  <BookOpen className="w-3 h-3 text-[#248D37]" />
                  Classes Handling ({classesHandling.length})
                </div>
                {classesHandling.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5">
                    {classesHandling.map((cls) => (
                      <span
                        key={cls}
                        className="px-2 py-0.5 rounded-md text-[10px] font-mono font-bold bg-[#F4F7F0] border border-[#D4E2C6] text-[#17241B]"
                      >
                        {formatClassCode(cls)}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-[11px] font-mono text-[#9AA99C] italic">
                    No classes assigned yet.
                  </p>
                )}
              </div>

              <div className="pt-2 border-t border-dashed border-[#DCE8CE] grid grid-cols-2 gap-2 text-[11px]">
                <div>
                  <span className="block text-[8px] font-bold uppercase tracking-wider text-[#7A8C7D]">
                    Rank
                  </span>
                  <span className="font-semibold text-[#17241B]">
                    {meta.label}
                  </span>
                </div>
                <div>
                  <span className="block text-[8px] font-bold uppercase tracking-wider text-[#7A8C7D]">
                    Incharge Of
                  </span>
                  <span className="font-mono font-bold text-[#145A21]">
                    {fac.class_incharge_of
                      ? formatClassCode(fac.class_incharge_of)
                      : "Unassigned"}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── Printed Barcode & Action Footer ── */}
        <div className="relative z-10 rounded-br-[17px] border-t border-[#EDF3E6] bg-[#FAFDF7] px-4 py-2 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <PrintedBarcode
              seed={`${facultyCode}-${fac.email || fac.name}`}
              className="w-[78px] shrink-0"
            />
            <span className="font-mono text-[9px] font-semibold tracking-wider text-[#728575] uppercase truncate">
              DEPT · HIVE
            </span>
          </div>

          <div
            className="flex items-center gap-1.5 shrink-0"
            onClick={(e) => e.stopPropagation()}
          >
            <a
              href={`mailto:${fac.email}`}
              className="w-7 h-7 rounded-full bg-white border border-[#DCE8CE] text-[#2B4232] hover:text-[#F05A2B] hover:border-[#F05A2B]/40 flex items-center justify-center shadow-sm transition-colors"
              title={`Email ${fac.name}`}
              aria-label={`Email ${fac.name}`}
            >
              <Mail className="w-3.5 h-3.5" />
            </a>

            {canSelfEdit && (
              <button
                type="button"
                onClick={() => onEdit?.(fac)}
                className="w-7 h-7 rounded-full bg-white border border-[#DCE8CE] text-[#1F7D31] hover:bg-[#ECF7EE] hover:border-[#248D37]/40 flex items-center justify-center shadow-sm transition-colors cursor-pointer"
                title="Edit your profile"
                aria-label="Edit your profile"
              >
                <Pencil className="w-3.5 h-3.5" />
              </button>
            )}

            {isHOD && (
              <div className="relative" ref={menuRef}>
                <button
                  type="button"
                  onClick={() => {
                    if (variant === "mobile" && onOpenMobileActions) {
                      onOpenMobileActions(fac);
                    } else {
                      setMenuOpen((o) => !o);
                    }
                  }}
                  className="w-7 h-7 rounded-full bg-white border border-[#DCE8CE] text-[#2B4232] hover:text-[#17241B] hover:border-[#A7CBA0] flex items-center justify-center shadow-sm transition-colors cursor-pointer"
                  title="Faculty actions"
                  aria-label="Faculty actions"
                >
                  <MoreVertical className="w-3.5 h-3.5" />
                </button>

                {variant !== "mobile" && menuOpen && (
                  <div className="absolute right-0 bottom-full mb-2 w-52 bg-white rounded-2xl shadow-xl border border-[#DCE8CE] py-1.5 z-50 animate-fade-in">
                    <button
                      type="button"
                      onClick={() => {
                        if (fac.class_incharge_of) {
                          onRemoveIncharge?.(fac);
                        } else {
                          onAssignIncharge?.(fac);
                        }
                        setMenuOpen(false);
                      }}
                      className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-semibold text-[#155C23] hover:bg-[#F2F8EC] transition-colors text-left cursor-pointer"
                    >
                      {fac.class_incharge_of ? (
                        <>
                          <UserX className="w-4 h-4 shrink-0" />
                          Remove as Incharge
                        </>
                      ) : (
                        <>
                          <UserCheck className="w-4 h-4 shrink-0" />
                          Assign as Incharge
                        </>
                      )}
                    </button>
                    <div className="my-1 h-px bg-[#EEF4E7] mx-3" />
                    <button
                      type="button"
                      onClick={() => {
                        onDelete?.(fac);
                        setMenuOpen(false);
                      }}
                      className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 transition-colors text-left cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4 shrink-0" />
                      Remove Faculty
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
