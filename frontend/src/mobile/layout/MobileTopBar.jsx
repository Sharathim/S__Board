import { useLocation, useNavigate } from "react-router-dom";
import { ChevronLeft, Bell, Mail } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useNotificationContext } from "../../context/NotificationContext";
import { useState } from "react";
import MailComposerModal from "../../pages/dashboard/MailComposerModal";
import { Logo } from "../../components/ui/Logo";
import { DevRoleSwitcher } from "../../components/shared/DevRoleSwitcher";


const ROUTE_TITLES = {
  "/dashboard": "Dashboard",
  "/projects": "Projects",
  "/faculty": "Faculty",
  "/classes": "Classes",
  "/forum": "Forum",
  "/updates": "Updates",
  "/notifications": "Notifications",
  "/settings": "Settings",
};

// Routes that show back button instead of logo
const DETAIL_PATTERNS = ["/projects/", "/classes/"];

function getRoleColor(role) {
  const map = {
    HOD: { from: "#338741", to: "#135F22" },
    FACULTY: { from: "#2B7A4B", to: "#165532" },
    STUDENT: { from: "#3B9A48", to: "#1C6B28" },
  };
  return map[role] || map.HOD;
}

export default function MobileTopBar({ title: titleProp }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, isDeveloper } = useAuth();
  const { unreadCount } = useNotificationContext();
  const isDetail = DETAIL_PATTERNS.some((p) => location.pathname.startsWith(p) && location.pathname !== p.slice(0, -1));
  const rc = getRoleColor(user?.role);
  const [isMailOpen, setIsMailOpen] = useState(false);
  const canComposeMail = user?.role === "HOD" || (isDeveloper && user?.role === "FACULTY");

  return (
    <>
      <header
        className={`mobile-botanical-topbar relative w-full shrink-0 z-30 flex items-center justify-between select-none ${
          isDeveloper ? "px-2.5 sm:px-3.5" : "px-3.5"
        }`}
        style={{ height: "56px", paddingTop: "env(safe-area-inset-top, 0px)" }}
      >
        {/* Left: Back button (if detail) + Logo + "Hive" */}
        <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
          {isDetail && (
            <button
              onClick={() => navigate(-1)}
              className="mobile-tappable w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center text-[#2B4232] hover:bg-[#E7F0DF]/75 hover:text-[#145A21] transition-colors shrink-0"
              aria-label="Go back"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
          )}
          <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
            <Logo
              variant="icon"
              alt="Hive"
              className="w-7 h-7 sm:w-8 sm:h-8 object-contain shrink-0"
            />
            <span
              className={`font-['Plus_Jakarta_Sans',sans-serif] font-extrabold text-[17px] sm:text-[18px] text-[#17241B] tracking-[-0.025em] truncate ${
                isDeveloper && isDetail ? "hidden min-[360px]:inline" : ""
              }`}
            >
              Hive
            </span>
          </div>
        </div>

        {/* Right: Creative Dev Switcher Pill + Mail + Bell + Avatar */}
        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
          {isDeveloper && <DevRoleSwitcher variant="mobile" />}

          {/* Compose Mail Button - HOD (and Faculty in Dev Mode) */}
          {canComposeMail && (
            <button
              onClick={() => setIsMailOpen(true)}
              className="mobile-tappable relative w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center text-[#2B4232] hover:bg-[#E7F0DF]/75 hover:text-[#145A21] transition-colors"
              aria-label="Compose Mail"
              title="Compose Mail"
            >
              <Mail className="w-[17px] h-[17px] sm:w-[18px] sm:h-[18px]" />
            </button>
          )}

          {/* Bell */}
          <button
            onClick={() => navigate("/notifications")}
            className="mobile-tappable relative w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center text-[#2B4232] hover:bg-[#E7F0DF]/75 hover:text-[#145A21] transition-colors"
          >
            <Bell className={`w-[17px] h-[17px] sm:w-[18px] sm:h-[18px] ${unreadCount > 0 ? "animate-[wiggle_1s_ease-in-out_infinite]" : ""}`} />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 min-w-[14px] h-3.5 rounded-full flex items-center justify-center text-white font-bold bg-[#1F7D31] text-[8px] px-0.5 ring-2 ring-[#FBFDF8]">
                {unreadCount > 99 ? "99+" : unreadCount}
              </span>
            )}
          </button>

          {/* Avatar */}
          <button
            onClick={() => navigate("/settings")}
            className="mobile-tappable w-8 h-8 sm:w-9 sm:h-9 rounded-full overflow-hidden shrink-0 flex items-center justify-center ring-2 ring-[#DCE8CE]"
          >
            {user?.profile_picture ? (
              <img src={user.profile_picture} alt={user?.name} className="w-full h-full object-cover" />
            ) : (
              <div
                className="w-full h-full flex items-center justify-center text-xs font-bold text-white"
                style={{ background: `linear-gradient(135deg, ${rc.from}, ${rc.to})` }}
              >
                {(user?.name || "?").charAt(0).toUpperCase()}
              </div>
            )}
          </button>
        </div>
      </header>

      {/* Mail Composer Modal */}
      {canComposeMail && (
        <MailComposerModal isOpen={isMailOpen} onClose={() => setIsMailOpen(false)} />
      )}
    </>
  );
}
