import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import gsap from "gsap";
import {
  BookMarked, ChevronDown, ChevronRight, Plus, Trash2,
  FileText, File, Presentation, X, Check, Loader2,
  FolderOpen, Download, AlertCircle, UploadCloud, Eye, Search,
  LayoutGrid, List, User, Mail, Bell, ArrowLeft, Calendar
} from "lucide-react";
import {
  getAllNotes, createSubject, createUnit, uploadFiles,
  deleteFile, deleteSubject, deleteUnit
} from "../../api/notes";
import { useAuth } from "../../context/AuthContext";
import { useNotificationContext } from "../../context/NotificationContext";
import { NotificationsPanel } from "../../components/layout/NotificationsPanel";
import MailComposerModal from "../dashboard/MailComposerModal";
import { Modal } from "../../components/ui/Modal";
import { ConfirmDialog } from "../../components/ui/ConfirmDialog";
import { Button } from "../../components/ui/Button";
import { Spinner } from "../../components/ui/Spinner";
import { EmptyState } from "../../components/ui/EmptyState";
import {
  OpenGreenBookLogo,
  HangingCeilingLamp,
  HangingVinesAndWallShelf,
  StudyLibraryShelf,
} from "./components/StudyLibraryShelf";

// ─── Helpers ─────────────────────────────────────────────────────────────────
const CURRENT_ACADEMIC_YEAR = (() => {
  const now = new Date();
  const y = now.getFullYear();
  return now.getMonth() >= 5 ? `${y}-${y + 1}` : `${y - 1}-${y}`;
})();

const UNIT_OPTIONS = ["Unit 1", "Unit 2", "Unit 3", "Unit 4", "Unit 5"];
const ALL_UG_CLASSES = ["UG_1A", "UG_1B", "UG_2A", "UG_2B", "UG_3A", "UG_3B"];
const ALL_PG_CLASSES = ["PG_1A", "PG_2A"];

function getFileTypeDetails(type) {
  const ext = (type || "").toLowerCase();
  if (ext === "pdf") {
    return {
      label: "PDF",
      icon: FileText,
      badgeBg: "bg-[#EBF7DC] text-[#1D632B] border-[#CBE2B8]",
      iconColor: "text-[#1E6E2D]",
    };
  }
  if (["ppt", "pptx"].includes(ext)) {
    return {
      label: ext.toUpperCase(),
      icon: Presentation,
      badgeBg: "bg-amber-50 text-amber-800 border-amber-200",
      iconColor: "text-amber-700",
    };
  }
  return {
    label: ext.toUpperCase() || "DOC",
    icon: File,
    badgeBg: "bg-slate-100 text-slate-600 border-slate-200",
    iconColor: "text-slate-600",
  };
}

function getPreviewUrl(file) {
  if (!file) return "";
  const url = file.file_url;
  const ext = file.file_type?.toLowerCase();
  if (ext === "pdf") return url;
  if (["doc", "docx", "ppt", "pptx"].includes(ext)) {
    return `https://docs.google.com/gview?url=${encodeURIComponent(url)}&embedded=true`;
  }
  return url;
}

// ─── Toast System ─────────────────────────────────────────────────────────────
function useToast() {
  const [toasts, setToasts] = useState([]);
  const add = useCallback((msg, type = "success") => {
    const id = Date.now().toString(36);
    setToasts(p => [...p, { id, msg, type }]);
    setTimeout(() => setToasts(p => p.filter(t => t.id !== id)), 3500);
  }, []);
  return { toasts, add };
}

function ToastStack({ toasts }) {
  if (!toasts.length) return null;
  return (
    <div className="fixed bottom-6 right-6 z-[200] flex flex-col gap-2 max-w-sm pointer-events-none">
      {toasts.map(t => (
        <div
          key={t.id}
          className={`flex items-center gap-2.5 px-4 py-3 rounded-xl shadow-xl border text-sm font-semibold transition-all duration-200 pointer-events-auto ${
            t.type === "success"
              ? "bg-emerald-600 text-white border-emerald-500"
              : "bg-red-600 text-white border-red-500"
          }`}
        >
          {t.type === "success" ? <Check className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
          <span className="flex-1">{t.msg}</span>
        </div>
      ))}
    </div>
  );
}

// ─── Upload Modal ────────────────────────────────────────────────────────────
function UploadModal({
  open,
  onClose,
  targetClasses,
  existingSubjects,
  onSuccess,
  toast,
  initialClass = "",
  initialSemester = 1,
}) {
  const [selectedClass, setSelectedClass] = useState(initialClass || "");
  const [subjectMode, setSubjectMode] = useState("existing");
  const [selectedSubjectId, setSelectedSubjectId] = useState("");
  const [newSubjectName, setNewSubjectName] = useState("");
  const [semester, setSemester] = useState(initialSemester || 1);
  const [selectedUnit, setSelectedUnit] = useState("");
  const [files, setFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const fileRef = useRef(null);

  useEffect(() => {
    if (open) {
      setSelectedClass(initialClass || "");
      setSemester(initialSemester || 1);
      setSelectedSubjectId("");
      setNewSubjectName("");
      setSelectedUnit("");
      setFiles([]);
      setProgress(0);
    }
  }, [open, initialClass, initialSemester]);

  useEffect(() => {
    setSelectedSubjectId("");
    setNewSubjectName("");
    setSubjectMode("existing");
    setSelectedUnit("");
  }, [selectedClass]);

  const classSubjects = existingSubjects.filter(s => s.class_name === selectedClass);

  useEffect(() => {
    if (selectedClass && classSubjects.length === 0) {
      setSubjectMode("new");
    }
  }, [selectedClass, classSubjects.length]);

  const handleFileChange = (e) => {
    const newFiles = Array.from(e.target.files);
    setFiles(prev => [...prev, ...newFiles]);
  };

  const removeFile = (idx) => {
    setFiles(prev => prev.filter((_, i) => i !== idx));
  };

  const handleUpload = async () => {
    if (!selectedClass || !selectedUnit) {
      toast.add("Please select class and unit", "error");
      return;
    }
    if (subjectMode === "existing" && !selectedSubjectId) {
      toast.add("Please select a subject", "error");
      return;
    }
    if (subjectMode === "new" && !newSubjectName.trim()) {
      toast.add("Please enter a subject name", "error");
      return;
    }
    if (files.length === 0) {
      toast.add("Please select at least one file", "error");
      return;
    }

    setUploading(true);
    try {
      let subjectId = selectedSubjectId;

      if (subjectMode === "new") {
        const res = await createSubject(selectedClass, {
          name: newSubjectName.trim(),
          academic_year: CURRENT_ACADEMIC_YEAR,
          semester: Number(semester) || 1
        });
        subjectId = res.data.subject.id;
      }

      let unitId;
      try {
        const unitRes = await createUnit(selectedClass, subjectId, { name: selectedUnit });
        unitId = unitRes.data.unit.id;
      } catch (err) {
        if (err.response?.data?.error?.includes("already exists")) {
          const { listUnits } = await import("../../api/notes");
          const unitsRes = await listUnits(selectedClass, subjectId);
          const existing = unitsRes.data.units.find(u => u.name === selectedUnit);
          if (existing) {
            unitId = existing.id;
          } else {
            throw err;
          }
        } else {
          throw err;
        }
      }

      const formData = new FormData();
      files.forEach(f => formData.append("files", f));
      await uploadFiles(selectedClass, subjectId, unitId, formData, (e) => {
        if (e.total) setProgress(Math.round((e.loaded / e.total) * 100));
      });

      toast.add(`${files.length} file(s) uploaded successfully!`);
      setFiles([]);
      setProgress(0);
      setSelectedUnit("");
      onSuccess();
      onClose();
    } catch (err) {
      toast.add(err.response?.data?.error || "Upload failed", "error");
    } finally {
      setUploading(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Upload Notes & Docs" size="md">
      <div className="space-y-4 py-1">
        {/* Class Selection */}
        <div>
          <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
            Class
          </label>
          <select
            className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-[#248D37]/20 focus:border-[#248D37] transition-all"
            value={selectedClass}
            onChange={e => setSelectedClass(e.target.value)}
          >
            <option value="">Select class...</option>
            {targetClasses.map(c => <option key={c} value={c}>{c.replace("_", " ")}</option>)}
          </select>
        </div>

        {/* Subject Selection */}
        {selectedClass && (
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
              Subject
            </label>
            {classSubjects.length > 0 && (
              <div className="flex p-1 bg-gray-100 rounded-xl mb-2">
                <button
                  type="button"
                  onClick={() => setSubjectMode("existing")}
                  className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    subjectMode === "existing"
                      ? "bg-white text-gray-900 shadow-sm"
                      : "text-gray-500 hover:text-gray-900"
                  }`}
                >
                  Existing Subject
                </button>
                <button
                  type="button"
                  onClick={() => setSubjectMode("new")}
                  className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    subjectMode === "new"
                      ? "bg-white text-gray-900 shadow-sm"
                      : "text-gray-500 hover:text-gray-900"
                  }`}
                >
                  Create New Subject
                </button>
              </div>
            )}
            {subjectMode === "existing" ? (
              <select
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-[#248D37]/20 focus:border-[#248D37] transition-all"
                value={selectedSubjectId}
                onChange={e => setSelectedSubjectId(e.target.value)}
              >
                <option value="">Select subject...</option>
                {classSubjects.map(s => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.semester === 2 ? "Even Sem" : "Odd Sem"})
                  </option>
                ))}
              </select>
            ) : (
              <div className="space-y-2.5">
                <input
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-[#248D37]/20 focus:border-[#248D37] transition-all"
                  placeholder="Enter new subject name..."
                  value={newSubjectName}
                  onChange={e => setNewSubjectName(e.target.value)}
                />
                <div className="flex gap-2">
                  {[
                    { val: 1, label: "Odd Semester" },
                    { val: 2, label: "Even Semester" },
                  ].map(opt => (
                    <button
                      key={opt.val}
                      type="button"
                      onClick={() => setSemester(opt.val)}
                      className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                        Number(semester) === opt.val
                          ? "bg-[#EBF7DC] text-[#1D632B] border-[#248D37]"
                          : "bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Unit Selection */}
        {selectedClass && (
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
              Unit
            </label>
            <select
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-[#248D37]/20 focus:border-[#248D37] transition-all"
              value={selectedUnit}
              onChange={e => setSelectedUnit(e.target.value)}
            >
              <option value="">Select unit...</option>
              {UNIT_OPTIONS.map(u => <option key={u} value={u}>{u}</option>)}
            </select>
          </div>
        )}

        {/* File Upload Zone */}
        {selectedClass && (
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
              Select Files
            </label>
            <div
              onClick={() => fileRef.current?.click()}
              onDragOver={e => e.preventDefault()}
              onDrop={e => {
                e.preventDefault();
                const droppedFiles = Array.from(e.dataTransfer.files);
                setFiles(prev => [...prev, ...droppedFiles]);
              }}
              className="border-2 border-dashed border-gray-200 hover:border-[#248D37] rounded-2xl p-6 text-center bg-gray-50/50 cursor-pointer transition-all flex flex-col items-center justify-center gap-2"
            >
              <UploadCloud className="w-8 h-8 text-gray-400" />
              <p className="text-sm font-semibold text-gray-700">Click or drag files here</p>
              <p className="text-xs text-gray-400">PDF, PPT, PPTX, DOC, DOCX</p>
            </div>
            <input
              ref={fileRef}
              type="file"
              multiple
              accept=".pdf,.ppt,.pptx,.doc,.docx"
              onChange={handleFileChange}
              className="hidden"
            />
            {files.length > 0 && (
              <div className="mt-3 space-y-2">
                {files.map((f, i) => (
                  <div key={i} className="flex items-center justify-between p-2.5 bg-gray-50 border border-gray-100 rounded-xl">
                    <span className="text-xs font-medium text-gray-700 truncate max-w-[300px]">{f.name}</span>
                    <button onClick={() => removeFile(i)} className="text-gray-400 hover:text-red-500 p-1">
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Progress Bar */}
        {uploading && progress > 0 && (
          <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden">
            <div className="bg-[#248D37] h-full transition-all duration-200" style={{ width: `${progress}%` }} />
          </div>
        )}

        {/* Actions */}
        <div className="flex justify-end gap-3 pt-3">
          <Button variant="secondary" onClick={onClose} disabled={uploading}>
            Cancel
          </Button>
          <button
            type="button"
            onClick={handleUpload}
            disabled={uploading}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-[#2EA444] to-[#1A742B] hover:brightness-105 shadow-md shadow-emerald-600/20 transition-all disabled:opacity-50 cursor-pointer"
          >
            {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <UploadCloud className="w-4 h-4" />}
            Upload Notes
          </button>
        </div>
      </div>
    </Modal>
  );
}

// ─── File Item ───────────────────────────────────────────────────────────────
function FileItemCard({ file, canDelete, onDelete, onPreview }) {
  const fileDetails = getFileTypeDetails(file.file_type);
  const IconComponent = fileDetails.icon;

  return (
    <div className="group flex items-center justify-between p-3 rounded-xl bg-[#FAFDF7] border border-[#E3ECD9] hover:border-[#A8D69B] shadow-2xs hover:shadow-xs transition-all gap-3">
      <div className="flex items-center gap-3 min-w-0 flex-1">
        <div className="p-2.5 rounded-xl bg-[#EBF7DC] text-[#1D632B] flex items-center justify-center shrink-0">
          <IconComponent className="w-4.5 h-4.5" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-extrabold text-[#15241A] truncate group-hover:text-[#1D632B] transition-colors">
            {file.file_name}
          </p>
          <div className="flex items-center gap-2 mt-0.5">
            <span className={`text-[10px] font-black px-1.5 py-0.5 rounded border ${fileDetails.badgeBg}`}>
              {fileDetails.label}
            </span>
            <span className="text-[11px] text-[#647769] font-medium truncate">
              by {file.uploaded_by?.name || "Faculty"}
            </span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-1 shrink-0">
        <button
          onClick={() => onPreview(file)}
          className="p-2 text-[#5E6F63] hover:text-[#1D632B] hover:bg-[#EBF7DC] rounded-lg transition-colors cursor-pointer"
          title="Preview Document"
        >
          <Eye className="w-4 h-4" />
        </button>
        <a
          href={file.file_url}
          download
          target="_blank"
          rel="noreferrer"
          className="p-2 text-[#5E6F63] hover:text-[#1D632B] hover:bg-[#EBF7DC] rounded-lg transition-colors"
          title="Download Document"
        >
          <Download className="w-4 h-4" />
        </a>
        {canDelete && (
          <button
            onClick={() => onDelete(file)}
            className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
            title="Delete File"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
}

// ─── Subject Card (With Unit Tabs) ───────────────────────────────────────────
function RedesignedSubjectCard({
  subject,
  className,
  canDeleteItem,
  onDeleteSubject,
  onDeleteUnit,
  onDeleteFile,
  onPreviewFile
}) {
  const [activeUnitName, setActiveUnitName] = useState("Unit 1");

  const units = subject.units || [];

  const activeFiles = useMemo(() => {
    const matchingUnit = units.find(u => u.name === activeUnitName);
    if (!matchingUnit) return [];
    return matchingUnit.files.map(f => ({ ...f, unit_name: matchingUnit.name, unit_id: matchingUnit.id }));
  }, [units, activeUnitName]);

  const activeUnitObj = units.find(u => u.name === activeUnitName);
  const totalFiles = units.reduce((acc, u) => acc + (u.files?.length || 0), 0);

  return (
    <div className="relative overflow-hidden bg-white border border-[#DCE8CE] rounded-3xl p-5 shadow-sm hover:shadow-md hover:border-[#B5D7A8] transition-all flex flex-col justify-between">
      <div>
        {/* Card Top Header */}
        <div className="flex items-start justify-between gap-3 pt-1 mb-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#2EA444] to-[#176E28] flex items-center justify-center text-white shadow-md shadow-emerald-600/20 shrink-0">
              <BookMarked className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                <span className="px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider text-white bg-[#248D37] rounded-md shadow-2xs">
                  {className.replace("_", " ")}
                </span>
                <span className="px-2 py-0.5 text-[10px] font-bold text-[#425448] bg-[#F2F7EC] border border-[#DCE8CE] rounded-md">
                  {subject.semester === 2 ? "Even Sem" : "Odd Sem"}
                </span>
                <span className="text-[11px] text-[#647769] font-bold">
                  {units.length} units · {totalFiles} files
                </span>
              </div>
              <h3 className="font-extrabold text-[#15241A] text-base truncate">
                {subject.name}
              </h3>
            </div>
          </div>

          {canDeleteItem(subject) && (
            <button
              onClick={() => onDeleteSubject({ type: "subject", id: subject.id, className, name: subject.name })}
              className="p-2 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-colors shrink-0 cursor-pointer"
              title="Delete Subject"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Segmented Unit Filter Tabs */}
        <div className="bg-[#F4F8EF] p-1 rounded-2xl border border-[#E2EBD9] grid grid-cols-5 gap-1 mb-4">
          {UNIT_OPTIONS.map(unitName => {
            const hasUnit = units.some(u => u.name === unitName);
            const isActive = activeUnitName === unitName;
            return (
              <button
                key={unitName}
                onClick={() => setActiveUnitName(unitName)}
                className={`py-2 px-1 rounded-xl text-xs font-bold transition-all text-center flex items-center justify-center gap-1.5 cursor-pointer ${
                  isActive
                    ? "bg-[#248D37] text-white shadow-xs"
                    : hasUnit
                    ? "bg-white text-[#15241A] hover:bg-white border border-transparent"
                    : "text-[#8C9D90]"
                }`}
              >
                <span>{unitName}</span>
                {hasUnit && <span className={`w-1.5 h-1.5 rounded-full ${isActive ? "bg-white" : "bg-[#248D37]"}`} />}
              </button>
            );
          })}
        </div>

        {/* Files List in Active Unit */}
        <div className="space-y-2 max-h-[260px] overflow-y-auto pr-1 scrollbar-thin">
          {activeFiles.length === 0 ? (
            <div className="py-8 text-center bg-[#FAFDF7] border border-dashed border-[#D3E1C7] rounded-2xl space-y-1">
              <FolderOpen className="w-8 h-8 mx-auto text-[#B5C7B8]" />
              <p className="text-xs font-semibold text-[#7A8D80]">No notes uploaded for {activeUnitName}</p>
            </div>
          ) : (
            activeFiles.map(file => (
              <FileItemCard
                key={file.id}
                file={file}
                canDelete={canDeleteItem(file)}
                onDelete={(f) => onDeleteFile({
                  type: "file", id: f.id,
                  className,
                  subjectId: subject.id,
                  unitId: file.unit_id,
                  name: f.file_name
                })}
                onPreview={onPreviewFile}
              />
            ))
          )}
        </div>
      </div>

      {/* Card Footer Meta */}
      <div className="mt-4 pt-3 border-t border-[#EEF4E7] flex items-center justify-between text-xs text-[#647769] font-semibold">
        <span className="flex items-center gap-1.5">
          <User className="w-3.5 h-3.5 text-[#7D8F82]" /> Created by {subject.created_by?.name || "Faculty"}
        </span>
        {activeUnitObj && canDeleteItem(activeUnitObj) && (
          <button
            onClick={() => onDeleteUnit({
              type: "unit", id: activeUnitObj.id,
              className, subjectId: subject.id, name: activeUnitObj.name
            })}
            className="text-red-500 hover:text-red-600 text-xs font-bold flex items-center gap-1 transition-colors cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" /> Delete {activeUnitName}
          </button>
        )}
      </div>
    </div>
  );
}

// ─── Main Page ───────────────────────────────────────────────────────────────
export default function FacultyNotesPage() {
  const { user } = useAuth();
  const { unreadCount } = useNotificationContext();
  const queryClient = useQueryClient();
  const toast = useToast();
  const pageRef = useRef(null);

  const [uploadOpen, setUploadOpen] = useState(false);
  const [uploadPreset, setUploadPreset] = useState({ className: "", semester: 1 });
  const [previewFile, setPreviewFile] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [isMailModalOpen, setIsMailModalOpen] = useState(false);

  // Filter & Layout States
  const [selectedClassFilter, setSelectedClassFilter] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState("grid"); // grid (Study Shelf) | list
  const [expandedSubjects, setExpandedSubjects] = useState({});
  const [activeBookModal, setActiveBookModal] = useState(null); // { book, semester, classFilter }

  const isStaff = user?.role === "FACULTY" || user?.role === "HOD";
  const isHOD = user?.role === "HOD";

  const { data, isLoading, error } = useQuery({
    queryKey: ["notes-all"],
    queryFn: () => getAllNotes().then(r => r.data),
    staleTime: 30000,
  });

  const classes = data?.classes || [];
  const targetClasses = data?.target_classes || [];

  const allSubjects = useMemo(() => {
    return classes.flatMap(c => c.subjects.map(s => ({ ...s, class_name: c.class_name })));
  }, [classes]);

  // Class filter pill lists for UG & PG shelves
  const ugFilterPills = useMemo(() => {
    if (isHOD || targetClasses.length === 0) return ALL_UG_CLASSES;
    return ALL_UG_CLASSES.filter(c => targetClasses.includes(c));
  }, [isHOD, targetClasses]);

  const pgFilterPills = useMemo(() => {
    if (isHOD || targetClasses.length === 0) return ALL_PG_CLASSES;
    return ALL_PG_CLASSES.filter(c => targetClasses.includes(c));
  }, [isHOD, targetClasses]);

  const showUgShelf = isHOD || ugFilterPills.length > 0 || pgFilterPills.length === 0;
  const showPgShelf = isHOD || pgFilterPills.length > 0 || ugFilterPills.length === 0;

  // Compute Odd/Even subject counts for each of the 5 Year Books
  const yearStats = useMemo(() => {
    const groups = {
      UG_Y1: ["UG_1A", "UG_1B"],
      UG_Y2: ["UG_2A", "UG_2B"],
      UG_Y3: ["UG_3A", "UG_3B"],
      PG_Y1: ["PG_1A"],
      PG_Y2: ["PG_2A"],
    };

    const result = {};
    Object.entries(groups).forEach(([key, groupClasses]) => {
      const relevantClasses =
        selectedClassFilter !== "ALL" && groupClasses.includes(selectedClassFilter)
          ? [selectedClassFilter]
          : groupClasses;

      const matchingSubjects = allSubjects.filter(s => relevantClasses.includes(s.class_name));
      const oddCount = matchingSubjects.filter(s => Number(s.semester || 1) === 1).length;
      const evenCount = matchingSubjects.filter(s => Number(s.semester) === 2).length;
      result[key] = { oddCount, evenCount };
    });
    return result;
  }, [allSubjects, selectedClassFilter]);

  useEffect(() => {
    if (pageRef.current) {
      gsap.from(pageRef.current, { opacity: 0, y: 12, duration: 0.35, ease: "power3.out" });
    }
  }, []);

  const toggleSubject = (subjectId) => {
    setExpandedSubjects(prev => ({ ...prev, [subjectId]: !prev[subjectId] }));
  };

  const handleDelete = async () => {
    if (!confirmDelete) return;
    setDeleting(true);
    try {
      const { type, id, className, subjectId, unitId } = confirmDelete;
      if (type === "subject") {
        await deleteSubject(className, id);
      } else if (type === "unit") {
        await deleteUnit(className, subjectId, id);
      } else if (type === "file") {
        await deleteFile(className, subjectId, unitId, id);
      }
      toast.add(`${confirmDelete.name} deleted`);
      queryClient.invalidateQueries({ queryKey: ["notes-all"] });
    } catch (err) {
      toast.add(err.response?.data?.error || "Delete failed", "error");
    } finally {
      setDeleting(false);
      setConfirmDelete(null);
    }
  };

  const canDeleteItem = (item) => {
    if (user?.role === "HOD") return true;
    if (user?.role === "FACULTY") return item.created_by?.id === user.id || item.uploaded_by?.id === user.id;
    return false;
  };

  // Filter logic for Search & List View
  const filteredClasses = useMemo(() => {
    let list = classes;

    if (selectedClassFilter !== "ALL") {
      list = list.filter(c => c.class_name === selectedClassFilter);
    }

    if (!searchQuery.trim()) return list;

    const q = searchQuery.toLowerCase();
    return list.map(c => ({
      ...c,
      subjects: c.subjects.filter(s =>
        s.name.toLowerCase().includes(q) ||
        c.class_name.replace("_", " ").toLowerCase().includes(q) ||
        s.units.some(u => u.name.toLowerCase().includes(q)) ||
        s.units.some(u => u.files.some(f => f.file_name.toLowerCase().includes(q)))
      )
    })).filter(c => c.subjects.length > 0);
  }, [classes, selectedClassFilter, searchQuery]);

  // Subjects shown inside the opened Book / Semester Modal
  const modalSubjects = useMemo(() => {
    if (!activeBookModal) return [];
    const { book, semester, classFilter } = activeBookModal;
    const allowedClasses =
      classFilter && classFilter !== "ALL" ? [classFilter] : book.classes;
    return allSubjects.filter(
      s => allowedClasses.includes(s.class_name) && Number(s.semester || 1) === Number(semester)
    );
  }, [activeBookModal, allSubjects]);

  const modalSemesterCounts = useMemo(() => {
    if (!activeBookModal) return { odd: 0, even: 0 };
    const { book, classFilter } = activeBookModal;
    const allowedClasses =
      classFilter && classFilter !== "ALL" ? [classFilter] : book.classes;
    const list = allSubjects.filter(s => allowedClasses.includes(s.class_name));
    return {
      odd: list.filter(s => Number(s.semester || 1) === 1).length,
      even: list.filter(s => Number(s.semester) === 2).length,
    };
  }, [activeBookModal, allSubjects]);

  const openUploadModal = (presetClass = "", presetSemester = 1) => {
    setUploadPreset({ className: presetClass, semester: presetSemester });
    setUploadOpen(true);
  };

  const handleOpenYearSemester = (book, semester) => {
    const initialFilter =
      selectedClassFilter !== "ALL" && book.classes.includes(selectedClassFilter)
        ? selectedClassFilter
        : "ALL";
    setActiveBookModal({ book, semester, classFilter: initialFilter });
  };

  const hasSearch = searchQuery.trim().length > 0;

  return (
    <>
      <div
        ref={pageRef}
        className="relative -mx-4 px-4 lg:px-6 pt-2.5 pb-2 min-h-[calc(100vh-5.25rem)] lg:min-h-[calc(100vh-1.25rem)] flex flex-col justify-between font-['Plus_Jakarta_Sans','Inter',sans-serif]"
        style={{
          background:
            "radial-gradient(65% 45% at 50% 0%, rgba(255, 237, 189, 0.35) 0%, rgba(250, 247, 236, 0.92) 55%, #F8F5EC 100%)",
        }}
      >
        <ToastStack toasts={toast.toasts} />

        {/* Ceiling Pendant Lamp (Centered at top edge on desktop) */}
        <HangingCeilingLamp />

        {/* ═══════════════════════════════════════════════════
             TOP HEADER: Study Library Title + Vines/Shelf + Mail/Bell + Search
           ═══════════════════════════════════════════════════ */}
        <header className="relative z-20 flex flex-col lg:flex-row lg:items-start justify-between gap-3 mb-2.5 min-[1440px]:mb-3.5">
          {/* Left: Open Green Book + Title */}
          <div className="flex items-center gap-3.5 pt-1 lg:pt-2.5">
            <OpenGreenBookLogo className="w-12 h-10 min-[1440px]:w-14 min-[1440px]:h-11" />
            <div>
              <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-[#66786B] leading-none mb-1">
                Study Library
              </p>
              <h1 className="text-[24px] min-[1440px]:text-[29px] font-extrabold text-[#15241A] tracking-tight leading-none">
                Notes &amp; Docs
              </h1>
              <p className="text-[11.5px] min-[1440px]:text-[12.5px] text-[#5B6D60] font-medium mt-1">
                Organize, access, and share class-wise study materials in one place.
              </p>
            </div>
          </div>

          {/* Right: Top Vines/Wall Shelf + Inline Mail/Bell Capsule + Search Pill */}
          <div className="flex flex-col items-stretch lg:items-end gap-2">
            <div className="hidden lg:flex items-start justify-end gap-3">
              <HangingVinesAndWallShelf />

              {/* Inline Botanical Mail & Bell Box (mirrors TopBar on lg+) */}
              <div className="botanical-action-box p-1 flex items-center gap-1 relative shrink-0 mt-0.5">
                {isHOD && (
                  <>
                    <button
                      type="button"
                      onClick={() => setIsMailModalOpen(true)}
                      className="w-9 h-9 rounded-full flex items-center justify-center text-[#2B4232] hover:bg-[#E7F0DF] hover:text-[#155C23] transition-colors cursor-pointer"
                      title="Compose Department Mail"
                      aria-label="Compose Department Mail"
                    >
                      <Mail className="w-[18px] h-[18px] stroke-[1.9]" />
                    </button>
                    <div className="w-px h-5 bg-[#DCE8CE]" />
                  </>
                )}

                <div className="relative flex items-center">
                  <button
                    id="navbar-notif-btn"
                    type="button"
                    onClick={() => setNotifOpen(o => !o)}
                    className="relative w-9 h-9 rounded-full flex items-center justify-center text-[#2B4232] hover:bg-[#E7F0DF] hover:text-[#155C23] transition-colors cursor-pointer"
                    title="Notifications"
                    aria-label="Notifications"
                  >
                    <Bell
                      className={`w-[18px] h-[18px] stroke-[1.9] ${
                        unreadCount > 0 ? "animate-[wiggle_1s_ease-in-out_infinite]" : ""
                      }`}
                    />
                    {unreadCount > 0 && (
                      <span className="absolute -top-0.5 -right-0.5 min-w-[17px] h-[17px] rounded-full flex items-center justify-center text-white font-bold leading-none bg-[#1F7D31] text-[9px] px-1 shadow-sm border-2 border-[#FBFDF8]">
                        {unreadCount > 99 ? "99+" : unreadCount}
                      </span>
                    )}
                  </button>
                  <NotificationsPanel open={notifOpen} onClose={() => setNotifOpen(false)} />
                </div>
              </div>
            </div>

            {/* Search Pill + Optional Staff Upload Action */}
            <div className="flex items-center gap-2 justify-end">
              {isStaff && (
                <button
                  type="button"
                  onClick={() =>
                    openUploadModal(selectedClassFilter !== "ALL" ? selectedClassFilter : "", 1)
                  }
                  className="inline-flex items-center gap-1.5 px-3.5 h-9 rounded-full text-xs font-bold text-white bg-gradient-to-r from-[#2EA444] to-[#197229] hover:brightness-105 shadow-[0_4px_12px_-3px_rgba(25,114,41,0.4)] transition-all active:scale-95 shrink-0 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                  <span>Upload Notes</span>
                </button>
              )}

              <div className="relative w-full sm:w-[270px] xl:w-[320px]">
                <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#7A8B7E] pointer-events-none" />
                <input
                  type="text"
                  placeholder="Search subjects, notes or files..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="w-full h-9 pl-9 pr-8 rounded-full border border-[#E5DEC9] bg-white/95 text-[#15241A] placeholder:text-[#88988B] text-xs font-medium shadow-[0_3px_12px_-6px_rgba(80,60,20,0.18)] focus:outline-none focus:ring-2 focus:ring-[#248D37]/20 focus:border-[#248D37] transition-all"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#7A8B7E] hover:text-[#15241A] p-0.5 cursor-pointer"
                    title="Clear search"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </header>

        {/* ═══════════════════════════════════════════════════
             MAIN CONTENT: Shelves (Default) | Search Results | List View
           ═══════════════════════════════════════════════════ */}
        <div className="flex-1 flex flex-col justify-center">
          {isLoading ? (
            <div className="flex justify-center items-center py-24">
              <Spinner size="lg" />
            </div>
          ) : error ? (
            <div className="bg-red-50 border border-red-200 rounded-2xl p-8 text-center text-red-600">
              <AlertCircle className="w-10 h-10 mx-auto mb-2 opacity-80" />
              <p className="font-semibold">Failed to load notes</p>
            </div>
          ) : hasSearch ? (
            /* ── SEARCH RESULTS VIEW ── */
            <div className="space-y-4 pb-6">
              <div className="flex flex-wrap items-center justify-between gap-2 bg-white/90 border border-[#E5DEC9] rounded-2xl px-4 py-2.5 shadow-xs">
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#1D632B] hover:bg-[#EBF7DC] px-2.5 py-1 rounded-full transition-colors cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    Back to Shelves
                  </button>
                  <span className="text-xs font-semibold text-[#5E6F63]">
                    Search results for <span className="font-bold text-[#15241A]">"{searchQuery}"</span>
                  </span>
                </div>
                <span className="text-xs font-bold text-[#1D632B] bg-[#EBF7DC] px-2.5 py-0.5 rounded-full">
                  {filteredClasses.reduce((sum, c) => sum + c.subjects.length, 0)} subjects found
                </span>
              </div>

              {filteredClasses.length === 0 ? (
                <EmptyState
                  icon={FolderOpen}
                  title="No matching notes found"
                  description="Try searching with another subject name, unit, or file name."
                />
              ) : (
                <div className="space-y-6">
                  {filteredClasses.map(cls => (
                    <div key={cls.class_name} className="space-y-3">
                      <div className="flex items-center gap-2">
                        <span className="px-3 py-1 text-xs font-black uppercase tracking-wider text-white bg-[#248D37] rounded-lg shadow-xs">
                          {cls.class_name.replace("_", " ")}
                        </span>
                        <span className="text-xs text-[#647769] font-semibold">
                          {cls.subjects.length} {cls.subjects.length === 1 ? "subject" : "subjects"}
                        </span>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {cls.subjects.map(subject => (
                          <RedesignedSubjectCard
                            key={subject.id}
                            subject={subject}
                            className={cls.class_name}
                            canDeleteItem={canDeleteItem}
                            onDeleteSubject={setConfirmDelete}
                            onDeleteUnit={setConfirmDelete}
                            onDeleteFile={setConfirmDelete}
                            onPreviewFile={setPreviewFile}
                          />
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : viewMode === "list" ? (
            /* ── LIST VIEW (Accordion) ── */
            <div className="space-y-4 pb-6 self-start w-full">
              <div className="flex flex-wrap items-center justify-between gap-3 bg-white/95 border border-[#E5DEC9] rounded-2xl px-4 py-2.5 shadow-xs">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <button
                    type="button"
                    onClick={() => setSelectedClassFilter("ALL")}
                    className={`px-3 py-1 rounded-full text-xs font-bold transition-all cursor-pointer border ${
                      selectedClassFilter === "ALL"
                        ? "bg-[#175123] text-white border-[#12401B]"
                        : "bg-white text-[#4A5B4E] border-[#E4DEC9] hover:bg-[#F3EFE2]"
                    }`}
                  >
                    All Classes
                  </button>
                  {targetClasses.map(c => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setSelectedClassFilter(selectedClassFilter === c ? "ALL" : c)}
                      className={`px-2.5 py-1 rounded-full text-xs font-bold transition-all cursor-pointer border ${
                        selectedClassFilter === c
                          ? "bg-[#175123] text-white border-[#12401B]"
                          : "bg-white text-[#4A5B4E] border-[#E4DEC9] hover:bg-[#F3EFE2]"
                      }`}
                    >
                      {c.replace("_", " ")}
                    </button>
                  ))}
                </div>

                <div className="flex items-center p-0.5 bg-white border border-[#E4DEC9] rounded-full shadow-2xs">
                  <button
                    type="button"
                    onClick={() => setViewMode("grid")}
                    className="w-7 h-7 rounded-full flex items-center justify-center text-[#6D7D71] hover:text-[#15241A] transition-all cursor-pointer"
                    title="Shelf View"
                  >
                    <LayoutGrid className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode("list")}
                    className="w-7 h-7 rounded-full flex items-center justify-center bg-[#248D37] text-white shadow-xs transition-all cursor-pointer"
                    title="List View"
                  >
                    <List className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {filteredClasses.length === 0 ? (
                <EmptyState
                  icon={FolderOpen}
                  title="No notes found"
                  description={isStaff ? "Upload notes or adjust your class filter." : "No study materials available yet."}
                  action={isStaff ? (
                    <Button onClick={() => openUploadModal()} className="gap-2 mt-2">
                      <Plus className="w-4 h-4" /> Upload Notes
                    </Button>
                  ) : null}
                />
              ) : (
                <div className="space-y-4">
                  {filteredClasses.map(cls => (
                    <div key={cls.class_name} className="bg-white border border-[#E5DEC9] rounded-2xl p-4 shadow-xs space-y-3">
                      <div className="flex items-center gap-2">
                        <span className="px-3 py-1 text-xs font-bold uppercase tracking-wider text-white bg-[#248D37] rounded-lg">
                          {cls.class_name.replace("_", " ")}
                        </span>
                        <span className="text-xs text-[#647769] font-semibold">
                          {cls.subjects.length} {cls.subjects.length === 1 ? "subject" : "subjects"}
                        </span>
                      </div>

                      <div className="space-y-2.5">
                        {cls.subjects.map(subject => (
                          <div key={subject.id} className="border border-[#DCE8CE] rounded-xl overflow-hidden bg-[#FAFDF7]">
                            <div
                              onClick={() => toggleSubject(subject.id)}
                              className="flex items-center justify-between p-3.5 cursor-pointer hover:bg-[#F1F7EA] transition-colors select-none"
                            >
                              <div className="flex items-center gap-3 min-w-0">
                                {expandedSubjects[subject.id] ? (
                                  <ChevronDown className="w-4 h-4 text-[#5E6F63] shrink-0" />
                                ) : (
                                  <ChevronRight className="w-4 h-4 text-[#5E6F63] shrink-0" />
                                )}
                                <BookMarked className="w-4.5 h-4.5 text-[#248D37] shrink-0" />
                                <span className="font-bold text-[#15241A] text-sm truncate">{subject.name}</span>
                                <span className="px-2 py-0.5 text-[11px] font-bold bg-[#EBF7DC] text-[#1D632B] rounded-md">
                                  {subject.semester === 2 ? "Even Sem" : "Odd Sem"}
                                </span>
                                <span className="px-2 py-0.5 text-[11px] font-semibold bg-white border border-[#DCE8CE] text-[#5E6F63] rounded-md">
                                  {subject.units.length} units
                                </span>
                              </div>
                              <div className="flex items-center gap-3" onClick={e => e.stopPropagation()}>
                                <span className="text-xs text-[#647769] font-medium hidden sm:inline">
                                  by {subject.created_by?.name}
                                </span>
                                {canDeleteItem(subject) && (
                                  <button
                                    onClick={() => setConfirmDelete({ type: "subject", id: subject.id, className: cls.class_name, name: subject.name })}
                                    className="p-1.5 text-gray-400 hover:text-red-500 rounded-lg hover:bg-red-50 transition-colors cursor-pointer"
                                    title="Delete subject"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                )}
                              </div>
                            </div>

                            {expandedSubjects[subject.id] && (
                              <div className="p-4 pt-1 space-y-3 border-t border-[#E6EFE0] bg-white">
                                {subject.units.map(unit => (
                                  <div key={unit.id} className="space-y-2">
                                    <div className="flex items-center justify-between font-semibold text-xs text-[#324638] uppercase tracking-wider pt-2">
                                      <span className="flex items-center gap-1.5">
                                        <FolderOpen className="w-4 h-4 text-[#248D37]" /> {unit.name} ({unit.files.length} files)
                                      </span>
                                      {canDeleteItem(unit) && (
                                        <button
                                          onClick={() => setConfirmDelete({ type: "unit", id: unit.id, className: cls.class_name, subjectId: subject.id, name: unit.name })}
                                          className="text-red-500 hover:underline text-[11px] cursor-pointer"
                                        >
                                          Delete Unit
                                        </button>
                                      )}
                                    </div>
                                    <div className="space-y-2">
                                      {unit.files.map(file => (
                                        <FileItemCard
                                          key={file.id}
                                          file={file}
                                          canDelete={canDeleteItem(file)}
                                          onDelete={(f) => setConfirmDelete({
                                            type: "file", id: f.id,
                                            className: cls.class_name,
                                            subjectId: subject.id,
                                            unitId: unit.id,
                                            name: f.file_name
                                          })}
                                          onPreview={setPreviewFile}
                                        />
                                      ))}
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            /* ── DEFAULT STUDY LIBRARY TWO-SHELF VIEW ── */
            <StudyLibraryShelf
              ugFilterPills={ugFilterPills}
              pgFilterPills={pgFilterPills}
              selectedClassFilter={selectedClassFilter}
              onSelectClassFilter={setSelectedClassFilter}
              viewMode={viewMode}
              onChangeViewMode={setViewMode}
              yearStats={yearStats}
              onOpenYearSemester={handleOpenYearSemester}
              showUgShelf={showUgShelf}
              showPgShelf={showPgShelf}
            />
          )}
        </div>
      </div>

      {/* ═══════════════════════════════════════════════════
           YEAR BOOK / SEMESTER READER MODAL
         ═══════════════════════════════════════════════════ */}
      <Modal
        open={!!activeBookModal}
        onClose={() => setActiveBookModal(null)}
        title={
          activeBookModal
            ? `${activeBookModal.book.title} — ${activeBookModal.semester === 2 ? "Even Semester" : "Odd Semester"}`
            : ""
        }
        size="xl"
      >
        {activeBookModal && (
          <div className="flex flex-col max-h-[75vh] space-y-4">
            {/* Modal Toolbar: Semester Switcher + Section Filter + Upload */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-gray-200 shrink-0">
              <div className="flex items-center gap-2 flex-wrap">
                {/* Odd / Even Semester Toggle */}
                <div className="flex p-1 bg-[#F2F7EC] border border-[#DCE8CE] rounded-xl">
                  {[
                    { sem: 1, label: "Odd Semester", count: modalSemesterCounts.odd },
                    { sem: 2, label: "Even Semester", count: modalSemesterCounts.even },
                  ].map(tab => {
                    const active = Number(activeBookModal.semester) === tab.sem;
                    return (
                      <button
                        key={tab.sem}
                        type="button"
                        onClick={() =>
                          setActiveBookModal(prev => ({ ...prev, semester: tab.sem }))
                        }
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                          active
                            ? "bg-[#248D37] text-white shadow-xs"
                            : "text-[#425448] hover:text-[#15241A]"
                        }`}
                      >
                        <Calendar className="w-3.5 h-3.5" />
                        <span>{tab.label}</span>
                        <span
                          className={`text-[10px] px-1.5 rounded-full tabular-nums ${
                            active ? "bg-white/20 text-white" : "bg-white text-[#1D632B]"
                          }`}
                        >
                          {tab.count}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Section Pills (when multiple sections in year, e.g. UG 1A / UG 1B) */}
                {activeBookModal.book.classes.filter(
                  c => isHOD || targetClasses.length === 0 || targetClasses.includes(c)
                ).length > 1 && (
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() =>
                        setActiveBookModal(prev => ({ ...prev, classFilter: "ALL" }))
                      }
                      className={`px-2.5 py-1 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                        activeBookModal.classFilter === "ALL"
                          ? "bg-[#15241A] text-white border-[#15241A]"
                          : "bg-white text-[#4A5B4E] border-gray-200 hover:bg-gray-50"
                      }`}
                    >
                      All
                    </button>
                    {activeBookModal.book.classes
                      .filter(c => isHOD || targetClasses.length === 0 || targetClasses.includes(c))
                      .map(cls => (
                        <button
                          key={cls}
                          type="button"
                          onClick={() =>
                            setActiveBookModal(prev => ({ ...prev, classFilter: cls }))
                          }
                          className={`px-2.5 py-1 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                            activeBookModal.classFilter === cls
                              ? "bg-[#15241A] text-white border-[#15241A]"
                              : "bg-white text-[#4A5B4E] border-gray-200 hover:bg-gray-50"
                          }`}
                        >
                          {cls.replace("_", " ")}
                        </button>
                      ))}
                  </div>
                )}
              </div>

              {isStaff && (
                <button
                  type="button"
                  onClick={() => {
                    const presetCls =
                      activeBookModal.classFilter !== "ALL"
                        ? activeBookModal.classFilter
                        : activeBookModal.book.classes.find(c => targetClasses.includes(c)) ||
                          activeBookModal.book.classes[0] ||
                          "";
                    openUploadModal(presetCls, activeBookModal.semester);
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-[#2EA444] to-[#197229] hover:brightness-105 shadow-sm transition-all cursor-pointer shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Upload Notes
                </button>
              )}
            </div>

            {/* Subjects Grid */}
            <div className="flex-1 overflow-y-auto pr-1 scrollbar-thin">
              {modalSubjects.length === 0 ? (
                <div className="py-12 text-center bg-[#FAFDF7] border border-dashed border-[#D3E1C7] rounded-2xl space-y-2">
                  <FolderOpen className="w-10 h-10 mx-auto text-[#9EB3A2]" />
                  <p className="text-sm font-bold text-[#324638]">
                    No subjects in {activeBookModal.semester === 2 ? "Even Semester" : "Odd Semester"} yet
                  </p>
                  <p className="text-xs text-[#647769]">
                    {isStaff
                      ? "Upload study materials to populate this semester."
                      : "Check back later when your faculty uploads materials."}
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pb-2">
                  {modalSubjects.map(subject => (
                    <RedesignedSubjectCard
                      key={subject.id}
                      subject={subject}
                      className={subject.class_name}
                      canDeleteItem={canDeleteItem}
                      onDeleteSubject={setConfirmDelete}
                      onDeleteUnit={setConfirmDelete}
                      onDeleteFile={setConfirmDelete}
                      onPreviewFile={setPreviewFile}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>

      {/* Upload Modal */}
      <UploadModal
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
        targetClasses={targetClasses}
        existingSubjects={allSubjects}
        onSuccess={() => queryClient.invalidateQueries({ queryKey: ["notes-all"] })}
        toast={toast}
        initialClass={uploadPreset.className}
        initialSemester={uploadPreset.semester}
      />

      {/* File Preview Modal */}
      <Modal open={!!previewFile} onClose={() => setPreviewFile(null)} title={previewFile?.file_name || "File Preview"} size="xl">
        <div className="flex flex-col h-[75vh]">
          <div className="flex items-center justify-between pb-3 mb-3 border-b border-gray-200 shrink-0">
            <span className="text-xs font-semibold text-gray-500">
              {previewFile?.file_type?.toUpperCase()} Document
            </span>
            <a
              href={previewFile?.file_url}
              download
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-[#248D37] rounded-lg hover:bg-[#1A742B] transition-colors"
            >
              <Download className="w-3.5 h-3.5" /> Download File
            </a>
          </div>
          <iframe
            src={getPreviewUrl(previewFile)}
            title={previewFile?.file_name}
            className="w-full flex-1 rounded-xl border border-gray-200 bg-gray-50"
          />
        </div>
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={!!confirmDelete}
        onClose={() => setConfirmDelete(null)}
        onConfirm={handleDelete}
        title={`Delete ${confirmDelete?.type}?`}
        message={`Are you sure you want to delete "${confirmDelete?.name}"? This action cannot be undone.`}
        danger
        confirmText={deleting ? "Deleting..." : "Delete"}
      />

      {/* Department Mail Composer (Triggered from top-right action box) */}
      <MailComposerModal
        isOpen={isMailModalOpen}
        onClose={() => setIsMailModalOpen(false)}
      />
    </>
  );
}
