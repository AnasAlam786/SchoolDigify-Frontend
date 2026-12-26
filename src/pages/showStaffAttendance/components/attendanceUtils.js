export function formatAttendanceTime(value) {
  if (!value) return "—";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(date);
}

export function formatAttendanceDuration(inTime, outTime) {
  if (!inTime || !outTime) return "—";

  const inDate = new Date(inTime);
  const outDate = new Date(outTime);
  if (
    Number.isNaN(inDate.getTime())
    || Number.isNaN(outDate.getTime())
    || outDate < inDate
  ) {
    return "—";
  }

  const totalMinutes = Math.floor((outDate.getTime() - inDate.getTime()) / 60000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  return `${hours}h ${minutes}M`;
}

export function getStatusPresentation(item) {
  const isHoliday = item.day_type === "HOLIDAY";

  if (isHoliday && item.attendance_status === "NO_ATTENDANCE") {
    return {
      label: item.holiday?.name || "Holiday",
      classes: "border border-amber-500/20 bg-amber-500/10 text-amber-700 dark:text-amber-300",
    };
  }

  if (isHoliday && item.attendance_status === "PRESENT") {
    return {
      label: `Holiday + attendance${item.holiday?.name ? ` (${item.holiday.name})` : ""}`,
      classes: "border border-amber-500/20 bg-amber-500/10 text-amber-700 dark:text-amber-300",
    };
  }

  if (isHoliday && item.attendance_status === "INCOMPLETE") {
    return {
      label: `Holiday + incomplete${item.holiday?.name ? ` (${item.holiday.name})` : ""}`,
      classes: "border border-amber-500/20 bg-amber-500/10 text-amber-700 dark:text-amber-300",
    };
  }

  if (item.attendance_status === "PRESENT") {
    return { label: "Present", classes: "border border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300" };
  }

  if (item.attendance_status === "INCOMPLETE") {
    return { label: "Never marked out", classes: "border border-orange-500/20 bg-orange-500/10 text-orange-700 dark:text-orange-300" };
  }

  return { label: "Absent", classes: "border border-red-500/20 bg-red-500/10 text-red-700 dark:text-red-300" };
}
