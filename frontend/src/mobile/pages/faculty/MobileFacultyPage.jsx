import { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  listFaculty,
  updateFaculty,
  assignIncharge,
  deleteFaculty,
  getFacultyInvite,
  toggleFacultyInvite,
} from "../../../api/faculty";
import { useAuth } from "../../../context/AuthContext";
import { Spinner } from "../../../components/ui/Spinner";
import { Switch } from "../../../components/ui/Switch";
import { ConfirmDialog } from "../../../components/ui/ConfirmDialog";
import MobileSearchBar from "../../components/MobileSearchBar";
import MobileEmptyState from "../../components/MobileEmptyState";
import BottomSheet from "../../layout/BottomSheet";
import FacultyIdCard from "../../../components/faculty/FacultyIdCard";
import {
  CLASSES,
  DESIGNATION_OPTIONS,
  getDesignationMeta,
  getInitials,
  formatFacultyCode,
  formatClassCode,
  isCurrentUserFaculty,
  sortFacultyWithMeFirst,
} from "../../../components/faculty/facultyUtils";
import {
  Users,
  Mail,
  Trash2,
  ShieldCheck,
  Link2,
  CheckCheck,
  UserCheck,
  UserX,
  Pencil,
  Copy,
  Check,
  FolderKanban,
  BookOpen,
  LayoutGrid,
  List,
  MoreVertical,
} from "lucide-react";

export default function MobileFacultyPage() {
  const { user } = useAuth();
  const isHOD = user?.role === "HOD";
  const queryClient = useQueryClient();

  const [search, setSearch] = useState("");
  const [viewMode, setViewMode] = useState("list");
  const [inviteCopied, setInviteCopied] = useState(false);
  const [copiedField, setCopiedField] = useState(null);

  const [inspectPass, setInspectPass] = useState(null);
  const [actionSheet, setActionSheet] = useState(null);
  const [assignSheet, setAssignSheet] = useState(null);
  const [selectedClass, setSelectedClass] = useState("");
  const [editSheet, setEditSheet] = useState(null);
  const [editName, setEditName] = useState("");
  const [editDesignation, setEditDesignation] = useState("Professor");
  const [editClasses, setEditClasses] = useState([]);
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  const { data: facultyData, isLoading } = useQuery({
    queryKey: ["faculty"],
    queryFn: () => listFaculty().then((r) => r.data.faculty),
    staleTime: 0,
  });

  const { data: inviteData } = useQuery({
    queryKey: ["faculty-invite"],
    queryFn: () =>
      getFacultyInvite().then((r) => ({
        ...r.data,
        invite_link: `${window.location.origin}/invite/faculty/${r.data.token}`,
      })),
    enabled: isHOD,
  });

  const toggleInviteMutation = useMutation({
    mutationFn: toggleFacultyInvite,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["faculty-invite"] }),
  });

  const assignMutation = useMutation({
    mutationFn: ({ id, className }) => assignIncharge(id, className),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["faculty"] });
      setAssignSheet(null);
      setSelectedClass("");
      setInspectPass(null);
    },
  });

  const editMutation = useMutation({
    mutationFn: ({ id, payload }) => updateFaculty(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["faculty"] });
      setEditSheet(null);
      setInspectPass(null);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteFaculty,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["faculty"] });
      setDeleteConfirm(null);
      setActionSheet(null);
      setInspectPass(null);
    },
  });

  const facultyList = facultyData || [];

  const filtered = useMemo(() => {
    let list = sortFacultyWithMeFirst(facultyList, user);

    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter((f) => {
        const code = formatFacultyCode(f).toLowerCase();
        const inClasses = (f.classes_handling || []).some(
          (c) =>
            c.toLowerCase().includes(q) ||
            formatClassCode(c).toLowerCase().includes(q)
        );
        return (
          f.name?.toLowerCase().includes(q) ||
          f.email?.toLowerCase().includes(q) ||
          f.designation?.toLowerCase().includes(q) ||
          code.includes(q) ||
          inClasses ||
          (f.class_incharge_of || "").toLowerCase().includes(q)
        );
      });
    }

    return list;
  }, [facultyList, search, user]);

  const copyInviteLink = async () => {
    if (!inviteData?.invite_link) return;
    try {
      await navigator.clipboard.writeText(inviteData.invite_link);
      setInviteCopied(true);
      setTimeout(() => setInviteCopied(false), 2000);
    } catch {
      // Ignore clipboard failures
    }
  };

  const copyText = async (value, key) => {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(key);
      setTimeout(() => setCopiedField(null), 1600);
    } catch {
      // Ignore clipboard failures
    }
  };

  const openEditSheet = (fac) => {
    setEditSheet(fac);
    setEditName(fac.name || "");
    setEditDesignation(fac.designation || "Professor");
    setEditClasses(fac.classes_handling || []);
  };

  const handleEditSubmit = (e) => {
    e.preventDefault();
    if (!editSheet) return;
    editMutation.mutate({
      id: editSheet.id,
      payload: {
        name: editName,
        designation: editDesignation,
        classes_handling: editClasses,
      },
    });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Spinner />
      </div>
    );
  }

  return (
    <div className="mobile-fade-in pb-6 space-y-3.5">
      {/* Compact Header + Ledger / Cards Toggle */}
      <div className="flex items-center justify-between gap-2 px-0.5">
        <h1 className="text-[20px] font-extrabold text-[#17241B] tracking-tight leading-tight">
          Faculty
        </h1>
        <div className="flex items-center gap-1 p-1 rounded-xl bg-[#EAF1E2] border border-[#D5E3C7]">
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

      {/* HOD Registration Toggle + Quick Copy Link */}
      {isHOD && (
        <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-2xl bg-white border border-[#DCE8CE] shadow-[0_4px_14px_-8px_rgba(20,48,26,0.1)]">
          <div className="flex items-center gap-2 min-w-0">
            <Users className="w-4 h-4 text-[#F05A2B] shrink-0" />
            <span className="text-xs font-bold text-[#17241B] truncate">
              New Faculty Invite
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {inviteData?.is_active && (
              <button
                type="button"
                onClick={copyInviteLink}
                className="mobile-tappable inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#EEF6E7] border border-[#CFE2BF] text-[11px] font-bold text-[#155C23]"
              >
                {inviteCopied ? (
                  <>
                    <CheckCheck className="w-3 h-3 text-[#248D37]" />
                    Copied
                  </>
                ) : (
                  <>
                    <Link2 className="w-3 h-3" />
                    Link
                  </>
                )}
              </button>
            )}
            <Switch
              checked={inviteData?.is_active || false}
              onChange={() => toggleInviteMutation.mutate()}
              loading={toggleInviteMutation.isPending}
              size="sm"
            />
          </div>
        </div>
      )}

      {/* Search */}
      <MobileSearchBar
        value={search}
        onChange={setSearch}
        placeholder="Search faculty..."
      />

      {/* Faculty Ledger (Default) or ID Cards (Optional) */}
      {filtered.length === 0 ? (
        <MobileEmptyState
          icon={Users}
          title="No faculty found"
          description={
            search
              ? "Try a different search term"
              : "No faculty members registered yet."
          }
        />
      ) : viewMode === "list" ? (
        <div className="bg-white rounded-2xl border border-[#DCE8CE] divide-y divide-[#EEF4E7] shadow-[0_4px_16px_-10px_rgba(20,48,26,0.08)] overflow-hidden">
          {filtered.map((fac) => {
            const isMe = isCurrentUserFaculty(fac, user);
            const meta = getDesignationMeta(fac.designation);
            const DesignationIcon = meta.icon;
            const canSelfEdit = user?.role === "FACULTY" && isMe;
            const classes = fac.classes_handling || [];

            return (
              <div
                key={fac.id}
                onClick={() => setInspectPass(fac)}
                className={`mobile-tappable p-3.5 flex items-start gap-3 cursor-pointer ${
                  isMe ? "bg-[#FFF9F7]" : ""
                }`}
              >
                <div
                  className={`w-11 h-11 rounded-xl overflow-hidden shrink-0 ring-1 ${meta.photoRing} bg-[#F4F7F0] flex items-center justify-center`}
                >
                  {fac.profile_picture ? (
                    <img
                      src={fac.profile_picture}
                      alt={fac.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span
                      className="text-xs font-extrabold"
                      style={{ color: meta.accentText }}
                    >
                      {getInitials(fac.name)}
                    </span>
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <h3 className="text-sm font-bold text-[#17241B] truncate">
                      {fac.name}
                    </h3>
                    {isMe && (
                      <span className="px-1.5 py-[1px] rounded bg-[#F05A2B] text-white text-[9px] font-black uppercase">
                        YOU
                      </span>
                    )}
                    <span className="font-mono text-[10px] font-bold text-[#647769]">
                      {formatFacultyCode(fac)}
                    </span>
                  </div>

                  <div className="mt-1 flex items-center gap-1.5 flex-wrap">
                    <span
                      className={`inline-flex items-center gap-1 px-1.5 py-[1px] rounded text-[9.5px] font-bold uppercase tracking-wider border ${meta.badgeBg} ${meta.badgeText} ${meta.badgeBorder}`}
                    >
                      <DesignationIcon className="w-2.5 h-2.5 shrink-0" />
                      {meta.label}
                    </span>
                    {fac.class_incharge_of && (
                      <span className="inline-flex items-center gap-0.5 px-1.5 py-[1px] rounded text-[9.5px] font-mono font-bold bg-[#ECF7EE] text-[#145A21] border border-[#B9DFC2]">
                        <ShieldCheck className="w-2.5 h-2.5" />
                        {formatClassCode(fac.class_incharge_of)}
                      </span>
                    )}
                  </div>

                  <p className="font-mono text-[11px] text-[#647769] truncate mt-1">
                    {fac.email}
                  </p>

                  {classes.length > 0 && (
                    <div className="flex items-center gap-1 flex-wrap mt-1.5">
                      {classes.map((c) => (
                        <span
                          key={c}
                          className="px-1.5 py-[1px] rounded text-[9.5px] font-mono font-bold bg-[#F4F7F0] border border-[#DCE8CE] text-[#223B29]"
                        >
                          {formatClassCode(c)}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div
                  className="flex items-center gap-1 shrink-0"
                  onClick={(e) => e.stopPropagation()}
                >
                  {canSelfEdit && (
                    <button
                      type="button"
                      onClick={() => openEditSheet(fac)}
                      className="mobile-tappable w-9 h-9 rounded-full bg-[#F7FAF3] border border-[#DCE8CE] flex items-center justify-center text-[#1F7D31]"
                      aria-label="Edit profile"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                  )}
                  {isHOD && (
                    <button
                      type="button"
                      onClick={() => setActionSheet(fac)}
                      className="mobile-tappable w-9 h-9 rounded-full bg-[#F7FAF3] border border-[#DCE8CE] flex items-center justify-center text-[#2B4232]"
                      aria-label="Faculty actions"
                    >
                      <MoreVertical className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {filtered.map((fac) => (
            <FacultyIdCard
              key={fac.id}
              fac={fac}
              user={user}
              isHOD={isHOD}
              variant="mobile"
              onEdit={openEditSheet}
              onInspectPass={setInspectPass}
              onOpenMobileActions={setActionSheet}
            />
          ))}
        </div>
      )}

      {/* ── Digital Pass Inspector BottomSheet ── */}
      <BottomSheet
        open={!!inspectPass}
        onClose={() => setInspectPass(null)}
        title="Digital Faculty ID Pass"
        className="mobile-botanical-sheet"
        headerBorderClass="border-[#DCE8CE]"
      >
        {inspectPass &&
          (() => {
            const meta = getDesignationMeta(inspectPass.designation);
            const DesignationIcon = meta.icon;
            const isMe = isCurrentUserFaculty(inspectPass, user);
            const canSelfEdit = user?.role === "FACULTY" && isMe;
            const code = formatFacultyCode(inspectPass);
            const classes = inspectPass.classes_handling || [];

            return (
              <div className="space-y-4">
                {/* Full Credential Header */}
                <div
                  className={`rounded-2xl bg-gradient-to-r ${meta.bandBg} p-4 text-white shadow-md`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-white/80">
                      FACULTY ID
                    </span>
                    <div className="flex items-center gap-1.5">
                      {isMe && (
                        <span className="px-2 py-0.5 rounded bg-[#F05A2B] text-[9px] font-black uppercase">
                          YOU
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => copyText(code, "code")}
                        className="inline-flex items-center gap-1 font-mono text-[11px] font-bold bg-black/25 px-2 py-0.5 rounded border border-white/15"
                      >
                        {code}
                        {copiedField === "code" ? (
                          <Check className="w-3 h-3 text-[#8ED85B]" />
                        ) : (
                          <Copy className="w-3 h-3 opacity-75" />
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center gap-3.5">
                    <div className="w-16 h-16 rounded-2xl overflow-hidden bg-white border-2 border-white/80 shrink-0 flex items-center justify-center">
                      {inspectPass.profile_picture ? (
                        <img
                          src={inspectPass.profile_picture}
                          alt={inspectPass.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span
                          className="text-lg font-extrabold"
                          style={{ color: meta.accentText }}
                        >
                          {getInitials(inspectPass.name)}
                        </span>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="text-lg font-extrabold leading-tight truncate">
                        {inspectPass.name}
                      </h3>
                      <div className="mt-1 inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white/15 text-[10px] font-bold uppercase tracking-wider">
                        <DesignationIcon className="w-3 h-3" />
                        {meta.label}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Printed Details Card */}
                <div className="rounded-2xl bg-white border border-[#DCE8CE] p-3.5 space-y-3">
                  <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-dashed border-[#DCE8CE]">
                    <div className="min-w-0">
                      <div className="text-[9px] font-bold uppercase tracking-wider text-[#7A8C7D]">
                        Institutional Email
                      </div>
                      <div className="font-mono text-xs font-medium text-[#17241B] truncate">
                        {inspectPass.email}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => copyText(inspectPass.email, "email")}
                      className="mobile-tappable min-h-[36px] px-2.5 rounded-xl bg-[#F4F7F0] border border-[#DCE8CE] text-xs font-bold text-[#2B4232] flex items-center gap-1 shrink-0"
                    >
                      {copiedField === "email" ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-[#248D37]" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          Copy
                        </>
                      )}
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="rounded-xl bg-[#F8FBF4] border border-[#E4EED9] p-2.5">
                      <div className="text-[9px] font-bold uppercase tracking-wider text-[#7A8C7D]">
                        Class Incharge
                      </div>
                      <div className="mt-1 flex items-center gap-1 font-mono text-xs font-extrabold text-[#145A21]">
                        <ShieldCheck className="w-3.5 h-3.5 text-[#248D37] shrink-0" />
                        {inspectPass.class_incharge_of
                          ? formatClassCode(inspectPass.class_incharge_of)
                          : "Unassigned"}
                      </div>
                    </div>
                    <div className="rounded-xl bg-[#F8FBF4] border border-[#E4EED9] p-2.5">
                      <div className="text-[9px] font-bold uppercase tracking-wider text-[#7A8C7D]">
                        Active Projects
                      </div>
                      <div className="mt-1 flex items-center gap-1.5 font-mono text-xs font-extrabold text-[#17241B]">
                        <FolderKanban className="w-3.5 h-3.5 text-[#F05A2B] shrink-0" />
                        {String(inspectPass.project_count || 0).padStart(2, "0")}{" "}
                        Active
                      </div>
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center gap-1 text-[9px] font-bold uppercase tracking-wider text-[#7A8C7D] mb-1.5">
                      <BookOpen className="w-3 h-3 text-[#248D37]" />
                      Classes Handling ({classes.length})
                    </div>
                    {classes.length > 0 ? (
                      <div className="flex flex-wrap gap-1.5">
                        {classes.map((c) => (
                          <span
                            key={c}
                            className="px-2.5 py-1 rounded-lg text-[11px] font-mono font-bold bg-[#F4F7F0] border border-[#DCE8CE] text-[#17241B]"
                          >
                            {formatClassCode(c)}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs font-mono text-[#9AA99C] italic">
                        No classes assigned yet
                      </p>
                    )}
                  </div>
                </div>

                {/* Thumb-zone Action Buttons */}
                <div className="grid grid-cols-2 gap-2.5">
                  <a
                    href={`mailto:${inspectPass.email}`}
                    className="mobile-tappable min-h-[44px] rounded-xl bg-white border border-[#DCE8CE] text-xs font-bold text-[#17241B] flex items-center justify-center gap-2"
                  >
                    <Mail className="w-4 h-4 text-[#F05A2B]" />
                    Send Email
                  </a>

                  {canSelfEdit ? (
                    <button
                      type="button"
                      onClick={() => {
                        const target = inspectPass;
                        setInspectPass(null);
                        setTimeout(() => openEditSheet(target), 280);
                      }}
                      className="mobile-tappable min-h-[44px] rounded-xl botanical-emerald-btn text-xs font-bold flex items-center justify-center gap-2"
                    >
                      <Pencil className="w-4 h-4" />
                      Edit My ID
                    </button>
                  ) : isHOD ? (
                    <button
                      type="button"
                      onClick={() => {
                        const target = inspectPass;
                        setInspectPass(null);
                        if (target.class_incharge_of) {
                          assignMutation.mutate({
                            id: target.id,
                            className: "",
                          });
                        } else {
                          setTimeout(() => {
                            setAssignSheet(target);
                            setSelectedClass("");
                          }, 280);
                        }
                      }}
                      className="mobile-tappable min-h-[44px] rounded-xl botanical-emerald-btn text-xs font-bold flex items-center justify-center gap-2"
                    >
                      {inspectPass.class_incharge_of ? (
                        <>
                          <UserX className="w-4 h-4" />
                          Remove Incharge
                        </>
                      ) : (
                        <>
                          <UserCheck className="w-4 h-4" />
                          Assign Incharge
                        </>
                      )}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setInspectPass(null)}
                      className="mobile-tappable min-h-[44px] rounded-xl bg-[#17241B] text-white text-xs font-bold flex items-center justify-center"
                    >
                      Done
                    </button>
                  )}
                </div>
              </div>
            );
          })()}
      </BottomSheet>

      {/* ── HOD Action Bottom Sheet ── */}
      <BottomSheet
        open={!!actionSheet}
        onClose={() => setActionSheet(null)}
        title={actionSheet?.name}
      >
        {actionSheet && (
          <div className="space-y-1.5">
            <a
              href={`mailto:${actionSheet.email}`}
              className="mobile-tappable w-full min-h-[48px] flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-[#F7FAF3] transition-colors"
            >
              <div className="w-9 h-9 rounded-xl bg-[#FFF5F2] flex items-center justify-center text-[#F05A2B]">
                <Mail className="w-4 h-4" />
              </div>
              <span className="text-sm font-semibold text-[#17241B]">
                Send Email
              </span>
            </a>

            <button
              type="button"
              onClick={() => {
                const target = actionSheet;
                setActionSheet(null);
                if (target.class_incharge_of) {
                  assignMutation.mutate({ id: target.id, className: "" });
                } else {
                  setTimeout(() => {
                    setAssignSheet(target);
                    setSelectedClass("");
                  }, 280);
                }
              }}
              className="mobile-tappable w-full min-h-[48px] flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-[#ECF7EE] transition-colors text-left"
            >
              <div className="w-9 h-9 rounded-xl bg-[#ECF7EE] flex items-center justify-center text-[#1F7D31]">
                {actionSheet.class_incharge_of ? (
                  <UserX className="w-4 h-4" />
                ) : (
                  <UserCheck className="w-4 h-4" />
                )}
              </div>
              <span className="text-sm font-semibold text-[#155C23]">
                {actionSheet.class_incharge_of
                  ? "Remove as Incharge"
                  : "Assign as Incharge"}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                const target = actionSheet;
                setActionSheet(null);
                setTimeout(() => setDeleteConfirm(target), 280);
              }}
              className="mobile-tappable w-full min-h-[48px] flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-red-50 transition-colors text-left"
            >
              <div className="w-9 h-9 rounded-xl bg-red-50 flex items-center justify-center text-red-500">
                <Trash2 className="w-4 h-4" />
              </div>
              <span className="text-sm font-semibold text-red-600">
                Remove Faculty
              </span>
            </button>
          </div>
        )}
      </BottomSheet>

      {/* ── Assign Class Incharge Bottom Sheet (Mobile Native) ── */}
      <BottomSheet
        open={!!assignSheet}
        onClose={() => setAssignSheet(null)}
        title="Assign Class Incharge"
      >
        {assignSheet && (
          <div className="space-y-4">
            <div className="flex items-center gap-3 p-3 rounded-2xl bg-[#F4F7F0] border border-[#DCE8CE]">
              <div className="w-10 h-10 rounded-xl overflow-hidden bg-white border border-[#DCE8CE] flex items-center justify-center shrink-0">
                {assignSheet.profile_picture ? (
                  <img
                    src={assignSheet.profile_picture}
                    alt={assignSheet.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-xs font-extrabold text-[#155C23]">
                    {getInitials(assignSheet.name)}
                  </span>
                )}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-extrabold text-[#17241B] truncate">
                  {assignSheet.name}
                </p>
                <p className="text-xs text-[#647769] truncate">
                  {assignSheet.designation}
                </p>
              </div>
            </div>

            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#647769] mb-2">
                Tap a Class
              </p>
              <div className="grid grid-cols-2 gap-2">
                {CLASSES.map((cls) => {
                  const active = selectedClass === cls;
                  return (
                    <button
                      key={cls}
                      type="button"
                      onClick={() => setSelectedClass(cls)}
                      className={`mobile-tappable min-h-[44px] rounded-xl border text-xs font-mono font-bold transition-all ${
                        active
                          ? "bg-[#17241B] text-white border-[#17241B]"
                          : "bg-white text-[#2B4232] border-[#DCE8CE]"
                      }`}
                    >
                      {formatClassCode(cls)}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setAssignSheet(null)}
                className="mobile-tappable min-h-[44px] rounded-xl border border-[#DCE8CE] text-sm font-semibold text-[#4A5A4E]"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={!selectedClass || assignMutation.isPending}
                onClick={() =>
                  assignMutation.mutate({
                    id: assignSheet.id,
                    className: selectedClass,
                  })
                }
                className="mobile-tappable min-h-[44px] rounded-xl botanical-emerald-btn text-sm font-bold disabled:opacity-50"
              >
                {assignMutation.isPending ? "Assigning..." : "Confirm"}
              </button>
            </div>
          </div>
        )}
      </BottomSheet>

      {/* ── Edit Profile Bottom Sheet (Mobile Native) ── */}
      <BottomSheet
        open={!!editSheet}
        onClose={() => setEditSheet(null)}
        title="Edit Faculty ID Details"
      >
        {editSheet && (
          <form onSubmit={handleEditSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#647769]">
                Full Name
              </label>
              <input
                type="text"
                required
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#DCE8CE] bg-white text-sm text-[#17241B] focus:outline-none focus:border-[#248D37]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#647769]">
                Designation
              </label>
              <input
                type="text"
                required
                value={editDesignation}
                onChange={(e) => setEditDesignation(e.target.value)}
                placeholder="e.g. Assistant Professor, Lecturer"
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#DCE8CE] bg-white text-sm text-[#17241B] focus:outline-none focus:border-[#248D37]"
              />
              <div className="flex flex-wrap gap-1.5 pt-1">
                {DESIGNATION_OPTIONS.map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setEditDesignation(d)}
                    className={`mobile-tappable px-2.5 py-1.5 rounded-lg border text-[11px] font-bold transition-all ${
                      editDesignation === d
                        ? "bg-[#17241B] text-white border-[#17241B]"
                        : "bg-[#F4F7F0] text-[#2B4232] border-[#DCE8CE]"
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#647769]">
                Classes Handling
              </label>
              <div className="grid grid-cols-4 gap-2">
                {CLASSES.map((cls) => {
                  const active = editClasses.includes(cls);
                  return (
                    <button
                      key={cls}
                      type="button"
                      onClick={() =>
                        setEditClasses((prev) =>
                          prev.includes(cls)
                            ? prev.filter((c) => c !== cls)
                            : [...prev, cls]
                        )
                      }
                      className={`mobile-tappable min-h-[42px] rounded-xl border text-[11px] font-mono font-bold transition-all ${
                        active
                          ? "bg-[#17241B] text-white border-[#17241B]"
                          : "bg-white text-[#4A5A4E] border-[#DCE8CE]"
                      }`}
                    >
                      {formatClassCode(cls)}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setEditSheet(null)}
                className="mobile-tappable min-h-[44px] rounded-xl border border-[#DCE8CE] text-sm font-semibold text-[#4A5A4E]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={editMutation.isPending}
                className="mobile-tappable min-h-[44px] rounded-xl botanical-emerald-btn text-sm font-bold disabled:opacity-60"
              >
                {editMutation.isPending ? "Saving..." : "Save ID"}
              </button>
            </div>
          </form>
        )}
      </BottomSheet>

      <ConfirmDialog
        open={!!deleteConfirm}
        onClose={() => setDeleteConfirm(null)}
        onConfirm={() => deleteMutation.mutate(deleteConfirm.id)}
        title="Remove Faculty"
        message={`Are you sure you want to remove ${deleteConfirm?.name}? This action cannot be undone.`}
        confirmText="Remove"
        danger
      />
    </div>
  );
}
