import { useContext, useEffect, useMemo, useState } from "react";
import { AlertCircle, CalendarCheck } from "lucide-react";

import { AuthContext } from "../../auth/authProvider";
import { apiGet } from "../../api/api";
import DateRangeFilter from "./components/DateRangeFilter.jsx";
import AttendanceTable from "./components/AttendanceTable.jsx";
import TeacherAttendanceView from "./components/TeacherAttendanceView.jsx";
import DateAttendanceGroup from "./components/DateAttendanceGroup.jsx";

const ADMINISTRATOR_ROLES = new Set([
  "administrator",
  "admin",
  "manager",
  "principal",
  "vice principal",
]);

function istToday() {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return `${values.year}-${values.month}-${values.day}`;
}

export default function ShowStaffAttendance() {
  const { sessionData, loading: authLoading } = useContext(AuthContext);
  const today = useMemo(() => istToday(), []);
  const [startDate, setStartDate] = useState(today);
  const [endDate, setEndDate] = useState(today);
  const [attendance, setAttendance] = useState({});
  const [teacherNames, setTeacherNames] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const role = sessionData?.role?.trim().toLowerCase() || "";
  const isAdministrator = ADMINISTRATOR_ROLES.has(role);

  const fetchAttendance = async (requestedStart, requestedEnd) => {
    if (!requestedStart || !requestedEnd) {
      setError("Please select both a start date and end date.");
      return;
    }

    if (requestedStart > requestedEnd) {
      setError("Start date cannot be after end date.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const params = new URLSearchParams({
        start_date: requestedStart,
        end_date: requestedEnd,
      });
      const response = await apiGet(`/api/get_teachers_attendance?${params}`);
      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.error || data.message || "Failed to load staff attendance.");
      }

      console.log("Fetched attendance data:", data);

      setAttendance(data && typeof data === "object" ? data : {});
    } catch (requestError) {
      setAttendance({});
      setError(requestError.message || "Failed to load staff attendance.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!authLoading && sessionData) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      fetchAttendance(today, today);

      if (isAdministrator) {
        apiGet("/api/get_all_staff")
          .then((response) => response.ok ? response.json() : null)
          .then((data) => {
            if (!data?.staff) return;
            setTeacherNames(Object.fromEntries(
              data.staff.map((teacher) => [String(teacher.id), teacher.name])
            ));
          })
          .catch(() => setTeacherNames({}));
      }
    }
  // Fetch once after authenticated session is available.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authLoading, sessionData]);

  const dateGroups = useMemo(() => {
    return Object.entries(attendance).map(([date, teachers]) => ({
      date,
      rows: Object.entries(teachers || {}).map(([teacherId, item]) => ({
        date,
        teacherId,
        item,
      })),
    }));
  }, [attendance]);

  const totalRows = dateGroups.reduce((total, group) => total + group.rows.length, 0);

  return (
    <div className="mx-auto max-w-6xl px-3 py-4 sm:px-5 md:px-6 md:py-6">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary text-white shadow-sm">
            <CalendarCheck className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-lg font-semibold tracking-tight text-[rgb(var(--text-primary))] sm:text-xl">Staff Attendance</h1>
            <p className="text-xs text-[rgb(var(--text-secondary))] sm:text-sm">Daily staff records and status</p>
          </div>
        </div>
        {!loading && totalRows > 0 && (
          <span className="shrink-0 rounded-full border border-[rgb(var(--border-subtle)/0.12)] bg-[rgb(var(--surface))] px-2.5 py-1 text-xs text-[rgb(var(--text-secondary))]">
            {totalRows}
          </span>
        )}
      </div>

      <DateRangeFilter
        startDate={startDate}
        endDate={endDate}
        onStartDateChange={setStartDate}
        onEndDateChange={setEndDate}
        onApply={() => fetchAttendance(startDate, endDate)}
        loading={loading}
      />

      {error && (
        <div className="mt-4 flex items-center gap-2 rounded-lg border border-danger/25 bg-danger/10 px-4 py-3 text-sm text-red-300">
          <AlertCircle className="h-4 w-4 shrink-0" />
          {error}
        </div>
      )}

      <div className="mt-5 space-y-3">
        {loading ? (
          <div className="rounded-xl border border-[rgb(var(--border-subtle)/0.12)] bg-[rgb(var(--surface))] p-8 text-center text-sm text-[rgb(var(--text-secondary))]">
            Loading staff attendance...
          </div>
        ) : totalRows === 0 ? (
          <div className="rounded-xl border border-[rgb(var(--border-subtle)/0.12)] bg-[rgb(var(--surface))] p-8 text-center">
            <p className="font-medium text-[rgb(var(--text-primary))]">No attendance records found</p>
            <p className="mt-1 text-sm text-[rgb(var(--text-secondary))]">Try a different date range.</p>
          </div>
        ) : (
          dateGroups.map((group, index) => (
            <DateAttendanceGroup
              key={group.date}
              date={group.date}
              rows={group.rows}
              defaultOpen={index === 0}
            >
              {(rows) => isAdministrator ? (
                <AttendanceTable rows={rows} teacherNames={teacherNames} />
              ) : (
                <TeacherAttendanceView rows={rows} />
              )}
            </DateAttendanceGroup>
          ))
        )}
      </div>
    </div>
  );
}