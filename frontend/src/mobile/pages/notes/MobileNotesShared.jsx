import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import {
  BookMarked, Plus, Trash2, X, Check, Loader2,
  FolderOpen, Download, AlertCircle, UploadCloud, Eye, User
} from "lucide-react";
import { createSubject, createUnit, uploadFiles } from "../../../api/notes";
import BottomSheet from "../../layout/BottomSheet";
import { Button } from "../../../components/ui/Button";
import {
  CURRENT_ACADEMIC_YEAR,
  UNIT_OPTIONS,
  getFileTypeDetails,
  getPreviewUrl,
  getSubjectTheme,
} from "../../../pages/notes/notesMeta";

// ─── Toast Hook ───────────────────────────────────────────────────────────────
export function useMobileToast() {
  const [toasts, setToasts] = useState([]);
  const add = useCallback((msg, type = "success") => {
    const id = Date.now().toString(36);
    setToasts(p => [...p, { id, msg, type }]);
    setTimeout(() => setToasts(p => p.filter(t => t.id !== id)), 3500);
  }, []);
  return { toasts, add };
}

export function MobileToastStack({ toasts }) {
  if (!toasts.length) return null;
  return (
    <div
      className="fixed left-4 right-4 z-[9999] flex flex-col gap-2 pointer-events-none"
      style={{ bottom: "calc(80px + env(safe-area-inset-bottom, 0px))" }}
    >
      {toasts.map(t => (
        <div
          key={t.id}
          className={`flex items-center gap-2.5 px-4 py-3 rounded-xl shadow-xl text-xs font-semibold pointer-events-auto ${
            t.type === "success" ? "bg-[#248D37] text-white" : "bg-slate-900 text-white"
          }`}
        >
          {t.type === "success" ? <Check className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
          <span className="flex-1">{t.msg}</span>
        </div>
      ))}
    </div>
  );
}

// ─── Create Subject Bottom Sheet ──────────────────────────────────────────────
export function CreateSubjectSheet({
  open,
  onClose,
  targetClasses,
  onSuccess,
  toast,
  initialClass = "",
  initialSemester = 1,
  yearLabel = "",
  hasMultipleSections = false,
}) {
  const [selectedClass, setSelectedClass] = useState(initialClass || "");
  const [subjectName, setSubjectName] = useState("");
  const [semester, setSemester] = useState(initialSemester || 1);
  const [saving, setSaving] = useState(false);

  const inputCls = "w-full px-4 py-3 rounded-xl border border-[#DCE8CE] bg-[#FAFDF7] text-[#15241A] text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#248D37]/20 focus:border-[#248D37]";

  useEffect(() => {
    if (open) {
      setSelectedClass(initialClass || targetClasses[0] || "");
      setSemester(initialSemester || 1);
      setSubjectName("");
    }
  }, [open, initialClass, initialSemester, targetClasses]);

  const handleCreate = async () => {
    const targetCls = selectedClass || targetClasses[0] || "";
    if (!targetCls) { toast.add("Please select a class section", "error"); return; }
    if (!subjectName.trim()) { toast.add("Please enter a subject name", "error"); return; }

    setSaving(true);
    try {
      await createSubject(targetCls, {
        name: subjectName.trim(),
        academic_year: CURRENT_ACADEMIC_YEAR,
        semester: Number(semester) || 1,
      });
      toast.add(
        yearLabel
          ? `Subject "${subjectName.trim()}" created for ${yearLabel}${hasMultipleSections ? " (Section A & B)" : ""}`
          : `Subject "${subjectName.trim()}" added`
      );
      onSuccess();
      onClose();
    } catch (err) {
      toast.add(err.response?.data?.error || "Failed to create subject", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <BottomSheet open={open} onClose={onClose} title="Add New Subject">
      <div className="space-y-4 pb-6">
        {yearLabel ? (
          <div className="px-3.5 py-2.5 rounded-xl bg-[#F4EFE2]/70 border border-[#E5DEC9] flex items-center justify-between gap-2">
            <div>
              <p className="text-[9.5px] font-black text-[#6B7E70] uppercase tracking-widest">
                Academic Year Scope
              </p>
              <p className="text-xs font-extrabold text-[#142318] mt-0.5">
                {yearLabel}
                {hasMultipleSections ? " · Section A & B" : ""}
              </p>
            </div>
            {hasMultipleSections && (
              <span className="px-2 py-0.5 rounded-lg bg-[#E7F6E3] text-[#196D29] text-[10px] font-extrabold shrink-0">
                Both Sections
              </span>
            )}
          </div>
        ) : (
          <div>
            <label className="block text-[10px] font-black text-[#647769] uppercase tracking-widest mb-1.5">Class Section</label>
            <select className={inputCls} value={selectedClass} onChange={e => setSelectedClass(e.target.value)}>
              <option value="">Select class...</option>
              {targetClasses.map(c => <option key={c} value={c}>{c.replace("_", " ")}</option>)}
            </select>
          </div>
        )}

        <div>
          <label className="block text-[10px] font-black text-[#647769] uppercase tracking-widest mb-1.5">Subject Name</label>
          <input
            className={inputCls}
            placeholder="e.g. ASP.NET, DBMS, Operating Systems..."
            value={subjectName}
            onChange={e => setSubjectName(e.target.value)}
          />
        </div>

        <div>
          <label className="block text-[10px] font-black text-[#647769] uppercase tracking-widest mb-1.5">Semester</label>
          <div className="flex gap-2">
            {[
              { val: 1, label: "Odd Semester" },
              { val: 2, label: "Even Semester" },
            ].map(opt => (
              <button
                key={opt.val}
                type="button"
                onClick={() => setSemester(opt.val)}
                className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-bold border transition-all ${
                  Number(semester) === opt.val
                    ? "bg-[#EBF7DC] text-[#1D632B] border-[#248D37]"
                    : "bg-[#FAFDF7] text-[#5E6F63] border-[#DCE8CE]"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex gap-2 pt-1">
          <Button variant="secondary" onClick={onClose} disabled={saving} className="flex-1 text-xs font-bold py-3 rounded-xl">
            Cancel
          </Button>
          <button
            type="button"
            onClick={handleCreate}
            disabled={saving}
            className="flex-1 py-3 rounded-xl bg-gradient-to-r from-[#2EA444] to-[#1A742B] text-white text-xs font-extrabold flex items-center justify-center gap-1.5 disabled:opacity-50"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
            Create Subject
          </button>
        </div>
      </div>
    </BottomSheet>
  );
}

// ─── Upload Bottom Sheet ───────────────────────────────────────────────────────
export function UploadSheet({
  open,
  onClose,
  targetClasses,
  existingSubjects,
  onSuccess,
  toast,
  initialClass = "",
  initialSemester = 1,
  initialSubjectId = "",
}) {
  const [selectedClass, setSelectedClass] = useState(initialClass || "");
  const [subjectMode, setSubjectMode] = useState("existing");
  const [selectedSubjectId, setSelectedSubjectId] = useState(initialSubjectId || "");
  const [newSubjectName, setNewSubjectName] = useState("");
  const [semester, setSemester] = useState(initialSemester || 1);
  const [selectedUnit, setSelectedUnit] = useState("");
  const [files, setFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const fileRef = useRef(null);

  const inputCls = "w-full px-4 py-3 rounded-xl border border-[#DCE8CE] bg-[#FAFDF7] text-[#15241A] text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#248D37]/20 focus:border-[#248D37] transition-all";

  useEffect(() => {
    if (open) {
      setSelectedClass(initialClass || "");
      setSemester(initialSemester || 1);
      setSelectedSubjectId(initialSubjectId ? String(initialSubjectId) : "");
      setSubjectMode("existing");
      setNewSubjectName("");
      setSelectedUnit("");
      setFiles([]);
      setProgress(0);
    }
  }, [open, initialClass, initialSemester, initialSubjectId]);

  const classSubjects = existingSubjects.filter(s => s.class_name === selectedClass);

  useEffect(() => {
    if (selectedClass && classSubjects.length === 0) setSubjectMode("new");
  }, [selectedClass, classSubjects.length]);

  const handleClassChange = (val) => {
    setSelectedClass(val);
    setSelectedSubjectId("");
    setNewSubjectName("");
    setSubjectMode("existing");
    setSelectedUnit("");
  };

  const handleFileChange = (e) => {
    const newFiles = Array.from(e.target.files);
    setFiles(prev => [...prev, ...newFiles]);
  };

  const removeFile = (idx) => setFiles(prev => prev.filter((_, i) => i !== idx));

  const handleUpload = async () => {
    if (!selectedClass || !selectedUnit) { toast.add("Please select class and unit", "error"); return; }
    if (subjectMode === "existing" && !selectedSubjectId) { toast.add("Please select a subject", "error"); return; }
    if (subjectMode === "new" && !newSubjectName.trim()) { toast.add("Please enter a subject name", "error"); return; }
    if (files.length === 0) { toast.add("Please select at least one file", "error"); return; }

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
          const { listUnits } = await import("../../../api/notes");
          const unitsRes = await listUnits(selectedClass, subjectId);
          const existing = unitsRes.data.units.find(u => u.name === selectedUnit);
          if (existing) { unitId = existing.id; } else { throw err; }
        } else { throw err; }
      }
      const formData = new FormData();
      files.forEach(f => formData.append("files", f));
      await uploadFiles(selectedClass, subjectId, unitId, formData, (e) => {
        if (e.total) setProgress(Math.round((e.loaded / e.total) * 100));
      });
      toast.add(`${files.length} file(s) uploaded successfully!`);
      setFiles([]); setProgress(0); setSelectedUnit("");
      onSuccess(); onClose();
    } catch (err) {
      toast.add(err.response?.data?.error || "Upload failed", "error");
    } finally { setUploading(false); }
  };

  return (
    <BottomSheet open={open} onClose={onClose} title="Upload Notes & Docs">
      <div className="space-y-4 pb-6">
        <div>
          <label className="block text-[10px] font-black text-[#647769] uppercase tracking-widest mb-1.5">Target Class</label>
          <select className={inputCls} value={selectedClass} onChange={e => handleClassChange(e.target.value)}>
            <option value="">Select class...</option>
            {targetClasses.map(c => <option key={c} value={c}>{c.replace("_", " ")}</option>)}
          </select>
        </div>

        {selectedClass && (
          <div>
            <label className="block text-[10px] font-black text-[#647769] uppercase tracking-widest mb-1.5">Subject</label>
            {classSubjects.length > 0 && (
              <div className="flex p-1 bg-[#F2F7EC] rounded-xl mb-2">
                <button
                  type="button"
                  onClick={() => setSubjectMode("existing")}
                  className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-bold transition-all ${subjectMode === "existing" ? "bg-white text-[#15241A] shadow-xs" : "text-[#5E6F63]"}`}
                >
                  Existing Subject
                </button>
                <button
                  type="button"
                  onClick={() => setSubjectMode("new")}
                  className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-bold transition-all ${subjectMode === "new" ? "bg-white text-[#15241A] shadow-xs" : "text-[#5E6F63]"}`}
                >
                  Create New
                </button>
              </div>
            )}
            {subjectMode === "existing" ? (
              <select className={inputCls} value={selectedSubjectId} onChange={e => setSelectedSubjectId(e.target.value)}>
                <option value="">Select subject...</option>
                {classSubjects.map(s => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.semester === 2 ? "Even Sem" : "Odd Sem"})
                  </option>
                ))}
              </select>
            ) : (
              <div className="space-y-2">
                <input
                  className={inputCls}
                  placeholder="Enter subject name..."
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
                      className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold border transition-all ${
                        Number(semester) === opt.val
                          ? "bg-[#EBF7DC] text-[#1D632B] border-[#248D37]"
                          : "bg-[#FAFDF7] text-[#5E6F63] border-[#DCE8CE]"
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

        {selectedClass && (
          <div>
            <label className="block text-[10px] font-black text-[#647769] uppercase tracking-widest mb-1.5">Unit</label>
            <div className="grid grid-cols-5 gap-1.5">
              {UNIT_OPTIONS.map(u => (
                <button
                  key={u}
                  type="button"
                  onClick={() => setSelectedUnit(u)}
                  className={`py-2 rounded-xl text-xs font-bold transition-all ${selectedUnit === u ? "bg-[#248D37] text-white shadow-xs" : "bg-[#F2F7EC] text-[#425448]"}`}
                >
                  {u.replace("Unit ", "U")}
                </button>
              ))}
            </div>
          </div>
        )}

        {selectedClass && (
          <div>
            <label className="block text-[10px] font-black text-[#647769] uppercase tracking-widest mb-1.5">Files</label>
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="w-full py-3.5 px-4 rounded-xl border-2 border-dashed border-[#CBE2B8] hover:border-[#248D37] bg-[#FAFDF7] flex items-center justify-center gap-2 text-xs font-bold text-[#324638] transition-colors"
            >
              <UploadCloud className="w-4 h-4 text-[#248D37]" />
              <span>Choose PDF, PPT, DOC files</span>
            </button>
            <input ref={fileRef} type="file" multiple accept=".pdf,.ppt,.pptx,.doc,.docx" onChange={handleFileChange} className="hidden" />
            {files.length > 0 && (
              <div className="mt-2 space-y-1.5">
                {files.map((f, i) => (
                  <div key={i} className="flex items-center justify-between p-2.5 bg-[#EBF7DC] border border-[#CBE2B8] rounded-xl">
                    <span className="text-xs font-bold text-[#15241A] truncate max-w-[210px]">{f.name}</span>
                    <button onClick={() => removeFile(i)} className="p-0.5 text-[#5E6F63] hover:text-red-600 shrink-0 ml-2">
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {uploading && progress > 0 && (
          <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
            <div className="bg-[#248D37] h-full transition-all duration-200" style={{ width: `${progress}%` }} />
          </div>
        )}

        <div className="flex gap-2 pt-1">
          <Button variant="secondary" onClick={onClose} disabled={uploading} className="flex-1 text-xs font-bold py-3 rounded-xl">Cancel</Button>
          <button
            onClick={handleUpload}
            disabled={uploading}
            className="flex-1 py-3 rounded-xl bg-gradient-to-r from-[#2EA444] to-[#1A742B] text-white text-xs font-extrabold flex items-center justify-center gap-2 disabled:opacity-50 transition-all active:scale-[0.98]"
          >
            {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <UploadCloud className="w-4 h-4" />}
            {uploading ? `Uploading ${progress}%...` : "Upload Notes"}
          </button>
        </div>
      </div>
    </BottomSheet>
  );
}

// ─── File Row Item ─────────────────────────────────────────────────────────────
export function MobileFileRow({ file, subject, canDeleteFile, onDeleteFile, onPreviewFile }) {
  const fd = getFileTypeDetails(file.file_type);
  const IconComp = fd.icon;

  return (
    <div className="flex items-center justify-between p-3 rounded-2xl bg-[#FCFBF8] border border-[#EAE4D5] transition-all gap-2.5 mb-2.5 last:mb-0">
      <div className="flex items-center gap-3 min-w-0 flex-1">
        <div className={`w-9 h-9 rounded-xl border ${fd.iconBg} ${fd.iconColor} flex items-center justify-center shrink-0`}>
          <IconComp className="w-4 h-4 stroke-[2]" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-[12.5px] font-extrabold text-[#142318] truncate leading-tight">{file.file_name}</p>
          <div className="flex items-center gap-2 mt-1">
            <span className={`inline-block px-1.5 py-0.5 rounded-md border text-[9px] font-black ${fd.badgeBg}`}>
              {fd.label}
            </span>
            <span className="text-[10.5px] text-[#647769] font-medium truncate">
              {file.uploaded_by?.name || "Faculty"}
            </span>
          </div>
        </div>
      </div>
      <div className="flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={() => onPreviewFile(file)}
          className="mobile-tappable w-9 h-9 rounded-xl bg-white border border-[#E5DEC9] flex items-center justify-center text-[#1C2D20] shadow-2xs"
          title="Preview"
          aria-label="Preview document"
        >
          <Eye className="w-4 h-4" />
        </button>
        <a
          href={file.file_url}
          download
          target="_blank"
          rel="noreferrer"
          className="mobile-tappable w-9 h-9 rounded-xl bg-white border border-[#E5DEC9] flex items-center justify-center text-[#1C2D20] shadow-2xs"
          title="Download"
          aria-label="Download document"
        >
          <Download className="w-4 h-4" />
        </a>
        {canDeleteFile && (
          <button
            type="button"
            onClick={() => onDeleteFile({ type: "file", id: file.id, className: file._className, subjectId: subject.id, unitId: file.unit_id, name: file.file_name })}
            className="mobile-tappable w-9 h-9 rounded-xl flex items-center justify-center text-slate-400 hover:text-red-500 hover:bg-red-50"
            title="Delete"
            aria-label="Delete document"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
}

// ─── Mobile Subject Card (Unit Tabs + Files) ──────────────────────────────────
export function MobileSubjectCard({
  subject,
  className,
  canDeleteItem,
  onDeleteSubject,
  onDeleteUnit,
  onDeleteFile,
  onPreviewFile,
  onUploadToSubject,
  initialUnitName = "Unit 1",
  inSheet = false,
  subjectIndex = 0,
}) {
  const [activeUnit, setActiveUnit] = useState(initialUnitName || "Unit 1");
  const units = subject.units || [];
  const theme = getSubjectTheme(subject.name, subjectIndex);
  const SubjectIcon = theme.Icon || BookMarked;

  useEffect(() => {
    setActiveUnit(initialUnitName || "Unit 1");
  }, [initialUnitName, subject?.id]);

  const activeFiles = useMemo(() => {
    const matchingUnit = units.find(u => u.name === activeUnit);
    if (!matchingUnit) return [];
    return matchingUnit.files.map(f => ({ ...f, unit_id: matchingUnit.id, _className: className }));
  }, [units, activeUnit, className]);

  const activeUnitObj = units.find(u => u.name === activeUnit);
  const totalFiles = units.reduce((acc, u) => acc + (u.files?.length || 0), 0);

  return (
    <div
      className={
        inSheet
          ? "pt-1"
          : "relative overflow-hidden bg-white border border-[#EAE5D7] rounded-3xl p-4 shadow-xs transition-all mb-3.5"
      }
    >
      {/* Header */}
      <div className={`flex items-start justify-between gap-3 ${inSheet ? "pb-3.5 mb-3.5 border-b border-[#EFEAE0]" : "pt-0.5 mb-3"}`}>
        <div className="flex items-center gap-3 min-w-0">
          <div className={`w-11 h-11 rounded-2xl ${theme.iconBg} ${theme.iconColor} flex items-center justify-center shrink-0`}>
            <SubjectIcon className="w-5 h-5 stroke-[2]" />
          </div>
          <div className="min-w-0">
            <h3 className="font-extrabold text-[#142318] text-[16px] truncate leading-snug">
              {subject.name}
            </h3>
            <div className="flex items-center gap-1.5 mt-1 flex-wrap">
              <span className="px-2 py-0.5 text-[9.5px] font-black uppercase tracking-wider text-white bg-[#15241A] rounded-md">
                {className.replace(/_/g, " ")}
              </span>
              <span className="px-2 py-0.5 text-[9.5px] font-bold bg-[#F4EFE2] border border-[#E5DEC9] text-[#425448] rounded-md">
                {subject.semester === 2 ? "Even Sem" : "Odd Sem"}
              </span>
              <span className="text-[10.5px] text-[#647769] font-semibold">
                {units.length} {units.length === 1 ? "Unit" : "Units"} &bull; {totalFiles} {totalFiles === 1 ? "File" : "Files"}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {onUploadToSubject && (
            <button
              type="button"
              onClick={() => onUploadToSubject(subject)}
              className="mobile-tappable inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#197829] text-white text-[11px] font-bold"
            >
              <Plus className="w-3 h-3" />
              Upload
            </button>
          )}
          {canDeleteItem(subject) && (
            <button
              type="button"
              onClick={() => onDeleteSubject({ type: "subject", id: subject.id, className, name: subject.name })}
              className="mobile-tappable w-8 h-8 rounded-xl flex items-center justify-center text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors shrink-0"
              title="Delete Subject"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Scrollable Unit Pill Tabs */}
      <div className="bg-[#F4EFE2]/80 p-1 rounded-2xl flex items-center gap-1 mb-3.5 overflow-x-auto mobile-hide-scrollbar border border-[#E5DEC9]">
        {UNIT_OPTIONS.map(unitName => {
          const unitObj = units.find(u => u.name === unitName);
          const fileCount = unitObj?.files?.length || 0;
          const isActive = activeUnit === unitName;
          return (
            <button
              key={unitName}
              type="button"
              onClick={() => setActiveUnit(unitName)}
              className={`mobile-tappable shrink-0 py-2 px-3 rounded-xl text-[11.5px] font-bold transition-all text-center flex items-center justify-center gap-1.5 whitespace-nowrap ${
                isActive
                  ? "bg-[#15241A] text-white shadow-xs"
                  : unitObj
                  ? "bg-white/90 text-[#15241A]"
                  : "text-[#8A998D]"
              }`}
            >
              <span>{unitName}</span>
              {fileCount > 0 && (
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[9.5px] font-extrabold leading-none ${
                    isActive ? "bg-white/20 text-white" : "bg-[#E9E3D3] text-[#455849]"
                  }`}
                >
                  {fileCount}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Files List */}
      <div>
        {activeFiles.length === 0 ? (
          <div className="py-8 text-center bg-[#FAF8F2] border border-dashed border-[#DDD4BE] rounded-2xl">
            <FolderOpen className="w-7 h-7 mx-auto mb-1.5 text-[#B8AE98]" />
            <p className="text-xs font-bold text-[#6F6858]">No files uploaded in {activeUnit}</p>
          </div>
        ) : (
          activeFiles.map(file => (
            <MobileFileRow
              key={file.id}
              file={file}
              subject={subject}
              canDeleteFile={canDeleteItem(file)}
              onDeleteFile={onDeleteFile}
              onPreviewFile={onPreviewFile}
            />
          ))
        )}
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between pt-3 mt-3.5 border-t border-[#EFEAE0] text-[11px]">
        <span className="text-[#647769] font-semibold flex items-center gap-1.5">
          <User className="w-3.5 h-3.5 text-[#7D8F82]" />
          Created by {subject.created_by?.name || "Faculty"}
        </span>
        {activeUnitObj && canDeleteItem(activeUnitObj) && (
          <button
            type="button"
            onClick={() => onDeleteUnit({ type: "unit", id: activeUnitObj.id, className, subjectId: subject.id, name: activeUnitObj.name })}
            className="font-bold text-red-500 hover:text-red-600 flex items-center gap-1 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Delete {activeUnit}
          </button>
        )}
      </div>
    </div>
  );
}

// ─── File Preview Sheet ────────────────────────────────────────────────────────
export function FilePreviewSheet({ file, onClose }) {
  const [loaded, setLoaded] = useState(false);
  if (!file) return null;

  return (
    <BottomSheet open={!!file} onClose={onClose} title={file.file_name}>
      <div className="space-y-3 pb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 bg-[#EBF7DC] text-[#1D632B] text-[10px] font-black rounded uppercase">
              {file.file_type?.toUpperCase() || "DOC"}
            </span>
            <span className="text-xs font-semibold text-[#5E6F63]">
              {file.uploaded_by?.name || "Faculty"}
            </span>
          </div>
          <a
            href={file.file_url}
            download
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-1.5 px-3 py-1.5 bg-[#248D37] text-white text-xs font-bold rounded-xl shadow-xs"
          >
            <Download className="w-3.5 h-3.5" />
            Download
          </a>
        </div>

        {!loaded && (
          <div className="w-full h-[55vh] flex items-center justify-center bg-[#FAFDF7] rounded-2xl border border-[#DCE8CE]">
            <div className="text-center">
              <Loader2 className="w-7 h-7 animate-spin text-[#248D37] mx-auto mb-2" />
              <p className="text-xs text-[#647769] font-semibold">Loading document preview...</p>
            </div>
          </div>
        )}
        <iframe
          src={getPreviewUrl(file)}
          title={file.file_name}
          className={`w-full h-[55vh] rounded-2xl border border-[#DCE8CE] bg-white ${loaded ? "block" : "hidden"}`}
          onLoad={() => setLoaded(true)}
        />
      </div>
    </BottomSheet>
  );
}
