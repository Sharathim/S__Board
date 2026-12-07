import { ArrowRight, Calendar, Clock, MapPin, Plus } from "lucide-react";
import { ClayPushpin3D } from "./studio3d/ClayStudioAssets";
import { buildUpcomingSchedule } from "./updateHelpers";

/**
 * Right Torn-Paper Sticky Note pinned with a 3D glossy green pushpin,
 * displaying live upcoming department events on a vertical green timeline rail.
 */
export default function WhatsComingUpNote({
  updates = [],
  onSelectUpdate,
  onOpenCalendar,
  canCompose = false,
  onOpenCreateEvent,
}) {
  const schedule = buildUpcomingSchedule(updates);
  const previewItems = schedule.slice(0, 4);

  return (
    <aside
      aria-label="Upcoming department events"
      className="relative pt-3 w-full"
    >
      {/* 3D Glossy Green Pushpin */}
      <ClayPushpin3D className="absolute -top-2 right-5 z-30 w-11 h-11" />

      {/* Torn-Edge Cream Sticky Note Card */}
      <div
        className="relative rounded-2xl shadow-[0_18px_36px_-14px_rgba(88,58,18,0.24),0_2px_8px_rgba(88,58,18,0.06)] overflow-hidden border border-[#EAE0C4]"
        style={{
          background:
            "linear-gradient(175deg, #FFFDF5 0%, #FCF6E3 55%, #F6EAD0 100%)",
        }}
      >
        {/* Subtle Horizontal Ruled Note Texture */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.22]"
          style={{
            backgroundImage:
              "repeating-linear-gradient(transparent, transparent 35px, #E3D6B6 36px)",
          }}
        />

        <div className="relative z-10 p-5 sm:p-5 space-y-4">
          {/* Header */}
          <div className="flex items-center gap-2.5 pr-7">
            <div className="w-8 h-8 rounded-xl bg-[#EAF5DF] border border-[#CBE2B6] flex items-center justify-center text-[#2B7A1F] shrink-0">
              <Calendar className="w-4 h-4 stroke-[2.2]" />
            </div>
            <h2 className="text-[17px] font-black text-[#17241B] tracking-tight leading-tight">
              What&apos;s Coming Up?
            </h2>
          </div>

          {/* Vertical Timeline Rail */}
          {previewItems.length === 0 ? (
            <div className="rounded-xl bg-white/75 border border-[#EAE0C4] p-4 text-center space-y-2">
              <p className="text-xs font-bold text-[#425446]">
                No upcoming dated events yet
              </p>
              <p className="text-[11px] text-[#728075]">
                Scheduled seminars, reviews, and department milestones will appear here automatically.
              </p>
              {canCompose && onOpenCreateEvent && (
                <button
                  type="button"
                  onClick={onOpenCreateEvent}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#2B7A1F] text-white text-[11px] font-bold cursor-pointer mt-1"
                >
                  <Plus className="w-3 h-3" />
                  Schedule Event
                </button>
              )}
            </div>
          ) : (
            <div className="relative pl-5 space-y-3.5 before:content-[''] before:absolute before:left-[6px] before:top-4 before:bottom-4 before:w-[2px] before:bg-[#CBE2B8]">
              {previewItems.map(({ update, parsed, day, month, time, location }) => (
                <button
                  key={update.id}
                  type="button"
                  onClick={() => onSelectUpdate(update)}
                  className="group relative w-full text-left flex items-start gap-2.5 rounded-xl p-1.5 -ml-1.5 hover:bg-white/75 transition-colors cursor-pointer"
                >
                  {/* Timeline Green Node Dot */}
                  <span
                    aria-hidden="true"
                    className="absolute -left-[18px] top-4 w-3 h-3 rounded-full bg-[#5EC439] ring-4 ring-[#FAF2DE] shadow-xs group-hover:scale-110 transition-transform"
                  />

                  {/* Rounded Sage Date Box */}
                  <div className="w-11 h-11 rounded-xl bg-[#EAF4DF] border border-[#D2E6BE] flex flex-col items-center justify-center shrink-0 leading-none">
                    <span className="text-sm font-black text-[#17241B] tabular-nums">
                      {day}
                    </span>
                    <span className="text-[9px] font-extrabold text-[#2B7A1F] tracking-wider mt-0.5">
                      {month}
                    </span>
                  </div>

                  {/* Event Title + Time/Venue */}
                  <div className="min-w-0 flex-1 pt-0.5">
                    <p className="text-[12.5px] font-extrabold text-[#17241B] group-hover:text-[#1F7D31] transition-colors leading-snug line-clamp-2">
                      {parsed.title || parsed.update_type || "Department Event"}
                    </p>
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 mt-1 text-[10.5px] font-semibold text-[#5E6E61]">
                      {time && (
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3 h-3 text-[#2B7A1F]" />
                          {time}
                        </span>
                      )}
                      {location && (
                        <span className="inline-flex items-center gap-1 truncate max-w-[130px]">
                          <MapPin className="w-3 h-3 text-amber-600 shrink-0" />
                          <span className="truncate">{location}</span>
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}

          {/* View Full Calendar Button */}
          <button
            type="button"
            onClick={onOpenCalendar}
            className="w-full min-h-[42px] inline-flex items-center justify-center gap-2 px-4 py-2 rounded-full bg-white hover:bg-[#F3F8EE] border border-[#DCE5D1] text-xs font-extrabold text-[#17241B] shadow-xs active:scale-[0.98] transition-all cursor-pointer"
          >
            <Calendar className="w-3.5 h-3.5 text-[#2B7A1F]" />
            <span>View Full Calendar</span>
            <ArrowRight className="w-3.5 h-3.5 text-[#2B7A1F]" />
          </button>
        </div>
      </div>
    </aside>
  );
}
