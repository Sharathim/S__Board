import { useState, useEffect, useMemo, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  listFaculty,
  updateFaculty,
  assignIncharge,
  deleteFaculty,
  getFacultyInvite,
  toggleFacultyInvite,
} from "../../api/faculty";
import { useAuth } from "../../context/AuthContext";
import { Spinner } from "../../components/ui/Spinner";
import { Switch } from "../../components/ui/Switch";
import { Modal } from "../../components/ui/Modal";
import { ConfirmDialog } from "../../components/ui/ConfirmDialog";
import FacultyIdCard from "../../components/faculty/FacultyIdCard";
import {
  CLASSES,
  DESIGNATION_OPTIONS,
  getDesignationMeta,
  getInitials,
  formatFacultyCode,
  formatClassCode,
  isCurrentUserFaculty,
  sortFacultyWithMeFirst,
} from "../../components/faculty/facultyUtils";
import {
  MoreVertical,
  Trash2,
  UserCheck,
  UserX,
  Pencil,
  Mail,
  GraduationCap,
  Search,
  CheckCheck,
  ShieldCheck,
  X,
  LayoutGrid,
  List,
  BadgeCheck,
  FolderKanban,
  Users,
  Link2,
} from "lucide-react";

const FILTER_TABS = [
  { id: "ALL", label: "All" },
  { id: "Professor", label: "Professor" },
  { id: "Associate Professor", label: "Associate" },
  { id: "Assistant Professor", label: "Assistant" },
  { id: "INCHARGE", label: "Incharges" },
];

export default function FacultyPage() {
  const { user } = useAuth();
  const isHOD = user?.role === "HOD";
  const queryClient = useQueryClient();

  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("ALL");
  const [viewMode, setViewMode] = useState("grid");
  const [inviteCopied, setInviteCopied] = useState(false);

  const [assignModal, setAssignModal] = useState(null);
  const [selectedClass, setSelectedClass] = useState("");
  const [editModal, setEditModal] = useState(null);
  const [editName, setEditName] = useState("");
  const [editDesignation, setEditDesignation] = useState("Professor");
  const [editClasses, setEditClasses] = useState([]);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [openKebabId, setOpenKebabId] = useState(null);
  const listMenuRef = useRef(null);

  useEffect(() => {
    if (!openKebabId) return;
    const handler = (e) => {
      if (listMenuRef.current && !listMenuRef.current.contains(e.target)) {
        setOpenKebabId(null);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [openKebabId]);

  // ── Queries ──
  const { data, isLoading } = useQuery({
    queryKey: ["faculty"],
    queryFn: () => listFaculty().then((r) => r.data.faculty),
    staleTime: 0,
  });

  const { data: invite } = useQuery({
    queryKey: ["faculty-invite"],
    queryFn: () =>
      getFacultyInvite().then((r) => ({
        ...r.data,
        invite_link: `${window.location.origin}/invite/faculty/${r.data.token}`,
      })),
    enabled: isHOD,
  });

  const facultyList = data || [];

  // ── Derived stats ──
  const stats = useMemo(
    () => ({
      total: facultyList.length,
      withIncharge: facultyList.filter((f) => Boolean(f.class_incharge_of)).length,
      totalProjects: facultyList.reduce((s, f) => s + (f.project_count || 0), 0),
    }),
    [facultyList]
  );

  // ── Filtered & Sorted list (Logged-in user sorted first) ──
  const filtered = useMemo(() => {
    let list = sortFacultyWithMeFirst(facultyList, user);

    if (activeFilter === "INCHARGE") {
      list = list.filter((f) => Boolean(f.class_incharge_of));
    } else if (activeFilter !== "ALL") {
      list = list.filter((f) => (f.designation || "Professor") === activeFilter);
    }

    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter((f) => {
        const code = formatFacultyCode(f).toLowerCase();
        const inClasses = (f.classes_handling || []).some((c) =>
          c.toLowerCase().includes(q) || formatClassCode(c).toLowerCase().includes(q)
        );
        const incharge = (f.class_incharge_of || "").toLowerCase();
        return (
          f.name?.toLowerCase().includes(q) ||
          f.email?.toLowerCase().includes(q) ||
          f.designation?.toLowerCase().includes(q) ||
          code.includes(q) ||
          inClasses ||
          incharge.includes(q)
        );
      });
    }

    return list;
  }, [facultyList, user, activeFilter, search]);

  // ── Mutations ──
  const assignMutation = useMutation({
    mutationFn: ({ id, className }) => assignIncharge(id, className),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["faculty"] });
      setAssignModal(null);
      setSelectedClass("");
    },
  });

  const toggleInviteMutation = useMutation({
    mutationFn: toggleFacultyInvite,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["faculty-invite"] }),
  });

  const editMutation = useMutation({
    mutationFn: ({ id, payload }) => updateFaculty(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["faculty"] });
      setEditModal(null);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => deleteFaculty(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["faculty"] });
      setDeleteConfirm(null);
    },
  });

  const handleOpenEdit = (fac) => {
    setEditModal(fac);
    setEditName(fac.name || "");
    setEditDesignation(fac.designation || "Professor");
    setEditClasses(fac.classes_handling || []);
  };

  const handleEditSubmit = (e) => {
    e.preventDefault();
    if (!editModal) return;
    editMutation.mutate({
      id: editModal.id,
      payload: {
        name: editName,
        designation: editDesignation,
        classes_handling: editClasses,
      },
    });
  };

  const handleCopyInviteLink = async () => {
    if (!invite?.invite_link) return;
    try {
      await navigator.clipboard.writeText(invite.invite_link);
      setInviteCopied(true);
      setTimeout(() => setInviteCopied(false), 2000);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  if (isLoading) return <Spinner />;

  return (
    <div className="space-y-5 pb-8 animate-fade-in">
      {/* ── Page Header ── */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-extrabold text-[#17241B] tracking-tight">
              Faculty Directory
            </h1>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#E9F2E0] text-[#155C23] border border-[#CFE2BF]">
              <BadgeCheck className="w-3.5 h-3.5" />
              {stats.total} ID {stats.total === 1 ? "Pass" : "Passes"}
            </span>
          </div>
          <p className="text-xs font-medium text-[#647769] mt-0.5">
            Issued department credentials, class assignments &amp; incharge badges
          </p>
        </div>

        {/* Right Side Controls */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
          {/* Micro summary pills */}
          <div className="hidden xl:flex items-center gap-1.5 mr-1">
            <span className="inline-flex items-center gap-1.5 px-2.5 h-9 rounded-xl bg-white border border-[#DCE8CE] text-xs font-semibold text-[#2B4232]">
              <ShieldCheck className="w-3.5 h-3.5 text-[#248D37]" />
              {stats.withIncharge} Incharge
            </span>
            <span className="inline-flex items-center gap-1.5 px-2.5 h-9 rounded-xl bg-white border border-[#DCE8CE] text-xs font-semibold text-[#2B4232]">
              <FolderKanban className="w-3.5 h-3.5 text-[#F05A2B]" />
              {stats.totalProjects} Projects
            </span>
          </div>

          {/* HOD Invite Toggle + Quick Copy Link */}
          {isHOD && invite && (
            <div className="flex items-center gap-2 bg-white px-3 h-9 rounded-xl border border-[#DCE8CE] shadow-sm shrink-0">
              <span className="text-xs font-bold text-[#4A5A4E]">New Faculty</span>
              <Switch
                checked={invite.is_active}
                onChange={() => toggleInviteMutation.mutate()}
                loading={toggleInviteMutation.isPending}
                size="sm"
              />
              {invite.is_active && (
                <>
                  <span className="w-px h-4 bg-[#DCE8CE]" />
                  <button
                    type="button"
                    onClick={handleCopyInviteLink}
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-[#155C23] hover:text-[#0E4419] cursor-pointer"
                    title="Copy faculty registration invite link"
                  >
                    {inviteCopied ? (
                      <>
                        <CheckCheck className="w-3.5 h-3.5 text-[#248D37]" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Link2 className="w-3.5 h-3.5" />
                        Copy Link
                      </>
                    )}
                  </button>
                </>
              )}
            </div>
          )}

          {/* Grid / Ledger Switcher */}
          <div className="hidden md:flex items-center gap-1 p-1 rounded-xl bg-[#EAF1E2] border border-[#D5E3C7] h-9 shrink-0">
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              className={`inline-flex items-center gap-1.5 px-2.5 h-7 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                viewMode === "grid"
                  ? "bg-white text-[#155C23] shadow-sm"
                  : "text-[#5B6B5E] hover:text-[#17241B]"
              }`}
              title="ID Card Grid View"
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">ID Cards</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode("list")}
              className={`inline-flex items-center gap-1.5 px-2.5 h-7 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                viewMode === "list"
                  ? "bg-white text-[#155C23] shadow-sm"
                  : "text-[#5B6B5E] hover:text-[#17241B]"
              }`}
              title="Compact Ledger View"
            >
              <List className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Ledger</span>
            </button>
          </div>
        </div>
      </div>

      {/* ── Search & Filter Toolbar ── */}
      {facultyList.length > 0 && (
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 bg-white/90 border border-[#DCE8CE] rounded-2xl p-2.5 shadow-[0_4px_16px_-10px_rgba(20,48,26,0.08)]">
          {/* Search Input */}
          <div className="relative flex-1 min-w-[220px] max-w-md">
            <Search className="w-4 h-4 text-[#7A8C7D] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, email, class (e.g. UG 3B), or FAC-001..."
              className="w-full h-9 pl-9 pr-8 rounded-xl bg-[#F7FAF3] border border-[#E2EBD9] text-xs font-medium text-[#17241B] placeholder:text-[#8B9B8E] focus:outline-none focus:bg-white focus:border-[#248D37] focus:ring-2 focus:ring-[#248D37]/15 transition-all"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded-md text-[#7A8C7D] hover:text-[#17241B] cursor-pointer"
                aria-label="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 lg:pb-0">
            {FILTER_TABS.map((tab) => {
              const active = activeFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveFilter(tab.id)}
                  className={`px-3 h-8 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                    active
                      ? "bg-[#17241B] text-white shadow-sm"
                      : "bg-[#F4F7F0] text-[#4A5A4E] hover:bg-[#E7F0DF] hover:text-[#155C23]"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* ── Directory Content ── */}
      {facultyList.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 px-4 text-center bg-white/80 rounded-3xl border border-dashed border-[#CFE2BF]">
          <div className="w-16 h-16 rounded-2xl bg-[#EEF6E7] border border-[#CFE2BF] flex items-center justify-center mb-4">
            <GraduationCap className="w-8 h-8 text-[#248D37]" />
          </div>
          <h3 className="text-lg font-extrabold text-[#17241B] mb-1">
            No faculty members yet
          </h3>
          <p className="text-xs text-[#647769] max-w-xs">
            {isHOD
              ? "Turn on the New Faculty toggle above to allow faculty members to self-register and receive their ID pass."
              : "Faculty ID cards will appear here once members are onboarded."}
          </p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 px-4 text-center bg-white/80 rounded-3xl border border-[#DCE8CE]">
          <Users className="w-9 h-9 text-[#7A8C7D] mb-3" />
          <h3 className="text-base font-bold text-[#17241B]">
            No matching faculty ID passes
          </h3>
          <p className="text-xs text-[#647769] mt-1">
            Try adjusting your search query or selected role filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch("");
              setActiveFilter("ALL");
            }}
            className="mt-4 px-4 py-1.5 rounded-full bg-[#17241B] text-white text-xs font-bold hover:bg-black cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : viewMode === "grid" ? (
        /* Compact Responsive Horizontal ID Card Grid */
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5 items-stretch max-w-[1440px]">
          {filtered.map((fac) => (
            <FacultyIdCard
              key={fac.id}
              fac={fac}
              user={user}
              isHOD={isHOD}
              variant="desktop"
              onEdit={handleOpenEdit}
              onDelete={setDeleteConfirm}
              onAssignIncharge={(f) => {
                setAssignModal(f);
                setSelectedClass("");
              }}
              onRemoveIncharge={(f) =>
                assignMutation.mutate({ id: f.id, className: "" })
              }
            />
          ))}
        </div>
      ) : (
        /* Compact Credential Ledger View */
        <div className="bg-white rounded-2xl border border-[#DCE8CE] shadow-[0_6px_20px_-10px_rgba(20,48,26,0.08)] overflow-visible">
          <div className="hidden lg:grid grid-cols-[95px_minmax(210px,1.5fr)_155px_1fr_120px_90px_88px] gap-4 px-5 py-3 text-[10px] font-bold text-[#7A8C7D] uppercase tracking-wider border-b border-[#E7EFE0] bg-[#F8FBF4] rounded-t-2xl">
            <span>Pass ID</span>
            <span>Faculty Member</span>
            <span>Designation</span>
            <span>Classes Handling</span>
            <span>Incharge</span>
            <span className="text-center">Projects</span>
            <span className="text-right">Actions</span>
          </div>

          <div className="divide-y divide-[#EEF4E7]">
            {filtered.map((fac) => {
              const isMe = isCurrentUserFaculty(fac, user);
              const meta = getDesignationMeta(fac.designation);
              const DesignationIcon = meta.icon;
              const facultyCode = formatFacultyCode(fac);
              const canSelfEdit =
                user?.role === "FACULTY" &&
                (user?.id === fac.user_id || user?.id === fac.id);

              return (
                <div
                  key={fac.id}
                  className={`grid grid-cols-1 lg:grid-cols-[95px_minmax(210px,1.5fr)_155px_1fr_120px_90px_88px] gap-3 lg:gap-4 items-center px-5 py-3.5 transition-colors relative ${
                    isMe ? "bg-[#FFF9F7]" : "hover:bg-[#FAFDF7]"
                  } ${openKebabId === fac.id ? "z-30" : "z-10"}`}
                >
                  {/* Pass ID */}
                  <div className="flex items-center justify-between lg:justify-start">
                    <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded-md bg-[#17241B] text-white">
                      {facultyCode}
                    </span>
                    {isMe && (
                      <span className="lg:hidden px-2 py-0.5 rounded-md bg-[#F05A2B] text-white text-[9px] font-black uppercase">
                        YOU
                      </span>
                    )}
                  </div>

                  {/* Avatar + Name + Email */}
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-10 h-10 rounded-xl overflow-hidden shrink-0 ring-2 ${meta.photoRing} bg-[#F4F7F0] flex items-center justify-center`}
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
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <p className="text-sm font-bold text-[#17241B] truncate">
                          {fac.name}
                        </p>
                        {isMe && (
                          <span className="hidden lg:inline-flex px-1.5 py-[1px] rounded bg-[#F05A2B] text-white text-[9px] font-black uppercase tracking-wider shrink-0">
                            YOU
                          </span>
                        )}
                      </div>
                      <p className="font-mono text-[11px] text-[#647769] truncate">
                        {fac.email}
                      </p>
                    </div>
                  </div>

                  {/* Designation */}
                  <div className="flex items-center">
                    <span className="lg:hidden text-[10px] font-bold text-[#7A8C7D] uppercase w-24 shrink-0">
                      Role:
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider border ${meta.badgeBg} ${meta.badgeText} ${meta.badgeBorder}`}
                    >
                      <DesignationIcon className="w-3 h-3 shrink-0" />
                      {meta.label}
                    </span>
                  </div>

                  {/* Classes Handling */}
                  <div className="flex items-center gap-1 flex-wrap">
                    <span className="lg:hidden text-[10px] font-bold text-[#7A8C7D] uppercase w-24 shrink-0">
                      Classes:
                    </span>
                    {fac.classes_handling?.length > 0 ? (
                      fac.classes_handling.map((c) => (
                        <span
                          key={c}
                          className="px-2 py-0.5 rounded-md text-[10px] font-mono font-bold bg-[#F4F7F0] border border-[#DCE8CE] text-[#223B29]"
                        >
                          {formatClassCode(c)}
                        </span>
                      ))
                    ) : (
                      <span className="text-xs font-mono text-[#9AA99C] italic">
                        None
                      </span>
                    )}
                  </div>

                  {/* Incharge */}
                  <div className="flex items-center">
                    <span className="lg:hidden text-[10px] font-bold text-[#7A8C7D] uppercase w-24 shrink-0">
                      Incharge:
                    </span>
                    {fac.class_incharge_of ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10.5px] font-mono font-bold bg-[#ECF7EE] text-[#145A21] border border-[#B9DFC2]">
                        <ShieldCheck className="w-3 h-3" />
                        {formatClassCode(fac.class_incharge_of)}
                      </span>
                    ) : (
                      <span className="text-xs font-mono text-[#9AA99C]">—</span>
                    )}
                  </div>

                  {/* Projects */}
                  <div className="flex items-center lg:justify-center">
                    <span className="lg:hidden text-[10px] font-bold text-[#7A8C7D] uppercase w-24 shrink-0">
                      Projects:
                    </span>
                    <span
                      className={`font-mono text-xs font-extrabold px-2.5 py-0.5 rounded-full ${
                        fac.project_count > 0
                          ? "bg-[#FFF5F2] text-[#C93D14] border border-[#FFDBD2]"
                          : "text-[#9AA99C]"
                      }`}
                    >
                      {String(fac.project_count || 0).padStart(2, "0")}
                    </span>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center justify-end gap-1.5">
                    <a
                      href={`mailto:${fac.email}`}
                      className="w-8 h-8 rounded-full bg-[#F7FAF3] border border-[#DCE8CE] flex items-center justify-center text-[#2B4232] hover:text-[#F05A2B] transition-colors"
                      title={`Email ${fac.name}`}
                    >
                      <Mail className="w-3.5 h-3.5" />
                    </a>

                    {isHOD ? (
                      <div
                        className="relative"
                        ref={openKebabId === fac.id ? listMenuRef : null}
                      >
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setOpenKebabId(openKebabId === fac.id ? null : fac.id);
                          }}
                          className="w-8 h-8 rounded-full bg-[#F7FAF3] border border-[#DCE8CE] flex items-center justify-center text-[#2B4232] hover:text-[#17241B] transition-colors cursor-pointer"
                        >
                          <MoreVertical className="w-3.5 h-3.5" />
                        </button>
                        {openKebabId === fac.id && (
                          <div className="absolute right-0 top-full mt-1.5 w-52 bg-white rounded-2xl shadow-xl border border-[#DCE8CE] py-1.5 z-50 animate-fade-in">
                            <button
                              type="button"
                              onClick={() => {
                                if (fac.class_incharge_of) {
                                  assignMutation.mutate({
                                    id: fac.id,
                                    className: "",
                                  });
                                } else {
                                  setAssignModal(fac);
                                  setSelectedClass("");
                                }
                                setOpenKebabId(null);
                              }}
                              className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-semibold text-[#155C23] hover:bg-[#F2F8EC] transition-colors text-left cursor-pointer"
                            >
                              {fac.class_incharge_of ? (
                                <>
                                  <UserX className="w-4 h-4" />
                                  Remove as Incharge
                                </>
                              ) : (
                                <>
                                  <UserCheck className="w-4 h-4" />
                                  Assign as Incharge
                                </>
                              )}
                            </button>
                            <div className="my-1 h-px bg-[#EEF4E7] mx-3" />
                            <button
                              type="button"
                              onClick={() => {
                                setDeleteConfirm(fac);
                                setOpenKebabId(null);
                              }}
                              className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 transition-colors text-left cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                              Remove Faculty
                            </button>
                          </div>
                        )}
                      </div>
                    ) : (
                      canSelfEdit && (
                        <button
                          type="button"
                          onClick={() => handleOpenEdit(fac)}
                          className="w-8 h-8 rounded-full bg-[#F7FAF3] border border-[#DCE8CE] flex items-center justify-center text-[#1F7D31] hover:bg-[#ECF7EE] transition-colors cursor-pointer"
                          title="Edit Profile"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                      )
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ── Edit Faculty Modal ── */}
      <Modal
        open={!!editModal}
        onClose={() => setEditModal(null)}
        title="Edit Faculty ID Details"
      >
        <form onSubmit={handleEditSubmit} className="space-y-5 pt-1">
          {editModal && (
            <div className="flex items-center gap-3.5 p-3.5 bg-[#F4F7F0] border border-[#DCE8CE] rounded-2xl">
              <div className="w-12 h-12 rounded-xl overflow-hidden bg-white border border-[#DCE8CE] flex items-center justify-center shrink-0">
                {editModal.profile_picture ? (
                  <img
                    src={editModal.profile_picture}
                    alt={editName}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-sm font-extrabold text-[#155C23]">
                    {getInitials(editName || editModal.name)}
                  </span>
                )}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-extrabold text-[#17241B] truncate">
                    {editName || editModal.name}
                  </p>
                  <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#17241B] text-white">
                    {formatFacultyCode(editModal)}
                  </span>
                </div>
                <p className="font-mono text-xs text-[#647769] truncate">
                  {editModal.email}
                </p>
              </div>
            </div>
          )}

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-[#4A5A4E] uppercase tracking-wider">
              Full Name
            </label>
            <input
              type="text"
              required
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              className="block w-full rounded-xl border border-[#DCE8CE] bg-white text-[#17241B] px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#248D37]/20 focus:border-[#248D37] transition-all"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-[#4A5A4E] uppercase tracking-wider">
              Designation
            </label>
            <select
              value={editDesignation}
              onChange={(e) => setEditDesignation(e.target.value)}
              className="block w-full rounded-xl border border-[#DCE8CE] bg-white text-[#17241B] px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#248D37]/20 focus:border-[#248D37] transition-all cursor-pointer"
            >
              {DESIGNATION_OPTIONS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-bold text-[#4A5A4E] uppercase tracking-wider">
              Classes Handling
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {CLASSES.map((cls) => {
                const isSelected = editClasses.includes(cls);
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
                    className={`py-2 px-3 text-xs font-mono font-bold rounded-xl border text-center transition-all cursor-pointer ${
                      isSelected
                        ? "bg-[#17241B] text-white border-[#17241B] shadow-sm"
                        : "bg-white text-[#4A5A4E] border-[#DCE8CE] hover:border-[#248D37]"
                    }`}
                  >
                    {formatClassCode(cls)}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={() => setEditModal(null)}
              className="flex-1 py-2.5 rounded-xl border border-[#DCE8CE] text-sm font-semibold text-[#4A5A4E] hover:bg-[#F4F7F0] transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={editMutation.isPending}
              className="flex-1 py-2.5 rounded-xl botanical-emerald-btn text-sm font-bold disabled:opacity-60 cursor-pointer"
            >
              {editMutation.isPending ? "Saving..." : "Save ID Details"}
            </button>
          </div>
        </form>
      </Modal>

      {/* ── Assign Incharge Modal ── */}
      <Modal
        open={!!assignModal}
        onClose={() => setAssignModal(null)}
        title="Assign Class Incharge"
      >
        <div className="space-y-5 pt-1">
          {assignModal && (
            <div className="flex items-center gap-3 p-3.5 bg-[#F4F7F0] border border-[#DCE8CE] rounded-2xl">
              <div className="w-11 h-11 rounded-xl overflow-hidden bg-white border border-[#DCE8CE] flex items-center justify-center shrink-0">
                {assignModal.profile_picture ? (
                  <img
                    src={assignModal.profile_picture}
                    alt={assignModal.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-xs font-extrabold text-[#155C23]">
                    {getInitials(assignModal.name)}
                  </span>
                )}
              </div>
              <div>
                <p className="text-sm font-extrabold text-[#17241B]">
                  {assignModal.name}
                </p>
                <p className="text-xs text-[#647769]">
                  {assignModal.designation}
                </p>
              </div>
            </div>
          )}

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-[#4A5A4E] uppercase tracking-wider">
              Select Class
            </label>
            <select
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              className="block w-full rounded-xl border border-[#DCE8CE] bg-white text-[#17241B] px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#248D37]/20 focus:border-[#248D37] transition-all cursor-pointer"
            >
              <option value="">— Select a class —</option>
              {CLASSES.map((cls) => (
                <option key={cls} value={cls}>
                  {formatClassCode(cls)}
                </option>
              ))}
            </select>
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => setAssignModal(null)}
              className="flex-1 py-2.5 rounded-xl border border-[#DCE8CE] text-sm font-semibold text-[#4A5A4E] hover:bg-[#F4F7F0] transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() =>
                assignMutation.mutate({
                  id: assignModal.id,
                  className: selectedClass,
                })
              }
              disabled={!selectedClass || assignMutation.isPending}
              className="flex-1 py-2.5 rounded-xl botanical-emerald-btn text-sm font-bold disabled:opacity-60 cursor-pointer"
            >
              {assignMutation.isPending ? "Assigning..." : "Assign Incharge"}
            </button>
          </div>
        </div>
      </Modal>

      {/* ── Delete Confirmation ── */}
      <ConfirmDialog
        open={!!deleteConfirm}
        onClose={() => setDeleteConfirm(null)}
        onConfirm={() => deleteMutation.mutate(deleteConfirm.id)}
        title="Remove Faculty Member"
        message={`Are you sure you want to remove ${deleteConfirm?.name}? Their profile and credentials will be permanently deleted. Historical posts and project messages will be preserved.`}
        confirmText={deleteMutation.isPending ? "Removing..." : "Remove"}
        danger
      />
    </div>
  );
}
