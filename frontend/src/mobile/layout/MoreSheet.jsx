import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Settings,
  LogOut,
  ChevronRight,
  Sparkles,
  Megaphone,
  FileText,
  Briefcase,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useNotificationContext } from "../../context/NotificationContext";
import { ConfirmDialog } from "../../components/ui/ConfirmDialog";
import { BotanicalFooterCard } from "../../components/ui/BotanicalFooterCard";
import BottomSheet from "./BottomSheet";

const getMoreItemsForRole = (user) => {
  const role = user?.role;

  if (role === "HOD") {
    return [
      { icon: Briefcase, label: "Placement AI", to: "/placement" },
      { icon: FileText, label: "Notes & Docs", to: "/notes" },
      { icon: Megaphone, label: "Announcements", to: "/updates" },
      { icon: Settings, label: "Settings", to: "/settings" },
    ];
  } else if (role === "FACULTY") {
    return [
      { icon: Briefcase, label: "Placement AI", to: "/placement" },
      { icon: Megaphone, label: "Announcements", to: "/updates" },
      { icon: Settings, label: "Settings", to: "/settings" },
    ];
  } else {
    return [
      { icon: Briefcase, label: "Placement AI", to: "/placement" },
      { icon: Megaphone, label: "Announcements", to: "/updates" },
      { icon: Settings, label: "Settings", to: "/settings" },
    ];
  }
};

export default function MoreSheet({ open, onClose }) {
  const { user, logout } = useAuth();
  const { unreadCount } = useNotificationContext();
  const navigate = useNavigate();
  const location = useLocation();
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);

  const filteredItems = getMoreItemsForRole(user);

  const handleNav = (to) => {
    onClose();
    navigate(to);
  };

  const roleColors = {
    HOD: {
      from: "#338741",
      to: "#135F22",
      light: "#EBF7DC",
      border: "#D4E9BC",
      text: "#1B6128",
    },
    FACULTY: {
      from: "#2B7A4B",
      to: "#165532",
      light: "#E6F4EC",
      border: "#C5E4D2",
      text: "#185E36",
    },
    STUDENT: {
      from: "#3B9A48",
      to: "#1C6B28",
      light: "#EBF7DC",
      border: "#D4E9BC",
      text: "#1E662B",
    },
  };
  const rc = roleColors[user?.role] || roleColors.HOD;

  return (
    <>
      <BottomSheet
        open={open}
        onClose={onClose}
        title="More"
        className="mobile-botanical-sheet"
        headerBorderClass="border-[#DCE6D3]"
      >
        {/* Profile card */}
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          className="flex items-center gap-3 p-3.5 rounded-2xl bg-white/85 border border-[#DCE8CE] shadow-[0_4px_14px_-6px_rgba(20,48,26,0.08)] mb-4"
        >
          <div
            className="w-11 h-11 rounded-full flex items-center justify-center text-sm font-bold text-white shadow-sm overflow-hidden shrink-0 ring-2 ring-[#DCE8CE]"
            style={{ background: `linear-gradient(135deg, ${rc.from}, ${rc.to})` }}
          >
            {user?.profile_picture ? (
              <img src={user.profile_picture} alt={user?.name} className="w-full h-full object-cover" />
            ) : (
              (user?.name || "?").charAt(0).toUpperCase()
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-bold text-[#17241B] truncate">{user?.name}</p>
            <p className="text-xs text-[#607266] truncate">{user?.email}</p>
            <div className="flex items-center gap-1.5 flex-wrap mt-1">
              <span
                className="inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-0.5 rounded-full border"
                style={{ background: rc.light, color: rc.text, borderColor: rc.border }}
              >
                <Sparkles className="w-2.5 h-2.5" />
                {user?.role === "HOD" ? "Administrator" : user?.role === "FACULTY" ? "Faculty" : "Student"}
              </span>
              {user?.is_developer && (
                <span className="inline-flex items-center gap-1 text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-[#0E371B] text-[#7CF093] border border-[#2B6E3C]/50">
                  &lt;/&gt; Dev Mode
                </span>
              )}
            </div>
          </div>
        </motion.div>

        {/* Nav items */}
        <div className="flex flex-col gap-1.5 mb-3">
          {filteredItems.map((item, idx) => {
            const Icon = item.icon;
            const showBadge = item.label === "Notifications" && unreadCount > 0;
            const isActive =
              location.pathname === item.to || location.pathname.startsWith(`${item.to}/`);

            return (
              <motion.button
                key={item.to}
                type="button"
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{
                  duration: 0.22,
                  delay: 0.04 + idx * 0.035,
                  ease: [0.22, 1, 0.36, 1],
                }}
                whileTap={{ scale: 0.985 }}
                onClick={() => handleNav(item.to)}
                className={`mobile-tappable botanical-nav-item group !py-2.5 !px-4 ${
                  isActive ? "botanical-nav-active" : ""
                }`}
              >
                {isActive && <span className="botanical-nav-active-pill" />}
                <Icon className="botanical-nav-icon relative z-10 w-[18px] h-[18px] shrink-0 stroke-[1.9]" />
                <span className="relative z-10 flex-1 text-left truncate">
                  {item.label}
                </span>
                {showBadge && (
                  <span className="relative z-10 min-w-[20px] h-5 rounded-full flex items-center justify-center text-white font-bold text-[10px] px-1.5 bg-rose-500">
                    {unreadCount > 99 ? "99+" : unreadCount}
                  </span>
                )}
                <ChevronRight
                  className={`relative z-10 w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 ${
                    isActive ? "text-white/85" : "text-[#7F9184]"
                  }`}
                />
              </motion.button>
            );
          })}
        </div>

        {/* Divider */}
        <div className="botanical-divider mx-1 my-3" />

        {/* Account Section: Sign Out */}
        <div className="px-3.5 pb-1.5 text-[11.5px] font-semibold text-[#5E6D62] tracking-[-0.01em]">
          Account
        </div>
        <motion.button
          type="button"
          whileTap={{ scale: 0.985 }}
          onClick={() => {
            onClose();
            setTimeout(() => setLogoutConfirmOpen(true), 300);
          }}
          className="mobile-tappable botanical-nav-item botanical-nav-danger group !py-2.5 !px-4"
        >
          <LogOut className="botanical-nav-icon relative z-10 w-[18px] h-[18px] shrink-0 stroke-[1.9]" />
          <span className="relative z-10 flex-1 text-left font-semibold">Sign Out</span>
        </motion.button>

        {/* Botanical Wave Footer Card */}
        <BotanicalFooterCard compact className="mt-4" delay={0.16} />
      </BottomSheet>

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
