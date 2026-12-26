import AttendanceStatus from "./AttendanceStatus.jsx";
import { formatAttendanceDuration, formatAttendanceTime } from "./attendanceUtils";

export default function TeacherAttendanceView({ rows }) {
  return (
    <div className="grid gap-3">
      {rows.map((row) => (
        <article
          key={`${row.date}-${row.teacherId}`}
          className="rounded-lg border border-white/[0.07] bg-[rgb(var(--surface)/0.55)] p-4"
        >
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <AttendanceStatus item={row.item} />
          </div>

          <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <div className="rounded-lg border border-white/[0.07] bg-black/[0.08] p-3.5">
              <dt className="text-[11px] font-medium uppercase tracking-wider text-[rgb(var(--text-secondary))]">IN Time</dt>
              <dd className="mt-1 text-lg font-semibold tabular-nums text-[rgb(var(--text-primary))]">
                {formatAttendanceTime(row.item.IN?.recorded_at)}
              </dd>
            </div>
            <div className="rounded-lg border border-white/[0.07] bg-black/[0.08] p-3.5">
              <dt className="text-[11px] font-medium uppercase tracking-wider text-[rgb(var(--text-secondary))]">OUT Time</dt>
              <dd className="mt-1 text-lg font-semibold tabular-nums text-[rgb(var(--text-primary))]">
                {formatAttendanceTime(row.item.OUT?.recorded_at)}
              </dd>
            </div>
            <div className="col-span-2 rounded-lg border border-white/[0.07] bg-black/[0.08] p-3.5 sm:col-span-1">
              <dt className="text-[11px] font-medium uppercase tracking-wider text-[rgb(var(--text-secondary))]">Hours</dt>
              <dd className="mt-1 text-lg font-semibold tabular-nums text-[rgb(var(--text-primary))]">
                {formatAttendanceDuration(row.item.IN?.recorded_at, row.item.OUT?.recorded_at)}
              </dd>
            </div>
          </dl>
        </article>
      ))}
    </div>
  );
}
