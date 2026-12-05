import { BookOpen, GraduationCap, Lock, Users } from "lucide-react";

/**
 * Potted botanical plant SVG with realistic multi-tone foliage and grounded ceramic pot.
 */
function PottedPlant({ variant = "tall", className = "" }) {
  if (variant === "planter") {
    return (
      <div className={`relative select-none pointer-events-none shrink-0 ${className}`} aria-hidden="true">
        <svg viewBox="0 0 110 72" className="w-full h-full overflow-visible drop-shadow-[0_4px_6px_rgba(20,40,25,0.12)]">
          <defs>
            <linearGradient id="planterPot" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FAF8F3" />
              <stop offset="100%" stopColor="#DDD8CD" />
            </linearGradient>
            <linearGradient id="leafDark" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#5CA245" />
              <stop offset="100%" stopColor="#2F6B27" />
            </linearGradient>
            <linearGradient id="leafLight" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#84C45D" />
              <stop offset="100%" stopColor="#468934" />
            </linearGradient>
          </defs>
          {/* Contact shadow */}
          <ellipse cx="55" cy="70" rx="44" ry="3.5" fill="rgba(25,40,28,0.16)" />
          {/* Foliage cluster */}
          <path d="M55 44 C48 22, 32 10, 20 14 C24 28, 38 38, 52 44 Z" fill="url(#leafDark)" />
          <path d="M55 44 C62 20, 78 9, 92 14 C86 28, 72 38, 58 44 Z" fill="url(#leafDark)" />
          <path d="M40 44 C30 24, 14 20, 6 28 C14 38, 28 43, 40 44 Z" fill="url(#leafLight)" />
          <path d="M70 44 C82 24, 98 20, 105 29 C96 39, 82 43, 70 44 Z" fill="url(#leafLight)" />
          <path d="M55 44 C50 18, 54 6, 56 4 C61 14, 62 28, 57 44 Z" fill="url(#leafLight)" />
          <path d="M48 44 C38 30, 26 28, 22 36 C30 42, 40 44, 48 44 Z" fill="#6BB04E" />
          <path d="M62 44 C72 30, 84 28, 88 36 C80 42, 70 44, 62 44 Z" fill="#6BB04E" />
          {/* Wide planter box */}
          <rect x="14" y="42" width="82" height="27" rx="5" fill="url(#planterPot)" stroke="#D4CEC2" strokeWidth="1" />
          <rect x="12" y="41" width="86" height="5" rx="2.5" fill="#FFFFFF" stroke="#E2DDD2" strokeWidth="0.75" />
        </svg>
      </div>
    );
  }

  const isSmall = variant === "small";
  return (
    <div className={`relative select-none pointer-events-none shrink-0 ${className}`} aria-hidden="true">
      <svg viewBox="0 0 80 120" className="w-full h-full overflow-visible drop-shadow-[0_6px_8px_rgba(20,40,25,0.12)]">
        <defs>
          <linearGradient id={`potGrad-${variant}`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="65%" stopColor="#F1EDE4" />
            <stop offset="100%" stopColor="#DDD7CB" />
          </linearGradient>
          <linearGradient id={`foliageA-${variant}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#7DC158" />
            <stop offset="100%" stopColor="#3B7B2E" />
          </linearGradient>
          <linearGradient id={`foliageB-${variant}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#5EA646" />
            <stop offset="100%" stopColor="#2B6121" />
          </linearGradient>
        </defs>
        {/* Floor contact shadow */}
        <ellipse cx="40" cy="117" rx={isSmall ? 18 : 22} ry="3.5" fill="rgba(25,40,28,0.16)" />
        {/* Stems */}
        <path d="M40 82 Q38 56 28 34 M40 82 Q40 50 41 20 M40 82 Q44 58 55 36" stroke="#39742C" strokeWidth="2.2" fill="none" strokeLinecap="round" />
        {/* Leaves */}
        <path d="M40 62 C28 50, 12 46, 8 56 C16 66, 28 68, 40 62 Z" fill={`url(#foliageB-${variant})`} />
        <path d="M40 60 C52 48, 68 46, 72 56 C64 66, 52 67, 40 60 Z" fill={`url(#foliageB-${variant})`} />
        <path d="M36 48 C24 34, 14 24, 17 16 C27 20, 35 32, 38 48 Z" fill={`url(#foliageA-${variant})`} />
        <path d="M44 48 C56 34, 66 24, 63 16 C53 20, 45 32, 42 48 Z" fill={`url(#foliageA-${variant})`} />
        <path d="M40 44 C33 26, 36 10, 42 6 C48 16, 48 30, 42 44 Z" fill="#82C65C" />
        <path d="M34 68 C22 62, 14 66, 16 74 C22 76, 30 74, 34 68 Z" fill="#6BB14D" />
        <path d="M46 68 C58 62, 66 66, 64 74 C58 76, 50 74, 46 68 Z" fill="#6BB14D" />
        {/* Ceramic Pot */}
        <path d="M23 78 L57 78 L52 115 C51.5 117 28.5 117 28 115 Z" fill={`url(#potGrad-${variant})`} stroke="#DBD5C8" strokeWidth="1" />
        <ellipse cx="40" cy="78" rx="17.5" ry="3.2" fill="#5D4938" />
        <path d="M22 78 C22 80.5 58 80.5 58 78" stroke="#FFFFFF" strokeWidth="1.5" fill="none" />
      </svg>
    </div>
  );
}

/**
 * Corridor glass window looking into a soft stylized classroom interior.
 */
export function HallwayWindow({ cols = 2, className = "" }) {
  return (
    <div
      aria-hidden="true"
      className={`relative rounded-[18px] bg-gradient-to-b from-[#F4EFE4] to-[#E6DDD0] p-[6px] border border-[#DDD3C3] shadow-[inset_0_2px_4px_rgba(255,255,255,0.85),0_8px_18px_-8px_rgba(30,45,32,0.18)] select-none pointer-events-none ${className}`}
    >
      <div className="relative w-full h-full rounded-[13px] overflow-hidden border-[2.5px] border-[#96B09A] bg-gradient-to-b from-[#D7E6D8] via-[#E5EFE6] to-[#C8DACB]">
        {/* Classroom interior SVG */}
        <svg viewBox="0 0 180 140" preserveAspectRatio="xMidYMid slice" className="w-full h-full">
          <defs>
            <linearGradient id="roomWall" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#DCE9DD" />
              <stop offset="65%" stopColor="#E9F2EA" />
              <stop offset="100%" stopColor="#C9DBCC" />
            </linearGradient>
          </defs>
          <rect width="180" height="140" fill="url(#roomWall)" />
          {/* Ceiling light panels */}
          <rect x="26" y="10" width="44" height="7" rx="3" fill="#F9FCF9" opacity="0.85" />
          <rect x="108" y="10" width="44" height="7" rx="3" fill="#F9FCF9" opacity="0.85" />
          {/* Back whiteboard */}
          <rect x="34" y="28" width="112" height="44" rx="4" fill="#F3F7F4" stroke="#B6CBB9" strokeWidth="2" />
          {/* Desks & chairs silhouettes */}
          <g fill="#8DA691" opacity="0.72">
            <rect x="20" y="92" width="32" height="5" rx="2" />
            <rect x="25" y="97" width="4" height="26" />
            <rect x="43" y="97" width="4" height="26" />
            <rect x="74" y="92" width="32" height="5" rx="2" />
            <rect x="79" y="97" width="4" height="26" />
            <rect x="97" y="97" width="4" height="26" />
            <rect x="128" y="92" width="32" height="5" rx="2" />
            <rect x="133" y="97" width="4" height="26" />
            <rect x="151" y="97" width="4" height="26" />
          </g>
          <g fill="#738D77" opacity="0.82">
            <rect x="26" y="80" width="20" height="14" rx="3" />
            <rect x="80" y="80" width="20" height="14" rx="3" />
            <rect x="134" y="80" width="20" height="14" rx="3" />
          </g>
        </svg>

        {/* Window mullions */}
        <div
          className={`absolute inset-0 grid ${
            cols === 3 ? "grid-cols-3" : "grid-cols-2"
          } grid-rows-2 pointer-events-none`}
        >
          {Array.from({ length: cols * 2 }).map((_, idx) => (
            <div key={idx} className="border border-white/65" />
          ))}
        </div>

        {/* Diagonal glass sheen */}
        <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/15 to-white/35 pointer-events-none" />
      </div>
    </div>
  );
}

/**
 * Green tufted hallway bench with oak frame & legs.
 */
function HallwayBench({ className = "" }) {
  return (
    <div className={`relative select-none pointer-events-none shrink-0 ${className}`} aria-hidden="true">
      <svg viewBox="0 0 180 76" className="w-full h-full overflow-visible">
        <defs>
          <linearGradient id="cushionGreen" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#4A8E59" />
            <stop offset="65%" stopColor="#2E6B3C" />
            <stop offset="100%" stopColor="#22522D" />
          </linearGradient>
          <linearGradient id="benchWood" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#D79F64" />
            <stop offset="100%" stopColor="#A96E36" />
          </linearGradient>
        </defs>
        {/* Soft contact shadow under bench */}
        <ellipse cx="90" cy="73" rx="76" ry="4" fill="rgba(25,40,28,0.16)" />
        {/* Legs */}
        <path d="M22 44 L16 71 L22 71 L29 44 Z" fill="url(#benchWood)" />
        <path d="M158 44 L164 71 L158 71 L151 44 Z" fill="url(#benchWood)" />
        <path d="M36 44 L33 66 L38 66 L41 44 Z" fill="#9A612D" opacity="0.7" />
        <path d="M144 44 L147 66 L142 66 L139 44 Z" fill="#9A612D" opacity="0.7" />
        {/* Wooden seat apron */}
        <rect x="14" y="38" width="152" height="8" rx="3" fill="url(#benchWood)" />
        {/* 3 tufted green cushion sections */}
        <rect x="14" y="20" width="50" height="19" rx="6" fill="url(#cushionGreen)" stroke="#23542F" strokeWidth="0.6" />
        <rect x="65" y="20" width="50" height="19" rx="6" fill="url(#cushionGreen)" stroke="#23542F" strokeWidth="0.6" />
        <rect x="116" y="20" width="50" height="19" rx="6" fill="url(#cushionGreen)" stroke="#23542F" strokeWidth="0.6" />
        {/* Cushion top highlight */}
        <rect x="18" y="22" width="42" height="3" rx="1.5" fill="#77B885" opacity="0.45" />
        <rect x="69" y="22" width="42" height="3" rx="1.5" fill="#77B885" opacity="0.45" />
        <rect x="120" y="22" width="42" height="3" rx="1.5" fill="#77B885" opacity="0.45" />
      </svg>
    </div>
  );
}

/**
 * Pill-shaped Section Header matching "UNDERGRADUATE (6 CLASSES)" / "POSTGRADUATE (2 CLASSES)"
 */
export function CorridorSectionHeader({ title, count }) {
  return (
    <div className="flex items-center gap-4 mb-5">
      <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-white border border-[#E4EAE0] shadow-[0_4px_14px_rgba(20,45,25,0.06)] shrink-0">
        <GraduationCap className="w-4 h-4 text-[#1E562A] shrink-0" />
        <span className="text-[11px] font-extrabold tracking-[0.06em] text-[#172B1C] uppercase">
          {title} ({count} {count === 1 ? "CLASS" : "CLASSES"})
        </span>
      </div>
      <div className="h-px flex-1 bg-gradient-to-r from-[#DCE4D8] via-[#E8EDE5] to-transparent" />
    </div>
  );
}

/**
 * Individual Classroom Door Card matching the desktop hallway mockup.
 * Intentionally omits Class Incharge on the exterior door plaque as requested.
 */
export function ClassroomDoor({ c, meta, onNavigate }) {
  const activeMeta = meta || {
    label: c.class_name?.replace("_", " "),
    level: c.class_name?.startsWith("PG") ? "PG" : "UG",
    year: 1,
  };
  const studentCount = c.student_count ?? 0;
  const isClickable = !!c.can_view_details;

  return (
    <div
      role={isClickable ? "button" : undefined}
      tabIndex={isClickable ? 0 : undefined}
      onClick={() => isClickable && onNavigate(`/classes/${c.class_name}`, activeMeta.label, BookOpen)}
      onKeyDown={(e) => {
        if (isClickable && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          onNavigate(`/classes/${c.class_name}`, activeMeta.label, BookOpen);
        }
      }}
      className={`group relative flex flex-col items-center select-none w-full ${
        isClickable ? "cursor-pointer" : "cursor-default opacity-85"
      }`}
    >
      {/* Overhead Brass/Cream Sconce Light + Warm Glow Cone */}
      <div className="relative z-20 flex flex-col items-center -mb-1.5 pointer-events-none">
        {/* Lamp dome */}
        <div className="w-9 h-2.5 rounded-t-full bg-gradient-to-b from-[#9A957D] via-[#B4AE93] to-[#6E6A56] shadow-sm border border-[#7E7A65]/40 relative">
          <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-6 h-1.5 rounded-full bg-[#FFFBE3] shadow-[0_0_12px_4px_rgba(255,242,185,0.85)] group-hover:shadow-[0_0_18px_7px_rgba(255,236,160,0.95)] transition-all duration-300" />
        </div>
        {/* Warm light cone washing onto arch */}
        <div
          className="w-28 h-12 -mt-0.5 transition-opacity duration-300 opacity-80 group-hover:opacity-100"
          style={{
            background:
              "radial-gradient(ellipse 52% 95% at 50% 0%, rgba(255, 245, 200, 0.72) 0%, rgba(255, 244, 196, 0.22) 48%, transparent 80%)",
          }}
        />
      </div>

      {/* Outer Arched Cream Door Frame */}
      <div className="relative z-10 w-full -mt-10 rounded-t-[26px] bg-gradient-to-b from-[#F4EDE2] via-[#ECE2D3] to-[#E1D5C3] p-[7px] pb-0 border border-[#DED2C0] shadow-[0_12px_26px_-10px_rgba(45,35,20,0.28),inset_0_2px_4px_rgba(255,255,255,0.85)] transition-transform duration-300 group-hover:-translate-y-0.5">
        {/* Inner Door Frame Shadow Lip */}
        <div className="relative w-full rounded-t-[20px] bg-[#6B421D] p-[2px] pb-0 overflow-hidden shadow-[inset_0_3px_8px_rgba(50,25,8,0.45)]">
          {/* Wooden Door Slab */}
          <div
            className="relative w-full h-[228px] xl:h-[238px] rounded-t-[18px] flex flex-col justify-between pt-3.5 pb-3 px-2.5 overflow-hidden transition-all duration-300"
            style={{
              background:
                "linear-gradient(180deg, #DC9F5C 0%, #CE8E4A 48%, #BD7B3A 100%)",
              boxShadow:
                "inset 2px 0 5px rgba(255,232,202,0.32), inset -3px 0 7px rgba(92,48,14,0.28), inset 0 5px 10px rgba(90,46,12,0.2)",
            }}
          >
            {/* Subtle vertical wood-grain lines */}
            <div
              className="absolute inset-0 opacity-[0.14] pointer-events-none"
              style={{
                backgroundImage:
                  "repeating-linear-gradient(90deg, rgba(105,52,14,0.28) 0px, rgba(105,52,14,0.28) 1px, transparent 1px, transparent 9px, rgba(255,224,185,0.25) 9px, rgba(255,224,185,0.25) 10px, transparent 10px, transparent 22px)",
              }}
            />

            {/* Recessed door panel vertical stiles */}
            <div className="absolute inset-y-2 left-2.5 w-px bg-[#8A4D1A]/20 pointer-events-none" />
            <div className="absolute inset-y-2 right-2.5 w-px bg-[#8A4D1A]/20 pointer-events-none" />

            {/* Lock indicator if inaccessible */}
            {!isClickable && (
              <div
                title="Access restricted"
                className="absolute top-2 right-2 z-20 w-5 h-5 rounded-full bg-black/25 backdrop-blur-sm flex items-center justify-center text-white"
              >
                <Lock className="w-2.5 h-2.5" />
              </div>
            )}

            {/* Top Floating White Nameplate Pill */}
            <div className="relative z-10 mx-auto w-[78%] rounded-full bg-[#FCFBF8] py-1.5 px-2.5 text-center border border-white shadow-[0_4px_10px_rgba(78,42,12,0.3),inset_0_-1px_2px_rgba(0,0,0,0.05)] group-hover:scale-[1.03] transition-transform duration-300">
              <span className="block text-[13px] xl:text-[14px] font-black tracking-tight text-[#1A241D] leading-none truncate">
                {activeMeta.label}
              </span>
            </div>

            {/* Middle Row: Frosted Door Window & Metallic Lever Handle */}
            <div className="relative z-10 flex-1 flex items-center justify-end pr-1.5 my-1">
              {/* Small vertical frosted glass window */}
              <div className="relative mr-3 w-[23%] min-w-[24px] max-w-[30px] h-[64px] rounded-[6px] p-[2.5px] bg-[#A76A31] shadow-[inset_0_2px_4px_rgba(65,32,8,0.45),0_1px_0_rgba(255,225,190,0.3)]">
                <div className="w-full h-full rounded-[4px] bg-gradient-to-br from-[#DFECE2] via-[#C3D7C8] to-[#A6BFAD] relative overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/30 to-white/60" />
                  <div className="absolute bottom-1 inset-x-1 h-4 rounded-sm bg-[#8CA593]/35" />
                </div>
              </div>

              {/* Lever Door Handle */}
              <div className="absolute right-0.5 top-[58%] -translate-y-1/2 flex items-center pointer-events-none">
                {/* Backplate */}
                <div className="w-2.5 h-7 rounded-full bg-gradient-to-b from-[#696A63] to-[#3B3C37] shadow-[0_2px_4px_rgba(40,20,5,0.45)] flex items-center justify-center">
                  {/* Lever */}
                  <div className="absolute right-0.5 w-5 h-1.5 rounded-full bg-gradient-to-b from-[#7E8078] to-[#474842] shadow-[0_2px_3px_rgba(0,0,0,0.4)]" />
                </div>
              </div>
            </div>

            {/* Bottom Floating Cream Plaque (Students + Year ONLY) */}
            <div className="relative z-10 w-[86%] rounded-[11px] bg-[#F8F5EE]/95 backdrop-blur-sm px-2.5 py-2 border border-white/90 shadow-[0_6px_14px_rgba(70,38,10,0.32)] space-y-1.5 group-hover:bg-white transition-colors">
              <div className="flex items-center gap-2 min-w-0">
                <Users className="w-3.5 h-3.5 text-[#37473B] shrink-0" />
                <div className="flex items-baseline gap-1 min-w-0 leading-none">
                  <span className="text-[12px] font-extrabold text-[#17241B] tabular-nums">
                    {studentCount}
                  </span>
                  <span className="text-[10.5px] font-semibold text-[#5A6A5E] truncate">
                    {studentCount === 1 ? "Student" : "Students"}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2 min-w-0">
                <BookOpen className="w-3.5 h-3.5 text-[#37473B] shrink-0" />
                <span className="text-[11px] font-bold text-[#223226] leading-none truncate">
                  Year {activeMeta.year}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Full Desktop Hallway View matching Image 2 with responsive adaptation.
 */
export function DesktopClassroomHallway({ ugList, pgList, classMeta, onNavigate }) {
  return (
    <div className="space-y-8 pt-1">
      {/* ── UNDERGRADUATE CORRIDOR ── */}
      {ugList.length > 0 && (
        <section>
          <CorridorSectionHeader title="Undergraduate" count={ugList.length} />

          <div className="relative">
            {/* Wide corridor layout (xl+: up to 6 doors side-by-side + flanking windows on 2xl) */}
            <div className="relative z-10 flex flex-col xl:flex-row xl:items-end xl:justify-between gap-4">
              {/* Left Classroom Window + Potted Plant (visible on wide desktop) */}
              <div className="hidden 2xl:flex flex-col items-center justify-end w-[108px] shrink-0 relative pb-0">
                <HallwayWindow cols={2} className="w-full h-[148px] mb-10" />
                <PottedPlant variant="small" className="w-[62px] h-[92px] -mt-12 z-20 self-start ml-1" />
              </div>

              {/* UG Doors Row / Responsive Grid */}
              <div className="flex-1 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-3 xl:grid-cols-6 gap-x-4 gap-y-8 xl:gap-x-3.5 items-end">
                {ugList.map((c) => (
                  <div key={c.class_name} className="relative flex flex-col items-center">
                    <ClassroomDoor
                      c={c}
                      meta={classMeta[c.class_name]}
                      onNavigate={onNavigate}
                    />
                    {/* Per-card grounded floor shadow on multi-row tablet/laptop view */}
                    <div className="xl:hidden w-[106%] h-3 rounded-full bg-gradient-to-b from-[#E4EAE1] to-transparent border-t border-[#DCE3D8]" />
                  </div>
                ))}
              </div>

              {/* Right Classroom Window + Planter Box (visible on wide desktop) */}
              <div className="hidden 2xl:flex flex-col items-center justify-end w-[108px] shrink-0 relative pb-0">
                <HallwayWindow cols={2} className="w-full h-[148px] mb-8" />
                <PottedPlant variant="planter" className="w-[96px] h-[64px] -mt-10 z-20" />
              </div>
            </div>

            {/* Continuous Hallway Floor Ledge (xl+) */}
            <div className="hidden xl:block relative -mt-px z-0">
              <div className="h-[1px] w-full bg-[#DCE3D8]" />
              <div className="h-5 w-full bg-gradient-to-b from-[#EDF1EB] via-[#F5F7F3] to-transparent shadow-[inset_0_4px_8px_-4px_rgba(30,45,30,0.12)]" />
            </div>
          </div>
        </section>
      )}

      {/* ── POSTGRADUATE CORRIDOR ── */}
      {pgList.length > 0 && (
        <section>
          <CorridorSectionHeader title="Postgraduate" count={pgList.length} />

          <div className="relative overflow-hidden rounded-b-3xl">
            {/* Soft Organic Sage Wall Waves on the right side (just like Image 2) */}
            <svg
              viewBox="0 0 1200 220"
              preserveAspectRatio="none"
              aria-hidden="true"
              className="hidden lg:block absolute bottom-4 inset-x-0 w-full h-[185px] pointer-events-none select-none z-0"
            >
              <path
                d="M0,155 C140,120 220,175 340,168 C470,160 560,195 720,165 C870,136 1010,75 1200,95 L1200,220 L0,220 Z"
                fill="#E3EEE0"
                opacity="0.7"
              />
              <path
                d="M780,220 C910,160 1030,55 1200,45 L1200,220 Z"
                fill="#D8E8D4"
                opacity="0.72"
              />
            </svg>

            <div className="relative z-10 flex flex-col lg:flex-row lg:items-end gap-5 xl:gap-6">
              {/* Left Wide Classroom Window + Plant */}
              <div className="hidden lg:flex items-end gap-2 shrink-0 pl-2">
                <HallwayWindow cols={3} className="w-[155px] xl:w-[175px] h-[138px] mb-10" />
                <PottedPlant variant="small" className="w-[62px] h-[94px] -ml-5 z-20" />
              </div>

              {/* PG Doors */}
              <div className="grid grid-cols-2 sm:grid-cols-2 lg:flex lg:items-end gap-4 xl:gap-5 shrink-0">
                {pgList.map((c) => (
                  <div
                    key={c.class_name}
                    className="relative flex flex-col items-center lg:w-[162px] xl:w-[174px]"
                  >
                    <ClassroomDoor
                      c={c}
                      meta={classMeta[c.class_name]}
                      onNavigate={onNavigate}
                    />
                    <div className="lg:hidden w-[106%] h-3 rounded-full bg-gradient-to-b from-[#E4EAE1] to-transparent border-t border-[#DCE3D8]" />
                  </div>
                ))}
              </div>

              {/* Right Corridor Area: Plant + Subtle "Hive Classrooms" Emblem + Green Bench + Tall Plant */}
              <div className="hidden lg:flex flex-1 items-end justify-between min-w-[230px] pl-1 pr-2">
                <PottedPlant variant="tall" className="w-[70px] h-[108px] shrink-0" />

                {/* Subtle Wall Emblem & Bench */}
                <div className="flex-1 flex flex-col items-end justify-end gap-5 pl-4">
                  {/* Faded Hive Classrooms Wall Sign */}
                  <div className="self-center xl:self-start xl:ml-6 mb-4 select-none pointer-events-none opacity-65">
                    <div className="flex items-center gap-2 text-[#8E9C91]">
                      <svg viewBox="0 0 28 30" className="w-6 h-6 fill-current">
                        <path d="M14 1.5L25.5 8V22L14 28.5L2.5 22V8L14 1.5ZM14 6.2L7 10.2V19.6L14 23.6L21 19.6V10.2L14 6.2ZM14 10.6L17.8 12.8V17.4L14 19.6L10.2 17.4V12.8L14 10.6Z" />
                      </svg>
                      <span className="text-[19px] font-extrabold tracking-tight text-[#849287]">
                        Hive
                      </span>
                    </div>
                    <p className="text-[19px] font-medium text-[#95A398] leading-tight mt-0.5">
                      Classrooms
                    </p>
                  </div>

                  {/* Green Bench + Tall Plant */}
                  <div className="flex items-end gap-2">
                    <HallwayBench className="w-[155px] xl:w-[178px] h-[68px]" />
                    <PottedPlant variant="tall" className="w-[76px] h-[116px] -ml-2" />
                  </div>
                </div>
              </div>
            </div>

            {/* Continuous PG Hallway Floor Ledge (lg+) */}
            <div className="hidden lg:block relative -mt-px z-10">
              <div className="h-[1px] w-full bg-[#DCE3D8]" />
              <div className="h-5 w-full bg-gradient-to-b from-[#EDF1EB] via-[#F5F7F3] to-transparent shadow-[inset_0_4px_8px_-4px_rgba(30,45,30,0.12)]" />
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
