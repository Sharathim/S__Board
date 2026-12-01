import { useState } from "react";
import { useLocation, NavLink } from "react-router-dom";
import { motion } from "framer-motion";
import {
  LayoutDashboard,
  FolderKanban,
  GraduationCap,
  BookOpen,
  Menu,
  FileText,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useNotificationContext } from "../../context/NotificationContext";
import MoreSheet from "./MoreSheet";

const getTabItemsForRole = (role, studentClass) => {
  if (role === "HOD") {
    return [
      { to: "/dashboard", icon: LayoutDashboard, label: "Home" },
      { to: "/projects", icon: FolderKanban, label: "Projects" },
      { to: "/faculty", icon: GraduationCap, label: "Faculty" },
      { to: "/classes", icon: BookOpen, label: "Classes" },
    ];
  } else if (role === "FACULTY") {
    return [
      { to: "/projects", icon: FolderKanban, label: "Projects" },
      { to: "/faculty", icon: GraduationCap, label: "Faculty" },
      { to: "/classes", icon: BookOpen, label: "Classes" },
      { to: "/notes", icon: FileText, label: "Notes" },
    ];
  } else {
    return [
      { to: "/projects", icon: FolderKanban, label: "Projects" },
      { to: "/faculty", icon: GraduationCap, label: "Faculty" },
      { to: studentClass ? `/classes/${studentClass}` : "/classes", icon: BookOpen, label: "Classes" },
      { to: "/notes", icon: FileText, label: "Notes" },
    ];
  }
};

export default function BottomTabBar() {
  const { user } = useAuth();
  const { unreadCount } = useNotificationContext();
  const location = useLocation();
  const [isMoreOpen, setIsMoreOpen] = useState(false);

  const studentClass = user?.student_profile?.class_name;
  const filteredTabs = getTabItemsForRole(user?.role, studentClass);

  const isTabRouteActive = (to) =>
    location.pathname === to || location.pathname.startsWith(`${to}/`);

  const anyPrimaryActive = filteredTabs.some((t) => isTabRouteActive(t.to));
  const moreActive = isMoreOpen || !anyPrimaryActive;

  return (
    <>
      <nav
        aria-label="Mobile Bottom Navigation"
        className="mobile-botanical-tabbar fixed bottom-0 left-0 right-0 z-40 rounded-t-[20px] shrink-0 select-none"
        style={{
          height: "calc(64px + env(safe-area-inset-bottom, 0px))",
          paddingBottom: "env(safe-area-inset-bottom, 0px)",
        }}
      >
        <div className="flex items-center justify-around h-[64px] px-2">
          {filteredTabs.map((item) => {
            const Icon = item.icon;
            const active = !isMoreOpen && isTabRouteActive(item.to);
            const showBadge = item.badge && unreadCount > 0;

            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setIsMoreOpen(false)}
                className={`mobile-tappable flex flex-col items-center justify-center gap-1 py-1 px-2 min-h-[46px] min-w-[56px] rounded-2xl transition-colors relative ${
                  active ? "mobile-tab-active" : ""
                }`}
              >
                <div className="relative w-12 h-7 flex items-center justify-center">
                  {active && (
                    <motion.span
                      layoutId="mobile-tab-active-pill"
                      className="mobile-tab-pill absolute inset-0 rounded-full"
                      transition={{
                        type: "spring",
                        stiffness: 440,
                        damping: 32,
                        mass: 0.85,
                      }}
                    />
                  )}
                  <Icon
                    className={`relative z-10 w-[18px] h-[18px] transition-colors duration-200 stroke-[2] ${
                      active ? "text-white" : "text-[#3B5241]"
                    }`}
                  />
                  {showBadge && (
                    <span className="absolute -top-1 -right-1 z-20 min-w-[16px] h-4 rounded-full flex items-center justify-center text-white font-bold bg-rose-500 text-[9px] px-1">
                      {unreadCount > 99 ? "99+" : unreadCount}
                    </span>
                  )}
                </div>
                <span
                  className={`text-[10.5px] tracking-[-0.01em] transition-colors duration-200 ${
                    active ? "text-[#115A1E] font-bold" : "text-[#5C6D60] font-medium"
                  }`}
                >
                  {item.label}
                </span>
              </NavLink>
            );
          })}

          {/* More tab button */}
          <button
            type="button"
            onClick={() => setIsMoreOpen(true)}
            className={`mobile-tappable flex flex-col items-center justify-center gap-1 py-1 px-2 min-h-[46px] min-w-[56px] rounded-2xl transition-colors relative ${
              moreActive ? "mobile-tab-active" : ""
            }`}
          >
            <div className="relative w-12 h-7 flex items-center justify-center">
              {moreActive && (
                <motion.span
                  layoutId="mobile-tab-active-pill"
                  className="mobile-tab-pill absolute inset-0 rounded-full"
                  transition={{
                    type: "spring",
                    stiffness: 440,
                    damping: 32,
                    mass: 0.85,
                  }}
                />
              )}
              <Menu
                className={`relative z-10 w-[18px] h-[18px] transition-colors duration-200 stroke-[2] ${
                  moreActive ? "text-white" : "text-[#3B5241]"
                }`}
              />
            </div>
            <span
              className={`text-[10.5px] tracking-[-0.01em] transition-colors duration-200 ${
                moreActive ? "text-[#115A1E] font-bold" : "text-[#5C6D60] font-medium"
              }`}
            >
              More
            </span>
          </button>
        </div>
      </nav>
      <MoreSheet open={isMoreOpen} onClose={() => setIsMoreOpen(false)} />
    </>
  );
}
