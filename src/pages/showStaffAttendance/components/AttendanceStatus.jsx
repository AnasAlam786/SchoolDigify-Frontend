import { getStatusPresentation } from "./attendanceUtils";

export default function AttendanceStatus({ item }) {
  const status = getStatusPresentation(item);

  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${status.classes}`}>
      {status.label}
    </span>
  );
}
