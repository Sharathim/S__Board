import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ChevronLeft,
  Bell,
  Mail,
  Crown,
  Users,
  GraduationCap,
  ShieldCheck,
  BookOpen,
  Sparkles,
  Check,
  KeyRound,
  LogOut,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useNotificationContext } from "../../context/NotificationContext";
import { Logo } from "../../components/ui/Logo";
import { ConfirmDialog } from "../../components/ui/ConfirmDialog";
import BottomSheet from "../layout/BottomSheet";
import MailComposerModal from "../../pages/dashboard/MailComposerModal";
import {
  DEV_ROLES,
  DEV_CLASSES,
  DEV_FORUM_ROLES,
  HOME_ROUTE_BY_ROLE,
  getPostSwitchRoute,
} from "../../utils/devRoleNav";

const ROLE_ICON = {
  HOD: Crown,
  FACULTY: Users,
  STUDENT: GraduationCap,
};

const DETAIL_PATTERNS = ["/projects/", "/classes/"];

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

export default function MobileDeveloperBar({ variant = "full" }) {
  const { user, devContext, switchRole, switchingRole, logout } = useAuth();
  const { unreadCount } = useNotificationContext();
  const location = useLocation();
  const navigate = useNavigate();

  const [isMailOpen, setIsMailOpen] = useState(false);
  const [contextSheetOpen, setContextSheetOpen] = useState(false);
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);

  const activeRole = user?.role || devContext?.active_role || "HOD";
  const devClass = devContext?.dev_class || "UG_3A";
  const isIncharge = devContext?.is_incharge ?? true;
  const isCoordinator = devContext?.is_coordinator ?? true;
  const forumRole = devContext?.forum_role || "None";

  const canComposeMail = activeRole === "HOD" || activeRole === "FACULTY";
  const isDetail = DETAIL_PATTERNS.some(
    (p) => location.pathname.startsWith(p) && location.pathname !== p.slice(0, -1)
  );

  const handleRoleSelect = async (nextRole) => {
    if (switchingRole || nextRole === activeRole) return;
    const prevRole = activeRole;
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
    } catch {
      // handled by axios interceptor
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

  const renderRolePill = (compact = false) => (
    <div
      role="tablist"
      aria-label="Mobile developer role switcher"
      className={`relative grid grid-cols-3 items-center rounded-full bg-[#F8FBF5] border border-white/80 shadow-[0_6px_16px_rgba(3,18,8,0.28),inset_0_1px_2px_rgba(14,48,22,0.14)] ${
        compact ? "p-[2px] flex-1" : "p-[3px] w-full"
      }`}
    >
      {DEV_ROLES.map((item) => {
        const Icon = ROLE_ICON[item.key];
        const isActive = activeRole === item.key;

        return (
          <button
            key={item.key}
            type="button"
            role="tab"
            aria-selected={isActive}
            disabled={switchingRole}
            onClick={() => handleRoleSelect(item.key)}
            className={`mobile-tappable relative z-10 flex items-center justify-center gap-1.5 rounded-full transition-colors duration-200 ${
              compact ? "min-h-[34px] text-[11.5px]" : "min-h-[38px] text-[12.5px]"
            } ${
              isActive
                ? "text-white font-bold"
                : "text-[#16271C] font-semibold"
            }`}
          >
            {isActive && (
              <motion.span
                layoutId={compact ? "mobile-strip-dev-pill" : "mobile-dev-role-pill"}
                transition={{
                  type: "spring",
                  stiffness: 430,
                  damping: 34,
                  mass: 0.85,
                }}
                className="absolute inset-0 rounded-full border border-[#8BF59B]/75"
                style={{
                  background:
                    "linear-gradient(180deg, #43D458 0%, #24A138 55%, #167A26 100%)",
                  boxShadow:
                    "0 0 14px rgba(67, 212, 88, 0.55), 0 2px 6px rgba(16, 110, 32, 0.4), inset 0 1px 1px rgba(255, 255, 255, 0.45)",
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
  );

  const renderContextSheet = () => (
    <BottomSheet
      open={contextSheetOpen}
      onClose={() => setContextSheetOpen(false)}
      title="Developer Sandbox"
      className="mobile-botanical-sheet"
      headerBorderClass="border-[#DCE6D3]"
    >
      <div className="space-y-4 pb-2">
        {/* Identity Summary */}
        <div className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-white border border-[#DCE8CE] shadow-xs">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#24A138] animate-pulse" />
              <span className="text-[10.5px] font-extrabold uppercase tracking-[0.12em] text-[#1D6D2C]">
                Developer Mode Active
              </span>
            </div>
            <p className="text-sm font-bold text-[#15241A] truncate mt-1">
              {user?.name || "Developer"}
            </p>
            <p className="text-xs font-mono text-[#5B6D61] truncate">
              {user?.email}
            </p>
          </div>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#EBF7DC] border border-[#CBE2B8] text-[10.5px] font-bold text-[#1B6128] shrink-0">
            <ShieldCheck className="w-3.5 h-3.5" />
            HOD Base
          </span>
        </div>

        {/* Simulated Class Grid */}
        <div className="p-3.5 rounded-2xl bg-white border border-[#DCE8CE] space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#15241A] flex items-center gap-1.5">
              <BookOpen className="w-4 h-4 text-[#248D37]" />
              Sandbox Class
            </span>
            <span className="text-[11px] font-semibold text-[#6E8073]">
              Student &amp; Incharge context
            </span>
          </div>
          <div className="grid grid-cols-4 gap-2">
            {DEV_CLASSES.map((cls) => {
              const selected = devClass === cls;
              return (
                <button
                  key={cls}
                  type="button"
                  disabled={switchingRole}
                  onClick={() => handleContextUpdate({ dev_class: cls })}
                  className={`mobile-tappable min-h-[40px] px-2 rounded-xl text-xs font-bold border transition-all ${
                    selected
                      ? "bg-[#248D37] text-white border-[#196A29] shadow-xs"
                      : "bg-[#F7FAF3] text-[#324638] border-[#DCE8CE]"
                  }`}
                >
                  {cls.replace("_", " ")}
                </button>
              );
            })}
          </div>
        </div>

        {/* Role-Specific Toggles */}
        {activeRole !== "HOD" && (
          <div className="p-3.5 rounded-2xl bg-white border border-[#DCE8CE] space-y-3">
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#647769] flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#248D37]" />
              {activeRole === "FACULTY"
                ? "Faculty Simulation Flags"
                : "Student Simulation Flags"}
            </p>

            {activeRole === "FACULTY" && (
              <button
                type="button"
                disabled={switchingRole}
                onClick={() => handleContextUpdate({ is_incharge: !isIncharge })}
                className="mobile-tappable w-full min-h-[44px] flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-[#F4F8EE] border border-[#DCE8CE] text-xs font-bold text-[#15241A]"
              >
                <span>Class Incharge ({devClass.replace("_", " ")})</span>
                <span
                  className={`w-6 h-6 rounded-lg flex items-center justify-center ${
                    isIncharge
                      ? "bg-[#248D37] text-white"
                      : "bg-white border border-[#CAD9BD] text-transparent"
                  }`}
                >
                  <Check className="w-4 h-4" />
                </span>
              </button>
            )}

            {activeRole === "STUDENT" && (
              <div>
                <label className="block text-xs font-bold text-[#465A4B] mb-1.5">
                  Forum Role
                </label>
                <select
                  value={forumRole}
                  disabled={switchingRole}
                  onChange={(e) => handleContextUpdate({ forum_role: e.target.value })}
                  className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F7FAF3] border border-[#DCE8CE] text-xs font-bold text-[#15241A] focus:outline-none focus:ring-2 focus:ring-[#248D37]/20"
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
              onClick={() => handleContextUpdate({ is_coordinator: !isCoordinator })}
              className="mobile-tappable w-full min-h-[44px] flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-[#F4F8EE] border border-[#DCE8CE] text-xs font-bold text-[#15241A]"
            >
              <span>Update Coordinator</span>
              <span
                className={`w-6 h-6 rounded-lg flex items-center justify-center ${
                  isCoordinator
                    ? "bg-[#248D37] text-white"
                    : "bg-white border border-[#CAD9BD] text-transparent"
                }`}
              >
                <Check className="w-4 h-4" />
              </span>
            </button>
          </div>
        )}

        {/* Quick Links */}
        <div className="flex items-center gap-2.5 pt-1">
          <button
            type="button"
            onClick={() => {
              setContextSheetOpen(false);
              navigate("/apiadmin");
            }}
            className="mobile-tappable flex-1 min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3.5 rounded-xl bg-[#EFF7E5] border border-[#D4E9BC] text-xs font-bold text-[#1D632B]"
          >
            <KeyRound className="w-4 h-4" />
            API Keys
          </button>
          <button
            type="button"
            onClick={() => {
              setContextSheetOpen(false);
              setTimeout(() => setLogoutConfirmOpen(true), 250);
            }}
            className="mobile-tappable min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 rounded-xl bg-rose-50 border border-rose-200 text-xs font-bold text-rose-700"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </div>
    </BottomSheet>
  );

  if (variant === "strip") {
    return (
      <>
        <div
          className="relative w-full shrink-0 z-30 px-3 py-2 flex items-center gap-2 select-none border-b border-[#2B6E3C]/45"
          style={{
            background: "linear-gradient(92deg, #072210 0%, #103A1E 55%, #092513 100%)",
            paddingTop: "max(0.5rem, env(safe-area-inset-top, 0px))",
          }}
        >
          {renderRolePill(true)}
          <button
            type="button"
            onClick={() => setContextSheetOpen(true)}
            aria-label="Developer sandbox controls"
            className="mobile-tappable min-w-[44px] h-9 px-2.5 rounded-full bg-white/[0.12] border border-white/25 text-white font-mono text-[11px] font-bold flex items-center justify-center shrink-0"
          >
            &lt;/&gt;
          </button>
        </div>
        {renderContextSheet()}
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

  return (
    <>
      <header
        className="relative w-full shrink-0 z-30 select-none font-['Plus_Jakarta_Sans','Inter',sans-serif] border-b border-[#2B6E3C]/45 shadow-[0_8px_22px_-10px_rgba(4,24,10,0.45)]"
        style={{
          background:
            "linear-gradient(135deg, #072210 0%, #0E371B 48%, #154A26 100%)",
          paddingTop: "env(safe-area-inset-top, 0px)",
        }}
      >
        {/* Subtle Decorative Leaf Accents */}
        <svg
          viewBox="0 0 120 60"
          className="pointer-events-none select-none absolute right-0 top-0 h-16 w-28 opacity-25"
          aria-hidden="true"
        >
          <path d="M120,4 C92,10 68,28 54,54 C84,48 108,32 120,4 Z" fill="#3BAE57" />
        </svg>

        {/* Row 1: Brand + DEV badge + Actions */}
        <div className="relative z-10 h-[50px] px-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 min-w-0">
            {isDetail && (
              <button
                type="button"
                onClick={() => navigate(-1)}
                className="mobile-tappable w-10 h-10 -ml-1 rounded-full flex items-center justify-center text-white/90 active:bg-white/15 shrink-0"
                aria-label="Go back"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
            )}
            <button
              type="button"
              onClick={() => navigate(HOME_ROUTE_BY_ROLE[activeRole] || "/dashboard")}
              className="mobile-tappable flex items-center gap-2 min-w-0"
            >
              <Logo
                variant="icon"
                alt="Hive"
                className="w-7 h-7 object-contain shrink-0"
              />
              <span className="font-extrabold text-[17px] text-white tracking-[-0.025em] leading-none">
                Hive
              </span>
            </button>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/[0.1] border border-white/[0.16] text-[10px] font-bold text-[#7CF093] shrink-0">
              <CodeBracketsIcon className="w-3 h-3" />
              DEV
            </span>
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-1 shrink-0">
            {canComposeMail && (
              <button
                type="button"
                onClick={() => setIsMailOpen(true)}
                className="mobile-tappable w-10 h-10 rounded-full flex items-center justify-center text-white/90 active:bg-white/15"
                aria-label="Compose Mail"
              >
                <Mail className="w-[18px] h-[18px]" />
              </button>
            )}

            <button
              type="button"
              onClick={() => navigate("/notifications")}
              className="mobile-tappable relative w-10 h-10 rounded-full flex items-center justify-center text-white/90 active:bg-white/15"
              aria-label="Notifications"
            >
              <Bell
                className={`w-[18px] h-[18px] ${
                  unreadCount > 0 ? "animate-[wiggle_1s_ease-in-out_infinite]" : ""
                }`}
              />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 min-w-[15px] h-3.5 rounded-full flex items-center justify-center text-[#072210] font-extrabold bg-[#4AE468] text-[8.5px] px-1 ring-2 ring-[#0E371B]">
                  {unreadCount > 99 ? "99+" : unreadCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setContextSheetOpen(true)}
              aria-label="Developer sandbox controls"
              className="mobile-tappable h-9 px-2.5 rounded-full bg-white/[0.12] border border-white/25 text-white font-mono text-[11px] font-bold flex items-center gap-1 shrink-0"
            >
              <span>&lt;/&gt;</span>
            </button>
          </div>
        </div>

        {/* Row 2: Single-Screen 3-Role Switcher Pill */}
        <div className="relative z-10 px-3 pb-2.5 pt-0.5 space-y-1.5">
          <div className="flex items-center justify-between px-1 text-[10px] font-semibold text-[#B9D8BF]">
            <span className="inline-flex items-center gap-1">
              <CodeBracketsIcon className="w-3 h-3 text-[#4AE468]" />
              Developer Mode · Switch Role
            </span>
            <button
              type="button"
              onClick={() => setContextSheetOpen(true)}
              className="px-2 py-0.5 rounded-full bg-white/[0.09] border border-white/[0.14] text-[#D8F3DD] font-bold"
            >
              {devClass.replace("_", " ")}
            </button>
          </div>
          {renderRolePill(false)}
        </div>
      </header>

      {canComposeMail && (
        <MailComposerModal
          isOpen={isMailOpen}
          onClose={() => setIsMailOpen(false)}
        />
      )}

      {renderContextSheet()}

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
