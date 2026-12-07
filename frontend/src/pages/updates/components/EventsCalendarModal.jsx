import { useMemo, useState, useEffect } from "react";
import { createPortal } from "react-dom";
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  startOfMonth,
  startOfWeek,
  subMonths,
} from "date-fns";
import { Calendar, ChevronLeft, ChevronRight, Clock, MapPin, X } from "lucide-react";
import { buildUpcomingSchedule } from "./updateHelpers";

export default function EventsCalendarModal({
  open,
  onClose,
  updates = [],
  onSelectUpdate,
}) {
  const [cursorMonth, setCursorMonth] = useState(() => new Date());

  useEffect(() => {
    if (!open) return;
    const onEsc = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", onEsc);
    return () => window.removeEventListener("keydown", onEsc);
  }, [open, onClose]);

  const schedule = useMemo(() => buildUpcomingSchedule(updates), [updates]);

  const daysGrid = useMemo(() => {
    const start = startOfWeek(startOfMonth(cursorMonth), { weekStartsOn: 0 });
    const end = endOfWeek(endOfMonth(cursorMonth), { weekStartsOn: 0 });
    return eachDayOfInterval({ start, end });
  }, [cursorMonth]);

  if (!open) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[1060] flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-[4px] p-0 sm:p-4 animate-fade-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Department Events Calendar"
    >
      <div
        className="bg-white w-full sm:w-[94%] max-w-[780px] max-h-[88dvh] rounded-t-[28px] sm:rounded-3xl shadow-2xl border border-[#DCE5D1] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sm:hidden pt-2.5 pb-0.5 bg-[#F7FAF3] flex justify-center shrink-0">
          <div className="w-9 h-1 rounded-full bg-[#C7D8BC]" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-5 sm:px-6 py-4 bg-[#F7FAF3] border-b border-[#E2EBD9] shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#EAF5DF] text-[#2B7A1F] flex items-center justify-center">
              <Calendar className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-black text-[#17241B]">
                Department Events Calendar
              </h3>
              <p className="text-[11px] text-[#58665B]">
                {schedule.length} scheduled {schedule.length === 1 ? "item" : "items"}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close calendar"
            className="w-9 h-9 rounded-full bg-white hover:bg-gray-100 border border-gray-200 text-gray-500 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Calendar + Agenda Split */}
        <div className="p-5 sm:p-6 overflow-y-auto grid grid-cols-1 md:grid-cols-12 gap-5">
          {/* Month Grid */}
          <div className="md:col-span-7 space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-black text-[#17241B]">
                {format(cursorMonth, "MMMM yyyy")}
              </h4>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setCursorMonth((m) => subMonths(m, 1))}
                  aria-label="Previous month"
                  className="w-8 h-8 rounded-full border border-[#DCE5D1] hover:bg-[#F4F7F0] flex items-center justify-center cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setCursorMonth(new Date())}
                  className="px-2.5 h-8 rounded-full border border-[#DCE5D1] hover:bg-[#F4F7F0] text-[11px] font-bold cursor-pointer"
                >
                  Today
                </button>
                <button
                  type="button"
                  onClick={() => setCursorMonth((m) => addMonths(m, 1))}
                  aria-label="Next month"
                  className="w-8 h-8 rounded-full border border-[#DCE5D1] hover:bg-[#F4F7F0] flex items-center justify-center cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-7 text-center text-[10px] font-extrabold uppercase tracking-wider text-[#6A7B6D] pb-1">
              {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
                <div key={d}>{d}</div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1">
              {daysGrid.map((day) => {
                const inMonth = isSameMonth(day, cursorMonth);
                const isToday = isSameDay(day, new Date());
                const dayEvents = schedule.filter(
                  (item) => item.dateObj && isSameDay(item.dateObj, day)
                );

                return (
                  <button
                    key={day.toISOString()}
                    type="button"
                    onClick={() => {
                      if (dayEvents.length > 0) {
                        onClose();
                        onSelectUpdate(dayEvents[0].update);
                      }
                    }}
                    className={`h-10 rounded-xl flex flex-col items-center justify-center text-xs font-bold relative transition-colors ${
                      !inMonth
                        ? "text-gray-300"
                        : isToday
                          ? "bg-[#17241B] text-white"
                          : dayEvents.length > 0
                            ? "bg-[#EAF5DF] text-[#1D5E29] hover:bg-[#DCEFD0] cursor-pointer"
                            : "text-[#2E4233] hover:bg-[#F4F7F0]"
                    }`}
                  >
                    <span>{format(day, "d")}</span>
                    {dayEvents.length > 0 && (
                      <span
                        className={`w-1.5 h-1.5 rounded-full mt-0.5 ${
                          isToday ? "bg-[#7CE658]" : "bg-[#2B7A1F]"
                        }`}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Upcoming Agenda List */}
          <div className="md:col-span-5 space-y-2.5 border-t md:border-t-0 md:border-l border-[#E2EBD9] pt-4 md:pt-0 md:pl-5">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#58665B]">
              Scheduled Notices &amp; Events
            </h4>
            {schedule.length === 0 ? (
              <p className="text-xs text-gray-400 py-6 text-center">
                No scheduled events found.
              </p>
            ) : (
              <div className="space-y-2 max-h-[290px] overflow-y-auto pr-1">
                {schedule.map(({ update, parsed, day, month, time, location }) => (
                  <button
                    key={update.id}
                    type="button"
                    onClick={() => {
                      onClose();
                      onSelectUpdate(update);
                    }}
                    className="w-full text-left flex items-start gap-2.5 p-2.5 rounded-xl bg-[#FAFDF7] hover:bg-[#EFF7E7] border border-[#E2EBD9] transition-colors cursor-pointer"
                  >
                    <div className="w-10 h-10 rounded-lg bg-[#EAF4DF] border border-[#CFE2BD] flex flex-col items-center justify-center shrink-0 leading-none">
                      <span className="text-xs font-black text-[#17241B]">
                        {day}
                      </span>
                      <span className="text-[8.5px] font-extrabold text-[#2B7A1F]">
                        {month}
                      </span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-extrabold text-[#17241B] line-clamp-1">
                        {parsed.title || parsed.update_type}
                      </p>
                      <div className="flex flex-wrap items-center gap-2 mt-0.5 text-[10px] text-[#58665B] font-semibold">
                        {time && (
                          <span className="inline-flex items-center gap-0.5">
                            <Clock className="w-2.5 h-2.5 text-[#2B7A1F]" />
                            {time}
                          </span>
                        )}
                        {location && (
                          <span className="inline-flex items-center gap-0.5 truncate max-w-[110px]">
                            <MapPin className="w-2.5 h-2.5 text-amber-600" />
                            {location}
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
