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
  if (isHOD) return yearMeta.classes;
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
  if (targetClasses.length === 0) return [];
  return yearMeta.classes.filter((c) => targetClasses.includes(c));
}

export function computeYearStats(allSubjects = []) {
  const result = {};
  Object.values(STUDY_YEARS).forEach((yearMeta) => {
    const oddKeys = new Set();
    const evenKeys = new Set();

    allSubjects.forEach((s) => {
      if (!yearMeta.classes.includes(s.class_name)) return;
      const sem = Number(s.semester || 1) === 2 ? 2 : 1;
      const dedupeKey = `${(s.academic_year || "").trim().toLowerCase()}::${(s.name || "").trim().toLowerCase()}`;
      if (sem === 2) {
        evenKeys.add(dedupeKey);
      } else {
        oddKeys.add(dedupeKey);
      }
    });

    result[yearMeta.key] = {
      oddCount: oddKeys.size,
      evenCount: evenKeys.size,
    };
  });
  return result;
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
    waveColor: "#CBEAC2",
    borderHover: "hover:border-[#8FD17F]",
    chevronHover: "group-hover:bg-[#1E7A30] group-hover:border-[#1E7A30]",
    Icon: Code2,
  },
  {
    iconBg: "bg-[#FEEEE6]",
    iconColor: "text-[#E65D26]",
    waveColor: "#FAD9C7",
    borderHover: "hover:border-[#F5B08F]",
    chevronHover: "group-hover:bg-[#E65D26] group-hover:border-[#E65D26]",
    Icon: Database,
  },
  {
    iconBg: "bg-[#F2ECFE]",
    iconColor: "text-[#7B3FE4]",
    waveColor: "#E0D1FA",
    borderHover: "hover:border-[#C2A3F7]",
    chevronHover: "group-hover:bg-[#7B3FE4] group-hover:border-[#7B3FE4]",
    Icon: Share2,
  },
  {
    iconBg: "bg-[#E8F2FE]",
    iconColor: "text-[#2563EB]",
    waveColor: "#CBE0FA",
    borderHover: "hover:border-[#93C5FD]",
    chevronHover: "group-hover:bg-[#2563EB] group-hover:border-[#2563EB]",
    Icon: Sigma,
  },
  {
    iconBg: "bg-[#E6F8F4]",
    iconColor: "text-[#0D9488]",
    waveColor: "#C3EDE5",
    borderHover: "hover:border-[#5EEAD4]",
    chevronHover: "group-hover:bg-[#0D9488] group-hover:border-[#0D9488]",
    Icon: Leaf,
  },
  {
    iconBg: "bg-[#FEF6E0]",
    iconColor: "text-[#D97706]",
    waveColor: "#FBE5AC",
    borderHover: "hover:border-[#FCD34D]",
    chevronHover: "group-hover:bg-[#D97706] group-hover:border-[#D97706]",
    Icon: Settings,
  },
  {
    iconBg: "bg-[#FCEAF2]",
    iconColor: "text-[#DB2777]",
    waveColor: "#F7C8DE",
    borderHover: "hover:border-[#F9A8D4]",
    chevronHover: "group-hover:bg-[#DB2777] group-hover:border-[#DB2777]",
    Icon: Layers,
  },
];

function getSemanticSubjectIcon(subjectName = "") {
  const n = subjectName.toLowerCase();
  if (/(asp|web|java|python|c\+\+|program|react|html|code)/.test(n)) return Code2;
  if (/(dbms|sql|database|data|mining|warehouse)/.test(n)) return Database;
  if (/(network|cn|cloud|iot|security|cyber|dist)/.test(n)) return Share2;
  if (/(math|prob|stat|discrete|algo|dsa|calc)/.test(n)) return Sigma;
  if (/(soft|se|agile|ethics|green|bio)/.test(n)) return Leaf;
  if (/(os|operat|arch|system|compiler|micro)/.test(n)) return Settings;
  if (/(project|mini|lab|graphics|ai|ml)/.test(n)) return Layers;
  return BookMarked;
}

export function getSubjectTheme(subjectName = "", index = 0) {
  const palette = SUBJECT_PALETTES[Math.abs(index) % SUBJECT_PALETTES.length] || SUBJECT_PALETTES[0];
  return {
    ...palette,
    Icon: getSemanticSubjectIcon(subjectName) || palette.Icon,
  };
}

export function getFileTypeDetails(type) {
  const ext = (type || "").toLowerCase();
  if (ext === "pdf") {
    return {
      label: "PDF",
      icon: FileText,
      badgeBg: "bg-rose-50 text-rose-700 border-rose-200",
      iconBg: "bg-rose-50 border-rose-200/70",
      iconColor: "text-rose-600",
    };
  }
  if (["ppt", "pptx"].includes(ext)) {
    return {
      label: ext.toUpperCase(),
      icon: Presentation,
      badgeBg: "bg-amber-50 text-amber-800 border-amber-200",
      iconBg: "bg-amber-50 border-amber-200/70",
      iconColor: "text-amber-600",
    };
  }
  return {
    label: ext.toUpperCase() || "DOC",
    icon: File,
    badgeBg: "bg-sky-50 text-sky-700 border-sky-200",
    iconBg: "bg-sky-50 border-sky-200/70",
    iconColor: "text-sky-600",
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
