import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "react-router-dom";
import { usePageTransition } from "../../context/TransitionContext";
import { listClasses, toggleStudentRegistration, assignIncharge } from "../../api/classes";
import { listFaculty } from "../../api/faculty";
import { useAuth } from "../../context/AuthContext";
import { Spinner } from "../../components/ui/Spinner";
import { Avatar } from "../../components/ui/Avatar";
import { Switch } from "../../components/ui/Switch";
import { SearchPicker } from "../../components/shared/SearchPicker";
import { Modal } from "../../components/ui/Modal";
import {
  listForumMembers,
  listEligibleStudents,
  assignForumMember,
  removeForumMember,
  toggleForumCoordinator
} from "../../api/forum";
import {
  Users, Crown,
  X, BookOpen,
  LayoutGrid, List,
  Plus, Search, Trash2, AlertCircle, CheckCircle2, Lock
} from "lucide-react";
import { useState, useMemo, useEffect } from "react";
import { DesktopClassroomHallway } from "./components/ClassroomHallway";
import { AssignInchargeModal } from "./components/AssignInchargeModal";

// ─── Class display metadata & Theme Palettes (Terracotta Orange Theme) ───────
const CLASS_META = {
  UG_1A: { label:"UG 1A", short:"1A", level:"UG", year: 1, colorScheme:"orange", badgeBg:"bg-[#F05A2B]", ringColor:"#F05A2B", textAccent:"text-[#F05A2B]", inchargeBg:"bg-[#FFF5F2]", glowShadow:"shadow-[0_25px_60px_rgba(240,90,43,0.28)] border-orange-300"},
  UG_1B: { label:"UG 1B", short:"1B", level:"UG", year: 1, colorScheme:"orange", badgeBg:"bg-[#F05A2B]", ringColor:"#F05A2B", textAccent:"text-[#F05A2B]", inchargeBg:"bg-[#FFF5F2]", glowShadow:"shadow-[0_25px_60px_rgba(240,90,43,0.28)] border-orange-300"},
  UG_2A: { label:"UG 2A", short:"2A", level:"UG", year: 2, colorScheme:"terracotta", badgeBg:"bg-[#E04A1B]", ringColor:"#E04A1B", textAccent:"text-[#E04A1B]", inchargeBg:"bg-[#FFF5F2]", glowShadow:"shadow-[0_25px_60px_rgba(224,74,27,0.28)] border-orange-300"},
  UG_2B: { label:"UG 2B", short:"2B", level:"UG", year: 2, colorScheme:"terracotta", badgeBg:"bg-[#E04A1B]", ringColor:"#E04A1B", textAccent:"text-[#E04A1B]", inchargeBg:"bg-[#FFF5F2]", glowShadow:"shadow-[0_25px_60px_rgba(224,74,27,0.28)] border-orange-300"},
  UG_3A: { label:"UG 3A", short:"3A", level:"UG", year: 3, colorScheme:"coral", badgeBg:"bg-[#FF8365]", ringColor:"#FF8365", textAccent:"text-[#E04A1B]", inchargeBg:"bg-[#FFF5F2]", glowShadow:"shadow-[0_25px_60px_rgba(255,131,101,0.28)] border-orange-300"},
  UG_3B: { label:"UG 3B", short:"3B", level:"UG", year: 3, colorScheme:"coral", badgeBg:"bg-[#FF8365]", ringColor:"#FF8365", textAccent:"text-[#E04A1B]", inchargeBg:"bg-[#FFF5F2]", glowShadow:"shadow-[0_25px_60px_rgba(255,131,101,0.28)] border-orange-300"},
  PG_1A: { label:"PG 1A", short:"PG1A", level:"PG", year: 1, colorScheme:"rose", badgeBg:"bg-[#B83610]", ringColor:"#B83610", textAccent:"text-[#B83610]", inchargeBg:"bg-[#FFF5F2]", glowShadow:"shadow-[0_25px_60px_rgba(184,54,16,0.28)] border-orange-300"},
  PG_2A: { label:"PG 2A", short:"PG2A", level:"PG", year: 2, colorScheme:"rose", badgeBg:"bg-[#B83610]", ringColor:"#B83610", textAccent:"text-[#B83610]", inchargeBg:"bg-[#FFF5F2]", glowShadow:"shadow-[0_25px_60px_rgba(184,54,16,0.28)] border-orange-300"},
};

const FORUM_ROLE_META = {
  President: { color:"bg-orange-100 text-orange-700", dot:"bg-orange-500"},
"Vice President": { color:"bg-amber-100 text-amber-700", dot:"bg-amber-500"},
  Secretary: { color:"bg-emerald-100 text-emerald-700", dot:"bg-emerald-500"},
"Joint Secretary": { color:"bg-teal-100 text-teal-700", dot:"bg-teal-500"},
  Treasurer: { color:"bg-rose-100 text-rose-700", dot:"bg-rose-500"},
  Member: { color:"bg-slate-100 text-slate-650", dot:"bg-slate-400"},
};

// ─── Main Classes Page ────────────────────────────────────────────────────────
export default function ClassesPage() {
  const { user } = useAuth();
  const location = useLocation();
  const isHOD = user?.role === "HOD";
  const isStudent = user?.role === "STUDENT";
  const queryClient = useQueryClient();
  const { navigateWithTransition } = usePageTransition();

  const [inchargeModal, setInchargeModal] = useState(null);
  const [viewMode, setViewMode] = useState("grid"); // Default to Grid view on desktop
  const [restrictedMessage, setRestrictedMessage] = useState("");

  const [pickerOpen, setPickerOpen] = useState(false);
  const [pendingStudent, setPendingStudent] = useState(null);
  const [rolePreset, setRolePreset] = useState("President");
  const [customRole, setCustomRole] = useState("");
  const [showMembersModal, setShowMembersModal] = useState(false);
  const [memberSearchQuery, setMemberSearchQuery] = useState("");

  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const showSuccess = (msg) => { setSuccessMessage(msg); setTimeout(() => setSuccessMessage(""), 3500); };
  const showError = (msg) => { setErrorMessage(msg); setTimeout(() => setErrorMessage(""), 4000); };

  const { data: raw, isLoading } = useQuery({
    queryKey: ["classes"],
    queryFn: () => listClasses().then((r) => r.data),
  });

  const { data: facultyData } = useQuery({
    queryKey: ["faculty"],
    queryFn: () => listFaculty().then((r) => r.data.faculty),
    enabled: isHOD,
  });

  const { data: forumMembers } = useQuery({
    queryKey: ["forum-members"],
    queryFn: () => listForumMembers().then((r) => r.data.members),
  });

  const toggleRegMutation = useMutation({
    mutationFn: toggleStudentRegistration,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["classes"] }),
  });

  const assignInchargeMutation = useMutation({
    mutationFn: ({ className, facultyId }) => assignIncharge(className, facultyId),
    onSuccess: () => {
      setInchargeModal(null);
      queryClient.invalidateQueries({ queryKey: ["classes"] });
      queryClient.invalidateQueries({ queryKey: ["faculty"] });
    },
  });

  const removeMutation = useMutation({
    mutationFn: removeForumMember,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["forum-members"] });
      showSuccess("Member removed from Forum.");
    },
    onError: () => showError("Failed to remove member."),
  });

  const coordMutation = useMutation({
    mutationFn: toggleForumCoordinator,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["forum-members"] });
      showSuccess("Coordinator role updated.");
    },
    onError: () => showError("Failed to update coordinator role."),
  });

  const assignMutation = useMutation({
    mutationFn: ({ studentId, role }) => assignForumMember(studentId, role),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["forum-members"] });
      setPendingStudent(null);
      setRolePreset("President");
      setCustomRole("");
      showSuccess("Forum member assigned successfully.");
    },
    onError: (err) => showError(err.response?.data?.error || "Failed to assign member."),
  });

  const memberList = forumMembers || [];
  const filteredMembers = useMemo(() => {
    if (!memberSearchQuery.trim()) return memberList;
    const q = memberSearchQuery.toLowerCase();
    return memberList.filter(m =>
      m.name?.toLowerCase().includes(q) ||
      m.role?.toLowerCase().includes(q) ||
      m.class_name?.toLowerCase().includes(q)
    );
  }, [memberList, memberSearchQuery]);

  const studentRegisteredClass = user?.student?.class_name || user?.student_profile?.class_name || "";

  useEffect(() => {
    const restrictedTarget = location.state?.restrictedClass;
    if (restrictedTarget) {
      const targetLabel = CLASS_META[restrictedTarget]?.label || restrictedTarget.replace("_", " ");
      const ownLabel = studentRegisteredClass
        ? (CLASS_META[studentRegisteredClass]?.label || studentRegisteredClass.replace("_", " "))
        : "your registered class";
      setRestrictedMessage(
        isStudent
          ? `Access restricted: Only your selected classroom (${ownLabel}) can be opened. You cannot open ${targetLabel}.`
          : `Access restricted: You do not have access to open ${targetLabel}.`
      );
    }
  }, [location.state, isStudent, studentRegisteredClass]);

  if (isLoading) return <Spinner />;

  const classes = raw?.classes || [];
  const regOpen = raw?.student_registration_open || false;
  const facultyList = facultyData || [];
  const eligibleFaculty = facultyList.filter((f) => !f.class_incharge_of);

  const ownClassName =
    studentRegisteredClass || classes.find((c) => c.can_view_details)?.class_name || "";

  const handleRestrictedClassClick = (c, meta) => {
    const targetLabel = meta?.label || c.class_name?.replace("_", " ");
    if (isStudent) {
      const ownLabel = ownClassName
        ? (CLASS_META[ownClassName]?.label || ownClassName.replace("_", " "))
        : "your registered class";
      setRestrictedMessage(
        `Access restricted: Only your selected classroom (${ownLabel}) can be opened. You cannot open ${targetLabel}.`
      );
    } else {
      setRestrictedMessage(
        `Access restricted: You can only open classrooms assigned to you. You do not have access to ${targetLabel}.`
      );
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const ugList = classes.filter((c) => c.class_name.startsWith("UG"));
  const pgList = classes.filter((c) => c.class_name.startsWith("PG"));

  return (
    <div className="space-y-2.5 animate-fade-in pb-1">

      {restrictedMessage && (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 px-4 py-3 rounded-2xl bg-amber-50 border border-amber-200 text-amber-950 shadow-xs animate-fade-in"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-amber-100 border border-amber-200 flex items-center justify-center text-amber-700 shrink-0">
              <Lock className="w-4 h-4" />
            </div>
            <p className="text-xs sm:text-sm font-bold leading-snug">
              {restrictedMessage}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setRestrictedMessage("")}
            className="p-1.5 rounded-lg text-amber-700 hover:bg-amber-100 transition-colors shrink-0 cursor-pointer"
            aria-label="Dismiss message"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* ── Page Header ── */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <h1 className="text-[24px] sm:text-[26px] font-extrabold text-[#142619] tracking-tight leading-none">
            Classrooms
          </h1>
          <span className="hidden sm:inline-flex items-center px-3 py-1 rounded-full text-xs font-extrabold bg-[#FCEEE8] text-[#D85A30] border border-[#F8DCD0]/70">
            {classes.length} Classes Total
          </span>
        </div>

        {/* Right side actions */}
        <div className="flex items-center gap-2 sm:gap-2.5 flex-wrap justify-end">
          {/* Forum Members button */}
          <div className="flex items-center gap-1.5 bg-white px-3.5 h-9 rounded-full border border-[#E6ECE3] shadow-[0_2px_10px_rgba(20,40,25,0.04)] shrink-0">
            <button
              onClick={() => setShowMembersModal(true)}
              className="flex items-center gap-1.5 hover:opacity-85 transition-opacity text-xs font-bold text-[#1A2D1F] cursor-pointer"
              title="View Forum Members"
            >
              <Users className="w-3.5 h-3.5 text-[#F05A2B] shrink-0" />
              <span>Forum</span>
            </button>

            {/* "+" Button for HOD alone to appoint/manage forum members */}
            {isHOD && (
              <button
                onClick={() => setPickerOpen(true)}
                className="w-5 h-5 rounded-full bg-gradient-to-r from-[#FF8365] to-[#F05A2B] hover:brightness-110 text-white flex items-center justify-center transition-all active:scale-90 shadow-sm shrink-0 ml-0.5 cursor-pointer"
                title="Appoint Forum Member"
              >
                <Plus className="w-3 h-3" />
              </button>
            )}
          </div>

          {isHOD && (
            <div className="flex items-center gap-2.5 bg-white px-3.5 h-9 rounded-full border border-[#E6ECE3] shadow-[0_2px_10px_rgba(20,40,25,0.04)] shrink-0">
              <span className="text-xs font-bold text-[#314235]">New Student</span>
              <Switch
                checked={regOpen}
                onChange={() => toggleRegMutation.mutate()}
                loading={toggleRegMutation.isPending}
                size="sm"
              />
            </div>
          )}

          {/* Desktop View Switchers */}
          <div className="hidden md:flex items-center gap-1 p-1 rounded-full bg-white border border-[#E6ECE3] shadow-[0_2px_10px_rgba(20,40,25,0.04)] h-9 shrink-0">
            <button
              onClick={() => setViewMode("grid")}
              className={`p-1.5 rounded-full transition-all cursor-pointer ${
                viewMode === "grid"
                  ? "bg-[#FFF3EE] text-[#F05A2B]"
                  : "text-[#6D7C70] hover:text-[#142619]"
              }`}
              title="Hallway View"
            >
              <LayoutGrid className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setViewMode("list")}
              className={`p-1.5 rounded-full transition-all cursor-pointer ${
                viewMode === "list"
                  ? "bg-[#FFF3EE] text-[#F05A2B]"
                  : "text-[#6D7C70] hover:text-[#142619]"
              }`}
              title="List View"
            >
              <List className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* ─── DESKTOP HALLWAY DOORS VIEW OR LIST VIEW ─── */}
      <div className="block">
        {viewMode !== "list" ? (
          <DesktopClassroomHallway
            ugList={ugList}
            pgList={pgList}
            classMeta={CLASS_META}
            onNavigate={navigateWithTransition}
            onRestrictedClick={handleRestrictedClassClick}
          />
        ) : (
          /* List View */
          <div className="bg-white rounded-2xl border border-[#DCE8CE] shadow-[0_6px_20px_-10px_rgba(20,48,26,0.08)] overflow-hidden">
            <div className="hidden lg:grid grid-cols-[minmax(180px,1.5fr)_1fr_1.5fr_1fr_140px] gap-4 px-6 py-3 text-[10px] font-bold text-[#7A8C7D] uppercase tracking-wider border-b border-[#E7EFE0] bg-[#F8FBF4]">
              <span>Class Name</span>
              <span>Level</span>
              <span>Class Incharge</span>
              <span className="text-center">Students</span>
              <span className="text-right">Action</span>
            </div>
            <div className="divide-y divide-[#EEF4E7]">
              {classes.map((c) => {
                const meta = CLASS_META[c.class_name];
                const hasIncharge = !!c.incharge;
                return (
                  <div
                    key={c.class_name}
                    onClick={() =>
                      c.can_view_details
                        ? navigateWithTransition(`/classes/${c.class_name}`, meta?.label || c.class_name, BookOpen)
                        : handleRestrictedClassClick(c, meta)
                    }
                    className={`group grid grid-cols-1 lg:grid-cols-[minmax(180px,1.5fr)_1fr_1.5fr_1fr_140px] gap-4 items-center px-6 py-4 hover:bg-[#FAFDF7] transition-all ${
                      c.can_view_details ? "cursor-pointer" : "cursor-not-allowed opacity-80"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#FF8365] to-[#F05A2B] flex items-center justify-center text-white font-bold text-xs shrink-0 shadow-sm shadow-orange-500/20">
                        {meta?.short || c.class_name}
                      </div>
                      <div className="min-w-0">
                        <span className="text-sm font-bold text-[#17241B] group-hover:text-[#F05A2B] transition-colors block">
                          {meta?.label || c.class_name}
                        </span>
                        <span className="text-[11px] font-medium text-[#647769] lg:hidden">
                          {meta?.level === "UG" ? "Undergraduate" : "Postgraduate"} · Year {meta?.year || 1}
                        </span>
                      </div>
                    </div>

                    <span className="hidden lg:inline text-xs text-[#5B6B5E] font-medium">
                      {meta?.level === "UG" ? "Undergraduate" : "Postgraduate"} · Year {meta?.year || 1}
                    </span>

                    <div className="flex items-center gap-2">
                      {hasIncharge ? (
                        <>
                          <Avatar src={c.incharge.profile_picture} name={c.incharge.name} size="sm" className="w-6.5 h-6.5 ring-2 ring-[#F05A2B]/15 shrink-0" />
                          <span className="text-xs font-bold text-[#17241B] truncate">{c.incharge.name}</span>
                        </>
                      ) : (
                        <span className="text-xs text-[#8B9B8E] italic">Not Assigned</span>
                      )}
                    </div>

                    <span className="text-xs font-bold text-[#2B4232] lg:text-center">
                      {c.student_count ?? 0} {c.student_count === 1 ? "Student" : "Students"}
                    </span>

                    <div className="lg:text-right" onClick={(e) => e.stopPropagation()}>
                      {isHOD ? (
                        <button
                          onClick={() => setInchargeModal(c.class_name)}
                          className="text-xs font-bold text-[#F05A2B] hover:text-[#D84A1E] bg-[#FFF5F2] hover:bg-[#FFEBE4] px-3 py-1.5 rounded-lg border border-orange-200/70 transition-all active:scale-95 cursor-pointer"
                        >
                          {hasIncharge ? "Change Incharge" : "Assign Incharge"}
                        </button>
                      ) : c.can_view_details ? (
                        <button
                          type="button"
                          onClick={() => navigateWithTransition(`/classes/${c.class_name}`, meta?.label || c.class_name, BookOpen)}
                          className="text-xs font-bold text-[#196D29] hover:underline cursor-pointer"
                        >
                          Open →
                        </button>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#8B9B8E]">
                          <Lock className="w-3.5 h-3.5" />
                          Locked
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* ── Assign Incharge Modal ── */}
      <AssignInchargeModal
        className={inchargeModal}
        classLabel={CLASS_META[inchargeModal]?.label}
        currentIncharge={classes.find((c) => c.class_name === inchargeModal)?.incharge}
        eligibleFaculty={eligibleFaculty}
        onAssign={(payload) => assignInchargeMutation.mutate(payload)}
        onClose={() => setInchargeModal(null)}
        isPending={assignInchargeMutation.isPending}
      />

      {/* Toast Notifications */}
      {successMessage && (
        <div className="fixed top-5 right-5 z-[9999] flex items-center gap-3 px-5 py-3.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-2xl shadow-emerald-500/30 border border-emerald-400/20 animate-slide-in">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <p className="text-sm font-bold">{successMessage}</p>
        </div>
      )}
      {errorMessage && (
        <div className="fixed top-5 right-5 z-[9999] flex items-center gap-3 px-5 py-3.5 rounded-2xl bg-gradient-to-r from-red-500 to-rose-500 text-white shadow-2xl shadow-red-500/30 border border-red-400/20 animate-slide-in">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <p className="text-sm font-bold">{errorMessage}</p>
        </div>
      )}

      {/* ── Add Member Picker ── */}
      <SearchPicker
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        title="Add Forum Member"
        queryKey="eligible-students"
        fetchFn={(search) => listEligibleStudents(search).then(r => r.data.students)}
        onPick={(student) => { setPendingStudent(student); setPickerOpen(false); }}
        placeholder="Search students by name, email, roll…"
        emptyText="No eligible students found."
      />

      {/* ── Role Selection Modal ── */}
      {pendingStudent && (
        <Modal open={!!pendingStudent} onClose={() => setPendingStudent(null)} title="Assign Forum Role">
          <div className="space-y-4 pt-1">
            <div className="flex items-center gap-3 p-4 bg-gradient-to-r from-orange-50 to-orange-100/50 rounded-2xl border border-orange-100">
              <Avatar src={pendingStudent.profile_picture} name={pendingStudent.name} size="md" />
              <div className="min-w-0">
                <p className="text-sm font-bold text-gray-900 truncate">{pendingStudent.name}</p>
                <p className="text-xs text-gray-500 truncate mt-0.5">
                  {pendingStudent.class_name?.replace("_", " ")} · {pendingStudent.email}
                </p>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Select Preset Role</label>
              <select
                value={rolePreset}
                onChange={(e) => {
                  setRolePreset(e.target.value);
                  if (e.target.value !== "Custom") {
                    setCustomRole("");
                  }
                }}
                className="w-full p-2.5 rounded-xl border border-gray-250 bg-white text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-orange-500/25"
              >
                <option value="President">President</option>
                <option value="Vice President">Vice President</option>
                <option value="Secretary">Secretary</option>
                <option value="Joint Secretary">Joint Secretary</option>
                <option value="Media Secretary">Media Secretary</option>
                <option value="Technical Head">Technical Head</option>
                <option value="Technical Coordinator">Technical Coordinator</option>
                <option value="Cultural Secretary">Cultural Secretary</option>
                <option value="Sports Secretary">Sports Secretary</option>
                <option value="Treasurer">Treasurer</option>
                <option value="Executive Member">Executive Member</option>
                <option value="Discipline Coordinator">Discipline Coordinator</option>
                <option value="Placement Coordinator">Placement Coordinator</option>
                <option value="Custom">Custom Role...</option>
              </select>
            </div>

            {rolePreset === "Custom" && (
              <div className="animate-fade-in">
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Custom Designation</label>
                <input
                  type="text"
                  placeholder="e.g. Vice Secretary, Creative Head"
                  value={customRole}
                  onChange={(e) => setCustomRole(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-gray-200 bg-white text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-orange-500/25"
                />
              </div>
            )}

            <div className="flex gap-3 pt-1">
              <button
                type="button"
                onClick={() => setPendingStudent(null)}
                className="flex-1 py-2.5 rounded-xl border border-gray-250 text-sm font-semibold text-gray-650 hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  const finalRole = rolePreset === "Custom" ? customRole.trim() : rolePreset;
                  if (!finalRole) {
                    showError("Please enter a custom designation.");
                    return;
                  }
                  assignMutation.mutate({ studentId: pendingStudent.id, role: finalRole });
                }}
                disabled={assignMutation.isPending}
                className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-[#FF8365] to-[#F05A2B] hover:brightness-110 text-white text-sm font-bold transition-all shadow-md disabled:opacity-60"
              >
                {assignMutation.isPending ? "Adding…" : `Add as ${rolePreset === "Custom" && customRole ? customRole : rolePreset}`}
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* ── Members Directory Modal ── */}
      <Modal open={showMembersModal} onClose={() => setShowMembersModal(false)} title="Forum Directory" size="lg">
        <div className="space-y-5 pt-1">
          {/* Member Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search members by name, role or class..."
              value={memberSearchQuery}
              onChange={(e) => setMemberSearchQuery(e.target.value)}
              className="w-full pl-9 pr-9 py-2.5 text-xs rounded-xl border border-gray-250 bg-gray-55/50 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-500/25 transition-all"
            />
            {memberSearchQuery && (
              <button onClick={() => setMemberSearchQuery("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Members List (Fancy Grid) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[400px] overflow-y-auto pr-1">
            {filteredMembers.length === 0 ? (
              <div className="col-span-2 text-center py-10">
                <p className="text-xs text-gray-400 italic">No matching members found</p>
              </div>
            ) : (
              filteredMembers.map(m => {
                const isLeader = m.role?.toLowerCase() === "president" || m.role?.toLowerCase() === "vice president";
                const roleMeta = FORUM_ROLE_META[m.role] || { color:"bg-slate-100 text-slate-700", dot:"bg-slate-400"};
                return (
                  <div
                    key={m.id}
                    className={`relative flex items-center justify-between gap-3 p-4 rounded-2xl bg-gradient-to-r from-white to-gray-50/30 border border-gray-150 shadow-sm hover:shadow-md hover:border-orange-300 transition-all ${
                      isLeader ? "ring-2 ring-orange-500/20" : ""
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="relative">
                        <Avatar src={m.profile_picture} name={m.name} size="sm" className="ring-2 ring-orange-500/10 shrink-0" />
                        {isLeader && (
                          <div className="absolute -top-1.5 -left-1.5 bg-amber-500 text-white rounded-full p-0.5 shadow-sm">
                            <Crown className="w-2.5 h-2.5" />
                          </div>
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-gray-900 truncate leading-tight flex items-center gap-1.5">
                          {m.name}
                        </p>
                        <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                          <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded border border-current/10 ${roleMeta.color}`}>
                            {m.role}
                          </span>
                          <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-gray-100 text-gray-550">
                            {m.class_name?.replace("_", " ")}
                          </span>
                        </div>
                      </div>
                    </div>
                    {isHOD && (
                      <div className="flex items-center gap-1.5 shrink-0" onClick={e => e.stopPropagation()}>
                        <button
                          onClick={() => removeMutation.mutate(m.id)}
                          disabled={removeMutation.isPending}
                          className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                          title="Remove member"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      </Modal>
    </div>
  );
}
