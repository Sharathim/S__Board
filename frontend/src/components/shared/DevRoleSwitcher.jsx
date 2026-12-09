import { useState, useRef, useEffect, useId, useCallback } from "react";
import { createPortal } from "react-dom";
import { useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Crown,
  Users,
  GraduationCap,
  ArrowLeftRight,
  ChevronDown,
  ShieldCheck,
  BookOpen,
  Sparkles,
  Check,
  KeyRound,
  LogOut,
  X,
  SlidersHorizontal,
  LayoutDashboard,
  FolderKanban,
  Megaphone,
  FileText,
  Briefcase,
  Settings,
  Loader2,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { ConfirmDialog } from "../ui/ConfirmDialog";
import {
  DEV_ROLES,
  DEV_CLASSES,
  DEV_FORUM_ROLES,
  getPostSwitchRoute,
} from "../../utils/devRoleNav";

const ROLE_META = {
  HOD: {
    Icon: Crown,
    label: "HOD",
    shortLabel: "HOD",
    orbGradient: "linear-gradient(135deg, #4AE468 0%, #1B872E 100%)",
    glowColor: "rgba(74, 228, 104, 0.48)",
    hint: "Full department control",
  },
  FACULTY: {
    Icon: Users,
    label: "Faculty",
    shortLabel: "Fac",
    orbGradient: "linear-gradient(135deg, #34D399 0%, #0E7A55 100%)",
    glowColor: "rgba(52, 211, 153, 0.45)",
    hint: "Teaching & class incharge view",
  },
  STUDENT: {
    Icon: GraduationCap,
    label: "Student",
    shortLabel: "Stu",
    orbGradient: "linear-gradient(135deg, #84E65C 0%, #208B36 100%)",
    glowColor: "rgba(132, 230, 92, 0.45)",
    hint: "Student classroom & project view",
  },
};

function CodeBracketsIcon({ className = "w-3.5 h-3.5" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.3"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <polyline points="8 7 3 12 8 17" />
      <polyline points="16 7 21 12 16 17" />
    </svg>
  );
}

/**
 * Creative, smooth, zero-navbar Developer Role & Sandbox Switcher.
 * Variants:
 * - "sidebar": compact jewel pill beside Hive logo in desktop Sidebar (opens rightwards, hover + click)
 * - "topbar": compact jewel pill in tablet TopBar (< lg, includes quick tablet navigation)
 * - "mobile": compact jewel pill in MobileTopBar (< 768px, opens floating glass tray)
 * - "chat": ultra-compact jewel pill inside mobile ProjectChatRoom header
 */
export function DevRoleSwitcher({ variant = "sidebar", className = "" }) {
  const { user, isDeveloper, devContext, switchRole, switchingRole, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const instanceId = useId();

  const [isPinned, setIsPinned] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [sandboxOpen, setSandboxOpen] = useState(false);
  const [pendingRole, setPendingRole] = useState(null);
  const [switchPulse, setSwitchPulse] = useState(false);
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);
  const [coords, setCoords] = useState(null);

  const triggerRef = useRef(null);
  const popoverRef = useRef(null);
  const closeTimerRef = useRef(null);
  const autoHideTimerRef = useRef(null);
  const recentlyTouchedRef = useRef(false);

  const isMobileVariant = variant === "mobile" || variant === "chat";
  const supportsHover = !isMobileVariant;
  const isOpen = isPinned || (supportsHover && isHovered);

  const activeRole = user?.role || devContext?.active_role || "HOD";
  const displayRole = pendingRole || activeRole;
  const devClass = devContext?.dev_class || "UG_3A";
  const isIncharge = devContext?.is_incharge ?? true;
  const isCoordinator = devContext?.is_coordinator ?? true;
  const forumRole = devContext?.forum_role || "None";

  const activeMeta = ROLE_META[displayRole] || ROLE_META.HOD;
  const ActiveRoleIcon = activeMeta.Icon;

  const clearTimers = useCallback(() => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    if (autoHideTimerRef.current) {
      clearTimeout(autoHideTimerRef.current);
      autoHideTimerRef.current = null;
    }
  }, []);

  const closeAll = useCallback(() => {
    clearTimers();
    setIsPinned(false);
    setIsHovered(false);
  }, [clearTimers]);

  const computeCoords = useCallback(() => {
    if (!triggerRef.current || typeof window === "undefined") return;
    const rect = triggerRef.current.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    if (variant === "sidebar") {
      const cardW = 316;
      const left = Math.min(rect.right + 14, vw - cardW - 12);
      const top = Math.max(12, Math.min(rect.top - 6, vh - 220));
      setCoords({
        mode: "sidebar",
        left,
        top,
        width: cardW,
        maxHeight: vh - top - 16,
      });
    } else if (variant === "topbar") {
      const cardW = Math.min(336, vw - 24);
      const right = Math.max(12, vw - rect.right);
      const top = rect.bottom + 8;
      setCoords({
        mode: "topbar",
        right,
        top,
        width: cardW,
        maxHeight: vh - top - 16,
      });
    } else {
      const top = Math.max(58, rect.bottom + 8);
      setCoords({
        mode: "mobile",
        top,
        maxHeight: vh - top - 16,
      });
    }
  }, [variant]);

  useEffect(() => {
    if (!isOpen) return;
    computeCoords();
    const handleResize = () => computeCoords();
    window.addEventListener("resize", handleResize);
    window.addEventListener("scroll", handleResize, true);
    return () => {
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("scroll", handleResize, true);
    };
  }, [isOpen, computeCoords]);

  useEffect(() => {
    if (!isOpen) return;
    const onEsc = (e) => {
      if (e.key === "Escape") closeAll();
    };
    const onOutside = (e) => {
      if (
        triggerRef.current?.contains(e.target) ||
        popoverRef.current?.contains(e.target)
      ) {
        return;
      }
      closeAll();
    };
    window.addEventListener("keydown", onEsc);
    document.addEventListener("mousedown", onOutside);
    return () => {
      window.removeEventListener("keydown", onEsc);
      document.removeEventListener("mousedown", onOutside);
    };
  }, [isOpen, closeAll]);

  useEffect(() => () => clearTimers(), [clearTimers]);

  if (!isDeveloper) return null;

  const scheduleHoverClose = () => {
    if (!supportsHover) return;
    clearTimeout(closeTimerRef.current);
    closeTimerRef.current = setTimeout(() => {
      setIsHovered(false);
    }, 180);
  };

  const handleMouseEnter = () => {
    if (!supportsHover || recentlyTouchedRef.current) return;
    clearTimeout(closeTimerRef.current);
    setIsHovered(true);
  };

  const handleMouseLeave = () => {
    if (!supportsHover) return;
    scheduleHoverClose();
  };

  const handleTouchStart = () => {
    recentlyTouchedRef.current = true;
    setTimeout(() => {
      recentlyTouchedRef.current = false;
    }, 650);
  };

  const handleTriggerClick = () => {
    clearTimers();
    if (isPinned) {
      closeAll();
    } else {
      computeCoords();
      setIsPinned(true);
    }
  };

  const handleRoleSelect = async (nextRole) => {
    if (switchingRole || nextRole === activeRole) return;
    const prevRole = activeRole;
    setPendingRole(nextRole);
    setSwitchPulse(true);
    try {
      await switchRole(nextRole);
      const targetRoute = getPostSwitchRoute({
        currentPath: location.pathname,
        prevRole,
        nextRole,
      });
      if (targetRoute) {
        navigate(targetRoute, { replace: true });
      }
      // On mobile (when user is only switching roles and not tuning sandbox),
      // let the spring pill land cleanly and then fold the tray away.
      if (isMobileVariant && !sandboxOpen) {
        autoHideTimerRef.current = setTimeout(() => {
          closeAll();
        }, 280);
      }
    } catch {
      // axios global error toast already notifies on failure
    } finally {
      setPendingRole(null);
      setTimeout(() => setSwitchPulse(false), 360);
    }
  };

  const handleContextUpdate = async (overrides) => {
    if (switchingRole) return;
    try {
      await switchRole(activeRole, overrides);
    } catch {
      // handled by axios interceptor
    }
  };

  const isSidebar = variant === "sidebar";
  const isChat = variant === "chat";

  const triggerInitial =
    variant === "sidebar"
      ? { opacity: 0, scale: 0.92, x: -10 }
      : { opacity: 0, scale: 0.94, y: -8 };

  const triggerAnimate = { opacity: 1, scale: 1, x: 0, y: 0 };

  return (
    <>
      {/* ── Compact Botanical Morph Role Button ── */}
      <motion.button
        ref={triggerRef}
        type="button"
        onClick={handleTriggerClick}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onTouchStart={handleTouchStart}
        whileHover={{ scale: 1.03 }}
        whileTap={{ scale: 0.95 }}
        aria-label={`Developer Mode role switcher (${activeMeta.label})`}
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        className={`group relative inline-flex items-center rounded-full select-none cursor-pointer transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4AE468] ${
          isSidebar
            ? "h-8 pl-1.5 pr-2.5 gap-1.5 max-w-[124px] shrink-0"
            : isChat
              ? "h-8 pl-1.5 pr-2 gap-1 shrink-0"
              : variant === "mobile"
                ? "h-8 pl-1.5 pr-2 gap-1.5 shrink-0"
                : "h-9 pl-1.5 pr-2.5 gap-1.5 shrink-0"
        } ${className}`}
        style={{
          background:
            "linear-gradient(135deg, #092412 0%, #124523 58%, #0B2D17 100%)",
          border: isOpen
            ? "1px solid rgba(110, 244, 134, 0.72)"
            : "1px solid rgba(74, 228, 104, 0.36)",
          boxShadow:
            isOpen || switchPulse
              ? `0 0 18px ${activeMeta.glowColor}, 0 4px 12px -3px rgba(6, 30, 12, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.16)`
              : "0 4px 12px -4px rgba(8, 38, 16, 0.38), inset 0 1px 0 rgba(255, 255, 255, 0.14)",
        }}
      >
        {/* Shimmer sweep while role switch is syncing */}
        {switchingRole && (
          <motion.span
            aria-hidden="true"
            initial={{ x: "-100%" }}
            animate={{ x: "180%" }}
            transition={{ duration: 0.9, repeat: Infinity, ease: "easeInOut" }}
            className="pointer-events-none absolute inset-y-0 w-1/2 rounded-full bg-gradient-to-r from-transparent via-[#7CF093]/30 to-transparent"
          />
        )}

        {/* Glowing Role Emblem Orb */}
        <span
          className="relative w-5 h-5 rounded-full flex items-center justify-center shrink-0 shadow-xs"
          style={{ background: activeMeta.orbGradient }}
        >
          <AnimatePresence mode="wait" initial={false}>
            {switchingRole ? (
              <motion.span
                key="spinner"
                initial={{ opacity: 0, scale: 0.6 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.6 }}
                transition={{ duration: 0.14 }}
                className="flex items-center justify-center"
              >
                <Loader2 className="w-3 h-3 text-white animate-spin stroke-[2.5]" />
              </motion.span>
            ) : (
              <motion.span
                key={displayRole}
                initial={{ opacity: 0, scale: 0.55, rotate: -25 }}
                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                exit={{ opacity: 0, scale: 0.55, rotate: 25 }}
                transition={{ type: "spring", stiffness: 520, damping: 28 }}
                className="flex items-center justify-center"
              >
                <ActiveRoleIcon className="w-3 h-3 text-white stroke-[2.3]" />
              </motion.span>
            )}
          </AnimatePresence>
        </span>

        {/* Smooth Morphing Role Label */}
        <span className="relative overflow-hidden flex items-center min-w-0">
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={displayRole}
              initial={{ opacity: 0, y: 7 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -7 }}
              transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
              className="text-[11px] sm:text-[11.5px] font-bold text-white tracking-[-0.01em] leading-none truncate"
            >
              {isChat ? (
                <>
                  <span className="min-[390px]:hidden">{activeMeta.shortLabel}</span>
                  <span className="hidden min-[390px]:inline">{activeMeta.label}</span>
                </>
              ) : (
                activeMeta.label
              )}
            </motion.span>
          </AnimatePresence>
        </span>

        {/* Animated Swap Glyph */}
        <motion.span
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ type: "spring", stiffness: 380, damping: 24 }}
          className="flex items-center justify-center text-[#7CF093] shrink-0"
        >
          <ArrowLeftRight className="w-3 h-3 stroke-[2.2]" />
        </motion.span>
      </motion.button>

      {/* ── Portal Floating Morphing Role & Sandbox Switcher ── */}
      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {isOpen && coords && (
              <>
                {/* Mobile Backdrop */}
                {isMobileVariant && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.18 }}
                    onClick={closeAll}
                    className="fixed inset-0 z-[290] bg-[#06180C]/25 backdrop-blur-[2px]"
                  />
                )}

                <motion.div
                  ref={popoverRef}
                  role="dialog"
                  aria-label="Developer role switcher"
                  initial={triggerInitial}
                  animate={triggerAnimate}
                  exit={triggerInitial}
                  transition={{
                    type: "spring",
                    stiffness: 460,
                    damping: 32,
                    mass: 0.82,
                  }}
                  onMouseEnter={handleMouseEnter}
                  onMouseLeave={handleMouseLeave}
                  style={
                    coords.mode === "sidebar"
                      ? {
                          position: "fixed",
                          left: `${coords.left}px`,
                          top: `${coords.top}px`,
                          width: `${coords.width}px`,
                          maxHeight: `${coords.maxHeight}px`,
                        }
                      : coords.mode === "topbar"
                        ? {
                            position: "fixed",
                            right: `${coords.right}px`,
                            top: `${coords.top}px`,
                            width: `${coords.width}px`,
                            maxHeight: `${coords.maxHeight}px`,
                          }
                        : {
                            position: "fixed",
                            left: "12px",
                            right: "12px",
                            top: `${coords.top}px`,
                            maxHeight: `${coords.maxHeight}px`,
                          }
                  }
                  className={`z-[300] flex flex-col font-['Plus_Jakarta_Sans','Inter',sans-serif] select-none ${
                    coords.mode === "mobile" ? "max-w-[420px] mx-auto" : ""
                  } ${
                    coords.mode === "sidebar"
                      ? "before:content-[''] before:absolute before:top-0 before:-left-4 before:w-4 before:h-24"
                      : ""
                  }`}
                >
                  <div className="rounded-[22px] overflow-hidden border border-[#2B6E3C]/50 shadow-[0_24px_56px_-14px_rgba(6,28,12,0.48),0_4px_14px_rgba(6,28,12,0.18)] bg-[#FBFDF9] flex flex-col max-h-full min-h-0">
                    {/* ── Dark Forest Emerald Header + Smooth 3-Role Sliding Pill ── */}
                    <div
                      className="relative px-3.5 pt-3 pb-3.5 overflow-hidden shrink-0"
                      style={{
                        background:
                          "linear-gradient(135deg, #072210 0%, #0F3B1D 52%, #154C27 100%)",
                      }}
                    >
                      {/* Subtle Botanical Corner Leaf */}
                      <svg
                        viewBox="0 0 120 60"
                        className="pointer-events-none select-none absolute right-0 top-0 h-16 w-28 opacity-25"
                        aria-hidden="true"
                      >
                        <path
                          d="M120,4 C92,10 68,28 54,54 C84,48 108,32 120,4 Z"
                          fill="#41B55B"
                        />
                      </svg>

                      {/* Header Micro-Bar */}
                      <div className="relative z-10 flex items-center justify-between gap-2 mb-2.5">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span className="w-2 h-2 rounded-full bg-[#4AE468] animate-pulse shrink-0" />
                          <CodeBracketsIcon className="w-3.5 h-3.5 text-[#7CF093] shrink-0" />
                          <span className="text-[11px] font-extrabold uppercase tracking-[0.11em] text-white/95 truncate">
                            Developer Mode
                          </span>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/[0.11] border border-white/[0.16] text-[10px] font-bold text-[#BDF2C7]">
                            <ShieldCheck className="w-2.5 h-2.5" />
                            HOD Base
                          </span>
                          {(isMobileVariant || isPinned) && (
                            <button
                              type="button"
                              onClick={closeAll}
                              aria-label="Close role switcher"
                              className="w-6 h-6 rounded-full bg-white/[0.1] hover:bg-white/[0.2] text-white/85 flex items-center justify-center transition-colors cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>

                      {/* 3-Role Sliding Pill Track */}
                      <div
                        role="tablist"
                        aria-label="Switch active developer role"
                        className="relative z-10 grid grid-cols-3 items-center p-[3px] rounded-full bg-[#F8FBF5] border border-white/80 shadow-[0_6px_18px_rgba(3,18,8,0.3),inset_0_1px_2px_rgba(14,48,22,0.14)]"
                      >
                        {DEV_ROLES.map((item) => {
                          const Icon = ROLE_META[item.key].Icon;
                          const isActive = displayRole === item.key;

                          return (
                            <button
                              key={item.key}
                              type="button"
                              role="tab"
                              aria-selected={isActive}
                              disabled={switchingRole}
                              onClick={() => handleRoleSelect(item.key)}
                              className={`relative z-10 h-[34px] sm:h-[32px] px-2 rounded-full flex items-center justify-center gap-1.5 text-[12px] transition-colors duration-200 cursor-pointer disabled:cursor-wait ${
                                isActive
                                  ? "text-white font-bold"
                                  : "text-[#16271C] hover:text-[#115E21] font-semibold"
                              }`}
                            >
                              {isActive && (
                                <motion.span
                                  layoutId={`dev-morph-pill-${instanceId}`}
                                  transition={{
                                    type: "spring",
                                    stiffness: 440,
                                    damping: 32,
                                    mass: 0.82,
                                  }}
                                  className="absolute inset-0 rounded-full border border-[#8BF59B]/75"
                                  style={{
                                    background:
                                      "linear-gradient(180deg, #43D458 0%, #24A138 55%, #167A26 100%)",
                                    boxShadow:
                                      "0 0 16px rgba(67, 212, 88, 0.55), 0 2px 6px rgba(16, 110, 32, 0.42), inset 0 1px 1px rgba(255, 255, 255, 0.48)",
                                  }}
                                />
                              )}
                              <Icon
                                className={`relative z-10 w-3.5 h-3.5 shrink-0 stroke-[2.1] ${
                                  isActive ? "text-white" : "text-[#294030]"
                                }`}
                              />
                              <span className="relative z-10">{item.label}</span>
                            </button>
                          );
                        })}
                      </div>

                      {/* Subtle Role Hint */}
                      <p className="relative z-10 text-[10.5px] font-medium text-[#B8DFC0] mt-2 px-1 truncate">
                        {activeMeta.hint}
                        {displayRole !== "HOD" ? ` · ${devClass.replace("_", " ")}` : ""}
                      </p>
                    </div>

                    {/* ── Compact Control Bar (Sandbox Expand + API Keys + Sign Out) ── */}
                    <div className="px-3 py-2.5 bg-[#F4F8EE] border-b border-[#E3ECD9] flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setIsPinned(true);
                          setSandboxOpen((o) => !o);
                        }}
                        aria-expanded={sandboxOpen}
                        className={`flex-1 h-8 px-2.5 rounded-xl border text-[11.5px] font-bold flex items-center justify-between gap-1.5 transition-colors cursor-pointer ${
                          sandboxOpen
                            ? "bg-[#E7F4DB] border-[#B8D9A2] text-[#175B24]"
                            : "bg-white border-[#DCE8CE] text-[#223628] hover:bg-[#EDF5E4]"
                        }`}
                      >
                        <span className="flex items-center gap-1.5 truncate">
                          <SlidersHorizontal className="w-3.5 h-3.5 text-[#248D37] shrink-0" />
                          <span className="truncate">Sandbox · {devClass.replace("_", " ")}</span>
                        </span>
                        <ChevronDown
                          className={`w-3.5 h-3.5 text-[#58705F] shrink-0 transition-transform duration-200 ${
                            sandboxOpen ? "rotate-180" : ""
                          }`}
                        />
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          closeAll();
                          navigate("/apiadmin");
                        }}
                        title="API Keys"
                        aria-label="API Keys"
                        className="h-8 px-2.5 rounded-xl bg-white hover:bg-[#E7F4DB] border border-[#DCE8CE] text-[#1D632B] text-[11px] font-bold inline-flex items-center gap-1 transition-colors cursor-pointer shrink-0"
                      >
                        <KeyRound className="w-3.5 h-3.5" />
                        <span>API</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          closeAll();
                          setLogoutConfirmOpen(true);
                        }}
                        title="Sign Out"
                        aria-label="Sign Out"
                        className="h-8 w-8 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 inline-flex items-center justify-center transition-colors cursor-pointer shrink-0"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* ── Smoothly Expandable Sandbox Tuning Drawer ── */}
                    <AnimatePresence initial={false}>
                      {sandboxOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                          className="overflow-y-auto"
                        >
                          <div className="p-3.5 space-y-3 text-[#15241A]">
                            {/* Identity */}
                            <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#E6EFE0]">
                              <div className="min-w-0">
                                <p className="text-[12.5px] font-bold text-[#15241A] truncate">
                                  {user?.name || "Developer"}
                                </p>
                                <p className="text-[10.5px] font-mono text-[#5B6D61] truncate">
                                  {user?.email}
                                </p>
                              </div>
                            </div>

                            {/* Simulated Class Context */}
                            <div className="space-y-1.5">
                              <div className="flex items-center justify-between">
                                <span className="text-[11px] font-bold text-[#465A4B] flex items-center gap-1.5">
                                  <BookOpen className="w-3.5 h-3.5 text-[#248D37]" />
                                  Sandbox Class
                                </span>
                                <span className="text-[10px] font-semibold text-[#6E8073]">
                                  Student &amp; Incharge
                                </span>
                              </div>
                              <div className="grid grid-cols-4 gap-1.5">
                                {DEV_CLASSES.map((cls) => {
                                  const selected = devClass === cls;
                                  return (
                                    <button
                                      key={cls}
                                      type="button"
                                      disabled={switchingRole}
                                      onClick={() => handleContextUpdate({ dev_class: cls })}
                                      className={`px-1.5 py-1.5 rounded-lg text-[11px] font-bold border transition-all cursor-pointer ${
                                        selected
                                          ? "bg-[#248D37] text-white border-[#196A29] shadow-xs"
                                          : "bg-white text-[#324638] border-[#DCE8CE] hover:bg-[#EFF7E5]"
                                      }`}
                                    >
                                      {cls.replace("_", " ")}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>

                            {/* Role-Specific Simulation Flags */}
                            {activeRole !== "HOD" && (
                              <div className="pt-2.5 border-t border-[#E6EFE0] space-y-2">
                                <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#647769] flex items-center gap-1.5">
                                  <Sparkles className="w-3 h-3 text-[#248D37]" />
                                  {activeRole === "FACULTY"
                                    ? "Faculty Simulation Flags"
                                    : "Student Simulation Flags"}
                                </p>

                                {activeRole === "FACULTY" && (
                                  <button
                                    type="button"
                                    disabled={switchingRole}
                                    onClick={() =>
                                      handleContextUpdate({ is_incharge: !isIncharge })
                                    }
                                    className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-[#F4F8EE] border border-[#DCE8CE] text-xs font-semibold text-[#15241A] hover:bg-[#EBF4E2] cursor-pointer"
                                  >
                                    <span>Class Incharge ({devClass.replace("_", " ")})</span>
                                    <span
                                      className={`w-5 h-5 rounded-md flex items-center justify-center ${
                                        isIncharge
                                          ? "bg-[#248D37] text-white"
                                          : "bg-white border border-[#CAD9BD] text-transparent"
                                      }`}
                                    >
                                      <Check className="w-3.5 h-3.5" />
                                    </span>
                                  </button>
                                )}

                                {activeRole === "STUDENT" && (
                                  <div>
                                    <label className="block text-[11px] font-semibold text-[#465A4B] mb-1">
                                      Forum Role
                                    </label>
                                    <select
                                      value={forumRole}
                                      disabled={switchingRole}
                                      onChange={(e) =>
                                        handleContextUpdate({ forum_role: e.target.value })
                                      }
                                      className="w-full px-3 py-1.5 rounded-xl bg-white border border-[#DCE8CE] text-xs font-semibold text-[#15241A] focus:outline-none focus:ring-2 focus:ring-[#248D37]/20"
                                    >
                                      {DEV_FORUM_ROLES.map((opt) => (
                                        <option key={opt.value} value={opt.value}>
                                          {opt.label}
                                        </option>
                                      ))}
                                    </select>
                                  </div>
                                )}

                                <button
                                  type="button"
                                  disabled={switchingRole}
                                  onClick={() =>
                                    handleContextUpdate({ is_coordinator: !isCoordinator })
                                  }
                                  className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-[#F4F8EE] border border-[#DCE8CE] text-xs font-semibold text-[#15241A] hover:bg-[#EBF4E2] cursor-pointer"
                                >
                                  <span>Update Coordinator</span>
                                  <span
                                    className={`w-5 h-5 rounded-md flex items-center justify-center ${
                                      isCoordinator
                                        ? "bg-[#248D37] text-white"
                                        : "bg-white border border-[#CAD9BD] text-transparent"
                                    }`}
                                  >
                                    <Check className="w-3.5 h-3.5" />
                                  </span>
                                </button>
                              </div>
                            )}

                            {/* Tablet Quick Navigation (visible on topbar < lg where Sidebar is hidden) */}
                            {variant === "topbar" && (
                              <div className="lg:hidden pt-2.5 border-t border-[#E6EFE0]">
                                <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#647769] mb-1.5">
                                  Navigate
                                </p>
                                <div className="grid grid-cols-2 gap-1.5">
                                  {[
                                    ...(activeRole === "HOD"
                                      ? [{ to: "/dashboard", label: "Dashboard", icon: LayoutDashboard }]
                                      : []),
                                    { to: "/projects", label: "Projects", icon: FolderKanban },
                                    { to: "/faculty", label: "Faculty", icon: Users },
                                    { to: "/classes", label: "Classrooms", icon: BookOpen },
                                    { to: "/placement", label: "Placement AI", icon: Briefcase },
                                    { to: "/updates", label: "Announcements", icon: Megaphone },
                                    { to: "/notes", label: "Notes & Docs", icon: FileText },
                                    { to: "/settings", label: "Settings", icon: Settings },
                                  ].map((navItem) => {
                                    const NavIcon = navItem.icon;
                                    const active =
                                      location.pathname === navItem.to ||
                                      location.pathname.startsWith(`${navItem.to}/`);
                                    return (
                                      <button
                                        key={navItem.to}
                                        type="button"
                                        onClick={() => {
                                          closeAll();
                                          navigate(navItem.to);
                                        }}
                                        className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-bold border transition-colors cursor-pointer ${
                                          active
                                            ? "bg-[#248D37] text-white border-[#196A29]"
                                            : "bg-white text-[#2B4232] border-[#DCE8CE] hover:bg-[#EFF7E5]"
                                        }`}
                                      >
                                        <NavIcon className="w-3.5 h-3.5 shrink-0" />
                                        <span className="truncate">{navItem.label}</span>
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>
                            )}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </motion.div>
              </>
            )}
          </AnimatePresence>,
          document.body
        )}

      <ConfirmDialog
        open={logoutConfirmOpen}
        onClose={() => setLogoutConfirmOpen(false)}
        onConfirm={() => {
          setLogoutConfirmOpen(false);
          logout();
        }}
        title="Confirm Log Out"
        message="Are you sure you want to log out of Developer Mode?"
        confirmText="Log Out"
        danger
      />
    </>
  );
}
