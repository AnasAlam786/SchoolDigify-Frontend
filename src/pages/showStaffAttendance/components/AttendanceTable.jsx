import AttendanceStatus from "./AttendanceStatus.jsx";
import { formatAttendanceDuration, formatAttendanceTime } from "./attendanceUtils";

export default function AttendanceTable({ rows, teacherNames }) {
  const teacherName = (row) => teacherNames[row.teacherId] || `Teacher ${row.teacherId}`;

  return (
    <>
      <div className="hidden overflow-hidden rounded-lg border border-[rgb(var(--border-subtle)/0.12)] md:block">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[rgb(var(--border-subtle)/0.12)] bg-[rgb(var(--surface-raised))] text-[11px] uppercase tracking-wider text-[rgb(var(--text-secondary))]">
            <tr>
              <th className="px-4 py-3 font-semibold">Teacher</th>
              <th className="px-4 py-3 font-semibold">IN time</th>
              <th className="px-4 py-3 font-semibold">OUT time</th>
              <th className="px-4 py-3 font-semibold">Hours</th>
              <th className="px-4 py-3 font-semibold">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[rgb(var(--border-subtle)/0.1)]">
            {rows.map((row) => (
              <tr key={`${row.date}-${row.teacherId}`} className="text-[rgb(var(--text-secondary))] transition hover:bg-[rgb(var(--surface-hover))]">
                <td className="px-4 py-3.5 font-medium text-[rgb(var(--text-primary))]">
                  <span className="flex items-center gap-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/12 text-xs font-semibold text-primary">
                      {teacherName(row).charAt(0).toUpperCase()}
                    </span>
                    {teacherName(row)}
                  </span>
                </td>
                <td className="px-4 py-3.5 tabular-nums">{formatAttendanceTime(row.item.IN?.recorded_at)}</td>
                <td className="px-4 py-3.5 tabular-nums">{formatAttendanceTime(row.item.OUT?.recorded_at)}</td>
                <td className="px-4 py-3.5 tabular-nums">
                  {formatAttendanceDuration(row.item.IN?.recorded_at, row.item.OUT?.recorded_at)}
                </td>
                <td className="px-4 py-3.5"><AttendanceStatus item={row.item} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="grid gap-2 md:hidden">
        {rows.map((row) => (
          <article key={`${row.date}-${row.teacherId}`} className="rounded-xl border border-[rgb(var(--border-subtle)/0.12)] bg-[rgb(var(--surface))] p-3.5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/12 text-sm font-semibold text-primary">
                  {teacherName(row).charAt(0).toUpperCase()}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-[rgb(var(--text-primary))]">{teacherName(row)}</p>
                  <p className="text-xs text-[rgb(var(--text-secondary))]">Teacher ID {row.teacherId}</p>
                </div>
              </div>
              <AttendanceStatus item={row.item} />
            </div>
            <dl className="mt-3 grid grid-cols-3 gap-2 border-t border-[rgb(var(--border-subtle)/0.1)] pt-3">
              <div>
                <dt className="text-[10px] font-semibold uppercase tracking-wider text-[rgb(var(--text-secondary))]">IN</dt>
                <dd className="mt-0.5 text-sm font-semibold tabular-nums text-[rgb(var(--text-primary))]">{formatAttendanceTime(row.item.IN?.recorded_at)}</dd>
              </div>
              <div>
                <dt className="text-[10px] font-semibold uppercase tracking-wider text-[rgb(var(--text-secondary))]">OUT</dt>
                <dd className="mt-0.5 text-sm font-semibold tabular-nums text-[rgb(var(--text-primary))]">{formatAttendanceTime(row.item.OUT?.recorded_at)}</dd>
              </div>
              <div>
                <dt className="text-[10px] font-semibold uppercase tracking-wider text-[rgb(var(--text-secondary))]">Hours</dt>
                <dd className="mt-0.5 text-sm font-semibold tabular-nums text-[rgb(var(--text-primary))]">
                  {formatAttendanceDuration(row.item.IN?.recorded_at, row.item.OUT?.recorded_at)}
                </dd>
              </div>
            </dl>
          </article>
        ))}
      </div>
    </>
  );
}
