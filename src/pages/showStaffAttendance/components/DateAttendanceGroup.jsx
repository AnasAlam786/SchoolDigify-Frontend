import { useState } from "react";
import { ChevronDown, CalendarDays } from "lucide-react";

function formatDate(dateString) {
  const date = new Date(`${dateString}T12:00:00+05:30`);
  return new Intl.DateTimeFormat("en-IN", {
    weekday: "short",
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

export default function DateAttendanceGroup({ date, rows, defaultOpen = false, children }) {
  const [open, setOpen] = useState(defaultOpen);
  const holiday = rows.find((row) => row.item.holiday)?.item.holiday;

  return (
    <section className="overflow-hidden rounded-xl border border-[rgb(var(--border-subtle)/0.12)] bg-[rgb(var(--surface))] shadow-sm">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        className="flex w-full items-center gap-3 px-3 py-3.5 text-left transition-colors hover:bg-[rgb(var(--surface-hover))] sm:px-4"
      >
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <CalendarDays className="h-4 w-4" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-semibold text-[rgb(var(--text-primary))] sm:text-[15px]">
            {formatDate(date)}
          </span>
          <span className="mt-0.5 block truncate text-xs text-[rgb(var(--text-secondary))]">
            {holiday ? `${holiday.name} · ${rows.length} staff` : `${rows.length} staff record${rows.length === 1 ? "" : "s"}`}
          </span>
        </span>
        <ChevronDown className={`h-4 w-4 shrink-0 text-[rgb(var(--text-secondary))] transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div className="border-t border-[rgb(var(--border-subtle)/0.12)] p-2.5 sm:p-3">
          {children(rows)}
        </div>
      )}
    </section>
  );
}
