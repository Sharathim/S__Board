import {
  BookMarked,
  Code2,
  Database,
  File,
  FileText,
  Layers,
  Leaf,
  Presentation,
  Settings,
  Share2,
  Sigma,
} from "lucide-react";

export const CURRENT_ACADEMIC_YEAR = (() => {
  const now = new Date();
  const y = now.getFullYear();
  return now.getMonth() >= 5 ? `${y}-${y + 1}` : `${y - 1}-${y}`;
})();

export const UNIT_OPTIONS = ["Unit 1", "Unit 2", "Unit 3", "Unit 4", "Unit 5"];
export const ALL_UG_CLASSES = ["UG_1A", "UG_1B", "UG_2A", "UG_2B", "UG_3A", "UG_3B"];
export const ALL_PG_CLASSES = ["PG_1A", "PG_2A"];

export function getStudentLevel(className = "") {
  const trimmed = (className || "").trim();
  if (trimmed.startsWith("UG_")) return "UG";
  if (trimmed.startsWith("PG_")) return "PG";
  return "";
}

export function getStudentSection(className = "") {
  const trimmed = (className || "").trim();
  if (!trimmed.includes("_")) return "";
  return trimmed.slice(-1).toUpperCase();
}

export function getStudentAccessibleClasses(className = "") {
  const level = getStudentLevel(className);
  const section = getStudentSection(className);
  if (!level || !section) return [];
  const pool = level === "UG" ? ALL_UG_CLASSES : ALL_PG_CLASSES;
  return pool.filter((c) => c.endsWith(section));
}

export function resolveYearClassesForUser({ yearMeta, isHOD, isStudent, studentClass, targetClasses = [] }) {
  if (!yearMeta) return [];
  if (isStudent) {
    const accessible = getStudentAccessibleClasses(studentClass);
    if (accessible.length > 0) {
      return yearMeta.classes.filter((c) => accessible.includes(c));
    }
    if (targetClasses.length > 0) {
      return yearMeta.classes.filter((c) => targetClasses.includes(c));
    }
    return [];
  }
  if (isHOD || targetClasses.length === 0) return yearMeta.classes;
  const allowed = yearMeta.classes.filter((c) => targetClasses.includes(c));
  return allowed.length > 0 ? allowed : yearMeta.classes;
}

export const STUDY_YEARS = {
  UG_Y1: { key: "UG_Y1", level: "Undergraduate", title: "1st Year", classes: ["UG_1A", "UG_1B"], themeKey: "ug1" },
  UG_Y2: { key: "UG_Y2", level: "Undergraduate", title: "2nd Year", classes: ["UG_2A", "UG_2B"], themeKey: "ug2" },
  UG_Y3: { key: "UG_Y3", level: "Undergraduate", title: "3rd Year", classes: ["UG_3A", "UG_3B"], themeKey: "ug3" },
  PG_Y1: { key: "PG_Y1", level: "Postgraduate", title: "PG 1st Year", classes: ["PG_1A"], themeKey: "pg1" },
  PG_Y2: { key: "PG_Y2", level: "Postgraduate", title: "PG 2nd Year", classes: ["PG_2A"], themeKey: "pg2" },
};

export const SUBJECT_PALETTES = [
  {
    iconBg: "bg-[#E7F6E3]",
    iconColor: "text-[#248D37]",
    waveColor: "#D8F0D1",
    borderHover: "hover:border-[#8FD17F]",
    Icon: Code2,
  },
  {
    iconBg: "bg-[#FEEEE6]",
    iconColor: "text-[#E65D26]",
    waveColor: "#FCE0D2",
    borderHover: "hover:border-[#F5B08F]",
    Icon: Database,
  },
  {
    iconBg: "bg-[#F2ECFE]",
    iconColor: "text-[#7B3FE4]",
    waveColor: "#E4D7FB",
    borderHover: "hover:border-[#C2A3F7]",
    Icon: Share2,
  },
  {
    iconBg: "bg-[#E8F2FE]",
    iconColor: "text-[#2563EB]",
    waveColor: "#D4E6FC",
    borderHover: "hover:border-[#93C5FD]",
    Icon: Sigma,
  },
  {
    iconBg: "bg-[#E7F8EE]",
    iconColor: "text-[#16A34A]",
    waveColor: "#D1F1DF",
    borderHover: "hover:border-[#86EFAC]",
    Icon: Leaf,
  },
  {
    iconBg: "bg-[#FEF6E0]",
    iconColor: "text-[#CA8A04]",
    waveColor: "#FCEBB8",
    borderHover: "hover:border-[#FDE047]",
    Icon: Settings,
  },
  {
    iconBg: "bg-[#FCEAF2]",
    iconColor: "text-[#DB2777]",
    waveColor: "#F9D2E4",
    borderHover: "hover:border-[#F9A8D4]",
    Icon: Layers,
  },
];

export function getSubjectTheme(subjectName = "", index = 0) {
  const n = subjectName.toLowerCase();
  if (/(asp|web|java|python|c\+\+|program|react|html|code)/.test(n)) return SUBJECT_PALETTES[0];
  if (/(dbms|sql|database|data|mining|warehouse)/.test(n)) return SUBJECT_PALETTES[1];
  if (/(network|cn|cloud|iot|security|cyber|dist)/.test(n)) return SUBJECT_PALETTES[2];
  if (/(math|prob|stat|discrete|algo|dsa|calc)/.test(n)) return SUBJECT_PALETTES[3];
  if (/(soft|se|agile|ethics|green|bio)/.test(n)) return SUBJECT_PALETTES[4];
  if (/(os|operat|arch|system|compiler|micro)/.test(n)) return SUBJECT_PALETTES[5];
  if (/(project|mini|lab|graphics|ai|ml)/.test(n)) return SUBJECT_PALETTES[6];
  return SUBJECT_PALETTES[Math.abs(index) % SUBJECT_PALETTES.length] || {
    ...SUBJECT_PALETTES[0],
    Icon: BookMarked,
  };
}

export function getFileTypeDetails(type) {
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

export function getPreviewUrl(file) {
  if (!file) return "";
  const url = file.file_url;
  const ext = file.file_type?.toLowerCase();
  if (ext === "pdf") return url;
  if (["doc", "docx", "ppt", "pptx"].includes(ext)) {
    return `https://docs.google.com/gview?url=${encodeURIComponent(url)}&embedded=true`;
  }
  return url;
}
