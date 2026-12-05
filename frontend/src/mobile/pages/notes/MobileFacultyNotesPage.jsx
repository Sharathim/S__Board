import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  BookMarked, Plus, Trash2,
  FileText, File, Presentation, X, Check, Loader2,
  FolderOpen, Download, AlertCircle, UploadCloud, Eye, Search,
  User, GraduationCap, Layers, Trophy, Laptop, Calendar,
  ChevronRight, ArrowLeft
} from "lucide-react";
import {
  getAllNotes, createSubject, createUnit, uploadFiles,
  deleteFile, deleteSubject, deleteUnit
} from "../../../api/notes";
import { useAuth } from "../../../context/AuthContext";
import BottomSheet from "../../layout/BottomSheet";
import MobileFAB from "../../components/MobileFAB";
import { Button } from "../../../components/ui/Button";
import { OpenGreenBookLogo } from "../../../pages/notes/components/StudyLibraryShelf";

// ─── Constants ────────────────────────────────────────────────────────────────
const CURRENT_ACADEMIC_YEAR = (() => {
  const now = new Date();
  const y = now.getFullYear();
  return now.getMonth() >= 5 ? `${y}-${y + 1}` : `${y - 1}-${y}`;
})();

const UNIT_OPTIONS = ["Unit 1", "Unit 2", "Unit 3", "Unit 4", "Unit 5"];
const ALL_UG_CLASSES = ["UG_1A", "UG_1B", "UG_2A", "UG_2B", "UG_3A", "UG_3B"];
const ALL_PG_CLASSES = ["PG_1A", "PG_2A"];

const MOBILE_BOOK_THEMES = {
  ug1: {
    coverBg: "linear-gradient(145deg, #CCF0AC 0%, #B1E487 56%, #95D267 100%)",
    backLipBg: "#7BBF4C",
    spineBg: "linear-gradient(90deg, #488E2F 0%, #76C355 36%, #5CA63E 74%, #3B7724 100%)",
    hingeColor: "rgba(38, 86, 22, 0.35)",
    bandColor: "#F6C445",
    ribbonBg: "linear-gradient(180deg, #FFD653 0%, #E79B12 100%)",
    titleColor: "#14351A",
    iconColor: "#1D7B30",
    borderColor: "rgba(92, 165, 62, 0.38)",
    shadowColor: "rgba(56, 110, 32, 0.2)",
    Icon: GraduationCap,
  },
  ug2: {
    coverBg: "linear-gradient(145deg, #FFE8AD 0%, #FED577 56%, #F9C04B 100%)",
    backLipBg: "#E39F27",
    spineBg: "linear-gradient(90deg, #C4760E 0%, #F3B03E 36%, #DC8F20 74%, #A86208 100%)",
    hingeColor: "rgba(128, 70, 6, 0.35)",
    bandColor: "#FFF3CC",
    ribbonBg: "linear-gradient(180deg, #FA9B3B 0%, #D95B16 100%)",
    titleColor: "#3D2203",
    iconColor: "#9B5608",
    borderColor: "rgba(218, 141, 30, 0.4)",
    shadowColor: "rgba(155, 92, 14, 0.2)",
    Icon: Layers,
  },
  ug3: {
    coverBg: "linear-gradient(145deg, #BCE5FE 0%, #8ACCF9 56%, #69B5F2 100%)",
    backLipBg: "#4998DF",
    spineBg: "linear-gradient(90deg, #226BBF 0%, #55A4EF 36%, #3586DC 74%, #1A569E 100%)",
    hingeColor: "rgba(18, 62, 118, 0.35)",
    bandColor: "#DCEFFF",
    ribbonBg: "linear-gradient(180deg, #429CF7 0%, #1765C2 100%)",
    titleColor: "#0E2D4C",
    iconColor: "#165A9C",
    borderColor: "rgba(52, 132, 219, 0.38)",
    shadowColor: "rgba(25, 88, 162, 0.2)",
    Icon: Trophy,
  },
  pg1: {
    coverBg: "linear-gradient(145deg, #DFC7FF 0%, #C29BFA 56%, #AA7DF4 100%)",
    backLipBg: "#8B5AE2",
    spineBg: "linear-gradient(90deg, #5C2DBE 0%, #9566EF 36%, #7846D8 74%, #49209B 100%)",
    hingeColor: "rgba(54, 20, 122, 0.35)",
    bandColor: "#EFE2FF",
    ribbonBg: "linear-gradient(180deg, #A775F9 0%, #6D35D9 100%)",
    titleColor: "#291054",
    iconColor: "#5423A6",
    borderColor: "rgba(118, 68, 214, 0.38)",
    shadowColor: "rgba(86, 40, 172, 0.2)",
    Icon: Laptop,
  },
  pg2: {
    coverBg: "linear-gradient(145deg, #FFC9DA 0%, #FF9DBB 56%, #FA79A1 100%)",
    backLipBg: "#E25A86",
    spineBg: "linear-gradient(90deg, #C23261 0%, #F46D9B 36%, #DE487B 74%, #9F224C 100%)",
    hingeColor: "rgba(124, 20, 56, 0.35)",
    bandColor: "#FFE2EB",
    ribbonBg: "linear-gradient(180deg, #F76291 0%, #C82559 100%)",
    titleColor: "#5B0C29",
    iconColor: "#9D1C49",
    borderColor: "rgba(220, 71, 121, 0.38)",
    shadowColor: "rgba(165, 36, 80, 0.2)",
    Icon: Layers,
  },
};

// ─── Helpers ──────────────────────────────────────────────────────────────────
function getFileTypeLabel(type) {
  const ext = (type || "").toLowerCase();
  if (ext === "pdf") return "PDF";
  if (["ppt", "pptx"].includes(ext)) return ext.toUpperCase();
  return ext.toUpperCase() || "DOC";
}

function getFileIcon(type) {
  const ext = (type || "").toLowerCase();
  if (ext === "pdf") return FileText;
  if (["ppt", "pptx"].includes(ext)) return Presentation;
  return File;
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

// ─── Decorative 3D Stacked Books + Leaves Vignette (Top-Right Header) ──────────
function MobileHeaderBooksVignette() {
  return (
    <svg
      viewBox="0 0 132 82"
      className="w-[100px] h-[62px] min-[400px]:w-[110px] min-[400px]:h-[68px] shrink-0 select-none pointer-events-none overflow-visible"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="mhLeafHi" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#B3EE66" />
          <stop offset="55%" stopColor="#65B83E" />
          <stop offset="100%" stopColor="#2F7420" />
        </linearGradient>
        <linearGradient id="mhLeafDp" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#58AA38" />
          <stop offset="100%" stopColor="#1D5015" />
        </linearGradient>
        <linearGradient id="mhGoldTop" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#F9CC72" />
          <stop offset="100%" stopColor="#DC9224" />
        </linearGradient>
        <linearGradient id="mhGoldSpine" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#C47916" />
          <stop offset="45%" stopColor="#F1B54A" />
          <stop offset="100%" stopColor="#A6610C" />
        </linearGradient>
        <linearGradient id="mhGreenTop" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#66CE58" />
          <stop offset="100%" stopColor="#278330" />
        </linearGradient>
        <linearGradient id="mhGreenSpine" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1E6B27" />
          <stop offset="45%" stopColor="#49AC47" />
          <stop offset="100%" stopColor="#16531D" />
        </linearGradient>
        <filter id="mhVigDrop" x="-15%" y="-15%" width="140%" height="150%">
          <feDropShadow dx="0" dy="4" stdDeviation="3" floodColor="#5C4418" floodOpacity="0.24" />
        </filter>
      </defs>

      {/* Soft ground shadow beneath stacked books */}
      <ellipse cx="72" cy="74" rx="48" ry="5" fill="rgba(85,58,18,0.18)" />

      <g filter="url(#mhVigDrop)">
        {/* Lush veined leaves tucked behind books */}
        <path d="M34 52 C16 40, 6 24, 15 12 C28 16, 38 32, 38 52 Z" fill="url(#mhLeafDp)" />
        <path d="M44 46 C30 28, 28 8, 39 2 C50 10, 54 28, 46 46 Z" fill="url(#mhLeafHi)" />
        <path d="M28 56 C10 54, 2 43, 8 34 C18 36, 28 46, 32 56 Z" fill="url(#mhLeafHi)" />
        <path d="M96 44 C108 30, 120 18, 126 26 C122 38, 108 46, 94 46 Z" fill="url(#mhLeafDp)" />
        <path d="M88 40 C98 22, 110 10, 118 15 C114 28, 102 38, 88 42 Z" fill="url(#mhLeafHi)" />
        {/* Delicate midrib veins */}
        <path
          d="M17 16 Q26 30 34 48 M39 6 Q42 22 44 42 M11 36 Q20 44 28 53 M115 18 Q106 28 94 38"
          stroke="rgba(235,255,215,0.45)"
          strokeWidth="0.9"
          fill="none"
          strokeLinecap="round"
        />

        {/* ── Bottom 3D Amber-Gold Hardcover Book ── */}
        {/* Bottom cover edge */}
        <path d="M26 62 L88 68 L120 56 L120 59 L88 71 L26 65 C22 64.5, 22 61.5, 26 62 Z" fill="#A8620C" />
        {/* Recessed cream page block (front + right side) */}
        <polygon points="29,51 88,57 88,68 29,62" fill="#FFFDF6" />
        <polygon points="88,57 118,46 118,56 88,68" fill="#EAE0C8" />
        {/* Page lines */}
        <path d="M32 55 L86 60.5 M32 58.5 L86 64 M90 60 L116 50 M90 63.5 L116 53.5" stroke="#D5C7AA" strokeWidth="0.8" />
        {/* Top cover receding plane */}
        <polygon points="24,49 58,38 120,44 88,57" fill="url(#mhGoldTop)" stroke="#E3A134" strokeWidth="0.5" />
        {/* Curved 3D spine on left-front */}
        <path d="M24 49 C19 52, 19 60, 26 65 L31 65 C27 61, 27 54, 30 51 Z" fill="url(#mhGoldSpine)" />

        {/* Contact shadow cast by top book onto gold cover */}
        <polygon points="34,47 58,39 106,44 82,53" fill="rgba(120,68,8,0.22)" />

        {/* ── Top 3D Forest-Green Hardcover Book ── */}
        {/* Bottom cover lip */}
        <path d="M36 42 L84 48 L112 37 L112 39.5 L84 50.5 L36 44.5 C33 44, 33 41.5, 36 42 Z" fill="#16531D" />
        {/* Recessed cream page block (front + right side) */}
        <polygon points="39,32 84,38 84,48 39,42" fill="#FFFDF8" />
        <polygon points="84,38 110,28 110,37 84,48" fill="#E3ECDC" />
        {/* Page lines */}
        <path d="M41 35.5 L82 41 M41 38.5 L82 44 M86 41 L108 32 M86 44 L108 35" stroke="#C7D6BE" strokeWidth="0.75" />
        {/* Top cover receding plane */}
        <polygon points="35,30 64,20 112,26 84,38" fill="url(#mhGreenTop)" stroke="#3B9B3F" strokeWidth="0.5" />
        {/* Subtle embossed rectangle on green cover */}
        <polygon points="44,30 65,23 101,27.5 82,35.5" fill="none" stroke="rgba(255,255,255,0.28)" strokeWidth="0.7" />
        {/* Curved 3D emerald spine on left */}
        <path d="M35 30 C30 33, 30 40, 36 44.5 L41 44.5 C37 40.5, 37 35, 40 32 Z" fill="url(#mhGreenSpine)" />
        {/* Tiny amber bookmark ribbon peeking out */}
        <path d="M93 34 L97 32.5 L97 44 L95 42 L93 44 Z" fill="#F59E0B" />
      </g>
    </svg>
  );
}

// ─── Mobile Horizontal 3D Year Book Card ───────────────────────────────────────
function MobileHorizontalYearBook({
  title,
  themeKey,
  oddCount,
  evenCount,
  onOpenSemester,
}) {
  const theme = MOBILE_BOOK_THEMES[themeKey] || MOBILE_BOOK_THEMES.ug1;
  const EmblemIcon = theme.Icon;

  return (
    <div
      onClick={() => onOpenSemester(oddCount > 0 || evenCount === 0 ? 1 : 2)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onOpenSemester(oddCount > 0 || evenCount === 0 ? 1 : 2);
        }
      }}
      className="mobile-tappable group relative flex flex-col select-none cursor-pointer transition-transform active:scale-[0.985] pt-[5px]"
      style={{
        filter: `drop-shadow(0 6px 8px ${theme.shadowColor})`,
      }}
    >
      {/* Top 3D White Page Block Lip */}
      <div
        aria-hidden="true"
        className="absolute top-0 left-[14px] right-[4px] h-[7px] rounded-t-[7px] overflow-hidden z-0"
        style={{
          backgroundColor: theme.backLipBg,
          paddingTop: "2px",
          paddingRight: "2px",
        }}
      >
        <div
          className="w-full h-full rounded-tl-[4px] rounded-tr-[5px]"
          style={{
            background:
              "repeating-linear-gradient(180deg, #FFFDF8 0px, #FFFDF8 1.5px, #E9E2D2 1.5px, #E9E2D2 2.5px)",
          }}
        />
      </div>

      {/* Horizontal Book Body */}
      <div className="relative z-10 flex w-full">
        {/* Left 3D Curved Spine */}
        <div
          className="w-[20px] rounded-tl-[9px] rounded-bl-[7px] relative shrink-0 flex flex-col justify-between py-3 -mt-[2px]"
          style={{
            background: theme.spineBg,
            boxShadow:
              "inset 1.5px 1px 1.5px rgba(255,255,255,0.4), inset -2.5px 0 3px rgba(0,0,0,0.2)",
          }}
        >
          <div className="space-y-1">
            <div className="h-[2.5px] w-full opacity-85" style={{ backgroundColor: theme.bandColor }} />
            <div className="h-[1.5px] w-full opacity-60" style={{ backgroundColor: theme.bandColor }} />
          </div>
          <div className="space-y-1">
            <div className="h-[1.5px] w-full opacity-60" style={{ backgroundColor: theme.bandColor }} />
            <div className="h-[2.5px] w-full opacity-85" style={{ backgroundColor: theme.bandColor }} />
          </div>
        </div>

        {/* Recessed Bookbinding Hinge Groove */}
        <div
          aria-hidden="true"
          className="w-[2.5px] shrink-0"
          style={{
            background: `linear-gradient(90deg, ${theme.hingeColor} 0%, rgba(255,255,255,0.45) 100%)`,
          }}
        />

        {/* Main Book Cover */}
        <div
          className="relative flex-1 rounded-r-[13px] border border-l-0 px-3 py-2.5 flex items-center justify-between gap-2.5"
          style={{
            background: theme.coverBg,
            borderColor: theme.borderColor,
            boxShadow:
              "inset 0 1.5px 0 rgba(255,255,255,0.75), inset -3px -3px 6px rgba(0,0,0,0.08), 0 3px 0 " +
              theme.backLipBg,
          }}
        >
          {/* Ribbon Bookmark tucked at top-right */}
          <div
            aria-hidden="true"
            className="absolute -top-[6px] right-3.5 w-[13px] h-[23px] z-20"
            style={{
              background: theme.ribbonBg,
              clipPath: "polygon(0 0, 100% 0, 100% 100%, 50% 76%, 0 100%)",
              filter: "drop-shadow(0 2px 2px rgba(0,0,0,0.22))",
            }}
          />

          {/* Left Column: Year Title + Centered Icon */}
          <div className="flex flex-col items-center justify-center text-center min-w-[92px] max-w-[108px] shrink-0 px-1">
            <h3
              className="text-[14.5px] font-extrabold tracking-tight leading-tight whitespace-nowrap"
              style={{ color: theme.titleColor }}
            >
              {title}
            </h3>
            <EmblemIcon
              className="w-6 h-6 stroke-[1.75] mt-1"
              style={{ color: theme.iconColor }}
            />
          </div>

          {/* Right Column: Unified White Semester Pill Card */}
          <div className="flex-1 min-w-0 bg-white/95 backdrop-blur-xs border border-white rounded-[11px] overflow-hidden shadow-[0_3px_10px_rgba(0,0,0,0.08)] divide-y divide-black/[0.06] pr-1">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onOpenSemester(1);
              }}
              className="w-full px-2.5 py-2 flex items-center justify-between gap-1.5 active:bg-[#F2F8EE] transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-1.5 text-[11.5px] font-bold text-[#1C2C20] truncate">
                <Calendar className="w-3.5 h-3.5 text-[#5D6D61] shrink-0" />
                <span className="truncate">Odd Semester</span>
              </span>
              <span className="flex items-center gap-1 text-[10.5px] font-bold text-[#5E6F63] shrink-0 tabular-nums">
                {oddCount > 0 && (
                  <span className="px-1.5 py-[1px] rounded-full bg-[#EEF5EA] text-[#1D632B] text-[9.5px]">
                    {oddCount}
                  </span>
                )}
                <ChevronRight className="w-3.5 h-3.5 text-[#5E6F63]" />
              </span>
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onOpenSemester(2);
              }}
              className="w-full px-2.5 py-2 flex items-center justify-between gap-1.5 active:bg-[#F2F8EE] transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-1.5 text-[11.5px] font-bold text-[#1C2C20] truncate">
                <Calendar className="w-3.5 h-3.5 text-[#5D6D61] shrink-0" />
                <span className="truncate">Even Semester</span>
              </span>
              <span className="flex items-center gap-1 text-[10.5px] font-bold text-[#5E6F63] shrink-0 tabular-nums">
                {evenCount > 0 && (
                  <span className="px-1.5 py-[1px] rounded-full bg-[#EEF5EA] text-[#1D632B] text-[9.5px]">
                    {evenCount}
                  </span>
                )}
                <ChevronRight className="w-3.5 h-3.5 text-[#5E6F63]" />
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Toast Hook ───────────────────────────────────────────────────────────────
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

// ─── Upload Bottom Sheet ───────────────────────────────────────────────────────
function UploadSheet({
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

  const inputCls = "w-full px-4 py-3 rounded-xl border border-[#DCE8CE] bg-[#FAFDF7] text-[#15241A] text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#248D37]/20 focus:border-[#248D37] transition-all";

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
    if (selectedClass && classSubjects.length === 0) setSubjectMode("new");
  }, [selectedClass, classSubjects.length]);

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
        {/* Class */}
        <div>
          <label className="block text-[10px] font-black text-[#647769] uppercase tracking-widest mb-1.5">Target Class</label>
          <select className={inputCls} value={selectedClass} onChange={e => setSelectedClass(e.target.value)}>
            <option value="">Select class...</option>
            {targetClasses.map(c => <option key={c} value={c}>{c.replace("_", " ")}</option>)}
          </select>
        </div>

        {/* Subject */}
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

        {/* Unit */}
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

        {/* Files */}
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

        {/* Progress bar */}
        {uploading && progress > 0 && (
          <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
            <div className="bg-[#248D37] h-full transition-all duration-200" style={{ width: `${progress}%` }} />
          </div>
        )}

        {/* Actions */}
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
function FileRow({ file, subject, canDeleteFile, onDeleteFile, onPreviewFile }) {
  const IconComp = getFileIcon(file.file_type);
  const label = getFileTypeLabel(file.file_type);

  return (
    <div className="flex items-center justify-between p-3 rounded-xl bg-[#FAFDF7] border border-[#E3ECD9] transition-all gap-2 mb-2 last:mb-0">
      <div className="flex items-center gap-3 min-w-0 flex-1">
        <div className="w-8 h-8 rounded-lg bg-[#EBF7DC] flex items-center justify-center shrink-0">
          <IconComp className="w-4 h-4 text-[#1D632B]" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-extrabold text-[#15241A] truncate leading-tight">{file.file_name}</p>
          <div className="flex items-center gap-2 mt-1">
            <span className="inline-block px-1.5 py-0.5 bg-[#EBF7DC] text-[#1D632B] rounded text-[9px] font-black">
              {label}
            </span>
            <span className="text-[10px] text-[#647769] font-medium truncate">
              {file.uploaded_by?.name || "Faculty"}
            </span>
          </div>
        </div>
      </div>
      <div className="flex items-center gap-1 shrink-0">
        <button
          onClick={() => onPreviewFile(file)}
          className="w-8 h-8 rounded-lg flex items-center justify-center text-[#5E6F63] hover:text-[#1D632B] hover:bg-[#EBF7DC] transition-colors"
          title="Preview"
        >
          <Eye className="w-3.5 h-3.5" />
        </button>
        <a
          href={file.file_url}
          download
          target="_blank"
          rel="noreferrer"
          className="w-8 h-8 rounded-lg flex items-center justify-center text-[#5E6F63] hover:text-[#1D632B] hover:bg-[#EBF7DC] transition-colors"
          title="Download"
        >
          <Download className="w-3.5 h-3.5" />
        </a>
        {canDeleteFile && (
          <button
            onClick={() => onDeleteFile({ type: "file", id: file.id, className: file._className, subjectId: subject.id, unitId: file.unit_id, name: file.file_name })}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors"
            title="Delete"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}

// ─── Mobile Subject Card (Inside Sheet & Search) ───────────────────────────────
function SubjectCard({ subject, className, canDeleteItem, onDeleteSubject, onDeleteUnit, onDeleteFile, onPreviewFile }) {
  const [activeUnit, setActiveUnit] = useState("Unit 1");
  const units = subject.units || [];

  const activeFiles = useMemo(() => {
    const matchingUnit = units.find(u => u.name === activeUnit);
    if (!matchingUnit) return [];
    return matchingUnit.files.map(f => ({ ...f, unit_id: matchingUnit.id, _className: className }));
  }, [units, activeUnit, className]);

  const activeUnitObj = units.find(u => u.name === activeUnit);
  const totalFiles = units.reduce((acc, u) => acc + (u.files?.length || 0), 0);

  return (
    <div className="relative overflow-hidden bg-white border border-[#DCE8CE] rounded-3xl p-4 shadow-xs transition-all mb-3.5">
      {/* Card Header */}
      <div className="flex items-start justify-between gap-3 pt-0.5 mb-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#2EA444] to-[#176E28] text-white flex items-center justify-center shadow-md shadow-emerald-600/20 shrink-0">
            <BookMarked className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 mb-1 flex-wrap">
              <span className="px-2 py-0.5 text-[9px] font-black uppercase tracking-wider text-white bg-[#248D37] rounded-md">
                {className.replace(/_/g, " ")}
              </span>
              <span className="px-2 py-0.5 text-[9px] font-bold bg-[#F2F7EC] text-[#1D632B] rounded-md">
                {subject.semester === 2 ? "Even Sem" : "Odd Sem"}
              </span>
              <span className="text-[10px] text-[#647769] font-bold">
                {units.length} units · {totalFiles} files
              </span>
            </div>
            <h3 className="font-extrabold text-[#15241A] text-sm truncate leading-snug">
              {subject.name}
            </h3>
          </div>
        </div>

        {canDeleteItem(subject) && (
          <button
            onClick={() => onDeleteSubject({ type: "subject", id: subject.id, className, name: subject.name })}
            className="w-8 h-8 rounded-xl flex items-center justify-center text-slate-300 hover:text-red-500 hover:bg-red-50 transition-colors shrink-0"
            title="Delete Subject"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Unit Segmented Pills Bar */}
      <div className="bg-[#F4F8EF] p-1 rounded-2xl flex items-center gap-1 mb-3 overflow-x-auto mobile-hide-scrollbar border border-[#E2EBD9]">
        {UNIT_OPTIONS.map(unitName => {
          const hasUnit = units.some(u => u.name === unitName);
          const isActive = activeUnit === unitName;
          return (
            <button
              key={unitName}
              onClick={() => setActiveUnit(unitName)}
              className={`flex-1 min-w-[48px] py-1.5 px-2 rounded-xl text-[11px] font-bold transition-all text-center flex items-center justify-center gap-1.5 whitespace-nowrap ${
                isActive
                  ? "bg-[#248D37] text-white shadow-xs"
                  : hasUnit
                  ? "bg-white text-[#15241A]"
                  : "text-[#8C9D90]"
              }`}
            >
              <span>{unitName.replace("Unit ", "U")}</span>
              {hasUnit && <span className={`w-1.5 h-1.5 rounded-full ${isActive ? "bg-white" : "bg-[#248D37]"}`} />}
            </button>
          );
        })}
      </div>

      {/* Files List */}
      <div>
        {activeFiles.length === 0 ? (
          <div className="py-6 text-center bg-[#FAFDF7] border border-dashed border-[#D3E1C7] rounded-2xl">
            <FolderOpen className="w-6 h-6 mx-auto mb-1 text-[#B5C7B8]" />
            <p className="text-xs font-semibold text-[#7A8D80]">No files uploaded in {activeUnit}</p>
          </div>
        ) : (
          activeFiles.map(file => (
            <FileRow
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

      {/* Card Footer */}
      <div className="flex items-center justify-between pt-3 mt-3 border-t border-[#EEF4E7] text-[10px]">
        <span className="text-[#647769] font-semibold flex items-center gap-1">
          <User className="w-3 h-3 text-[#7D8F82]" />
          {subject.created_by?.name || "Faculty"}
        </span>
        {activeUnitObj && canDeleteItem(activeUnitObj) && (
          <button
            onClick={() => onDeleteUnit({ type: "unit", id: activeUnitObj.id, className, subjectId: subject.id, name: activeUnitObj.name })}
            className="font-bold text-red-500 hover:text-red-600 flex items-center gap-1 transition-colors"
          >
            <Trash2 className="w-3 h-3" />
            Delete {activeUnit}
          </button>
        )}
      </div>
    </div>
  );
}

// ─── File Preview Sheet ────────────────────────────────────────────────────────
function FilePreviewSheet({ file, onClose }) {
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

// ─── Main Mobile Page ──────────────────────────────────────────────────────────
export default function MobileFacultyNotesPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const toast = useToast();

  const [uploadOpen, setUploadOpen] = useState(false);
  const [uploadPreset, setUploadPreset] = useState({ className: "", semester: 1 });
  const [previewFile, setPreviewFile] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeBookSheet, setActiveBookSheet] = useState(null); // { book, semester, classFilter }

  const isStaff = user?.role === "FACULTY" || user?.role === "HOD";
  const isHOD = user?.role === "HOD";

  const { data, isLoading, error } = useQuery({
    queryKey: ["notes-all"],
    queryFn: () => getAllNotes().then(r => r.data),
    staleTime: 30000,
  });

  const classes = data?.classes || [];
  const targetClasses = data?.target_classes || [];
  const allSubjects = useMemo(
    () => classes.flatMap(c => c.subjects.map(s => ({ ...s, class_name: c.class_name }))),
    [classes]
  );

  const ugTargetClasses = useMemo(() => {
    if (isHOD || targetClasses.length === 0) return ALL_UG_CLASSES;
    return ALL_UG_CLASSES.filter(c => targetClasses.includes(c));
  }, [isHOD, targetClasses]);

  const pgTargetClasses = useMemo(() => {
    if (isHOD || targetClasses.length === 0) return ALL_PG_CLASSES;
    return ALL_PG_CLASSES.filter(c => targetClasses.includes(c));
  }, [isHOD, targetClasses]);

  const showUgShelf = isHOD || ugTargetClasses.length > 0 || pgTargetClasses.length === 0;
  const showPgShelf = isHOD || pgTargetClasses.length > 0 || ugTargetClasses.length === 0;

  // Subject counts per Year & Semester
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
      const matching = allSubjects.filter(s => groupClasses.includes(s.class_name));
      result[key] = {
        oddCount: matching.filter(s => Number(s.semester || 1) === 1).length,
        evenCount: matching.filter(s => Number(s.semester) === 2).length,
      };
    });
    return result;
  }, [allSubjects]);

  const ugBooks = [
    { key: "UG_Y1", title: "1st Year", themeKey: "ug1", classes: ["UG_1A", "UG_1B"] },
    { key: "UG_Y2", title: "2nd Year", themeKey: "ug2", classes: ["UG_2A", "UG_2B"] },
    { key: "UG_Y3", title: "3rd Year", themeKey: "ug3", classes: ["UG_3A", "UG_3B"] },
  ];

  const pgBooks = [
    { key: "PG_Y1", title: "PG 1st Year", themeKey: "pg1", classes: ["PG_1A"] },
    { key: "PG_Y2", title: "PG 2nd Year", themeKey: "pg2", classes: ["PG_2A"] },
  ];

  const handleDelete = async () => {
    if (!confirmDelete) return;
    setDeleting(true);
    try {
      const { type, id, className, subjectId, unitId } = confirmDelete;
      if (type === "subject") await deleteSubject(className, id);
      else if (type === "unit") await deleteUnit(className, subjectId, id);
      else if (type === "file") await deleteFile(className, subjectId, unitId, id);
      toast.add("Deleted successfully");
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

  const filteredClasses = useMemo(() => {
    if (!searchQuery.trim()) return classes;
    const q = searchQuery.toLowerCase();
    return classes.map(c => ({
      ...c,
      subjects: c.subjects.filter(s =>
        s.name.toLowerCase().includes(q) ||
        c.class_name.replace("_", " ").toLowerCase().includes(q) ||
        s.units.some(u => u.name.toLowerCase().includes(q)) ||
        s.units.some(u => u.files.some(f => f.file_name.toLowerCase().includes(q)))
      )
    })).filter(c => c.subjects.length > 0);
  }, [classes, searchQuery]);

  // Subjects inside opened Year/Semester BottomSheet
  const sheetSubjects = useMemo(() => {
    if (!activeBookSheet) return [];
    const { book, semester, classFilter } = activeBookSheet;
    const allowed = classFilter && classFilter !== "ALL" ? [classFilter] : book.classes;
    return allSubjects.filter(
      s => allowed.includes(s.class_name) && Number(s.semester || 1) === Number(semester)
    );
  }, [activeBookSheet, allSubjects]);

  const sheetSemCounts = useMemo(() => {
    if (!activeBookSheet) return { odd: 0, even: 0 };
    const { book, classFilter } = activeBookSheet;
    const allowed = classFilter && classFilter !== "ALL" ? [classFilter] : book.classes;
    const list = allSubjects.filter(s => allowed.includes(s.class_name));
    return {
      odd: list.filter(s => Number(s.semester || 1) === 1).length,
      even: list.filter(s => Number(s.semester) === 2).length,
    };
  }, [activeBookSheet, allSubjects]);

  const openUploadSheet = (presetClass = "", presetSemester = 1) => {
    setUploadPreset({ className: presetClass, semester: presetSemester });
    setUploadOpen(true);
  };

  const hasSearch = searchQuery.trim().length > 0;

  return (
    <div
      className="mobile-fade-in -mx-4 -mt-4 px-4 pt-3.5 pb-24 min-h-full space-y-3.5 font-['Plus_Jakarta_Sans','Inter',sans-serif]"
      style={{
        background: "linear-gradient(180deg, #FBF8EF 0%, #F7F3E7 100%)",
      }}
    >
      <ToastStack toasts={toast.toasts} />

      {/* ── Study Library Header (Matches Reference Image) ── */}
      <header className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <OpenGreenBookLogo className="w-12 h-10 shrink-0" />
            <div className="min-w-0">
              <p className="text-[9.5px] font-extrabold uppercase tracking-[0.16em] text-[#66786B] leading-none mb-1">
                Study Library
              </p>
              <h1 className="text-[22px] font-extrabold text-[#15241A] tracking-tight leading-none">
                Notes &amp; Docs
              </h1>
            </div>
          </div>

          <MobileHeaderBooksVignette />
        </div>

        {/* Full-Width Rounded Search Pill */}
        <div className="relative flex items-center">
          <Search className="w-4 h-4 absolute left-4 text-[#7A8B7E] pointer-events-none" />
          <input
            type="text"
            placeholder="Search subjects, notes or files..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full h-10 pl-10 pr-9 text-xs font-medium rounded-full border border-[#E7DEC9] bg-white text-[#15241A] placeholder:text-[#88988B] shadow-[0_4px_14px_-6px_rgba(85,60,20,0.16)] focus:outline-none focus:ring-2 focus:ring-[#248D37]/20 focus:border-[#248D37] transition-all"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="absolute right-3 p-1 text-[#7A8B7E] hover:text-[#15241A]"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </header>

      {/* ── Main Content: Study Library Book Cards OR Live Search Results ── */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-3">
          <Loader2 className="w-7 h-7 text-[#248D37] animate-spin" />
          <p className="text-xs text-[#647769] font-semibold">Loading study library...</p>
        </div>
      ) : error ? (
        <div className="bg-white border border-[#E7DEC9] rounded-3xl p-6 text-center">
          <AlertCircle className="w-8 h-8 mx-auto mb-2 text-red-500 opacity-80" />
          <p className="text-xs font-bold text-slate-700">Failed to load notes</p>
        </div>
      ) : hasSearch ? (
        /* ── Search Results ── */
        <div className="space-y-3">
          <div className="flex items-center justify-between bg-white border border-[#E7DEC9] rounded-2xl px-3.5 py-2.5 shadow-2xs">
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="inline-flex items-center gap-1 text-xs font-bold text-[#1D632B]"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Library
            </button>
            <span className="text-[11px] font-bold text-[#1D632B] bg-[#EBF7DC] px-2.5 py-0.5 rounded-full">
              {filteredClasses.reduce((sum, c) => sum + c.subjects.length, 0)} subjects
            </span>
          </div>

          {filteredClasses.length === 0 ? (
            <div className="bg-white border border-[#E7DEC9] rounded-3xl p-8 text-center">
              <div className="w-12 h-12 rounded-2xl bg-[#EBF7DC] flex items-center justify-center mx-auto mb-3">
                <FolderOpen className="w-6 h-6 text-[#248D37]" />
              </div>
              <p className="text-sm font-extrabold text-[#15241A] mb-1">No matching notes</p>
              <p className="text-xs text-[#647769] font-medium">Try another subject, unit, or file name.</p>
            </div>
          ) : (
            filteredClasses.map(cls =>
              cls.subjects.map(subject => (
                <SubjectCard
                  key={subject.id}
                  subject={subject}
                  className={cls.class_name}
                  canDeleteItem={canDeleteItem}
                  onDeleteSubject={setConfirmDelete}
                  onDeleteUnit={setConfirmDelete}
                  onDeleteFile={setConfirmDelete}
                  onPreviewFile={setPreviewFile}
                />
              ))
            )
          )}
        </div>
      ) : (
        /* ── Study Library Undergraduate & Postgraduate Book Cards ── */
        <div className="space-y-3.5">
          {showUgShelf && (
            <section className="rounded-[22px] bg-[#FCF9F0]/90 border border-[#ECE4D1] p-3.5 shadow-[0_8px_22px_-14px_rgba(95,70,28,0.16)] space-y-2.5">
              <div className="flex items-center gap-2 px-0.5">
                <GraduationCap className="w-5 h-5 text-[#15241A]" />
                <h2 className="text-[15px] font-extrabold text-[#15241A] tracking-tight">
                  Undergraduate
                </h2>
              </div>

              <div className="space-y-2.5">
                {ugBooks.map((book) => {
                  const s = yearStats[book.key] || { oddCount: 0, evenCount: 0 };
                  return (
                    <MobileHorizontalYearBook
                      key={book.key}
                      title={book.title}
                      themeKey={book.themeKey}
                      oddCount={s.oddCount}
                      evenCount={s.evenCount}
                      onOpenSemester={(sem) =>
                        setActiveBookSheet({ book, semester: sem, classFilter: "ALL" })
                      }
                    />
                  );
                })}
              </div>
            </section>
          )}

          {showPgShelf && (
            <section className="rounded-[22px] bg-[#FCF9F0]/90 border border-[#ECE4D1] p-3.5 shadow-[0_8px_22px_-14px_rgba(95,70,28,0.16)] space-y-2.5">
              <div className="flex items-center gap-2 px-0.5">
                <GraduationCap className="w-5 h-5 text-[#15241A]" />
                <h2 className="text-[15px] font-extrabold text-[#15241A] tracking-tight">
                  Postgraduate
                </h2>
              </div>

              <div className="space-y-2.5">
                {pgBooks.map((book) => {
                  const s = yearStats[book.key] || { oddCount: 0, evenCount: 0 };
                  return (
                    <MobileHorizontalYearBook
                      key={book.key}
                      title={book.title}
                      themeKey={book.themeKey}
                      oddCount={s.oddCount}
                      evenCount={s.evenCount}
                      onOpenSemester={(sem) =>
                        setActiveBookSheet({ book, semester: sem, classFilter: "ALL" })
                      }
                    />
                  );
                })}
              </div>
            </section>
          )}
        </div>
      )}

      {/* ── Emerald FAB for Staff Upload ── */}
      {isStaff && (
        <MobileFAB
          variant="emerald"
          label="Upload Notes"
          onClick={() => openUploadSheet("", 1)}
        />
      )}

      {/* ── Year Book / Semester Reader BottomSheet ── */}
      <BottomSheet
        open={!!activeBookSheet}
        onClose={() => setActiveBookSheet(null)}
        title={
          activeBookSheet
            ? `${activeBookSheet.book.title} — ${activeBookSheet.semester === 2 ? "Even Sem" : "Odd Sem"}`
            : ""
        }
      >
        {activeBookSheet && (
          <div className="space-y-3 pb-6">
            {/* Odd / Even Toggle + Upload */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex p-1 bg-[#F2F7EC] border border-[#DCE8CE] rounded-xl flex-1">
                {[
                  { sem: 1, label: "Odd Sem", count: sheetSemCounts.odd },
                  { sem: 2, label: "Even Sem", count: sheetSemCounts.even },
                ].map(tab => {
                  const active = Number(activeBookSheet.semester) === tab.sem;
                  return (
                    <button
                      key={tab.sem}
                      type="button"
                      onClick={() =>
                        setActiveBookSheet(prev => ({ ...prev, semester: tab.sem }))
                      }
                      className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                        active ? "bg-[#248D37] text-white shadow-xs" : "text-[#425448]"
                      }`}
                    >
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

              {isStaff && (
                <button
                  type="button"
                  onClick={() => {
                    const presetCls =
                      activeBookSheet.classFilter !== "ALL"
                        ? activeBookSheet.classFilter
                        : activeBookSheet.book.classes.find(c => targetClasses.includes(c)) ||
                          activeBookSheet.book.classes[0] ||
                          "";
                    openUploadSheet(presetCls, activeBookSheet.semester);
                  }}
                  className="px-3 py-2 rounded-xl bg-[#248D37] text-white text-xs font-extrabold flex items-center gap-1 shrink-0 shadow-xs"
                >
                  <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                  <span>Upload</span>
                </button>
              )}
            </div>

            {/* Section Pills (when multiple sections exist in year, e.g. UG 1A / 1B) */}
            {activeBookSheet.book.classes.filter(
              c => isHOD || targetClasses.length === 0 || targetClasses.includes(c)
            ).length > 1 && (
              <div className="flex items-center gap-1.5 overflow-x-auto mobile-hide-scrollbar">
                <button
                  type="button"
                  onClick={() => setActiveBookSheet(prev => ({ ...prev, classFilter: "ALL" }))}
                  className={`px-3 py-1 rounded-full text-xs font-bold border shrink-0 ${
                    activeBookSheet.classFilter === "ALL"
                      ? "bg-[#15241A] text-white border-[#15241A]"
                      : "bg-white text-[#4A5B4E] border-[#DCE8CE]"
                  }`}
                >
                  All
                </button>
                {activeBookSheet.book.classes
                  .filter(c => isHOD || targetClasses.length === 0 || targetClasses.includes(c))
                  .map(cls => (
                    <button
                      key={cls}
                      type="button"
                      onClick={() => setActiveBookSheet(prev => ({ ...prev, classFilter: cls }))}
                      className={`px-3 py-1 rounded-full text-xs font-bold border shrink-0 ${
                        activeBookSheet.classFilter === cls
                          ? "bg-[#15241A] text-white border-[#15241A]"
                          : "bg-white text-[#4A5B4E] border-[#DCE8CE]"
                      }`}
                    >
                      {cls.replace("_", " ")}
                    </button>
                  ))}
              </div>
            )}

            {/* Subjects List */}
            {sheetSubjects.length === 0 ? (
              <div className="py-10 text-center bg-[#FAFDF7] border border-dashed border-[#D3E1C7] rounded-2xl">
                <FolderOpen className="w-8 h-8 mx-auto mb-2 text-[#9EB3A2]" />
                <p className="text-xs font-extrabold text-[#324638]">
                  No subjects in {activeBookSheet.semester === 2 ? "Even Semester" : "Odd Semester"}
                </p>
                <p className="text-[11px] text-[#647769] mt-0.5">
                  {isStaff ? "Tap Upload to add notes." : "Materials will appear once uploaded."}
                </p>
              </div>
            ) : (
              <div>
                {sheetSubjects.map(subject => (
                  <SubjectCard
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
        )}
      </BottomSheet>

      {/* ── Upload Sheet ── */}
      <UploadSheet
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
        targetClasses={targetClasses}
        existingSubjects={allSubjects}
        onSuccess={() => queryClient.invalidateQueries({ queryKey: ["notes-all"] })}
        toast={toast}
        initialClass={uploadPreset.className}
        initialSemester={uploadPreset.semester}
      />

      {/* ── File Preview Sheet ── */}
      <FilePreviewSheet file={previewFile} onClose={() => setPreviewFile(null)} />

      {/* ── Delete Confirm Sheet ── */}
      {confirmDelete && (
        <BottomSheet open={!!confirmDelete} onClose={() => setConfirmDelete(null)} title={`Delete ${confirmDelete.type}?`}>
          <div className="space-y-4 py-2 pb-6">
            <div className="p-3.5 bg-red-50 border border-red-100 rounded-2xl">
              <p className="text-xs font-bold text-slate-800">
                Are you sure you want to delete <strong>"{confirmDelete.name}"</strong>?
              </p>
              <p className="text-[10px] text-red-500 font-semibold mt-1">This action cannot be undone.</p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setConfirmDelete(null)}
                disabled={deleting}
                className="flex-1 py-3 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 bg-white disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={deleting}
                className="flex-1 py-3 rounded-xl bg-red-500 text-white text-xs font-extrabold flex items-center justify-center gap-2 disabled:opacity-50 transition-all active:scale-[0.98]"
              >
                {deleting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                {deleting ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </BottomSheet>
      )}
    </div>
  );
}
