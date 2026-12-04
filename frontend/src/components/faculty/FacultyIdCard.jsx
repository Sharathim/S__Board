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
 * Tactile brushed-metallic EMV/NFC smart-chip graphic for the ID card.
 */
function SmartChipSvg({ accentHex }) {
  const gradId = useId();
  return (
    <svg
      viewBox="0 0 28 20"
      className="w-7 h-5 shrink-0 drop-shadow-[0_1px_1px_rgba(0,0,0,0.08)]"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F8E7B9" />
          <stop offset="45%" stopColor="#E6C577" />
          <stop offset="100%" stopColor="#C9A24D" />
        </linearGradient>
      </defs>
      <rect
        x="0.5"
        y="0.5"
        width="27"
        height="19"
        rx="3.5"
        fill={`url(#${gradId})`}
        stroke="#B38D3D"
        strokeWidth="0.8"
      />
      <path
        d="M9 1V19M19 1V19M1 7H9M19 7H27M1 13H9M19 13H27M9 10H19"
        stroke="#8B6B23"
        strokeOpacity="0.55"
        strokeWidth="0.75"
        fill="none"
      />
      <circle cx="14" cy="10" r="1.4" fill={accentHex} fillOpacity="0.45" />
    </svg>
  );
}

/**
 * Deterministic printed barcode SVG generated from faculty identity.
 */
export function PrintedBarcode({ seed, className = "" }) {
  const { bars, totalWidth } = buildBarcodeBars(seed);
  return (
    <svg
      viewBox={`0 0 ${totalWidth} 18`}
      preserveAspectRatio="none"
      className={`h-[18px] ${className}`}
      aria-hidden="true"
    >
      {bars.map((bar, idx) => (
        <rect
          key={idx}
          x={bar.x}
          y="0"
          width={bar.width}
          height="18"
          rx="0.3"
          fill="#17241B"
          fillOpacity={idx % 4 === 0 ? 0.85 : 0.72}
        />
      ))}
    </svg>
  );
}

/**
 * Authentic, compact, printed Faculty ID Card.
 * Supports both desktop/tablet grid and mobile-customized compact layout,
 * plus an interactive flip to inspect the back of the badge.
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
      // Clipboard fallback ignored if blocked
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
      className={`group relative flex flex-col rounded-[18px] bg-white transition-all duration-200 select-none ${
        variant === "mobile" ? "cursor-pointer active:scale-[0.99]" : ""
      } ${
        isMe
          ? "ring-2 ring-[#F05A2B]/65 border border-[#F05A2B]/40 shadow-[0_10px_26px_-10px_rgba(240,90,43,0.22)]"
          : "border border-[#DCE8CE] shadow-[0_6px_20px_-10px_rgba(20,48,26,0.12)] hover:border-[#A7CBA0] hover:shadow-[0_14px_30px_-12px_rgba(20,48,26,0.18)] hover:-translate-y-0.5"
      } ${menuOpen ? "z-40" : "z-10"}`}
    >
      {/* Subtle holographic gloss sweep on hover (desktop) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[18px] overflow-hidden"
      >
        <div className="absolute -inset-full bg-gradient-to-tr from-transparent via-white/30 to-transparent opacity-0 group-hover:opacity-100 group-hover:translate-x-[60%] transition-all duration-700 ease-out rotate-12" />
      </div>

      {/* ── Physical Lanyard Punch Slot + Authority Header Band ── */}
      <div
        className={`relative rounded-t-[17px] bg-gradient-to-r ${meta.bandBg} px-3.5 pt-2.5 pb-2.5 text-white overflow-hidden`}
      >
        {/* Micro-dot security pattern */}
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-[0.14] pointer-events-none"
          style={{
            backgroundImage:
              "radial-gradient(rgba(255,255,255,0.65) 0.75px, transparent 0.75px)",
            backgroundSize: "7px 7px",
          }}
        />

        {/* Lanyard slot cutout */}
        <div className="relative z-10 flex justify-center mb-1.5">
          <div className="w-9 h-[5px] rounded-full bg-[#F4F7F0]/90 shadow-[inset_0_1px_2px_rgba(0,0,0,0.45)] ring-1 ring-white/25" />
        </div>

        {/* Header Row: Institution + Serial + YOU + Flip */}
        <div className="relative z-10 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 min-w-0">
            <span className="w-4 h-4 rounded-md bg-white/15 border border-white/20 flex items-center justify-center shrink-0">
              <img
                src="/LightModeLogo.png"
                alt=""
                className="w-2.5 h-2.5 object-contain brightness-110"
              />
            </span>
            <span className="text-[9.5px] font-bold uppercase tracking-[0.14em] text-white/90 truncate">
              HIVE · FACULTY ID
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {isMe && (
              <span className="px-1.5 py-[1px] rounded-md bg-[#F05A2B] text-white text-[8.5px] font-black uppercase tracking-wider shadow-sm">
                YOU
              </span>
            )}
            <span className="font-mono text-[10px] font-semibold tracking-wider text-white/80 bg-black/25 px-1.5 py-[1px] rounded border border-white/10">
              {facultyCode}
            </span>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setMenuOpen(false);
                setFlipped((prev) => !prev);
              }}
              className="w-6 h-6 rounded-md bg-white/10 hover:bg-white/25 text-white/90 flex items-center justify-center transition-colors cursor-pointer"
              title={flipped ? "Show front of ID" : "Flip ID card"}
              aria-label={flipped ? "Show front of ID" : "Flip ID card"}
            >
              <RotateCw
                className={`w-3 h-3 transition-transform duration-300 ${
                  flipped ? "rotate-180" : ""
                }`}
              />
            </button>
          </div>
        </div>
      </div>

      {/* ── FRONT OF ID CARD ── */}
      {!flipped ? (
        <div className="flex flex-col flex-1">
          {/* Core Identity Block: Photo + Smart Chip | Printed Name + Rank + Email */}
          <div className="px-3.5 pt-3 pb-2.5 flex items-start gap-3">
            {/* Left Portrait & EMV Chip Column */}
            <div className="flex flex-col items-center gap-1.5 shrink-0">
              <div
                className={`relative w-[58px] h-[64px] sm:w-[62px] sm:h-[68px] rounded-xl overflow-hidden bg-[#F4F7F0] border-2 border-white shadow-[0_2px_8px_rgba(20,48,26,0.12)] ring-2 ${meta.photoRing}`}
              >
                {fac.profile_picture ? (
                  <img
                    src={fac.profile_picture}
                    alt={fac.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div
                    className="w-full h-full flex items-center justify-center font-extrabold text-base tracking-tight"
                    style={{
                      backgroundColor: meta.accentSoftBg,
                      color: meta.accentText,
                    }}
                  >
                    {getInitials(fac.name)}
                  </div>
                )}
                {/* Subtle printed corner registration mark */}
                <span
                  aria-hidden="true"
                  className="absolute bottom-0.5 right-0.5 w-2 h-2 border-r-2 border-b-2 rounded-br-[2px] opacity-60"
                  style={{ borderColor: meta.accentHex }}
                />
              </div>
              <SmartChipSvg accentHex={meta.accentHex} />
            </div>

            {/* Right Printed Fields */}
            <div className="flex-1 min-w-0">
              <div className="text-[8.5px] font-bold uppercase tracking-[0.14em] text-[#7A8C7D] leading-none">
                Faculty Member
              </div>
              <h3 className="mt-0.5 text-[15px] sm:text-[16px] font-extrabold text-[#17241B] leading-snug tracking-tight truncate group-hover:text-[#155C23] transition-colors">
                {fac.name}
              </h3>

              {/* Printed Rank Stamp */}
              <div className="mt-1.5 flex items-center gap-1.5 flex-wrap">
                <span
                  className={`inline-flex items-center gap-1 px-2 py-[2px] rounded-md text-[9.5px] font-bold uppercase tracking-wider border ${meta.badgeBg} ${meta.badgeText} ${meta.badgeBorder}`}
                >
                  <DesignationIcon className="w-2.5 h-2.5 shrink-0" />
                  {meta.label}
                </span>
              </div>

              {/* Printed Email with 1-tap copy */}
              <div className="mt-2 flex items-center gap-1 min-w-0">
                <span
                  className="font-mono text-[11px] text-[#5B6B5E] truncate"
                  title={fac.email}
                >
                  {fac.email}
                </span>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="p-1 rounded hover:bg-[#EEF4E7] text-[#7A8C7D] hover:text-[#17241B] shrink-0 transition-colors cursor-pointer"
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
          </div>

          {/* Perforated Security Divider with Side Card Notches */}
          <div className="relative flex items-center my-0.5">
            <span
              aria-hidden="true"
              className="w-2.5 h-4 -ml-px rounded-r-full bg-[#F4F7F0] border-y border-r border-[#DCE8CE]"
            />
            <div className="flex-1 border-t border-dashed border-[#D6E4C8] mx-1" />
            <span
              aria-hidden="true"
              className="w-2.5 h-4 -mr-px rounded-l-full bg-[#F4F7F0] border-y border-l border-[#DCE8CE]"
            />
          </div>

          {/* Printed Assignment & Credentials Grid */}
          <div className="px-3.5 py-2 space-y-2 flex-1 bg-[#FAFDF7]/70">
            <div className="grid grid-cols-2 gap-2">
              {/* Class Incharge Field */}
              <div className="rounded-lg bg-white border border-[#E4EED9] px-2.5 py-1.5">
                <div className="text-[8px] font-bold uppercase tracking-[0.12em] text-[#7A8C7D]">
                  Incharge
                </div>
                <div className="mt-0.5 flex items-center gap-1 min-w-0">
                  {fac.class_incharge_of ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-extrabold font-mono text-[#145A21] truncate">
                      <ShieldCheck className="w-3 h-3 text-[#248D37] shrink-0" />
                      {formatClassCode(fac.class_incharge_of)}
                    </span>
                  ) : (
                    <span className="text-[11px] font-mono font-medium text-[#9AA99C]">
                      — None —
                    </span>
                  )}
                </div>
              </div>

              {/* Active Projects Field */}
              <div className="rounded-lg bg-white border border-[#E4EED9] px-2.5 py-1.5">
                <div className="text-[8px] font-bold uppercase tracking-[0.12em] text-[#7A8C7D]">
                  Projects
                </div>
                <div className="mt-0.5 flex items-center gap-1.5">
                  <FolderKanban
                    className={`w-3 h-3 shrink-0 ${
                      fac.project_count > 0
                        ? "text-[#F05A2B]"
                        : "text-[#9AA99C]"
                    }`}
                  />
                  <span
                    className={`font-mono text-[11px] font-extrabold ${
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

            {/* Classes Handling Row */}
            <div className="flex items-center gap-1.5 flex-wrap min-h-[24px]">
              <span className="text-[8px] font-bold uppercase tracking-[0.12em] text-[#7A8C7D] mr-0.5 shrink-0">
                Classes:
              </span>
              {visibleClasses.length > 0 ? (
                <>
                  {visibleClasses.map((cls) => (
                    <span
                      key={cls}
                      className="inline-flex items-center px-2 py-[2px] rounded-md text-[10px] font-mono font-bold bg-white border border-[#D4E2C6] text-[#223B29]"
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
                      className="inline-flex items-center px-1.5 py-[2px] rounded-md text-[10px] font-mono font-bold bg-[#EEF5E6] text-[#1F7D31] hover:bg-[#E1EED3] cursor-pointer"
                      title="Flip card to view all classes"
                    >
                      +{overflowCount}
                    </button>
                  )}
                </>
              ) : (
                <span className="text-[10.5px] font-mono text-[#9AA99C] italic">
                  No classes assigned
                </span>
              )}
            </div>
          </div>
        </div>
      ) : (
        /* ── BACK OF ID CARD (Magnetic Stripe + Full Credentials + Seal) ── */
        <div className="flex flex-col flex-1 justify-between bg-[#FAFDF7]">
          {/* Magnetic Stripe */}
          <div className="mt-2.5 bg-[#17241B] px-3.5 py-1 flex items-center justify-between">
            <span className="font-mono text-[8px] tracking-[0.2em] text-white/55 uppercase">
              MAGSTRIPE · {facultyCode}
            </span>
            <span className="font-mono text-[8px] tracking-widest text-[#8ED85B] uppercase">
              VERIFIED
            </span>
          </div>

          <div className="px-3.5 py-2.5 space-y-2.5 flex-1">
            <div>
              <div className="flex items-center gap-1 text-[8.5px] font-bold uppercase tracking-[0.14em] text-[#7A8C7D] mb-1">
                <BookOpen className="w-3 h-3 text-[#248D37]" />
                All Classes Handling ({classesHandling.length})
              </div>
              {classesHandling.length > 0 ? (
                <div className="flex flex-wrap gap-1">
                  {classesHandling.map((cls) => (
                    <span
                      key={cls}
                      className="px-2 py-0.5 rounded-md text-[10px] font-mono font-bold bg-white border border-[#D4E2C6] text-[#17241B]"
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

            <div className="rounded-xl bg-white border border-[#E4EED9] p-2.5 space-y-1 text-[11px]">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[9px] font-bold uppercase tracking-wider text-[#7A8C7D]">
                  Credential ID
                </span>
                <span className="font-mono font-bold text-[#17241B]">
                  {facultyCode}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[9px] font-bold uppercase tracking-wider text-[#7A8C7D]">
                  Class Incharge
                </span>
                <span className="font-mono font-bold text-[#145A21]">
                  {fac.class_incharge_of
                    ? formatClassCode(fac.class_incharge_of)
                    : "None"}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[9px] font-bold uppercase tracking-wider text-[#7A8C7D]">
                  Contact
                </span>
                <span className="font-mono text-[#4A5A4E] truncate max-w-[175px]">
                  {fac.email}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Printed Barcode & Action Strip Footer ── */}
      <div className="rounded-b-[17px] border-t border-[#E6EEDB] bg-[#F5F9EF] px-3.5 py-2 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <PrintedBarcode
            seed={`${facultyCode}-${fac.email || fac.name}`}
            className="w-[74px] sm:w-[82px] shrink-0"
          />
          <span className="hidden sm:inline-block font-mono text-[8.5px] font-semibold tracking-wider text-[#728575] uppercase truncate">
            DEPT·HIVE
          </span>
        </div>

        {/* Non-overlapping Action Controls */}
        <div
          className="flex items-center gap-1.5 shrink-0"
          onClick={(e) => e.stopPropagation()}
        >
          <a
            href={`mailto:${fac.email}`}
            className="w-8 h-8 rounded-full bg-white border border-[#DCE8CE] text-[#2B4232] hover:text-[#F05A2B] hover:border-[#F05A2B]/40 flex items-center justify-center shadow-sm transition-colors"
            title={`Email ${fac.name}`}
            aria-label={`Email ${fac.name}`}
          >
            <Mail className="w-3.5 h-3.5" />
          </a>

          {canSelfEdit && (
            <button
              type="button"
              onClick={() => onEdit?.(fac)}
              className="w-8 h-8 rounded-full bg-white border border-[#DCE8CE] text-[#1F7D31] hover:bg-[#ECF7EE] hover:border-[#248D37]/40 flex items-center justify-center shadow-sm transition-colors cursor-pointer"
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
                className="w-8 h-8 rounded-full bg-white border border-[#DCE8CE] text-[#2B4232] hover:text-[#17241B] hover:border-[#A7CBA0] flex items-center justify-center shadow-sm transition-colors cursor-pointer"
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
    </article>
  );
}
