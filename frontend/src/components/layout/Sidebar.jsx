import { useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import {
  LayoutDashboard,
  FolderKanban,
  GraduationCap,
  BookOpen,
  Megaphone,
  Settings,
  LogOut,
  FileText,
  Briefcase,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { ConfirmDialog } from "../ui/ConfirmDialog";
import { Logo } from "../ui/Logo";
import { BotanicalFooterCard } from "../ui/BotanicalFooterCard";
import { DevRoleSwitcher } from "../shared/DevRoleSwitcher";

const mainNavItems = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/projects", label: "Projects Registry", icon: FolderKanban },
  { to: "/faculty", label: "Faculty Directory", icon: GraduationCap },
  { to: "/classes", label: "Classrooms", icon: BookOpen },
  { to: "/placement", label: "Placement AI", icon: Briefcase },
  { to: "/updates", label: "Announcements", icon: Megaphone },
  { to: "/notes", label: "Notes & Docs", icon: FileText },
];

export function Sidebar() {
  const { user, logout, isDeveloper } = useAuth();
  const location = useLocation();
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);

  const studentClass = user?.student?.class_name || user?.student_profile?.class_name;
  const brandDest =
    user?.role === "HOD"
      ? "/dashboard"
      : user?.role === "FACULTY"
        ? "/faculty"
        : "/classes";

  const visibleMainItems = mainNavItems.filter((item) => {
    if (item.to === "/dashboard" && user?.role !== "HOD") return false;
    if (item.hodOnly && user?.role !== "HOD") return false;
    if (item.studentHidden && user?.role === "STUDENT") return false;
    return true;
  });

  const isRouteActive = (to) =>
    location.pathname === to || (to !== "/dashboard" && location.pathname.startsWith(`${to}/`));

  return (
    <>
      {/* ── Expanded Botanical Emerald Left Side Panel (Desktop) ── */}
      <motion.aside
        initial={{ opacity: 0, x: -16 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="fixed left-3.5 top-3.5 bottom-3.5 w-[236px] z-[100] hidden lg:flex flex-col select-none"
      >
        <div className="botanical-side-panel h-full w-full flex flex-col overflow-hidden">
          {/* 1. TOP: Brand Lockup (Logo + Hive) + Developer Morph Switcher */}
          <div
            className={`shrink-0 flex items-center justify-between gap-1.5 ${
              isDeveloper ? "px-3.5 pt-4 pb-3.5" : "px-5 pt-5 pb-4"
            }`}
          >
            <NavLink
              to={brandDest}
              className="inline-flex items-center group focus:outline-none min-w-0 shrink-0"
              title="Hive"
            >
              <Logo
                variant="icon"
                showText
                className={`${
                  isDeveloper ? "h-8 !gap-2" : "h-8"
                } transition-transform duration-200 group-hover:scale-[1.04]`}
                iconClassName={
                  isDeveloper
                    ? "h-7 w-auto object-contain shrink-0 filter drop-shadow-sm"
                    : undefined
                }
                textClassName={`font-['Plus_Jakarta_Sans',sans-serif] font-extrabold ${
                  isDeveloper ? "text-[18.5px]" : "text-[21px]"
                } tracking-[-0.03em] text-[#17241B]`}
              />
            </NavLink>
            {isDeveloper && <DevRoleSwitcher variant="sidebar" />}
          </div>

          {/* 2. SCROLLABLE NAVIGATION AREA (Main Nav + Account/Preferences) */}
          <div className="flex-1 min-h-0 overflow-y-auto scrollbar-none px-3 pb-2 flex flex-col">
            {/* Primary Nav Links */}
            <nav aria-label="Main Navigation" className="flex flex-col gap-1">
              {visibleMainItems.map((item, idx) => {
                const Icon = item.icon;
                const targetTo = item.to;
                const isActive = isRouteActive(item.to);

                return (
                  <motion.div
                    key={item.to}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{
                      duration: 0.26,
                      delay: 0.04 + idx * 0.03,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                  >
                    <NavLink
                      to={targetTo}
                      className={`botanical-nav-item group ${isActive ? "botanical-nav-active" : ""}`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="sidebar-active-pill"
                          className="botanical-nav-active-pill"
                          transition={{
                            type: "spring",
                            stiffness: 420,
                            damping: 32,
                            mass: 0.85,
                          }}
                        />
                      )}
                      <Icon className="botanical-nav-icon relative z-10 w-[18px] h-[18px] shrink-0 stroke-[1.9]" />
                      <span className="relative z-10 truncate transition-transform duration-200 group-hover:translate-x-0.5">
                        {item.label}
                      </span>
                    </NavLink>
                  </motion.div>
                );
              })}
            </nav>

            {/* Subtle Horizontal Divider */}
            <div className="botanical-divider mx-2 my-3 shrink-0" />

            {/* Secondary Section: Account & Preferences */}
            <motion.div
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.28, delay: 0.26, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-col gap-1"
            >
              <div className="px-3.5 pb-1 text-[11.5px] font-semibold text-[#5E6D62] tracking-[-0.01em]">
                Account
              </div>

              <NavLink
                to="/settings"
                className={`botanical-nav-item group ${
                  location.pathname === "/settings" ? "botanical-nav-active" : ""
                }`}
              >
                {location.pathname === "/settings" && (
                  <motion.span
                    layoutId="sidebar-active-pill"
                    className="botanical-nav-active-pill"
                    transition={{
                      type: "spring",
                      stiffness: 420,
                      damping: 32,
                      mass: 0.85,
                    }}
                  />
                )}
                <Settings className="botanical-nav-icon relative z-10 w-[18px] h-[18px] shrink-0 stroke-[1.9]" />
                <span className="relative z-10 truncate transition-transform duration-200 group-hover:translate-x-0.5">
                  Settings
                </span>
              </NavLink>

              <button
                type="button"
                onClick={() => setLogoutConfirmOpen(true)}
                className="botanical-nav-item botanical-nav-danger group text-left"
              >
                <LogOut className="botanical-nav-icon relative z-10 w-[18px] h-[18px] shrink-0 stroke-[1.9]" />
                <span className="relative z-10 truncate transition-transform duration-200 group-hover:translate-x-0.5">
                  Sign Out
                </span>
              </button>
            </motion.div>
          </div>

          {/* 3. BOTTOM: Organic Wave Botanical Card (Matches Reference Image 1) */}
          <BotanicalFooterCard className="mx-3 mb-3" />
        </div>
      </motion.aside>

      {/* Logout confirmation Dialog */}
      <ConfirmDialog
        open={logoutConfirmOpen}
        onClose={() => setLogoutConfirmOpen(false)}
        onConfirm={() => {
          setLogoutConfirmOpen(false);
          logout();
        }}
        title="Confirm Log Out"
        message="Are you sure you want to log out of your account?"
        confirmText="Log Out"
        danger
      />
    </>
  );
}
