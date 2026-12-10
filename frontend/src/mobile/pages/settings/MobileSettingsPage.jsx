import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import {
  Bell,
  LogOut,
  User,
  Shield,
  ChevronRight,
  CheckCircle2,
  Lock,
  Smartphone,
  Save,
  BadgeCheck,
  Building2,
  Fingerprint,
  Leaf,
  Pencil,
} from "lucide-react";
import { useAuth } from "../../../context/AuthContext";
import { ConfirmDialog } from "../../../components/ui/ConfirmDialog";
import api from "../../../api/axios";
import {
  DeveloperStudioCard,
  CodeBracketsIcon,
} from "../../../components/settings/DeveloperStudioCard";
import {
  SETTINGS_ROLE_META,
  BotanicalSwitch,
  BotanicalPassBackdrop,
} from "../../../components/settings/SettingsPrimitives";

function MobileSettingsSection({ eyebrow, children }) {
  return (
    <section className="space-y-2">
      {eyebrow && (
        <p className="text-[10.5px] font-extrabold text-[#556B5B] uppercase tracking-[0.15em] px-1">
          {eyebrow}
        </p>
      )}
      <div className="rounded-[22px] bg-[#FAFDF7] border border-[#DCE8CE] shadow-[0_6px_20px_-10px_rgba(20,48,26,0.09)] overflow-hidden divide-y divide-[#EAF1E2]">
        {children}
      </div>
    </section>
  );
}

function MobileSettingsRow({
  icon: Icon,
  title,
  subtitle,
  trailing,
  onClick,
  danger = false,
}) {
  const Comp = onClick ? "button" : "div";
  return (
    <Comp
      type={onClick ? "button" : undefined}
      onClick={onClick}
      className={`mobile-tappable w-full flex items-center gap-3 px-4 py-3.5 min-h-[54px] transition-colors ${
        onClick ? "cursor-pointer active:bg-[#EFF6E7]" : ""
      } ${danger ? "text-rose-600" : ""}`}
    >
      {Icon && (
        <div
          className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border ${
            danger
              ? "bg-rose-50 border-rose-100 text-rose-500"
              : "bg-[#EFF6E7] border-[#DCE8CE] text-[#1F702C]"
          }`}
        >
          <Icon className="w-4 h-4" />
        </div>
      )}
      <div className="flex-1 min-w-0 text-left">
        <p
          className={`text-[13.5px] font-bold truncate ${
            danger ? "text-rose-600" : "text-[#15241A]"
          }`}
        >
          {title}
        </p>
        {subtitle && (
          <p className="text-[11px] text-[#637668] mt-0.5 truncate">
            {subtitle}
          </p>
        )}
      </div>
      {trailing && <div className="shrink-0">{trailing}</div>}
      {onClick && !trailing && (
        <ChevronRight
          className={`w-4 h-4 shrink-0 ${
            danger ? "text-rose-300" : "text-[#8DA092]"
          }`}
        />
      )}
    </Comp>
  );
}

export default function MobileSettingsPage() {
  const { user, logout, isDeveloper } = useAuth();
  const [name, setName] = useState(user?.name || "");
  const [pushEnabled, setPushEnabled] = useState(user?.push_enabled !== false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [editingName, setEditingName] = useState(false);
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);

  const roleMeta = SETTINGS_ROLE_META[user?.role] || SETTINGS_ROLE_META.HOD;
  const RoleIcon = roleMeta.Icon;

  const updatePushMutation = useMutation({
    mutationFn: (enabled) => api.patch("/settings/push-notifications", { enabled }),
  });

  const updateProfileMutation = useMutation({
    mutationFn: (data) => api.patch("/settings/profile", data),
    onSuccess: () => {
      setSaveSuccess(true);
      setEditingName(false);
      setTimeout(() => {
        setSaveSuccess(false);
        window.location.reload();
      }, 1500);
    },
  });

  const handleSaveProfile = () => {
    if (name.trim() && name.trim() !== user?.name) {
      updateProfileMutation.mutate({ name: name.trim() });
    }
  };

  const togglePush = (val) => {
    setPushEnabled(val);
    updatePushMutation.mutate(val);
  };

  const trimmedName = name.trim();
  const dirty = Boolean(trimmedName && trimmedName !== user?.name);
  const previewName = trimmedName || user?.name || "Member";

  return (
    <div className="mobile-fade-in pb-8 space-y-5">
      {/* ── Editorial Mini Header ── */}
      <div className="flex items-center justify-between gap-2 px-0.5">
        <div>
          <div className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#248D37]">
            <Leaf className="w-3 h-3" />
            Account Studio
          </div>
          <h1 className="text-[22px] font-black text-[#122017] tracking-[-0.03em] leading-tight">
            Settings
          </h1>
        </div>

        {isDeveloper && (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#0A2914] border border-[#4AE468]/45 text-[10.5px] font-extrabold text-[#7CF093] shrink-0">
            <CodeBracketsIcon className="w-3 h-3" />
            <span>Developer Mode</span>
          </span>
        )}
      </div>

      {/* ── Mobile Hive Botanical Credential Pass ── */}
      <div
        className="rounded-[24px] p-5 relative overflow-hidden border border-[#2C6B3D]/40"
        style={{
          background: roleMeta.heroGradient,
          boxShadow: `0 16px 36px -16px rgba(7, 34, 16, 0.48), 0 0 28px -12px ${roleMeta.accentGlow}`,
        }}
      >
        <BotanicalPassBackdrop />

        {/* Crest Row */}
        <div className="relative z-10 flex items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#5AE876]" />
            <span className="text-[9.5px] font-extrabold uppercase tracking-[0.16em] text-[#C8EED0]/90">
              Hive Credential Pass
            </span>
          </div>
          <span
            className={`inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${roleMeta.pillBg}`}
          >
            <RoleIcon className="w-2.5 h-2.5" />
            {roleMeta.shortLabel}
          </span>
        </div>

        {/* Avatar & Name */}
        <div className="relative z-10 flex items-center gap-3.5">
          <div className="relative shrink-0">
            <div className="w-16 h-16 rounded-2xl ring-2 ring-white/25 shadow-xl overflow-hidden bg-white/10">
              {user?.profile_picture ? (
                <img
                  src={user.profile_picture}
                  alt={previewName}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-xl font-black text-white bg-white/15">
                  {previewName.charAt(0).toUpperCase()}
                </div>
              )}
            </div>
            <span className="absolute -bottom-1 -right-1 w-5.5 h-5.5 bg-white rounded-lg flex items-center justify-center shadow-md">
              <BadgeCheck className="w-3.5 h-3.5 text-[#248D37]" />
            </span>
          </div>

          <div className="text-white min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <h2 className="text-[17px] font-black leading-tight truncate">
                {previewName}
              </h2>
              {editingName && dirty && (
                <span className="shrink-0 text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded-full bg-[#4AE468]/20 text-[#97F7AA] border border-[#4AE468]/40">
                  Preview
                </span>
              )}
            </div>
            <p className="text-[11.5px] text-white/70 mt-0.5 truncate">
              {user?.email}
            </p>
            {isDeveloper && (
              <span className="inline-flex items-center gap-1 mt-1.5 text-[10px] font-extrabold text-[#8BF59B] bg-black/30 px-2 py-0.5 rounded-full border border-[#4AE468]/40">
                <CodeBracketsIcon className="w-2.5 h-2.5" />
                Developer · HOD Base
              </span>
            )}
          </div>
        </div>

        {/* 3-Column Mini Telemetry Strip */}
        <div className="relative z-10 grid grid-cols-3 gap-2 mt-4 pt-3.5 border-t border-white/[0.12]">
          <div className="rounded-xl bg-white/[0.08] border border-white/[0.1] px-2.5 py-2">
            <div className="flex items-center gap-1 text-[9px] font-bold uppercase tracking-wider text-[#B7DFBF]/75">
              <Fingerprint className="w-2.5 h-2.5 text-[#7CF093]" />
              <span>ID</span>
            </div>
            <p className="text-xs font-bold font-mono text-white mt-0.5 truncate">
              #{user?.id ?? "—"}
            </p>
          </div>
          <div className="rounded-xl bg-white/[0.08] border border-white/[0.1] px-2.5 py-2">
            <div className="flex items-center gap-1 text-[9px] font-bold uppercase tracking-wider text-[#B7DFBF]/75">
              <Building2 className="w-2.5 h-2.5 text-[#7CF093]" />
              <span>Dept</span>
            </div>
            <p className="text-xs font-bold text-white mt-0.5 truncate">
              {user?.department || "CS"}
            </p>
          </div>
          <div className="rounded-xl bg-white/[0.08] border border-white/[0.1] px-2.5 py-2">
            <div className="flex items-center gap-1 text-[9px] font-bold uppercase tracking-wider text-[#B7DFBF]/75">
              <Bell className="w-2.5 h-2.5 text-[#7CF093]" />
              <span>Alerts</span>
            </div>
            <p className="text-xs font-bold text-white mt-0.5 truncate">
              {pushEnabled ? "Active" : "Muted"}
            </p>
          </div>
        </div>
      </div>

      {/* ── Embedded Developer Mode Studio (Mobile Settings ONLY) ── */}
      {isDeveloper && <DeveloperStudioCard compact />}

      {/* ── Profile Section ── */}
      <MobileSettingsSection eyebrow="Identity & Profile">
        <AnimatePresence mode="wait" initial={false}>
          {editingName ? (
            <motion.div
              key="edit-name"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="p-4 space-y-3 bg-[#F6FAF1]"
            >
              <label className="block text-[10px] font-extrabold text-[#4E6454] uppercase tracking-[0.14em]">
                Display Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm font-semibold rounded-xl border border-[#C8DBB5] bg-white text-[#142318] focus:outline-none focus:ring-3 focus:ring-[#248D37]/15 focus:border-[#248D37]"
                placeholder="Enter your name"
                autoFocus
              />
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setEditingName(false);
                    setName(user?.name || "");
                  }}
                  className="mobile-tappable flex-1 py-2.5 rounded-xl bg-white border border-[#DCE8CE] text-xs font-bold text-[#495D4F]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSaveProfile}
                  disabled={updateProfileMutation.isPending || !dirty}
                  className="mobile-tappable botanical-emerald-btn flex-1 py-2.5 rounded-xl text-xs font-extrabold disabled:opacity-45 flex items-center justify-center gap-1.5"
                >
                  {updateProfileMutation.isPending ? (
                    <span className="w-3.5 h-3.5 rounded-full border-2 border-white border-t-transparent animate-spin" />
                  ) : (
                    <Save className="w-3.5 h-3.5" />
                  )}
                  Save Name
                </button>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="view-name"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <MobileSettingsRow
                icon={User}
                title={user?.name || "—"}
                subtitle="Tap to edit display name"
                onClick={() => setEditingName(true)}
                trailing={
                  <span className="inline-flex items-center gap-1 text-[10.5px] font-bold text-[#1E722C] bg-[#E8F4DC] px-2.5 py-1 rounded-full">
                    <Pencil className="w-3 h-3" />
                    Edit
                  </span>
                }
              />
            </motion.div>
          )}
        </AnimatePresence>

        {saveSuccess && (
          <div className="flex items-center gap-2 px-4 py-3 bg-[#E8F6E0] text-[#176424] text-xs font-bold">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            Profile saved! Refreshing session...
          </div>
        )}

        <MobileSettingsRow
          icon={Lock}
          title={user?.email || "—"}
          subtitle="Google Workspace email (read-only)"
          trailing={
            <span className="text-[9.5px] font-extrabold text-[#5A6F60] uppercase bg-[#EFF5E9] border border-[#DCE8CE] px-2 py-0.5 rounded-full">
              Locked
            </span>
          }
        />
      </MobileSettingsSection>

      {/* ── Preferences ── */}
      <MobileSettingsSection eyebrow="Preferences">
        <MobileSettingsRow
          icon={Smartphone}
          title="Push Notifications"
          subtitle={
            pushEnabled
              ? "Real-time alerts enabled on this device"
              : "Device alerts currently muted"
          }
          trailing={
            <BotanicalSwitch
              checked={pushEnabled}
              onChange={togglePush}
              loading={updatePushMutation.isPending}
              ariaLabel="Toggle push notifications"
            />
          }
        />
      </MobileSettingsSection>

      {/* ── Workspace Summary ── */}
      <MobileSettingsSection eyebrow="Workspace">
        <MobileSettingsRow
          icon={Shield}
          title="Access Tier"
          trailing={
            <span className="text-xs font-bold text-[#1B3021]">
              {isDeveloper ? "Developer (HOD Base)" : roleMeta.shortLabel}
            </span>
          }
        />
        <MobileSettingsRow
          icon={Building2}
          title="Department"
          trailing={
            <span className="text-xs font-bold text-[#1B3021] truncate max-w-[160px] block">
              {user?.department || "Computer Science"}
            </span>
          }
        />
      </MobileSettingsSection>

      {/* ── Danger Zone ── */}
      <MobileSettingsSection eyebrow="Session">
        <MobileSettingsRow
          icon={LogOut}
          title="Sign Out"
          subtitle="Log out of your Hive account"
          danger
          onClick={() => setLogoutConfirmOpen(true)}
        />
      </MobileSettingsSection>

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
    </div>
  );
}
