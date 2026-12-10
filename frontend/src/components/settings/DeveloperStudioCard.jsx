import { useState, useId } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Crown,
  Users,
  GraduationCap,
  ShieldCheck,
  BookOpen,
  Sparkles,
  Check,
  KeyRound,
  SlidersHorizontal,
  ChevronDown,
  ArrowUpRight,
  Loader2,
  Terminal,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import {
  DEV_ROLES,
  DEV_CLASSES,
  DEV_FORUM_ROLES,
  HOME_ROUTE_BY_ROLE,
} from "../../utils/devRoleNav";

export const DEV_ROLE_META = {
  HOD: {
    Icon: Crown,
    label: "HOD",
    fullLabel: "Administrator (HOD)",
    hint: "Full department control & analytics",
  },
  FACULTY: {
    Icon: Users,
    label: "Faculty",
    fullLabel: "Faculty Member",
    hint: "Teaching, mentorship & class incharge view",
  },
  STUDENT: {
    Icon: GraduationCap,
    label: "Student",
    fullLabel: "Student",
    hint: "Classroom, projects & student workspace",
  },
};

export function CodeBracketsIcon({ className = "w-3.5 h-3.5" }) {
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
 * Embedded Developer Mode Studio rendered exclusively inside Settings (Desktop & Mobile).
 * Provides 3-role switching, sandbox class simulation, role-specific flags, and API Key access.
 */
export function DeveloperStudioCard({ compact = false, className = "" }) {
  const { user, isDeveloper, devContext, switchRole, switchingRole } = useAuth();
  const navigate = useNavigate();
  const instanceId = useId();

  const [pendingRole, setPendingRole] = useState(null);
  const [sandboxOpen, setSandboxOpen] = useState(!compact);

  if (!isDeveloper) return null;

  const activeRole = user?.role || devContext?.active_role || "HOD";
  const displayRole = pendingRole || activeRole;
  const devClass = devContext?.dev_class || "UG_3A";
  const isIncharge = devContext?.is_incharge ?? true;
  const isCoordinator = devContext?.is_coordinator ?? true;
  const forumRole = devContext?.forum_role || "None";

  const activeMeta = DEV_ROLE_META[displayRole] || DEV_ROLE_META.HOD;
  const homeRoute = HOME_ROUTE_BY_ROLE[activeRole] || "/dashboard";

  const handleRoleSelect = async (nextRole) => {
    if (switchingRole || nextRole === activeRole) return;
    setPendingRole(nextRole);
    try {
      await switchRole(nextRole);
    } catch {
      // Handled by axios interceptor toast
    } finally {
      setPendingRole(null);
    }
  };

  const handleContextUpdate = async (overrides) => {
    if (switchingRole) return;
    try {
      await switchRole(activeRole, overrides);
    } catch {
      // Handled by axios interceptor toast
    }
  };

  return (
    <section
      aria-label="Developer Mode Studio"
      className={`rounded-[24px] overflow-hidden border border-[#2B6E3C]/35 bg-[#FAFDF7] shadow-[0_14px_34px_-16px_rgba(7,34,16,0.28)] ${className}`}
    >
      {/* ── Dark Forest Emerald Header + 3-Role Morphing Switcher ── */}
      <div
        className={`relative overflow-hidden ${compact ? "p-4" : "p-5 sm:p-6"}`}
        style={{
          background:
            "linear-gradient(135deg, #072210 0%, #0F3B1D 52%, #154C27 100%)",
        }}
      >
        {/* Subtle Botanical Corner Leaf + Dot Mesh */}
        <div className="pointer-events-none absolute inset-0 opacity-[0.1] [background-image:radial-gradient(circle_at_1px_1px,#9EF7AF_1px,transparent_0)] [background-size:18px_18px]" />
        <svg
          viewBox="0 0 140 70"
          className="pointer-events-none select-none absolute right-0 top-0 h-20 w-36 opacity-25"
          aria-hidden="true"
        >
          <path
            d="M140,4 C105,12 76,34 60,64 C96,56 124,38 140,4 Z"
            fill="#41B55B"
          />
        </svg>

        {/* Shimmer sweep while syncing */}
        {switchingRole && (
          <motion.div
            aria-hidden="true"
            initial={{ x: "-100%" }}
            animate={{ x: "180%" }}
            transition={{ duration: 0.9, repeat: Infinity, ease: "easeInOut" }}
            className="pointer-events-none absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-[#7CF093]/20 to-transparent"
          />
        )}

        {/* Top Bar: Developer Symbol + HOD Base Pill + Quick Open View */}
        <div className="relative z-10 flex items-center justify-between gap-2 flex-wrap mb-3.5">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-white/[0.1] border border-[#4AE468]/35 flex items-center justify-center text-[#7CF093] shrink-0">
              <CodeBracketsIcon className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#4AE468] animate-pulse shrink-0" />
                <span className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-white/95 truncate">
                  Developer Mode
                </span>
              </div>
              <p className="text-[11px] text-[#B8DFC0]/80 truncate">
                Switch active role &amp; sandbox context
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/[0.1] border border-white/[0.16] text-[10.5px] font-bold text-[#BDF2C7]">
              <ShieldCheck className="w-3 h-3" />
              HOD Base
            </span>
            <button
              type="button"
              onClick={() => navigate(homeRoute)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#43D458]/20 hover:bg-[#43D458]/30 border border-[#7CF093]/40 text-[10.5px] font-bold text-[#E6FFE9] transition-colors cursor-pointer"
              title={`Open ${activeMeta.label} workspace`}
            >
              <span>Open {activeMeta.label}</span>
              <ArrowUpRight className="w-3 h-3" />
            </button>
          </div>
        </div>

        {/* 3-Role Sliding Pill Track */}
        <div
          role="tablist"
          aria-label="Switch active developer role"
          className="relative z-10 grid grid-cols-3 items-center p-1 rounded-full bg-[#F8FBF5] border border-white/85 shadow-[0_8px_22px_rgba(3,18,8,0.32),inset_0_1px_2px_rgba(14,48,22,0.12)]"
        >
          {DEV_ROLES.map((item) => {
            const Icon = DEV_ROLE_META[item.key].Icon;
            const isActive = displayRole === item.key;
            const isSyncingTarget = switchingRole && pendingRole === item.key;

            return (
              <button
                key={item.key}
                type="button"
                role="tab"
                aria-selected={isActive}
                disabled={switchingRole}
                onClick={() => handleRoleSelect(item.key)}
                className={`relative z-10 ${
                  compact ? "h-9" : "h-9 sm:h-10"
                } px-2.5 rounded-full flex items-center justify-center gap-1.5 text-[12.5px] transition-colors duration-200 cursor-pointer disabled:cursor-wait ${
                  isActive
                    ? "text-white font-bold"
                    : "text-[#16271C] hover:text-[#115E21] font-semibold"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId={`settings-dev-pill-${instanceId}`}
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
                        "0 0 18px rgba(67, 212, 88, 0.5), 0 2px 6px rgba(16, 110, 32, 0.4), inset 0 1px 1px rgba(255, 255, 255, 0.48)",
                    }}
                  />
                )}
                {isSyncingTarget ? (
                  <Loader2 className="relative z-10 w-3.5 h-3.5 animate-spin stroke-[2.4] text-white" />
                ) : (
                  <Icon
                    className={`relative z-10 w-3.5 h-3.5 shrink-0 stroke-[2.2] ${
                      isActive ? "text-white" : "text-[#294030]"
                    }`}
                  />
                )}
                <span className="relative z-10">{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Active Role Description Strip */}
        <div className="relative z-10 flex items-center justify-between gap-2 mt-2.5 px-1">
          <p className="text-[11px] font-medium text-[#BDF2C7] truncate">
            {activeMeta.hint}
            {displayRole !== "HOD" ? ` · ${devClass.replace("_", " ")}` : ""}
          </p>
          {switchingRole && (
            <span className="text-[10.5px] font-bold text-[#7CF093] shrink-0">
              Syncing…
            </span>
          )}
        </div>
      </div>

      {/* ── Sandbox Control Bar & Expandable Drawer ── */}
      <div className="px-4 py-2.5 bg-[#F2F7EC] border-b border-[#DCE8CE] flex items-center gap-2">
        <button
          type="button"
          onClick={() => setSandboxOpen((prev) => !prev)}
          aria-expanded={sandboxOpen}
          className={`flex-1 h-9 px-3 rounded-xl border text-xs font-bold flex items-center justify-between gap-2 transition-colors cursor-pointer ${
            sandboxOpen
              ? "bg-[#E5F3D8] border-[#B4D79E] text-[#145520]"
              : "bg-white border-[#DCE8CE] text-[#223628] hover:bg-[#EDF5E4]"
          }`}
        >
          <span className="flex items-center gap-2 truncate">
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#248D37] shrink-0" />
            <span className="truncate">
              Sandbox Context · {devClass.replace("_", " ")}
            </span>
          </span>
          <ChevronDown
            className={`w-4 h-4 text-[#58705F] shrink-0 transition-transform duration-200 ${
              sandboxOpen ? "rotate-180" : ""
            }`}
          />
        </button>

        <button
          type="button"
          onClick={() => navigate("/apiadmin")}
          className="h-9 px-3 rounded-xl bg-white hover:bg-[#E7F4DB] border border-[#DCE8CE] text-[#1D632B] text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
        >
          <KeyRound className="w-3.5 h-3.5" />
          <span>API Keys</span>
        </button>
      </div>

      {/* ── Sandbox Parameters Drawer ── */}
      <AnimatePresence initial={false}>
        {sandboxOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className={`${compact ? "p-4" : "p-5"} space-y-4 text-[#15241A]`}>
              {/* Sandbox Class Selector */}
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-extrabold uppercase tracking-[0.08em] text-[#465A4B] flex items-center gap-1.5">
                    <BookOpen className="w-3.5 h-3.5 text-[#248D37]" />
                    Sandbox Class
                  </span>
                  <span className="text-[10.5px] font-semibold text-[#6E8073]">
                    Student &amp; Incharge scope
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
                        className={`px-2 py-2 rounded-xl text-[11.5px] font-bold border transition-all cursor-pointer disabled:opacity-60 ${
                          selected
                            ? "bg-[#248D37] text-white border-[#196A29] shadow-[0_4px_10px_-3px_rgba(36,141,55,0.45)]"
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
              {activeRole !== "HOD" ? (
                <div className="pt-3.5 border-t border-[#E6EFE0] space-y-2.5">
                  <p className="text-[10.5px] font-extrabold uppercase tracking-[0.1em] text-[#647769] flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-[#248D37]" />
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
                      className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-[#F4F8EE] border border-[#DCE8CE] text-xs font-semibold text-[#15241A] hover:bg-[#EBF4E2] transition-colors cursor-pointer"
                    >
                      <span>Class Incharge ({devClass.replace("_", " ")})</span>
                      <span
                        className={`w-5 h-5 rounded-md flex items-center justify-center transition-colors ${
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
                      <label className="block text-[11px] font-bold text-[#465A4B] mb-1.5">
                        Forum Role
                      </label>
                      <select
                        value={forumRole}
                        disabled={switchingRole}
                        onChange={(e) =>
                          handleContextUpdate({ forum_role: e.target.value })
                        }
                        className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#DCE8CE] text-xs font-semibold text-[#15241A] focus:outline-none focus:ring-2 focus:ring-[#248D37]/25"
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
                    className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-[#F4F8EE] border border-[#DCE8CE] text-xs font-semibold text-[#15241A] hover:bg-[#EBF4E2] transition-colors cursor-pointer"
                  >
                    <span>Update Coordinator</span>
                    <span
                      className={`w-5 h-5 rounded-md flex items-center justify-center transition-colors ${
                        isCoordinator
                          ? "bg-[#248D37] text-white"
                          : "bg-white border border-[#CAD9BD] text-transparent"
                      }`}
                    >
                      <Check className="w-3.5 h-3.5" />
                    </span>
                  </button>
                </div>
              ) : (
                <div className="pt-3 border-t border-[#E6EFE0] flex items-center gap-2.5 text-xs text-[#4C6253]">
                  <Terminal className="w-4 h-4 text-[#248D37] shrink-0" />
                  <span>
                    Switch to <strong>Faculty</strong> or <strong>Student</strong> above to unlock class incharge, coordinator &amp; forum role simulation flags.
                  </span>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
