import { useState, useEffect, useMemo } from "react";
import { createPortal } from "react-dom";
import { Check, Crown, Search, ShieldCheck, Sparkles, UserCog, X } from "lucide-react";
import { Avatar } from "../../../components/ui/Avatar";

/**
 * Upgraded modal for HOD to assign or change a Class Incharge.
 */
export function AssignInchargeModal({
  className,
  classLabel,
  currentIncharge,
  eligibleFaculty,
  onAssign,
  onClose,
  isPending,
}) {
  const [selectedFacultyId, setSelectedFacultyId] = useState(null);
  const [query, setQuery] = useState("");

  useEffect(() => {
    setSelectedFacultyId(null);
    setQuery("");
  }, [className]);

  const filteredFaculty = useMemo(() => {
    const list = eligibleFaculty || [];
    if (!query.trim()) return list;
    const q = query.trim().toLowerCase();
    return list.filter(
      (f) =>
        f.name?.toLowerCase().includes(q) ||
        f.designation?.toLowerCase().includes(q)
    );
  }, [eligibleFaculty, query]);

  if (!className) return null;

  const displayLabel = classLabel || className.replace("_", " ");
  const selectedFaculty = (eligibleFaculty || []).find((f) => f.id === selectedFacultyId);

  return createPortal(
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-[#0F1E13]/45 backdrop-blur-md p-4 animate-fade-in"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[440px] max-h-[82vh] flex flex-col overflow-hidden rounded-[28px] bg-[#FCFDF9] border border-[#DCE8CE] shadow-[0_30px_90px_-15px_rgba(15,35,20,0.45)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Accent Header */}
        <div className="relative px-6 pt-5 pb-4 bg-gradient-to-br from-[#FFF6F2] via-[#FFFFFF] to-[#F3F8EE] border-b border-[#E7EFE0] shrink-0">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#FF8365] to-[#E54E1E] text-white flex items-center justify-center shadow-[0_8px_18px_-4px_rgba(240,90,43,0.45)] shrink-0">
                <Crown className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="text-[17px] font-black text-[#142619] tracking-tight leading-tight">
                    Assign Class Incharge
                  </h3>
                </div>
                <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10.5px] font-extrabold bg-[#FCEEE8] text-[#D85A30] border border-[#F8DCD0]">
                    {displayLabel}
                  </span>
                  {currentIncharge ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-bold bg-[#ECF7EE] text-[#145A21] border border-[#C6E4CC] truncate max-w-[200px]">
                      <ShieldCheck className="w-3 h-3 shrink-0" />
                      Current: {currentIncharge.name}
                    </span>
                  ) : (
                    <span className="text-[11px] font-semibold text-[#6D7C70]">
                      Currently unassigned
                    </span>
                  )}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-full bg-white/80 border border-[#E5ECE0] text-[#647769] hover:text-[#142619] hover:bg-white transition-all cursor-pointer shrink-0"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Search input */}
          {(eligibleFaculty || []).length > 0 && (
            <div className="relative mt-4">
              <Search className="w-3.5 h-3.5 text-[#7A8C7D] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search faculty by name or designation..."
                className="w-full h-9 pl-9 pr-8 rounded-xl bg-white border border-[#DCE8CE] text-xs font-medium text-[#17241B] placeholder:text-[#8B9B8E] focus:outline-none focus:border-[#F05A2B] focus:ring-2 focus:ring-[#F05A2B]/15 transition-all"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#7A8C7D] hover:text-[#17241B] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          )}
        </div>

        {/* Faculty List */}
        <div className="p-4 flex-1 overflow-y-auto min-h-0 space-y-2 bg-[#FCFDF9]">
          {(eligibleFaculty || []).length === 0 ? (
            <div className="text-center py-10 px-4">
              <div className="w-14 h-14 rounded-2xl bg-[#F2F6EE] border border-[#DCE8CE] flex items-center justify-center mx-auto mb-3">
                <UserCog className="w-6 h-6 text-[#6D7C70]" />
              </div>
              <p className="text-sm font-extrabold text-[#17241B]">No eligible faculty</p>
              <p className="text-xs font-medium text-[#647769] mt-1">
                All registered faculty members are already assigned as class incharge.
              </p>
            </div>
          ) : filteredFaculty.length === 0 ? (
            <div className="text-center py-8 px-4">
              <p className="text-xs font-bold text-[#647769]">
                No faculty matching &ldquo;{query}&rdquo;
              </p>
            </div>
          ) : (
            filteredFaculty.map((f) => {
              const isSelected = selectedFacultyId === f.id;
              const handlingCount = (f.classes_handling || []).length;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setSelectedFacultyId(f.id)}
                  disabled={isPending}
                  className={`w-full flex items-center gap-3.5 p-3 rounded-2xl border transition-all text-left disabled:opacity-50 group cursor-pointer ${
                    isSelected
                      ? "border-[#F05A2B] bg-gradient-to-r from-[#FFF6F2] to-[#FFFFFF] shadow-[0_6px_18px_-6px_rgba(240,90,43,0.28)] ring-1 ring-[#F05A2B]/25"
                      : "border-[#E6EFE0] bg-white hover:border-[#F5B7A3] hover:bg-[#FFFBF9]"
                  }`}
                >
                  <Avatar
                    src={f.profile_picture}
                    name={f.name}
                    size="sm"
                    className={`w-10 h-10 shrink-0 transition-all ${
                      isSelected
                        ? "ring-2 ring-[#F05A2B]"
                        : "ring-2 ring-[#EEF4E7] group-hover:ring-orange-200"
                    }`}
                  />

                  <div className="flex-1 min-w-0">
                    <p
                      className={`text-[13.5px] font-extrabold truncate transition-colors ${
                        isSelected ? "text-[#D84A1E]" : "text-[#17241B] group-hover:text-[#D84A1E]"
                      }`}
                    >
                      {f.name}
                    </p>
                    <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                      <span className="text-[11px] font-semibold text-[#5E7062] truncate">
                        {f.designation || "Faculty"}
                      </span>
                      {handlingCount > 0 && (
                        <span className="px-1.5 py-[1px] rounded-md text-[9.5px] font-mono font-bold bg-[#F4F7F0] border border-[#DCE8CE] text-[#2B4232]">
                          {handlingCount} {handlingCount === 1 ? "class" : "classes"}
                        </span>
                      )}
                    </div>
                  </div>

                  <div
                    className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 transition-all ${
                      isSelected
                        ? "border-[#F05A2B] bg-[#F05A2B] text-white scale-105 shadow-sm"
                        : "border-[#CBD7C6] bg-white group-hover:border-[#F05A2B]/50"
                    }`}
                  >
                    {isSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 flex items-center justify-between gap-3 border-t border-[#E7EFE0] bg-[#F7FAF4] shrink-0">
          <div className="min-w-0 flex-1 hidden sm:block">
            {selectedFaculty ? (
              <p className="text-[11px] font-bold text-[#145A21] truncate flex items-center gap-1">
                <Sparkles className="w-3 h-3 shrink-0 text-[#248D37]" />
                {selectedFaculty.name}
              </p>
            ) : (
              <p className="text-[11px] font-medium text-[#7A8C7D]">
                Select a faculty member
              </p>
            )}
          </div>

          <div className="flex items-center gap-2.5 ml-auto">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-full border border-[#D4DFCD] bg-white text-xs font-extrabold text-[#4A5A4E] hover:bg-[#F2F6EE] transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={!selectedFacultyId || isPending}
              onClick={() => onAssign({ className, facultyId: selectedFacultyId })}
              className="px-5 py-2 rounded-full bg-gradient-to-r from-[#FF8365] via-[#F05A2B] to-[#E04A1B] hover:brightness-105 text-white disabled:opacity-45 text-xs font-black transition-all shadow-[0_6px_16px_-4px_rgba(240,90,43,0.45)] active:scale-95 cursor-pointer"
            >
              {isPending ? "Assigning…" : currentIncharge ? "Update Incharge" : "Assign Incharge"}
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
