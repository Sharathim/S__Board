import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Shield, ShieldCheck, Users, GraduationCap, AlertCircle, ArrowRight, CheckCircle2, User } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

function GoogleIcon() {
  return (
    <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
    </svg>
  );
}

function ButtonSpinner() {
  return (
    <svg className="animate-spin w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
    </svg>
  );
}

const ROLE_INFO = {
  HOD:     { icon: Shield,        label: "HOD",     color: "text-purple-600", desc: "Head of Department" },
  FACULTY: { icon: User,          label: "Faculty",  color: "text-blue-600",   desc: "Faculty Member" },
  STUDENT: { icon: GraduationCap, label: "Student",  color: "text-green-600",  desc: "Student" },
};

const ROLE_TAG = {
  HOD:     "hod",
  FACULTY: "faculty",
  STUDENT: "student",
};

export function LoginCard({ variant = "default", compact = false }) {
  const [activeTab, setActiveTab] = useState("hod");
  const [pending, setPending]     = useState(false);
  const { loginWithGoogle, authError, setAuthError, loading } = useAuth();

  const activeRole = activeTab === "hod" ? "HOD" : activeTab === "faculty" ? "FACULTY" : "STUDENT";
  const roleInfo = ROLE_INFO[activeRole];
  const Icon = roleInfo.icon;

  const handleGoogleLogin = async () => {
    setPending(true);
    sessionStorage.setItem("justLoggedIn", "true");
    await loginWithGoogle(activeRole);
    setPending(false);
  };

  const isBusy = pending || loading;

  if (variant === "botanical") {
    const ROLE_KEYS = ["HOD", "FACULTY", "STUDENT"];
    const activeIndex = Math.max(0, ROLE_KEYS.indexOf(activeRole));
    const BOTANICAL_ROLE_META = {
      HOD: {
        icon: Shield,
        badgeIcon: Shield,
        title: "Head of Department",
        summary: "Full governance over projects, faculty & class analytics.",
        policy: "Authorized HOD email only",
      },
      FACULTY: {
        icon: Users,
        badgeIcon: Users,
        title: "Faculty Coordinator",
        summary: "Guide student groups, review milestones & publish notes.",
        policy: "HOD approval required for new accounts",
      },
      STUDENT: {
        icon: GraduationCap,
        badgeIcon: GraduationCap,
        title: "Student Portal",
        summary: "Collaborate on projects, class updates & placement prep.",
        policy: "HOD approval required for new accounts",
      },
    };
    const meta = BOTANICAL_ROLE_META[activeRole];
    const MetaIcon = meta.badgeIcon;

    return (
      <div
        id="login"
        className="w-full font-['Plus_Jakarta_Sans',sans-serif]"
      >
        {/* Role Segmented Selector with Smooth Spring Sliding Pill */}
        <div className={`relative grid grid-cols-3 items-center p-1.5 rounded-full bg-white/90 border border-[#DCE8CE] shadow-[inset_0_1px_2px_rgba(20,50,30,0.05)] ${compact ? "mb-3.5" : "mb-5"}`}>
          <div className="absolute inset-1.5 pointer-events-none">
            <motion.div
              className="h-full w-1/3 rounded-full bg-[#CBE8AF] border border-[#A5D37E] shadow-[0_3px_10px_-2px_rgba(72,130,52,0.22)]"
              initial={false}
              animate={{ x: `${activeIndex * 100}%` }}
              transition={{ type: "spring", stiffness: 420, damping: 34, mass: 0.85 }}
            />
          </div>

          {ROLE_KEYS.map((role) => {
            const tag = ROLE_TAG[role];
            const info = ROLE_INFO[role];
            const TabIcon = BOTANICAL_ROLE_META[role].icon;
            const isActive = activeTab === tag;
            return (
              <button
                key={role}
                type="button"
                onClick={() => { setActiveTab(tag); setAuthError?.(null); }}
                className={`relative z-10 flex items-center justify-center gap-1.5 ${compact ? "py-2" : "py-2.5"} px-2 rounded-full text-[13px] transition-colors duration-200 ${
                  isActive
                    ? "text-[#15351F] font-semibold"
                    : "text-[#4D5F53] hover:text-[#182B1E] font-medium"
                }`}
              >
                <TabIcon className={`w-4 h-4 shrink-0 transition-colors duration-200 ${isActive ? "text-[#1E5629]" : "text-[#6D7E72]"}`} />
                <span>{info.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tactile Role Context Panel with Smooth Role Switch Transition */}
        <div className={`rounded-2xl bg-white/85 backdrop-blur-sm border border-[#DCE8CE] shadow-[0_4px_16px_-4px_rgba(24,58,36,0.06)] flex items-center overflow-hidden ${compact ? "p-3.5 mb-3.5 min-h-[96px]" : "p-4 mb-5 min-h-[108px]"}`}>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={activeRole}
              initial={{ opacity: 0, y: 7 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -7 }}
              transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
              className="flex items-start gap-3 w-full"
            >
              <div className={`${compact ? "w-9 h-9" : "w-10 h-10"} rounded-xl bg-[#EAF5DD] border border-[#CEE4B6] flex items-center justify-center shrink-0 mt-0.5`}>
                <MetaIcon className={`${compact ? "w-[18px] h-[18px]" : "w-5 h-5"} text-[#256331]`} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-[13.5px] sm:text-[14px] font-bold text-[#17281D] tracking-[-0.01em] truncate">
                    {meta.title}
                  </h2>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#F1F8E8] border border-[#D8EBC2] text-[10px] sm:text-[10.5px] font-semibold text-[#2A6B35] shrink-0">
                    <CheckCircle2 className="w-3 h-3" />
                    Google SSO
                  </span>
                </div>
                <p className="text-[12px] sm:text-[12.5px] text-[#5B6D61] leading-snug sm:leading-relaxed mt-1">
                  {meta.summary}
                </p>
                <p className="text-[11px] font-medium text-[#3B7344] mt-1.5">
                  {meta.policy}
                </p>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Auth Error */}
        {authError && (
          <div className={`flex items-start gap-2.5 px-3.5 py-2.5 rounded-2xl bg-red-50 border border-red-200/80 ${compact ? "mb-3.5" : "mb-5"}`}>
            <AlertCircle className="w-4 h-4 text-red-500 mt-0.5 shrink-0" />
            <p className="text-xs font-medium text-red-700 leading-relaxed">{authError}</p>
          </div>
        )}

        {/* Primary Forest-Green Google Sign-In CTA */}
        <button
          type="button"
          onClick={handleGoogleLogin}
          disabled={isBusy}
          className={`group w-full min-h-[52px] flex items-center justify-between gap-3 px-4 py-3 rounded-full
            bg-gradient-to-b from-[#338741] via-[#266E33] to-[#1C5426]
            hover:from-[#2D7A3A] hover:via-[#22642E] hover:to-[#174820]
            text-white font-semibold text-[13.5px] sm:text-[14px] tracking-[-0.01em]
            shadow-[0_12px_28px_-8px_rgba(28,84,38,0.52)]
            hover:shadow-[0_16px_32px_-8px_rgba(28,84,38,0.64)]
            hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.99]
            transition-all duration-200
            disabled:opacity-55 disabled:cursor-not-allowed disabled:hover:translate-y-0`}
        >
          <span className="w-7 h-7 rounded-full bg-white flex items-center justify-center shadow-sm shrink-0">
            {isBusy ? <ButtonSpinner /> : <GoogleIcon />}
          </span>
          <span className="truncate">
            {isBusy ? "Signing in…" : `Continue with Google as ${roleInfo.label}`}
          </span>
          <ArrowRight className="w-4 h-4 text-[#C6F19A] transition-transform duration-200 group-hover:translate-x-0.5 shrink-0 mr-1" />
        </button>

        {/* Subtle Divider + Workspace Verification */}
        <div className={`flex items-center gap-2.5 ${compact ? "mt-3.5" : "mt-5"}`}>
          <div className="h-px flex-1 bg-[#DDE8D0]" />
          <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#76887C] shrink-0">
            <ShieldCheck className="w-3.5 h-3.5 text-[#2D7A3A]" />
            Secured via Firebase OAuth 2.0
          </span>
          <div className="h-px flex-1 bg-[#DDE8D0]" />
        </div>
      </div>
    );
  }

  return (
    <div
      id="login"
      className="bg-white rounded-2xl shadow-login border border-gray-100/70 p-6 w-full animate-slide-up"
    >
      {/* Icon header */}
      <div className="flex flex-col items-center mb-5">
        <div className="relative mb-3">
          <div className="absolute inset-0 rounded-full bg-gradient-to-br from-primary-400/20 to-violet-400/20 blur-sm scale-110" />
          <div className="relative w-11 h-11 rounded-full bg-gradient-to-br from-primary-50 to-violet-50 border border-primary-100/80 flex items-center justify-center shadow-sm">
            <Icon className={`w-5 h-5 ${roleInfo.color}`} />
          </div>
        </div>
        <h2 className="text-lg font-bold text-gray-900 tracking-tight">Welcome Back!</h2>
        <p className="text-xs text-gray-400 mt-1">Sign in to access your dashboard</p>
      </div>

      {/* Role tabs */}
      <div className="flex bg-gray-50/80 rounded-xl p-1 mb-3 gap-1">
        {Object.entries(ROLE_TAG).map(([role, tag]) => {
          const info = ROLE_INFO[role];
          const TagIcon = info.icon;
          const isActive = activeTab === tag;
          return (
            <button
              key={role}
              onClick={() => { setActiveTab(tag); setAuthError?.(null); }}
              className={`flex-1 flex items-center justify-center gap-1 py-2 px-1.5 rounded-[10px] text-xs font-medium transition-all duration-200 ${
                isActive
                  ? "bg-white shadow-[0_1px_4px_rgba(0,0,0,0.08)] border border-gray-100"
                  : "text-gray-400 hover:text-gray-600 hover:bg-white/60"
              }`}
            >
              <TagIcon className={`w-3.5 h-3.5 ${isActive ? info.color : ""}`} />
              {info.label}
            </button>
          );
        })}
      </div>

      {/* Secure label */}
      <div className="flex items-center justify-center gap-1.5 mb-4">
        <Lock className="w-3 h-3 text-gray-300" />
        <span className="text-xs text-gray-400">
          {activeRole === "HOD"
            ? "Secure access for Head of Department"
            : `Sign in as ${roleInfo.label}`}
        </span>
      </div>

      {/* Auth error */}
      {authError && (
        <div className="flex items-start gap-2 px-3 py-2.5 rounded-xl bg-red-50 border border-red-100 mb-3">
          <AlertCircle className="w-3.5 h-3.5 text-red-500 mt-0.5 shrink-0" />
          <p className="text-xs text-red-600 leading-relaxed">{authError}</p>
        </div>
      )}

      {/* Google button */}
      <button
        onClick={handleGoogleLogin}
        disabled={isBusy}
        className="w-full flex items-center justify-center gap-2.5 px-4 py-2.5 rounded-xl border border-gray-200 bg-white text-xs font-medium text-gray-700
          hover:bg-gray-50/80 hover:border-gray-300 hover:-translate-y-0.5 hover:shadow-sm
          active:translate-y-0 active:shadow-none
          transition-all duration-200
          disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0
          mb-3"
      >
        {isBusy ? <ButtonSpinner /> : <GoogleIcon />}
        <span>{isBusy ? "Signing in…" : `Continue with Google as ${roleInfo.label}`}</span>
      </button>

      {/* Role note */}
      {activeRole === "HOD" && (
        <div className="flex items-center justify-center gap-1.5 mb-3">
          <Shield className="w-3 h-3 text-purple-400" />
          <span className="text-xs text-gray-400">Only authorized HOD email can access</span>
        </div>
      )}
      {activeRole === "FACULTY" && (
        <div className="flex items-center justify-center gap-1.5 mb-3">
          <User className="w-3 h-3 text-blue-400" />
          <span className="text-xs text-gray-400">New faculty requires HOD approval</span>
        </div>
      )}
      {activeRole === "STUDENT" && (
        <div className="flex items-center justify-center gap-1.5 mb-3">
          <GraduationCap className="w-3 h-3 text-green-400" />
          <span className="text-xs text-gray-400">New student requires HOD approval</span>
        </div>
      )}

      {/* Help text */}
      <p className="text-center text-xs text-gray-400">
        Need help?{" "}
        <a
          href="mailto:admin@dpms.edu"
          className="text-primary-500 hover:text-primary-600 hover:underline font-medium transition-colors"
        >
          Contact
        </a>{" "}
        your system administrator
      </p>
    </div>
  );
}
