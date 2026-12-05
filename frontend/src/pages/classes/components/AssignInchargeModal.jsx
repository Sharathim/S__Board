import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { Crown, UserCog, X } from "lucide-react";
import { Avatar } from "../../../components/ui/Avatar";

/**
 * Shared modal for HOD to assign or change a Class Incharge.
 */
export function AssignInchargeModal({
  className,
  classLabel,
  eligibleFaculty,
  onAssign,
  onClose,
  isPending,
}) {
  const [selectedFacultyId, setSelectedFacultyId] = useState(null);

  useEffect(() => {
    setSelectedFacultyId(null);
  }, [className]);

  if (!className) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-950/50 backdrop-blur-md p-4 pt-16 animate-fade-in"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-[32px] border border-slate-100 w-full max-w-md max-h-[78vh] flex flex-col overflow-hidden transition-all shadow-[0_25px_80px_rgba(0,0,0,0.35)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="h-1.5 rounded-t-3xl bg-gradient-to-r from-[#FF8365] via-[#F05A2B] to-[#E04A1B] shrink-0" />
        <div className="flex items-center justify-between px-6 py-4.5 border-b border-slate-100 shrink-0">
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#FF8365] to-[#F05A2B] text-white flex items-center justify-center shadow-md shadow-orange-500/20">
              <Crown className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="text-base font-black text-slate-900 leading-tight">Assign Incharge</h3>
              <p className="text-xs font-semibold text-slate-400 mt-0.5">
                {classLabel || className.replace("_", " ")} class
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 flex-1 overflow-y-auto min-h-0 space-y-2">
          {eligibleFaculty.length === 0 ? (
            <div className="text-center py-10">
              <UserCog className="w-10 h-10 text-slate-300 mx-auto mb-3" />
              <p className="text-sm font-bold text-slate-600">No eligible faculty</p>
              <p className="text-xs font-medium text-slate-400 mt-1">
                All faculty are already assigned as class incharge.
              </p>
            </div>
          ) : (
            eligibleFaculty.map((f) => {
              const isSelected = selectedFacultyId === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setSelectedFacultyId(f.id)}
                  disabled={isPending}
                  className={`w-full flex items-center gap-3.5 p-3.5 rounded-2xl border transition-all text-left disabled:opacity-50 group cursor-pointer ${
                    isSelected
                      ? "border-[#F05A2B] bg-[#FFF5F2] shadow-sm shadow-orange-500/10 ring-1 ring-[#F05A2B]/30"
                      : "border-slate-100 hover:border-orange-200 hover:bg-orange-50/30"
                  }`}
                >
                  <Avatar
                    src={f.profile_picture}
                    name={f.name}
                    size="sm"
                    className="w-9 h-9 ring-2 ring-orange-500/20 shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-extrabold text-slate-900 truncate group-hover:text-[#F05A2B] transition-colors">
                      {f.name}
                    </p>
                    <p className="text-xs font-semibold text-slate-400 truncate mt-0.5">
                      {f.designation}
                    </p>
                  </div>
                  <div
                    className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
                      isSelected ? "border-[#F05A2B] bg-[#F05A2B] text-white" : "border-slate-300"
                    }`}
                  >
                    {isSelected && <span className="w-1.5 h-1.5 bg-white rounded-full" />}
                  </div>
                </button>
              );
            })
          )}
        </div>

        <div className="px-6 py-4 flex justify-end gap-3 border-t border-slate-100 bg-slate-50/50 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-full border border-slate-200 text-xs font-extrabold text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={!selectedFacultyId || isPending}
            onClick={() => onAssign({ className, facultyId: selectedFacultyId })}
            className="px-6 py-2.5 rounded-full bg-gradient-to-r from-[#FF8365] via-[#F05A2B] to-[#E04A1B] hover:brightness-110 text-white disabled:opacity-50 text-xs font-black transition-all shadow-md shadow-orange-500/25 active:scale-95 cursor-pointer"
          >
            {isPending ? "Assigning…" : "Confirm"}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
