import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import {
  BookMarked, Plus, Trash2, X, Check, Loader2,
  FolderOpen, Download, AlertCircle, UploadCloud, Eye, User
} from "lucide-react";
import { createSubject, createUnit, uploadFiles } from "../../../api/notes";
import { Modal } from "../../../components/ui/Modal";
import { Button } from "../../../components/ui/Button";
import {
  CURRENT_ACADEMIC_YEAR,
  UNIT_OPTIONS,
  getFileTypeDetails,
  getPreviewUrl,
} from "../notesMeta";

// ─── Toast System ─────────────────────────────────────────────────────────────
export function useToast() {
  const [toasts, setToasts] = useState([]);
  const add = useCallback((msg, type = "success") => {
    const id = Date.now().toString(36);
    setToasts(p => [...p, { id, msg, type }]);
    setTimeout(() => setToasts(p => p.filter(t => t.id !== id)), 3500);
  }, []);
  return { toasts, add };
}

export function ToastStack({ toasts }) {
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

// ─── Create Subject Modal ─────────────────────────────────────────────────────
export function CreateSubjectModal({
  open,
  onClose,
  targetClasses,
  onSuccess,
  toast,
  initialClass = "",
  initialSemester = 1,
}) {
  const [selectedClass, setSelectedClass] = useState(initialClass || "");
  const [subjectName, setSubjectName] = useState("");
  const [semester, setSemester] = useState(initialSemester || 1);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setSelectedClass(initialClass || targetClasses[0] || "");
      setSemester(initialSemester || 1);
      setSubjectName("");
    }
  }, [open, initialClass, initialSemester, targetClasses]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedClass) {
      toast.add("Please select a class section", "error");
      return;
    }
    if (!subjectName.trim()) {
      toast.add("Please enter a subject name", "error");
      return;
    }

    setSaving(true);
    try {
      await createSubject(selectedClass, {
        name: subjectName.trim(),
        academic_year: CURRENT_ACADEMIC_YEAR,
        semester: Number(semester) || 1,
      });
      toast.add(`Subject "${subjectName.trim()}" created in ${selectedClass.replace("_", " ")}`);
      onSuccess();
      onClose();
    } catch (err) {
      toast.add(err.response?.data?.error || "Failed to create subject", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Add New Subject" size="sm">
      <form onSubmit={handleSubmit} className="space-y-4 py-1">
        <div>
          <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
            Class Section
          </label>
          <select
            className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-[#248D37]/20 focus:border-[#248D37]"
            value={selectedClass}
            onChange={e => setSelectedClass(e.target.value)}
          >
            <option value="">Select class...</option>
            {targetClasses.map(c => (
              <option key={c} value={c}>{c.replace("_", " ")}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
            Subject Name
          </label>
          <input
            type="text"
            placeholder="e.g. ASP.NET, DBMS, Operating Systems..."
            value={subjectName}
            onChange={e => setSubjectName(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-[#248D37]/20 focus:border-[#248D37]"
            autoFocus
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
            Semester
          </label>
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

        <div className="flex justify-end gap-2.5 pt-2">
          <Button variant="secondary" type="button" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-[#2EA444] to-[#1A742B] hover:brightness-105 shadow-md shadow-emerald-600/20 transition-all disabled:opacity-50 cursor-pointer"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
            Create Subject
          </button>
        </div>
      </form>
    </Modal>
  );
}

// ─── Upload Modal ────────────────────────────────────────────────────────────
export function UploadModal({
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
    if (selectedClass && classSubjects.length === 0) {
      setSubjectMode("new");
    }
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
          const { listUnits } = await import("../../../api/notes");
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
        <div>
          <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
            Class
          </label>
          <select
            className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-[#248D37]/20 focus:border-[#248D37] transition-all"
            value={selectedClass}
            onChange={e => handleClassChange(e.target.value)}
          >
            <option value="">Select class...</option>
            {targetClasses.map(c => <option key={c} value={c}>{c.replace("_", " ")}</option>)}
          </select>
        </div>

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

        {uploading && progress > 0 && (
          <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden">
            <div className="bg-[#248D37] h-full transition-all duration-200" style={{ width: `${progress}%` }} />
          </div>
        )}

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
export function FileItemCard({ file, canDelete, onDelete, onPreview }) {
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
          <div className="flex items-center gap-2 mt-0.5 flex-wrap">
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
export function RedesignedSubjectCard({
  subject,
  className,
  canDeleteItem,
  onDeleteSubject,
  onDeleteUnit,
  onDeleteFile,
  onPreviewFile,
  onUploadToSubject,
  initialUnitName = "Unit 1",
}) {
  const [activeUnitName, setActiveUnitName] = useState(initialUnitName || "Unit 1");
  const units = subject.units || [];

  useEffect(() => {
    setActiveUnitName(initialUnitName || "Unit 1");
  }, [initialUnitName, subject?.id]);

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

          <div className="flex items-center gap-1 shrink-0">
            {onUploadToSubject && (
              <button
                type="button"
                onClick={() => onUploadToSubject(subject)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#EBF7DC] text-[#1D632B] hover:bg-[#248D37] hover:text-white text-xs font-bold transition-colors cursor-pointer"
                title="Upload notes to this subject"
              >
                <Plus className="w-3.5 h-3.5" />
                Upload
              </button>
            )}
            {canDeleteItem(subject) && (
              <button
                onClick={() => onDeleteSubject({ type: "subject", id: subject.id, className, name: subject.name })}
                className="p-2 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-colors cursor-pointer"
                title="Delete Subject"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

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

// ─── File Preview Modal ───────────────────────────────────────────────────────
export function FilePreviewModal({ file, onClose }) {
  return (
    <Modal open={!!file} onClose={onClose} title={file?.file_name || "File Preview"} size="xl">
      <div className="flex flex-col h-[75vh]">
        <div className="flex items-center justify-between pb-3 mb-3 border-b border-gray-200 shrink-0">
          <span className="text-xs font-semibold text-gray-500">
            {file?.file_type?.toUpperCase()} Document
          </span>
          <a
            href={file?.file_url}
            download
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-[#248D37] rounded-lg hover:bg-[#1A742B] transition-colors"
          >
            <Download className="w-3.5 h-3.5" /> Download File
          </a>
        </div>
        <iframe
          src={getPreviewUrl(file)}
          title={file?.file_name}
          className="w-full flex-1 rounded-xl border border-gray-200 bg-gray-50"
        />
      </div>
    </Modal>
  );
}
