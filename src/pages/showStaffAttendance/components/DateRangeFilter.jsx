import { CalendarDays, Search } from "lucide-react";

export default function DateRangeFilter({ startDate, endDate, onStartDateChange, onEndDateChange, onApply, loading }) {
  return (
    <form
      className="rounded-xl border border-[rgb(var(--border-subtle)/0.12)] bg-[rgb(var(--surface))] p-3 shadow-sm md:p-4"
      onSubmit={(event) => {
        event.preventDefault();
        onApply();
      }}
    >
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(170px,220px)_minmax(170px,220px)_auto] lg:items-end">
        {[
          ["Start date", startDate, onStartDateChange],
          ["End date", endDate, onEndDateChange],
        ].map(([label, value, onChange]) => (
          <label key={label} className="grid gap-1.5 text-xs font-semibold text-[rgb(var(--text-secondary))]">
            {label}
            <span className="relative">
              <CalendarDays className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[rgb(var(--text-secondary))]" />
              <input
                type="date"
                value={value}
                onChange={(event) => onChange(event.target.value)}
                className="h-10 w-full rounded-lg border border-[rgb(var(--border-subtle)/0.14)] bg-[rgb(var(--surface-input))] pl-9 pr-3 text-sm text-[rgb(var(--text-primary))] outline-none transition focus:border-primary/60 focus:ring-2 focus:ring-primary/10"
              />
            </span>
          </label>
        ))}

        <button
          type="submit"
          disabled={loading}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-[#3655dc] disabled:cursor-not-allowed disabled:opacity-60 sm:col-span-2 lg:col-span-1"
        >
          <Search className="h-4 w-4" />
          {loading ? "Loading" : "Apply"}
        </button>
      </div>
    </form>
  );
}
