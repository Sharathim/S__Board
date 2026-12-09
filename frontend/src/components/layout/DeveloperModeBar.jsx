import { useState, useRef, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Crown,
  Users,
  GraduationCap,
  Mail,
  Bell,
  ChevronDown,
  ShieldCheck,
  KeyRound,
  LogOut,
  Check,
  BookOpen,
  Sparkles,
  LayoutDashboard,
  FolderKanban,
  Megaphone,
  FileText,
  Briefcase,
  Settings,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useNotificationContext } from "../../context/NotificationContext";
import { Logo } from "../ui/Logo";
import { NotificationsPanel } from "./NotificationsPanel";
import { ConfirmDialog } from "../ui/ConfirmDialog";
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

function CodeBracketsIcon({ className = "w-4 h-4" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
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

function CornerLeavesSvg() {
  return (
    <>
      {/* Left subtle botanical leaf silhouettes */}
      <svg
        viewBox="0 0 180 60"
        className="pointer-events-none select-none absolute left-0 top-0 h-full w-44 opacity-35"
        aria-hidden="true"
      >
        <path
          d="M-10,55 C12,24 44,10 80,14 C56,34 32,52 -10,55 Z"
          fill="#2D8C44"
          opacity="0.45"
        />
        <path
          d="M8,-10 C32,2 48,22 50,42 C24,36 10,16 8,-10 Z"
          fill="#41B55B"
          opacity="0.28"
        />
      </svg>

      {/* Right subtle botanical leaf silhouettes */}
      <svg
        viewBox="0 0 180 60"
        className="pointer-events-none select-none absolute right-0 top-0 h-full w-44 opacity-30"
        aria-hidden="true"
      >
        <path
          d="M190,10 C158,14 132,32 114,58 C148,54 176,36 190,10 Z"
          fill="#2D8C44"
          opacity="0.45"
        />
        <path
          d="M150,-8 C134,8 128,28 134,44 C156,34 166,14 150,-8 Z"
          fill="#41B55B"
          opacity="0.25"
        />
      </svg>
    </>
  );
}

export function DeveloperModeBar() {
  const { user, devContext, switchRole, switchingRole, logout } = useAuth();
  const { unreadCount } = useNotificationContext();
  const location = useLocation();
  const navigate = useNavigate();

  const [notifOpen, setNotifOpen] = useState(false);
  const [isMailModalOpen, setIsMailModalOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);

  const menuRef = useRef(null);

  const activeRole = user?.role || devContext?.active_role || "HOD";
  const devClass = devContext?.dev_class || "UG_3A";
  const isIncharge = devContext?.is_incharge ?? true;
  const isCoordinator = devContext?.is_coordinator ?? true;
  const forumRole = devContext?.forum_role || "None";

  const canComposeMail = activeRole === "HOD" || activeRole === "FACULTY";

  useEffect(() => {
    const onEsc = (e) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        setNotifOpen(false);
      }
    };
    window.addEventListener("keydown", onEsc);
    return () => window.removeEventListener("keydown", onEsc);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const handleOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [menuOpen]);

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
      // axios global error toast already notifies on failure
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

  return (
    <>
      <header
        className="relative w-full h-14 px-3.5 md:px-5 shrink-0 z-[110] flex items-center justify-between gap-3 select-none font-['Plus_Jakarta_Sans','Inter',sans-serif] border-b border-[#2B6E3C]/45 shadow-[0_8px_26px_-10px_rgba(4,24,10,0.52)]"
        style={{
          background:
            "linear-gradient(92deg, #072210 0%, #0E371B 36%, #144925 68%, #092513 100%)",
        }}
      >
        {/* Decorative Corner Botanical Leaves */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <CornerLeavesSvg />
        </div>

        {/* ── Left: Hive Brand + Department Management ── */}
        <div className="relative z-10 flex items-center gap-2.5 min-w-0 shrink-0">
          <button
            type="button"
            onClick={() => navigate(HOME_ROUTE_BY_ROLE[activeRole] || "/dashboard")}
            className="flex items-center gap-2.5 group cursor-pointer focus:outline-none"
          >
            <Logo
              variant="icon"
              alt="Hive"
              className="h-7 w-7 object-contain drop-shadow-[0_2px_6px_rgba(0,0,0,0.35)] transition-transform duration-200 group-hover:scale-105"
            />
            <span className="font-extrabold text-[18px] tracking-[-0.025em] text-white leading-none">
              Hive
            </span>
          </button>
          <span className="hidden lg:inline-block w-px h-4 bg-white/25 mx-0.5" />
          <span className="hidden lg:inline text-[12.5px] font-medium text-[#BDDBC3] tracking-[-0.01em] truncate">
            Department Management
          </span>
        </div>

        {/* ── Center/Right: Frosted Developer Mode 3-Role Switcher Capsule ── */}
        <div className="relative z-10 flex items-center gap-2.5 sm:gap-3">
          <div className="flex items-center gap-2.5 pl-3 pr-1 py-1 rounded-full bg-white/[0.08] backdrop-blur-md border border-white/[0.16] shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_6px_18px_rgba(3,18,8,0.34)]">
            <div className="flex items-center gap-1.5 pl-0.5 pr-1">
              <CodeBracketsIcon className="w-4 h-4 text-[#4AE468] shrink-0" />
              <span className="hidden md:inline text-[12px] lg:text-[12.5px] font-semibold text-white/95 tracking-[-0.01em] whitespace-nowrap">
                Developer Mode
              </span>
            </div>

            {/* White Recessed 3-Role Segmented Track */}
            <div
              role="tablist"
              aria-label="Developer role switcher"
              className="relative grid grid-cols-3 items-center p-[3px] rounded-full bg-[#F8FBF5] border border-white/80 shadow-[inset_0_1px_2px_rgba(14,48,22,0.14)]"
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
                    className={`relative z-10 h-[30px] min-w-[78px] md:min-w-[86px] lg:min-w-[96px] px-2.5 lg:px-3.5 rounded-full flex items-center justify-center gap-1.5 text-[12px] lg:text-[12.5px] transition-colors duration-200 cursor-pointer disabled:cursor-wait ${
                      isActive
                        ? "text-white font-bold"
                        : "text-[#16271C] hover:text-[#115E21] font-semibold"
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="dev-bar-active-pill"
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
                            "0 0 16px rgba(67, 212, 88, 0.58), 0 2px 6px rgba(16, 110, 32, 0.45), inset 0 1px 1px rgba(255, 255, 255, 0.5)",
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
          </div>
        </div>

        {/* ── Far Right: Divider + Mail + Bell + Developer Context Badge (</>) ── */}
        <div className="relative z-10 flex items-center gap-1.5 sm:gap-2 shrink-0">
          <div className="hidden sm:block w-px h-5 bg-white/20 mr-0.5" />

          {/* Mail Composer Action */}
          <button
            type="button"
            disabled={!canComposeMail}
            onClick={() => canComposeMail && setIsMailModalOpen(true)}
            title={
              canComposeMail
                ? "Compose Department Mail"
                : "Mail composer available in HOD & Faculty modes"
            }
            aria-label="Compose Department Mail"
            className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors ${
              canComposeMail
                ? "text-white/90 hover:bg-white/12 hover:text-white cursor-pointer"
                : "text-white/30 cursor-not-allowed"
            }`}
          >
            <Mail className="w-[18px] h-[18px] stroke-[1.9]" />
          </button>

          {/* Notifications Bell */}
          <div className="relative flex items-center">
            <button
              id="devbar-notif-btn"
              type="button"
              onClick={() => {
                setMenuOpen(false);
                setNotifOpen((o) => !o);
              }}
              className="relative w-9 h-9 rounded-full flex items-center justify-center text-white/90 hover:bg-white/12 hover:text-white transition-colors cursor-pointer"
              title="Notifications"
              aria-label="Notifications"
            >
              <Bell
                className={`w-[18px] h-[18px] stroke-[1.9] ${
                  unreadCount > 0 ? "animate-[wiggle_1s_ease-in-out_infinite]" : ""
                }`}
              />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 rounded-full bg-[#4AE468] ring-2 ring-[#0E371B] shadow-[0_0_8px_#4AE468]" />
              )}
            </button>
            <NotificationsPanel open={notifOpen} onClose={() => setNotifOpen(false)} />
          </div>

          {/* Developer </> Context Menu Trigger */}
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => {
                setNotifOpen(false);
                setMenuOpen((o) => !o);
              }}
              aria-label="Developer sandbox controls"
              aria-expanded={menuOpen}
              className="flex items-center gap-1 pl-1 pr-1.5 py-1 rounded-full hover:bg-white/10 transition-colors cursor-pointer"
            >
              <span className="w-8 h-8 rounded-full bg-white/[0.11] border border-white/30 flex items-center justify-center text-white font-mono text-[11px] font-bold shadow-inner">
                &lt;/&gt;
              </span>
              <ChevronDown
                className={`w-3.5 h-3.5 text-white/80 transition-transform duration-200 ${
                  menuOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            <AnimatePresence>
              {menuOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.97 }}
                  transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute right-0 top-[calc(100%+10px)] w-80 rounded-2xl bg-[#FBFDF9] border border-[#CFE2C0] shadow-[0_22px_50px_-14px_rgba(10,36,16,0.36)] p-4 z-[300] text-[#15241A]"
                >
                  {/* Verified Identity Header */}
                  <div className="flex items-start justify-between gap-2 pb-3 border-b border-[#E6EFE0]">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-[#24A138] animate-pulse" />
                        <span className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-[#1D6D2C]">
                          Developer Mode
                        </span>
                      </div>
                      <p className="text-[13px] font-bold text-[#15241A] truncate mt-1">
                        {user?.name || "Developer"}
                      </p>
                      <p className="text-[11px] font-mono text-[#5B6D61] truncate">
                        {user?.email}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#EBF7DC] border border-[#CBE2B8] text-[10px] font-bold text-[#1B6128] shrink-0">
                      <ShieldCheck className="w-3 h-3" />
                      HOD Base
                    </span>
                  </div>

                  {/* Simulated Class Context */}
                  <div className="py-3 border-b border-[#E6EFE0] space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-[#465A4B] flex items-center gap-1.5">
                        <BookOpen className="w-3.5 h-3.5 text-[#248D37]" />
                        Sandbox Class
                      </span>
                      <span className="text-[10px] font-semibold text-[#6E8073]">
                        Student &amp; Incharge context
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
                            className={`px-2 py-1.5 rounded-lg text-[11px] font-bold border transition-all cursor-pointer ${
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

                  {/* Role-Specific Simulation Capabilities */}
                  {activeRole !== "HOD" && (
                    <div className="py-3 border-b border-[#E6EFE0] space-y-2.5">
                      <p className="text-[10.5px] font-extrabold uppercase tracking-wider text-[#647769] flex items-center gap-1.5">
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

                  {/* Tablet Quick Navigation (visible < lg where Sidebar is hidden) */}
                  <div className="lg:hidden py-2.5 border-b border-[#E6EFE0]">
                    <p className="text-[10.5px] font-extrabold uppercase tracking-wider text-[#647769] mb-1.5">
                      Navigate
                    </p>
                    <div className="grid grid-cols-2 gap-1.5">
                      {[
                        ...(activeRole === "HOD" ? [{ to: "/dashboard", label: "Dashboard", icon: LayoutDashboard }] : []),
                        { to: "/projects", label: "Projects", icon: FolderKanban },
                        { to: "/faculty", label: "Faculty", icon: Users },
                        { to: "/classes", label: "Classrooms", icon: BookOpen },
                        { to: "/placement", label: "Placement AI", icon: Briefcase },
                        { to: "/updates", label: "Announcements", icon: Megaphone },
                        { to: "/notes", label: "Notes & Docs", icon: FileText },
                        { to: "/settings", label: "Settings", icon: Settings },
                      ].map((navItem) => {
                        const NavIcon = navItem.icon;
                        const active = location.pathname === navItem.to || location.pathname.startsWith(`${navItem.to}/`);
                        return (
                          <button
                            key={navItem.to}
                            type="button"
                            onClick={() => {
                              setMenuOpen(false);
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

                  {/* Quick Links & Sign Out */}
                  <div className="pt-2.5 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        navigate("/apiadmin");
                      }}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#EFF7E5] hover:bg-[#E1F1D0] border border-[#D4E9BC] text-xs font-bold text-[#1D632B] transition-colors cursor-pointer"
                    >
                      <KeyRound className="w-3.5 h-3.5" />
                      API Keys
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        setLogoutConfirmOpen(true);
                      }}
                      className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-xs font-bold text-rose-700 transition-colors cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      Sign Out
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </header>

      <MailComposerModal
        isOpen={isMailModalOpen}
        onClose={() => setIsMailModalOpen(false)}
      />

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
