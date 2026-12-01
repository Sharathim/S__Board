import { useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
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

const mainNavItems = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/projects", label: "Projects Registry", icon: FolderKanban },
  { to: "/faculty", label: "Faculty Directory", icon: GraduationCap },
  { to: "/classes", label: "Classrooms", icon: BookOpen },
  { to: "/placement", label: "Placement AI", icon: Briefcase },
  { to: "/updates", label: "Announcements", icon: Megaphone },
  { to: "/notes", label: "Notes & Docs", icon: FileText },
];

function PottedPlantIllustration() {
  return (
    <svg
      viewBox="0 0 44 44"
      className="w-9 h-9 drop-shadow-[0_3px_5px_rgba(32,68,26,0.18)] select-none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="leafLeftGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#84D454" />
          <stop offset="100%" stopColor="#2F8A36" />
        </linearGradient>
        <linearGradient id="leafRightGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#6DC447" />
          <stop offset="100%" stopColor="#217229" />
        </linearGradient>
        <linearGradient id="leafCenterGrad" x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stopColor="#94DF62" />
          <stop offset="100%" stopColor="#3B9B3F" />
        </linearGradient>
        <linearGradient id="potBodyGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#DE8755" />
          <stop offset="55%" stopColor="#C96F3D" />
          <stop offset="100%" stopColor="#A9562A" />
        </linearGradient>
        <linearGradient id="potRimGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#EA9A69" />
          <stop offset="55%" stopColor="#D67A47" />
          <stop offset="100%" stopColor="#B86234" />
        </linearGradient>
      </defs>

      {/* Soft ground shadow */}
      <ellipse cx="22" cy="40.5" rx="9.5" ry="1.8" fill="rgba(28, 62, 24, 0.14)" />

      {/* Center leaf */}
      <path
        d="M22 25 C20 19, 19.5 10, 22 6 C24.5 10, 24 19, 22 25 Z"
        fill="url(#leafCenterGrad)"
      />
      {/* Left leaf */}
      <path
        d="M21 26 C15 24, 9 19, 9.5 12.5 C14.5 12.5, 19 17.5, 21 26 Z"
        fill="url(#leafLeftGrad)"
      />
      <path
        d="M11.5 15 C14.5 17.5, 17.5 20.5, 20 24.5"
        stroke="rgba(255,255,255,0.28)"
        strokeWidth="0.9"
        strokeLinecap="round"
        fill="none"
      />
      {/* Right leaf */}
      <path
        d="M23 26 C29 24, 35 18.5, 34 12 C29 12.5, 25 17.5, 23 26 Z"
        fill="url(#leafRightGrad)"
      />
      <path
        d="M32 14.5 C29 17.2, 26.5 20.5, 24 24.5"
        stroke="rgba(255,255,255,0.22)"
        strokeWidth="0.9"
        strokeLinecap="round"
        fill="none"
      />

      {/* Pot body */}
      <path
        d="M14.5 27.5 L29.5 27.5 L27.6 38.6 C27.4 39.5 26.6 40.2 25.6 40.2 L18.4 40.2 C17.4 40.2 16.6 39.5 16.4 38.6 Z"
        fill="url(#potBodyGrad)"
      />
      {/* Pot top rim */}
      <rect x="13" y="24.5" width="18" height="3.6" rx="1.6" fill="url(#potRimGrad)" />
      {/* Rim subtle highlight */}
      <rect x="14.5" y="25.1" width="11" height="0.9" rx="0.45" fill="rgba(255,255,255,0.28)" />
    </svg>
  );
}

export function Sidebar() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);

  const studentClass = user?.student_profile?.class_name;
  const brandDest =
    user?.role === "HOD"
      ? "/dashboard"
      : user?.role === "FACULTY"
        ? "/faculty"
        : studentClass
          ? `/classes/${studentClass}`
          : "/classes";

  const visibleMainItems = mainNavItems.filter((item) => {
    if (item.to === "/dashboard" && user?.role !== "HOD") return false;
    if (item.hodOnly && user?.role !== "HOD") return false;
    if (item.studentHidden && user?.role === "STUDENT") return false;
    return true;
  });

  return (
    <>
      {/* ── Expanded Botanical Emerald Left Side Panel (Desktop) ── */}
      <aside className="fixed left-3.5 top-3.5 bottom-3.5 w-[236px] z-[100] hidden lg:flex flex-col select-none">
        <div className="botanical-side-panel h-full w-full flex flex-col overflow-hidden">
          {/* 1. TOP: Brand Lockup (Logo + Hive) */}
          <div className="px-5 pt-5 pb-4 shrink-0">
            <NavLink
              to={brandDest}
              className="inline-flex items-center gap-2.5 group focus:outline-none"
              title="Hive"
            >
              <Logo
                variant="icon"
                showText
                className="h-8 transition-transform duration-200 group-hover:scale-[1.03]"
                textClassName="font-['Plus_Jakarta_Sans',sans-serif] font-extrabold text-[21px] tracking-[-0.03em] text-[#17241B]"
              />
            </NavLink>
          </div>

          {/* 2. SCROLLABLE NAVIGATION AREA (Main Nav + Account/Preferences) */}
          <div className="flex-1 min-h-0 overflow-y-auto scrollbar-none px-3 pb-2 flex flex-col">
            {/* Primary Nav Links */}
            <nav aria-label="Main Navigation" className="flex flex-col gap-1">
              {visibleMainItems.map((item) => {
                const Icon = item.icon;
                const targetTo =
                  item.to === "/classes" && user?.role === "STUDENT" && studentClass
                    ? `/classes/${studentClass}`
                    : item.to;
                const isActive =
                  location.pathname === item.to ||
                  (item.to !== "/dashboard" && location.pathname.startsWith(`${item.to}/`));

                return (
                  <NavLink
                    key={item.to}
                    to={targetTo}
                    className={`botanical-nav-item ${isActive ? "botanical-nav-active" : ""}`}
                  >
                    <Icon className="botanical-nav-icon w-[18px] h-[18px] shrink-0 stroke-[1.9]" />
                    <span className="truncate">{item.label}</span>
                  </NavLink>
                );
              })}
            </nav>

            {/* Subtle Horizontal Divider */}
            <div className="botanical-divider mx-2 my-3 shrink-0" />

            {/* Secondary Section: Account & Preferences */}
            <div className="flex flex-col gap-1">
              <div className="px-3.5 pb-1 text-[11.5px] font-semibold text-[#5E6D62] tracking-[-0.01em]">
                Account
              </div>

              <NavLink
                to="/settings"
                className={`botanical-nav-item ${
                  location.pathname === "/settings" ? "botanical-nav-active" : ""
                }`}
              >
                <Settings className="botanical-nav-icon w-[18px] h-[18px] shrink-0 stroke-[1.9]" />
                <span className="truncate">Settings</span>
              </NavLink>

              <button
                type="button"
                onClick={() => setLogoutConfirmOpen(true)}
                className="botanical-nav-item botanical-nav-danger text-left"
              >
                <LogOut className="botanical-nav-icon w-[18px] h-[18px] shrink-0 stroke-[1.9]" />
                <span className="truncate">Sign Out</span>
              </button>
            </div>
          </div>

          {/* 3. BOTTOM: Botanical Hive Department Management Card */}
          <div className="botanical-footer-card relative mx-3 mb-3 px-4 pt-3 pb-3.5 overflow-hidden shrink-0">
            {/* Layered organic sage-green curves */}
            <svg
              viewBox="0 0 220 120"
              preserveAspectRatio="none"
              aria-hidden="true"
              className="absolute inset-0 w-full h-full pointer-events-none select-none"
            >
              <path
                d="M0,42 C55,20 115,64 220,30 L220,120 L0,120 Z"
                fill="#DDEED0"
                opacity="0.7"
              />
              <path
                d="M0,78 C75,52 145,92 220,58 L220,120 L0,120 Z"
                fill="#CEE4BE"
                opacity="0.65"
              />
            </svg>

            <div className="relative z-10 flex flex-col items-start">
              <div className="mb-1.5 ml-1">
                <PottedPlantIllustration />
              </div>
              <p className="text-[12.5px] font-bold leading-[1.3] text-[#17261C] tracking-[-0.01em]">
                Hive Department
                <br />
                Management
              </p>
              <span className="text-[11px] font-medium text-[#647769] mt-0.5">
                v1.0.0
              </span>
            </div>
          </div>
        </div>
      </aside>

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
