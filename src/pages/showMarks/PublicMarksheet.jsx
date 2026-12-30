import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { apiGet } from "../../api/api";
import ThemeToggle from "../../components/ThemeToggle.jsx";
import useTheme from "../../components/useTheme.js";
import { getMarksheetImage } from "./utils/marksheetImage";

const imageBaseUrl = "https://lh3.googleusercontent.com/d/";

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function StatCard({ label, value, accent = false }) {
  return (
    <div className={`rounded-xl border p-4 ${accent ? "border-sky-500/40 bg-sky-500/10" : "border-slate-200 bg-white/80 dark:border-slate-700 dark:bg-slate-900/80"}`}>
      <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">{label}</p>
      <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">{value}</p>
    </div>
  );
}

export default function PublicMarksheet() {
  const { token } = useParams();
  const { theme } = useTheme();
  const [data, setData] = useState(null);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function loadMarksheet() {
      setStatus("loading");
      setError("");
      try {
        const response = await apiGet(`/api/public/marksheet/${encodeURIComponent(token || "")}`);
        const payload = await response.json();
        if (!response.ok) throw new Error(payload.error || "Unable to load this marksheet.");
        if (!cancelled) {
          setData(payload);
          setStatus("success");
        }
      } catch (requestError) {
        if (!cancelled) {
          setError(requestError.message || "Unable to load this marksheet.");
          setStatus("error");
        }
      }
    }

    loadMarksheet();
    return () => { cancelled = true; };
  }, [token]);

  const marksheetRecord = useMemo(() => {
    const record = data?.marksheet?.[0];
    if (!record) return null;
    const formatted = record.marksheet || {};
    const marks = formatted.marks || {};
    const subjects = Array.isArray(formatted.subject_order)
      ? formatted.subject_order
      : [];
    const exams = Array.isArray(formatted.exam_order)
      ? formatted.exam_order.filter((exam) => exam in marks)
      : Object.keys(marks);
    return { record, formatted, marks, subjects, exams };
  }, [data]);

  async function handleDownload() {
    if (!marksheetRecord || downloading) return;
    setDownloading(true);
    try {
      const blob = await getMarksheetImage({
        student: marksheetRecord.record,
        designId: "classical",
        school: data.school,
        session: data.session,
        teacherSign: data.teacher.sign,
        teacherName: data.teacher.name,
        principalSign: data.principal.sign,
        principalName: data.principal.name,
      });
      const safeName = (data.student.name || "student").replace(/[^a-z0-9]+/gi, "-");
      downloadBlob(blob, `${safeName}-marksheet.jpg`);
    } catch (downloadError) {
      setError(downloadError.message || "Unable to download the marksheet.");
    } finally {
      setDownloading(false);
    }
  }

  if (status === "loading") {
    return (
      <main className="grid min-h-screen place-items-center bg-slate-50 text-slate-600 dark:bg-slate-950 dark:text-slate-300">
        <ThemeToggle className="fixed right-4 top-4 z-50" />
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-sky-500/25 border-t-sky-500" />
          <p className="mt-4 font-medium">Loading student marksheet…</p>
        </div>
      </main>
    );
  }

  if (status === "error") {
    return (
      <main className="grid min-h-screen place-items-center bg-slate-50 p-6 text-center dark:bg-slate-950">
        <ThemeToggle className="fixed right-4 top-4 z-50" />
        <div className="max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-xl dark:border-slate-800 dark:bg-slate-900">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Marksheet unavailable</h1>
          <p className="mt-3 text-slate-500 dark:text-slate-400">{error}</p>
        </div>
      </main>
    );
  }

  const { student, attendance, school } = data;
  const summary = marksheetRecord?.record.summary || {};
  const presentPercentage = attendance.percentage;

  return (
    <main className={`min-h-screen ${theme === "dark" ? "bg-slate-950 text-white" : "bg-slate-50 text-slate-900"}`}>
      <ThemeToggle className="fixed right-4 top-4 z-50" />
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:py-12">
        <header className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl dark:border-slate-800 dark:bg-slate-900">
          <div className="h-2 bg-gradient-to-r from-sky-500 via-cyan-400 to-emerald-400" />
          <div className="flex flex-col gap-6 p-6 sm:flex-row sm:items-center sm:p-8">
            {student.image ? (
              <img
                src={`${imageBaseUrl}${student.image}=s240`}
                alt={student.name}
                className="h-28 w-28 rounded-2xl border border-slate-200 bg-slate-100 object-cover shadow-md dark:border-slate-700"
              />
            ) : (
              <div className="grid h-28 w-28 place-items-center rounded-2xl bg-sky-100 text-4xl font-bold text-sky-700 dark:bg-sky-950 dark:text-sky-300">
                {(student.name || "S").charAt(0)}
              </div>
            )}
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-sky-600 dark:text-sky-400">{school.name}</p>
              <h1 className="mt-2 text-3xl font-extrabold sm:text-4xl">{student.name}</h1>
              <p className="mt-2 text-slate-500 dark:text-slate-400">
                Class {student.class}{student.section ? ` · ${student.section}` : ""} · Roll {student.roll ?? "—"} · {student.session_year}
              </p>
              {school.udise && <p className="mt-1 text-xs text-slate-400">UDISE: {school.udise}</p>}
            </div>
            {/* <button
              type="button"
              onClick={handleDownload}
              disabled={!marksheetRecord || downloading}
              className="inline-flex min-h-11 items-center justify-center rounded-xl bg-sky-600 px-5 py-3 font-semibold text-white shadow-lg shadow-sky-600/20 transition hover:bg-sky-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {downloading ? "Preparing download…" : "Download marksheet"}
            </button> */}
          </div>
        </header>

        {error && <p className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

        <section className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="Overall" value={`${summary.overall_percentage ?? 0}%`} accent />
          <StatCard label="Total marks" value={`${summary.grand_total ?? 0} / ${summary.grand_max_total ?? 0}`} />
          <StatCard label="Attendance" value={`${presentPercentage ?? 0}%`} />
          <StatCard label="Present days" value={`${attendance.present ?? 0} / ${attendance.working_days ?? "—"}`} />
        </section>

        <div className="mt-6 grid gap-6 lg:grid-cols-[320px_minmax(0,1fr)]">
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-lg dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-xl font-bold">Student details</h2>
            <dl className="mt-5 space-y-4 text-sm">
              <Detail label="Father" value={student.father_name} />
              <Detail label="Mother" value={student.mother_name} />
              <Detail label="Date of birth" value={student.dob} />
              <Detail label="Gender" value={student.gender} />
              <Detail label="Phone" value={student.phone} />
              <Detail label="Address" value={student.address} />
            </dl>
          </section>

          <section className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-lg dark:border-slate-800 dark:bg-slate-900 sm:p-6">
            <div className="flex items-end justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold">Marks details</h2>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Exam-wise subject performance</p>
              </div>
            </div>

            {!marksheetRecord ? (
              <p className="py-12 text-center text-slate-500">No marks have been published for this student yet.</p>
            ) : (
              <div className="mt-5 overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700">
                <table className="min-w-full text-left text-sm">
                  <thead className="bg-slate-100 text-xs uppercase tracking-wider text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                    <tr>
                      <th className="px-4 py-3">Exam</th>
                      {marksheetRecord.subjects.map((subject) => <th key={subject} className="px-4 py-3">{subject}</th>)}
                      <th className="px-4 py-3">Total</th>
                      <th className="px-4 py-3">Percentage</th>
                    </tr>
                  </thead>
                  <tbody>
                    {marksheetRecord.exams.map((examName) => {
                      const exam = marksheetRecord.marks[examName] || {};
                      return (
                        <tr key={examName} className="border-t border-slate-200 dark:border-slate-700">
                          <th className="px-4 py-4 font-semibold">{examName}</th>
                          {marksheetRecord.subjects.map((subject) => (
                            <td key={subject} className="px-4 py-4">{exam.subject_marks_dict?.[subject] ?? "—"}</td>
                          ))}
                          <td className="px-4 py-4">{exam.exam_total ?? "—"}</td>
                          <td className="px-4 py-4">{exam.percentage == null ? "—" : `${exam.percentage}%`}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>

        <p className="mt-8 text-center text-xs text-slate-400">This public marksheet link can be opened without signing in.</p>
      </div>
    </main>
  );
}

function Detail({ label, value }) {
  return (
    <div className="border-b border-slate-100 pb-3 last:border-0 dark:border-slate-800">
      <dt className="text-xs font-semibold uppercase tracking-wider text-slate-400">{label}</dt>
      <dd className="mt-1 break-words font-medium text-slate-700 dark:text-slate-200">{value || "—"}</dd>
    </div>
  );
}
