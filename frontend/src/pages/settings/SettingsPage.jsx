import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { motion } from "framer-motion";
import {
  Bell,
  LogOut,
  User,
  Shield,
  CheckCircle2,
  Smartphone,
  Lock,
  Sparkles,
  Mail,
  Building2,
  Fingerprint,
  BadgeCheck,
  ArrowUpRight,
  TriangleAlert,
  RotateCcw,
  Leaf,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { Avatar } from "../../components/ui/Avatar";
import api from "../../api/axios";
import {
  DeveloperStudioCard,
  CodeBracketsIcon,
} from "../../components/settings/DeveloperStudioCard";
import {
  SETTINGS_ROLE_META,
  BotanicalSwitch,
  BotanicalPassBackdrop,
} from "../../components/settings/SettingsPrimitives";

function SectionTitle({ eyebrow, title, subtitle, icon: Icon }) {
  return (
    <div className="flex items-start gap-3.5 px-6 pt-6 pb-4 border-b border-[#EAF1E2]">
      {Icon && (
        <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#34B84A] via-[#248D37] to-[#116420] flex items-center justify-center shadow-[0_6px_16px_-4px_rgba(36,141,55,0.4)] shrink-0">
          <Icon className="w-4.5 h-4.5 text-white" strokeWidth={2.2} />
        </div>
      )}
      <div className="min-w-0">
        {eyebrow && (
          <div className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#248D37]">
            {eyebrow}
          </div>
        )}
        <h2 className="text-[16px] font-extrabold text-[#142318] tracking-[-0.02em] leading-snug">
          {title}
        </h2>
        {subtitle && (
          <p className="text-xs text-[#5E7264] mt-0.5">{subtitle}</p>
        )}
      </div>
    </div>
  );
}

function PassStatCell({ icon: Icon, label, value, mono = false }) {
  return (
    <div className="rounded-2xl bg-white/[0.08] border border-white/[0.12] px-3.5 py-3 backdrop-blur-xs hover:bg-white/[0.13] transition-colors">
      <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-[#B7DFBF]/80">
        <Icon className="w-3 h-3 text-[#7CF093] shrink-0" strokeWidth={2.3} />
        <span className="truncate">{label}</span>
      </div>
      <div
        className={`text-[13px] font-bold text-white mt-1 truncate ${
          mono ? "font-mono tracking-tight" : ""
        }`}
      >
        {value}
      </div>
    </div>
  );
}

export default function SettingsPage() {
  const { user, logout, isDeveloper } = useAuth();
  const [name, setName] = useState(user?.name || "");
  const [pushEnabled, setPushEnabled] = useState(user?.push_enabled !== false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [confirmingLogout, setConfirmingLogout] = useState(false);

  const updatePushMutation = useMutation({
    mutationFn: (enabled) => api.patch("/settings/push-notifications", { enabled }),
  });

  const updateProfileMutation = useMutation({
    mutationFn: (data) => api.patch("/settings/profile", data),
    onSuccess: () => {
      setSaveSuccess(true);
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

  const togglePush = (nextVal) => {
    setPushEnabled(nextVal);
    updatePushMutation.mutate(nextVal);
  };

  const roleMeta = SETTINGS_ROLE_META[user?.role] || SETTINGS_ROLE_META.FACULTY;
  const RoleIcon = roleMeta.Icon;
  const trimmedName = name.trim();
  const dirty = Boolean(trimmedName && trimmedName !== user?.name);
  const previewName = trimmedName || user?.name || "Member";

  return (
    <div className="max-w-5xl mx-auto pt-2 pb-16 space-y-6 animate-fade-in">
      {/* ── Editorial Atelier Header ── */}
      <motion.header
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-1"
      >
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#E8F4DC] border border-[#CFE4BA] text-[10.5px] font-extrabold uppercase tracking-[0.16em] text-[#1A6B28] mb-2">
            <Leaf className="w-3 h-3" />
            Account Studio
          </div>
          <h1 className="text-3xl font-black text-[#122017] tracking-[-0.035em] leading-none">
            Settings &amp; Identity
          </h1>
          <p className="text-sm text-[#586C5E] mt-2">
            Personalize your Hive profile, alert delivery, and workspace session.
          </p>
        </div>

        {/* Live Session Status Chips (Developer Symbol appears ONLY inside Settings) */}
        <div className="flex items-center gap-2 flex-wrap">
          <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-[#DCE8CE] shadow-xs text-xs font-bold text-[#1E3324]">
            <span className="w-2 h-2 rounded-full bg-[#248D37]" />
            <span>{roleMeta.shortLabel} Session</span>
          </span>
          {isDeveloper && (
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#0A2914] border border-[#4AE468]/45 shadow-xs text-xs font-extrabold text-[#7CF093]">
              <CodeBracketsIcon className="w-3.5 h-3.5" />
              <span>Developer Mode</span>
            </span>
          )}
        </div>
      </motion.header>

      {/* ── Asymmetric 2-Column Bento Studio ── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: Sticky Hive Botanical Credential Pass */}
        <motion.aside
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.04, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-5 lg:sticky lg:top-6 space-y-4"
        >
          <div
            className="relative overflow-hidden rounded-[28px] p-6 sm:p-7 border border-[#2C6B3D]/40"
            style={{
              background: roleMeta.heroGradient,
              boxShadow: `0 22px 48px -18px rgba(7, 34, 16, 0.45), 0 0 36px -12px ${roleMeta.accentGlow}`,
            }}
          >
            <BotanicalPassBackdrop />

            {/* Top Pass Crest */}
            <div className="relative z-10 flex items-center justify-between gap-2 mb-6">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#5AE876]" />
                <span className="text-[10.5px] font-extrabold uppercase tracking-[0.16em] text-[#C8EED0]/90">
                  Hive Credential Pass
                </span>
              </div>
              <span
                className={`inline-flex items-center gap-1 text-[10.5px] font-bold px-2.5 py-1 rounded-full border ${roleMeta.pillBg}`}
              >
                <RoleIcon className="w-3 h-3" />
                {user?.role}
              </span>
            </div>

            {/* Avatar & Live Identity Preview */}
            <div className="relative z-10 flex items-center gap-4">
              <div className="relative shrink-0">
                <div className="w-20 h-20 rounded-[22px] ring-2 ring-white/25 shadow-xl overflow-hidden bg-white/10">
                  <Avatar
                    src={user?.profile_picture}
                    name={previewName}
                    size="xl"
                    className="w-full h-full"
                  />
                </div>
                <span
                  className="absolute -bottom-1.5 -right-1.5 w-7 h-7 bg-white rounded-xl flex items-center justify-center shadow-lg"
                  title="Verified Google Workspace account"
                >
                  <BadgeCheck className="w-4.5 h-4.5 text-[#248D37]" />
                </span>
              </div>

              <div className="min-w-0 flex-1 text-white">
                <div className="flex items-center gap-2">
                  <h2 className="text-xl font-black tracking-tight leading-tight truncate">
                    {previewName}
                  </h2>
                  {dirty && (
                    <span className="shrink-0 text-[9.5px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#4AE468]/20 text-[#97F7AA] border border-[#4AE468]/40">
                      Preview
                    </span>
                  )}
                </div>
                <p className="text-xs text-white/70 mt-1 truncate flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 shrink-0 text-[#8AE89D]" />
                  <span className="truncate">{user?.email}</span>
                </p>

                {isDeveloper && (
                  <div className="mt-2.5 inline-flex items-center gap-1.5 text-[10.5px] font-extrabold text-[#8BF59B] bg-black/30 px-2.5 py-1 rounded-full border border-[#4AE468]/40">
                    <CodeBracketsIcon className="w-3 h-3" />
                    <span>Developer · HOD Base</span>
                  </div>
                )}
              </div>
            </div>

            {/* 2x2 Credential Telemetry Grid */}
            <div className="relative z-10 grid grid-cols-2 gap-2.5 mt-6">
              <PassStatCell
                icon={Fingerprint}
                label="Account ID"
                value={`#${user?.id ?? "—"}`}
                mono
              />
              <PassStatCell
                icon={Building2}
                label="Department"
                value={user?.department || "Computer Science"}
              />
              <PassStatCell
                icon={Bell}
                label="Push Alerts"
                value={pushEnabled ? "Live & Active" : "Muted"}
              />
              <PassStatCell
                icon={Shield}
                label="Access Tier"
                value={isDeveloper ? "Developer Mode" : roleMeta.shortLabel}
              />
            </div>

            {/* Bottom Security Footer */}
            <div className="relative z-10 mt-5 pt-4 border-t border-white/[0.12] flex items-center justify-between gap-2 text-[11px] text-[#BEE6C6]/80">
              <span className="flex items-center gap-1.5 truncate">
                <Lock className="w-3 h-3 text-[#7CF093] shrink-0" />
                Google Workspace Verified
              </span>
              <span className="font-mono text-[10px] text-white/55 shrink-0">
                HIVE v1.0.0
              </span>
            </div>
          </div>
        </motion.aside>

        {/* RIGHT COLUMN: Control Studio */}
        <div className="lg:col-span-7 space-y-5">
          {/* 1. Embedded Developer Mode Studio (ONLY shown in Settings for developers) */}
          {isDeveloper && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
            >
              <DeveloperStudioCard />
            </motion.div>
          )}

          {/* 2. Profile Information */}
          <motion.section
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="botanical-dash-card overflow-hidden"
          >
            <SectionTitle
              eyebrow="Identity"
              title="Profile Information"
              subtitle="Changes preview live on your credential pass"
              icon={User}
            />

            <div className="p-6 space-y-5">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label
                    htmlFor="settings-display-name"
                    className="text-[11px] font-extrabold text-[#5B6E60] uppercase tracking-[0.12em]"
                  >
                    Display Name
                  </label>
                  {dirty && (
                    <button
                      type="button"
                      onClick={() => setName(user?.name || "")}
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-[#248D37] hover:text-[#145B21] transition-colors cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" />
                      Reset
                    </button>
                  )}
                </div>

                <div className="relative">
                  <input
                    id="settings-display-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && dirty && !updateProfileMutation.isPending) {
                        handleSaveProfile();
                      }
                    }}
                    placeholder="Enter your display name"
                    className="w-full px-4 py-3.5 text-sm font-semibold rounded-2xl border border-[#D4E2C5] bg-[#F8FBF4] text-[#142318] placeholder-[#8A9D8F] focus:outline-none focus:bg-white focus:ring-4 focus:ring-[#248D37]/12 focus:border-[#248D37] transition-all"
                  />
                  {dirty && (
                    <span className="absolute right-3.5 top-1/2 -translate-y-1/2 inline-flex items-center gap-1.5 text-[10.5px] font-bold text-[#1D742C] bg-[#E5F4D8] px-2.5 py-1 rounded-full">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#248D37] animate-pulse" />
                      Unsaved
                    </span>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-extrabold text-[#5B6E60] uppercase tracking-[0.12em] mb-2">
                  Email Address
                </label>
                <div className="flex items-center gap-3 px-4 py-3.5 rounded-2xl bg-[#F4F8EE] border border-[#E0EAD4]">
                  <Lock className="w-4 h-4 text-[#6A7F70] shrink-0" />
                  <span className="text-sm font-medium text-[#3B4F40] truncate">
                    {user?.email}
                  </span>
                  <span className="ml-auto shrink-0 text-[10px] font-extrabold text-[#5A6F60] uppercase bg-white border border-[#DCE8CE] px-2.5 py-1 rounded-full tracking-wider">
                    Read-only
                  </span>
                </div>
              </div>

              <div className="pt-1">
                {saveSuccess ? (
                  <div className="flex items-center gap-2.5 px-5 py-3.5 rounded-2xl bg-[#E8F6E0] border border-[#BFE2AC] text-[#176424] text-sm font-bold">
                    <CheckCircle2 className="w-4.5 h-4.5 shrink-0" />
                    Profile saved — refreshing your session...
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={handleSaveProfile}
                    disabled={updateProfileMutation.isPending || !dirty}
                    className="botanical-emerald-btn group w-full py-3.5 rounded-2xl text-sm font-extrabold disabled:opacity-40 disabled:cursor-not-allowed disabled:transform-none disabled:shadow-none flex items-center justify-center gap-2 cursor-pointer"
                  >
                    {updateProfileMutation.isPending ? (
                      <>
                        <span className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                        Saving Changes...
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4 transition-transform group-hover:rotate-12" />
                        Save Profile Changes
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>
          </motion.section>

          {/* 3. Preferences & Notifications */}
          <motion.section
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
            className="botanical-dash-card overflow-hidden"
          >
            <SectionTitle
              eyebrow="Preferences"
              title="Notifications & Reachability"
              subtitle="Control how Hive alerts you across updates and project activity"
              icon={Bell}
            />

            <div className="p-6">
              <div className="flex items-center justify-between gap-4 p-4 rounded-2xl bg-[#F7FAF3] border border-[#E2ECD7]">
                <div className="flex items-center gap-3.5 min-w-0">
                  <div
                    className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 border transition-colors ${
                      pushEnabled
                        ? "bg-[#E6F4DC] border-[#C5E0B2] text-[#1B6B28]"
                        : "bg-white border-[#DCE6D3] text-[#7D8F82]"
                    }`}
                  >
                    <Smartphone className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-extrabold text-[#16261B]">
                        Push Notifications
                      </span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          pushEnabled
                            ? "bg-[#DCF2CE] text-[#166222]"
                            : "bg-[#EAEFE4] text-[#66776A]"
                        }`}
                      >
                        {pushEnabled ? "Active" : "Paused"}
                      </span>
                    </div>
                    <p className="text-xs text-[#5E7264] mt-0.5">
                      Receive real-time announcements, mentions, and workflow updates
                    </p>
                  </div>
                </div>

                <BotanicalSwitch
                  checked={pushEnabled}
                  onChange={togglePush}
                  loading={updatePushMutation.isPending}
                  ariaLabel="Toggle push notifications"
                />
              </div>
            </div>
          </motion.section>

          {/* 4. Session & Danger Zone */}
          <motion.section
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="relative overflow-hidden rounded-[24px] bg-gradient-to-br from-rose-50/75 via-white to-[#FAFDF7] border border-rose-200/80 shadow-[0_8px_24px_-12px_rgba(185,28,28,0.12)]"
          >
            <div className="flex items-center gap-3.5 px-6 pt-6 pb-2">
              <div className="w-10 h-10 rounded-2xl flex items-center justify-center bg-rose-100 text-rose-600 shrink-0">
                <TriangleAlert className="w-4.5 h-4.5" strokeWidth={2.4} />
              </div>
              <div>
                <div className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-rose-500">
                  Session
                </div>
                <h2 className="text-[16px] font-extrabold text-rose-800 tracking-[-0.02em]">
                  Sign Out of Account
                </h2>
              </div>
            </div>

            <div className="p-6 pt-3">
              <p className="text-sm text-[#5E6E63] mb-5">
                Once you sign out, you&apos;ll need to authenticate again with your Google Workspace account to access Hive.
              </p>

              {confirmingLogout ? (
                <div className="flex items-center gap-3 flex-wrap">
                  <span className="text-sm font-bold text-rose-700">
                    Confirm sign out?
                  </span>
                  <button
                    type="button"
                    onClick={logout}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-extrabold shadow-lg shadow-rose-600/25 transition-all cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    Yes, sign me out
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmingLogout(false)}
                    className="px-4 py-2.5 rounded-xl text-[#4E6153] hover:bg-[#EDF3E6] text-sm font-bold transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmingLogout(true)}
                  className="group inline-flex items-center gap-2.5 px-5 py-3 rounded-2xl bg-white hover:bg-rose-50 text-rose-600 text-sm font-extrabold border border-rose-200 hover:border-rose-300 shadow-xs transition-all cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  Sign out of Account
                  <ArrowUpRight className="w-3.5 h-3.5 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
                </button>
              )}
            </div>
          </motion.section>
        </div>
      </div>
    </div>
  );
}
