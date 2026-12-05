import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { listClasses, toggleStudentRegistration, assignIncharge } from "../../../api/classes";
import { listFaculty } from "../../../api/faculty";
import { listForumMembers, listEligibleStudents, assignForumMember, removeForumMember } from "../../../api/forum";
import { useAuth } from "../../../context/AuthContext";
import { Spinner } from "../../../components/ui/Spinner";
import { Avatar } from "../../../components/ui/Avatar";
import { Switch } from "../../../components/ui/Switch";
import { SearchPicker } from "../../../components/shared/SearchPicker";
import MobileCard from "../../components/MobileCard";
import MobileSearchBar from "../../components/MobileSearchBar";
import MobileSectionHeader from "../../components/MobileSectionHeader";
import MobileEmptyState from "../../components/MobileEmptyState";
import BottomSheet from "../../layout/BottomSheet";
import { useNavigate, Navigate } from "react-router-dom";
import {
  Users, ShieldCheck, BookOpen,
  ChevronRight, Crown, UserCog, Plus,
  Trash2, Search, List, LayoutGrid, Lock,
} from "lucide-react";
import { useState, useMemo } from "react";

const CLASS_META = {
  UG_1A: { label: "UG 1A", short: "1A", level: "UG", year: 1 },
  UG_1B: { label: "UG 1B", short: "1B", level: "UG", year: 1 },
  UG_2A: { label: "UG 2A", short: "2A", level: "UG", year: 2 },
  UG_2B: { label: "UG 2B", short: "2B", level: "UG", year: 2 },
  UG_3A: { label: "UG 3A", short: "3A", level: "UG", year: 3 },
  UG_3B: { label: "UG 3B", short: "3B", level: "UG", year: 3 },
  PG_1A: { label: "PG 1A", short: "PG1A", level: "PG", year: 1 },
  PG_2A: { label: "PG 2A", short: "PG2A", level: "PG", year: 2 },
};

const FORUM_ROLE_COLORS = {
  President: "bg-orange-100 text-orange-700",
  "Vice President": "bg-amber-100 text-amber-700",
  Secretary: "bg-emerald-100 text-emerald-700",
  "Joint Secretary": "bg-teal-100 text-teal-700",
  Treasurer: "bg-rose-100 text-rose-700",
  Member: "bg-slate-100 text-slate-600",
};

export default function MobileClassesPage() {
  const { user } = useAuth();
  const isHOD = user?.role === "HOD";
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const [search, setSearch] = useState("");
  const [viewMode, setViewMode] = useState("list"); // Default to Ledger view like Faculty

  const [inchargeSheet, setInchargeSheet] = useState(null);
  const [selectedFacultyId, setSelectedFacultyId] = useState(null);
  const [membersSheetOpen, setMembersSheetOpen] = useState(false);
  const [memberSearch, setMemberSearch] = useState("");
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pendingStudent, setPendingStudent] = useState(null);
  const [rolePreset, setRolePreset] = useState("President");
  const [customRole, setCustomRole] = useState("");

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
      setInchargeSheet(null);
      setSelectedFacultyId(null);
      queryClient.invalidateQueries({ queryKey: ["classes"] });
      queryClient.invalidateQueries({ queryKey: ["faculty"] });
    },
  });

  const removeMutation = useMutation({
    mutationFn: removeForumMember,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["forum-members"] }),
  });

  const assignMutation = useMutation({
    mutationFn: ({ studentId, role }) => assignForumMember(studentId, role),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["forum-members"] });
      setPendingStudent(null);
      setRolePreset("President");
      setCustomRole("");
    },
  });

  const memberList = forumMembers || [];
  const filteredMembers = useMemo(() => {
    if (!memberSearch.trim()) return memberList;
    const q = memberSearch.toLowerCase();
    return memberList.filter(
      (m) =>
        m.name?.toLowerCase().includes(q) ||
        m.role?.toLowerCase().includes(q) ||
        m.class_name?.toLowerCase().includes(q)
    );
  }, [memberList, memberSearch]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Spinner />
      </div>
    );
  }

  let classes = raw?.classes || [];
  const regOpen = raw?.student_registration_open || false;
  const facultyList = facultyData || [];
  const eligibleFaculty = facultyList.filter((f) => !f.class_incharge_of);

  if (user?.role === "STUDENT") {
    const studentClassName =
      user?.student_profile?.class_name || classes.find((c) => c.can_view_details)?.class_name;
    if (studentClassName) {
      return <Navigate to={`/classes/${studentClassName}`} replace />;
    }
    classes = classes.filter((c) => c.can_view_details);
  }

  const filteredClasses = classes.filter((c) => {
    if (!search.trim()) return true;
    const q = search.trim().toLowerCase();
    const meta = CLASS_META[c.class_name] || {
      label: c.class_name.replace("_", " "),
      level: c.class_name.startsWith("PG") ? "PG" : "UG",
      year: 1,
    };
    const levelLabel = meta.level === "UG" ? "undergraduate" : "postgraduate";
    return (
      meta.label.toLowerCase().includes(q) ||
      c.class_name.toLowerCase().includes(q) ||
      levelLabel.includes(q) ||
      `year ${meta.year}`.includes(q) ||
      (c.incharge?.name || "").toLowerCase().includes(q)
    );
  });

  const ugList = filteredClasses.filter((c) => c.class_name.startsWith("UG"));
  const pgList = filteredClasses.filter((c) => c.class_name.startsWith("PG"));

  return (
    <div className="mobile-fade-in pb-6 space-y-3.5">
      {/* Compact Header + Ledger / Cards Toggle (matches Faculty mobile) */}
      <div className="flex items-center justify-between gap-2 px-0.5">
        <div className="flex items-center gap-2 min-w-0">
          <h1 className="text-[20px] font-extrabold text-[#17241B] tracking-tight leading-tight">
            Classrooms
          </h1>
          <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-[#FCEEE8] text-[#D85A30] border border-[#F8DCD0]/70">
            {classes.length}
          </span>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-xl bg-[#EAF1E2] border border-[#D5E3C7] shrink-0">
          <button
            type="button"
            onClick={() => setViewMode("list")}
            className={`mobile-tappable inline-flex items-center gap-1 px-2.5 h-7 rounded-lg text-[11px] font-bold transition-all ${
              viewMode === "list"
                ? "bg-white text-[#155C23] shadow-sm"
                : "text-[#5B6B5E]"
            }`}
          >
            <List className="w-3.5 h-3.5" />
            Ledger
          </button>
          <button
            type="button"
            onClick={() => setViewMode("grid")}
            className={`mobile-tappable inline-flex items-center gap-1 px-2.5 h-7 rounded-lg text-[11px] font-bold transition-all ${
              viewMode === "grid"
                ? "bg-white text-[#155C23] shadow-sm"
                : "text-[#5B6B5E]"
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            Cards
          </button>
        </div>
      </div>

      {/* Forum & HOD Registration Strip */}
      <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-2xl bg-white border border-[#DCE8CE] shadow-[0_4px_14px_-8px_rgba(20,48,26,0.1)]">
        <button
          type="button"
          onClick={() => setMembersSheetOpen(true)}
          className="mobile-tappable inline-flex items-center gap-1.5 text-xs font-bold text-[#17241B]"
        >
          <Users className="w-4 h-4 text-[#F05A2B] shrink-0" />
          <span>Forum</span>
          {isHOD && (
            <span
              onClick={(e) => {
                e.stopPropagation();
                setPickerOpen(true);
              }}
              className="w-5 h-5 rounded-full bg-gradient-to-r from-[#FF8365] to-[#F05A2B] text-white flex items-center justify-center ml-0.5 shadow-sm"
              title="Appoint Forum Member"
            >
              <Plus className="w-3 h-3" />
            </span>
          )}
        </button>

        {isHOD ? (
          <div className="flex items-center gap-2 shrink-0">
            <span className="text-[11px] font-bold text-[#4A5A4E]">New Student</span>
            <Switch
              checked={regOpen}
              onChange={() => toggleRegMutation.mutate()}
              loading={toggleRegMutation.isPending}
              size="sm"
            />
          </div>
        ) : (
          <span className="text-[11px] font-mono font-bold text-[#647769]">
            {memberList.length} Members
          </span>
        )}
      </div>

      {/* Search Bar */}
      <MobileSearchBar
        value={search}
        onChange={setSearch}
        placeholder="Search classrooms or incharge..."
      />

      {/* Empty State */}
      {filteredClasses.length === 0 ? (
        <MobileEmptyState
          icon={BookOpen}
          title="No classrooms found"
          description={search ? "Try a different search term." : "No classrooms available."}
        />
      ) : viewMode === "list" ? (
        /* ── Ledger View (Default — matches Faculty Ledger) ── */
        <div className="space-y-3.5">
          {[
            { title: "Undergraduate", items: ugList },
            { title: "Postgraduate", items: pgList },
          ]
            .filter((group) => group.items.length > 0)
            .map((group) => (
              <div
                key={group.title}
                className="bg-white rounded-2xl border border-[#DCE8CE] shadow-[0_4px_16px_-10px_rgba(20,48,26,0.08)] overflow-hidden"
              >
                {/* Ledger Group Header */}
                <div className="flex items-center justify-between px-3.5 py-2 bg-[#F8FBF4] border-b border-[#E7EFE0]">
                  <span className="text-[10px] font-extrabold text-[#5B6B5E] uppercase tracking-wider">
                    {group.title}
                  </span>
                  <span className="font-mono text-[10px] font-bold text-[#7A8C7D]">
                    {group.items.length} {group.items.length === 1 ? "CLASS" : "CLASSES"}
                  </span>
                </div>

                {/* Ledger Rows */}
                <div className="divide-y divide-[#EEF4E7]">
                  {group.items.map((c) => {
                    const meta = CLASS_META[c.class_name] || {
                      label: c.class_name.replace("_", " "),
                      short: c.class_name,
                      level: c.class_name.startsWith("PG") ? "PG" : "UG",
                      year: 1,
                    };
                    const hasIncharge = !!c.incharge;
                    const studentCount = c.student_count ?? 0;

                    return (
                      <div
                        key={c.class_name}
                        onClick={() =>
                          c.can_view_details && navigate(`/classes/${c.class_name}`)
                        }
                        className={`mobile-tappable p-3.5 flex items-center gap-3 transition-colors ${
                          c.can_view_details ? "cursor-pointer active:bg-[#F8FBF4]" : "opacity-75"
                        }`}
                      >
                        {/* Left Code Badge (matches Pass ID / monogram look) */}
                        <div className="w-11 h-11 rounded-xl bg-[#17241B] text-white flex flex-col items-center justify-center shrink-0 shadow-sm">
                          <span className="text-[8.5px] font-extrabold tracking-widest text-[#9AC29F] uppercase leading-none">
                            {meta.level}
                          </span>
                          <span className="font-mono text-xs font-black leading-tight mt-0.5">
                            {meta.short.replace("PG", "")}
                          </span>
                        </div>

                        {/* Middle Info */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <h3 className="text-sm font-extrabold text-[#17241B] truncate">
                              {meta.label}
                            </h3>
                            <span className="px-1.5 py-[1px] rounded text-[9.5px] font-mono font-bold bg-[#F4F7F0] border border-[#DCE8CE] text-[#223B29]">
                              Year {meta.year}
                            </span>
                            <span className="inline-flex items-center gap-1 px-1.5 py-[1px] rounded text-[9.5px] font-bold bg-[#FFF5F2] text-[#D85A30] border border-[#F8DCD0]/70">
                              <Users className="w-2.5 h-2.5" />
                              {studentCount} {studentCount === 1 ? "Student" : "Students"}
                            </span>
                          </div>

                          {/* Class Incharge row */}
                          <div className="mt-1.5 flex items-center gap-1.5 flex-wrap">
                            <button
                              type="button"
                              onClick={(e) => {
                                if (!isHOD) return;
                                e.stopPropagation();
                                setInchargeSheet(c.class_name);
                              }}
                              className={`inline-flex items-center gap-1 px-2 py-[2px] rounded-md text-[10px] font-bold border ${
                                hasIncharge
                                  ? "bg-[#ECF7EE] text-[#145A21] border-[#B9DFC2]"
                                  : "bg-[#F7F9F5] text-[#647769] border-[#DCE8CE] italic"
                              } ${isHOD ? "mobile-tappable active:scale-95" : ""}`}
                            >
                              <ShieldCheck className="w-3 h-3 shrink-0" />
                              <span className="truncate max-w-[170px]">
                                {hasIncharge ? c.incharge.name : "No Incharge"}
                              </span>
                              {isHOD && (
                                <span className="text-[9px] font-extrabold uppercase text-[#F05A2B] ml-0.5 not-italic">
                                  · {hasIncharge ? "Edit" : "Assign"}
                                </span>
                              )}
                            </button>
                          </div>
                        </div>

                        {/* Right Chevron / Lock */}
                        <div className="shrink-0">
                          {c.can_view_details ? (
                            <ChevronRight className="w-4 h-4 text-[#7A8C7D]" />
                          ) : (
                            <Lock className="w-3.5 h-3.5 text-[#9AA99C]" />
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
        </div>
      ) : (
        /* ── Cards View (Optional toggle) ── */
        <div className="space-y-4">
          {ugList.length > 0 && (
            <div>
              <MobileSectionHeader title="Undergraduate" count={ugList.length} />
              <div className="space-y-2.5 mt-2">
                {ugList.map((c) => (
                  <ClassCard
                    key={c.class_name}
                    c={c}
                    meta={CLASS_META[c.class_name]}
                    isHOD={isHOD}
                    onAssignIncharge={() => setInchargeSheet(c.class_name)}
                    onNavigate={() => c.can_view_details && navigate(`/classes/${c.class_name}`)}
                  />
                ))}
              </div>
            </div>
          )}

          {pgList.length > 0 && (
            <div>
              <MobileSectionHeader title="Postgraduate" count={pgList.length} />
              <div className="space-y-2.5 mt-2">
                {pgList.map((c) => (
                  <ClassCard
                    key={c.class_name}
                    c={c}
                    meta={CLASS_META[c.class_name]}
                    isHOD={isHOD}
                    onAssignIncharge={() => setInchargeSheet(c.class_name)}
                    onNavigate={() => c.can_view_details && navigate(`/classes/${c.class_name}`)}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Assign Incharge Bottom Sheet */}
      <BottomSheet
        open={!!inchargeSheet}
        onClose={() => {
          setInchargeSheet(null);
          setSelectedFacultyId(null);
        }}
        title=""
      >
        {inchargeSheet && (
          <div className="space-y-4">
            <div className="flex items-center gap-3.5 pb-4 border-b border-gray-100">
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center shadow-lg shadow-orange-500/25 shrink-0">
                <Crown className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="text-base font-black text-gray-900 leading-tight">
                  Assign Class Incharge
                </h3>
                <p className="text-xs text-gray-400 font-medium mt-0.5">
                  {CLASS_META[inchargeSheet]?.label || inchargeSheet} class
                </p>
              </div>
            </div>

            <p className="text-xs text-gray-500">
              Select a faculty member to manage and oversee{" "}
              <span className="font-bold text-gray-700">
                {CLASS_META[inchargeSheet]?.label || inchargeSheet}
              </span>
            </p>

            <div className="space-y-2 max-h-[48vh] overflow-y-auto mobile-hide-scrollbar">
              {eligibleFaculty.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-10 text-center">
                  <div className="w-14 h-14 rounded-2xl bg-gray-100 flex items-center justify-center mb-3">
                    <UserCog className="w-6 h-6 text-gray-400" />
                  </div>
                  <p className="text-sm font-bold text-gray-600">No eligible faculty</p>
                  <p className="text-xs text-gray-400 mt-1">
                    All faculty are already assigned as incharge.
                  </p>
                </div>
              ) : (
                eligibleFaculty.map((f) => {
                  const isSelected = selectedFacultyId === f.id;
                  return (
                    <button
                      key={f.id}
                      onClick={() => setSelectedFacultyId(f.id)}
                      className={`mobile-tappable w-full flex items-center gap-3.5 p-3.5 rounded-2xl border-2 text-left transition-all active:scale-[0.98] ${
                        isSelected
                          ? "border-orange-500 bg-orange-50 shadow-sm shadow-orange-500/10"
                          : "border-gray-100 bg-white hover:border-orange-200"
                      }`}
                    >
                      <Avatar
                        src={f.profile_picture}
                        name={f.name}
                        size="sm"
                        className={`w-10 h-10 shrink-0 ring-2 transition-all ${
                          isSelected ? "ring-orange-500/40" : "ring-transparent"
                        }`}
                      />
                      <div className="flex-1 min-w-0">
                        <p
                          className={`text-sm font-extrabold truncate transition-colors ${
                            isSelected ? "text-orange-600" : "text-gray-900"
                          }`}
                        >
                          {f.name}
                        </p>
                        <p className="text-[11px] text-gray-400 truncate mt-0.5">
                          {f.designation}
                        </p>
                      </div>
                      <div
                        className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-all ${
                          isSelected
                            ? "border-orange-500 bg-orange-500 scale-110"
                            : "border-gray-300"
                        }`}
                      >
                        {isSelected && <span className="w-2 h-2 bg-white rounded-full" />}
                      </div>
                    </button>
                  );
                })
              )}
            </div>

            {eligibleFaculty.length > 0 && (
              <div className="flex gap-3 pt-2 border-t border-gray-100">
                <button
                  onClick={() => {
                    setInchargeSheet(null);
                    setSelectedFacultyId(null);
                  }}
                  className="mobile-tappable flex-1 py-3 rounded-2xl border-2 border-gray-200 text-sm font-bold text-gray-600 bg-white"
                >
                  Cancel
                </button>
                <button
                  onClick={() =>
                    assignInchargeMutation.mutate({
                      className: inchargeSheet,
                      facultyId: selectedFacultyId,
                    })
                  }
                  disabled={!selectedFacultyId || assignInchargeMutation.isPending}
                  className="mobile-tappable flex-1 py-3 rounded-2xl bg-gradient-to-r from-orange-400 to-orange-600 text-white text-sm font-black shadow-lg shadow-orange-500/25 disabled:opacity-40 active:scale-[0.98] transition-all"
                >
                  {assignInchargeMutation.isPending ? "Assigning..." : "Confirm"}
                </button>
              </div>
            )}
          </div>
        )}
      </BottomSheet>

      {/* Forum Members Bottom Sheet */}
      <BottomSheet
        open={membersSheetOpen}
        onClose={() => setMembersSheetOpen(false)}
        title="Forum Members"
      >
        <div className="relative mb-3">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            value={memberSearch}
            onChange={(e) => setMemberSearch(e.target.value)}
            placeholder="Search members..."
            className="w-full pl-9 pr-3 py-2 text-sm rounded-xl border border-gray-200 bg-gray-50 text-gray-900 focus:outline-none"
          />
        </div>
        <div className="space-y-2 max-h-[50vh] overflow-y-auto">
          {filteredMembers.length === 0 ? (
            <p className="text-xs text-gray-400 text-center py-6">No forum members found.</p>
          ) : (
            filteredMembers.map((m) => (
              <div key={m.id} className="flex items-center gap-3 p-2.5 rounded-xl bg-gray-50">
                <Avatar src={m.profile_picture} name={m.name} size="sm" className="w-8 h-8 shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-gray-900 truncate">{m.name}</p>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <span
                      className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full ${
                        FORUM_ROLE_COLORS[m.role] || FORUM_ROLE_COLORS.Member
                      }`}
                    >
                      {m.role}
                    </span>
                    {m.class_name && (
                      <span className="text-[9px] font-semibold text-gray-500">
                        {m.class_name.replace("_", " ")}
                      </span>
                    )}
                  </div>
                </div>
                {isHOD && (
                  <button
                    onClick={() => removeMutation.mutate(m.id)}
                    className="mobile-tappable p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      </BottomSheet>

      {/* Student Picker for Forum Assignment */}
      <SearchPicker
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        title="Add Forum Member"
        queryKey="eligible-students"
        fetchFn={(q) => listEligibleStudents(q).then((r) => r.data.students)}
        onPick={(student) => {
          setPendingStudent(student);
          setPickerOpen(false);
        }}
        placeholder="Search students by name, email, roll…"
        emptyText="No eligible students found."
      />

      {/* Role selection for pending student */}
      <BottomSheet
        open={!!pendingStudent}
        onClose={() => setPendingStudent(null)}
        title="Assign Role"
      >
        {pendingStudent && (
          <div className="space-y-3">
            <p className="text-xs text-gray-500">
              Assign a role to <span className="font-bold">{pendingStudent.name}</span>
            </p>
            <div className="grid grid-cols-2 gap-2">
              {[
                "President",
                "Vice President",
                "Secretary",
                "Joint Secretary",
                "Treasurer",
                "Executive Member",
                "Custom",
              ].map((role) => (
                <button
                  key={role}
                  onClick={() => {
                    setRolePreset(role);
                    if (role !== "Custom") setCustomRole("");
                  }}
                  className={`mobile-tappable px-3 py-2 rounded-xl text-xs font-bold border transition-all ${
                    rolePreset === role
                      ? "bg-[#F05A2B] text-white border-[#F05A2B]"
                      : "bg-white text-gray-600 border-gray-200"
                  }`}
                >
                  {role}
                </button>
              ))}
            </div>
            {rolePreset === "Custom" && (
              <input
                type="text"
                placeholder="Enter custom role..."
                value={customRole}
                onChange={(e) => setCustomRole(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-xl border border-gray-200 bg-white text-gray-900 focus:outline-none"
              />
            )}
            <button
              onClick={() => {
                const finalRole = rolePreset === "Custom" ? customRole.trim() : rolePreset;
                if (!finalRole) return;
                assignMutation.mutate({ studentId: pendingStudent.id, role: finalRole });
              }}
              disabled={assignMutation.isPending || (rolePreset === "Custom" && !customRole.trim())}
              className="mobile-tappable w-full py-3 rounded-2xl bg-gradient-to-r from-[#FF8365] to-[#F05A2B] text-white text-sm font-bold disabled:opacity-50"
            >
              {assignMutation.isPending ? "Assigning..." : "Confirm"}
            </button>
          </div>
        )}
      </BottomSheet>
    </div>
  );
}

function ClassCard({ c, meta, isHOD, onAssignIncharge, onNavigate }) {
  const hasIncharge = !!c.incharge;
  const activeMeta = meta || {
    label: c.class_name,
    level: c.class_name.startsWith("PG") ? "PG" : "UG",
    year: 1,
  };

  return (
    <MobileCard onClick={c.can_view_details ? onNavigate : undefined}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#FF8365] to-[#F05A2B] flex items-center justify-center text-white font-bold text-sm shrink-0 shadow-md shadow-orange-500/20">
            {activeMeta.level}
          </div>
          <div className="min-w-0">
            <h3 className="text-sm font-bold text-gray-900 truncate">{activeMeta.label}</h3>
            <p className="text-[11px] text-gray-400">
              {activeMeta.level === "UG" ? "Undergraduate" : "Postgraduate"} · Year {activeMeta.year}
            </p>
          </div>
        </div>
        {c.can_view_details && <ChevronRight className="w-4 h-4 text-gray-400 shrink-0" />}
      </div>

      {/* Incharge */}
      <div
        onClick={(e) => {
          if (isHOD) {
            e.preventDefault();
            e.stopPropagation();
            onAssignIncharge();
          }
        }}
        className={`flex items-center gap-3 mt-3 p-2.5 rounded-xl bg-gray-50 border border-gray-100 ${
          isHOD ? "cursor-pointer active:bg-gray-100" : ""
        }`}
      >
        {hasIncharge ? (
          <Avatar
            src={c.incharge.profile_picture}
            name={c.incharge.name}
            size="sm"
            className="w-8 h-8 ring-2 ring-primary/20 shrink-0"
          />
        ) : (
          <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-400 shrink-0">
            <ShieldCheck className="w-4 h-4" />
          </div>
        )}
        <div className="min-w-0 flex-1">
          <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider block">
            Class Incharge
          </span>
          <span
            className={`text-sm font-semibold truncate block ${
              hasIncharge ? "text-gray-800" : "text-gray-400 italic"
            }`}
          >
            {hasIncharge ? c.incharge.name : "Not Assigned"}
          </span>
        </div>
        {isHOD && <ChevronRight className="w-3.5 h-3.5 text-gray-300 shrink-0" />}
      </div>

      {/* Stats */}
      <div className="flex gap-3 mt-3">
        <div className="flex items-center gap-2 flex-1 p-2 rounded-xl bg-gray-50 border border-gray-100">
          <Users className="w-4 h-4 text-primary shrink-0" />
          <div>
            <span className="text-sm font-bold text-gray-800 block leading-none">
              {c.student_count ?? 0}
            </span>
            <span className="text-[9px] font-semibold text-gray-400 uppercase block mt-0.5">
              Students
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-1 p-2 rounded-xl bg-gray-50 border border-gray-100">
          <BookOpen className="w-4 h-4 text-primary shrink-0" />
          <div>
            <span className="text-sm font-bold text-gray-800 block leading-none">
              Year {activeMeta.year}
            </span>
            <span className="text-[9px] font-semibold text-gray-400 uppercase block mt-0.5">
              Level
            </span>
          </div>
        </div>
      </div>
    </MobileCard>
  );
}
