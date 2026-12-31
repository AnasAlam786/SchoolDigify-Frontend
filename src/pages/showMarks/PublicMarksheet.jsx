import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { apiGet } from "../../api/api";
import ThemeToggle from "../../components/ThemeToggle.jsx";
import useTheme from "../../components/useTheme.js";
import MarksheetDesignModal from "./components/MarksheetDesignModal.jsx";
import { MARKSHEET_CONFIG } from "./marksheetDesign/designDirectory.jsx";
import { getMarksheetImage } from "./utils/marksheetImage";
import { buildMarksheetHtml, openPrintWindow } from "./utils/marksheetRenderer";

const imageBaseUrl = "https://lh3.googleusercontent.com/d/";
const COLORS = ["#6366f1", "#ec4899", "#f59e0b", "#10b981", "#06b6d4", "#8b5cf6", "#ef4444", "#84cc16"];
const PANEL = "rounded-3xl border border-indigo-100 bg-white p-5 shadow-xl shadow-indigo-950/5 dark:border-white/10 dark:bg-slate-900 sm:p-7";

const CSS = `
@import url("https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500;12..96,800&display=swap");
.pm h1,.pm h2,.pm .num{font-family:"Bricolage Grotesque",ui-sans-serif,system-ui,sans-serif}
.pm button:focus-visible{outline:3px solid #fbbf24;outline-offset:2px}
.pm-sky{background:radial-gradient(circle at 15% 0%,#6d28d9 0,transparent 45%),radial-gradient(circle at 90% 100%,#0e7490 0,transparent 45%),#17134a}
.pm-petal{transition:transform .9s cubic-bezier(.34,1.56,.64,1),opacity .3s}
.pm-grow{transition:width .8s cubic-bezier(.22,1,.36,1),stroke-dashoffset 1.4s ease}
.pm-orbit{animation:pm-spin 24s linear infinite}
.pm-confetti{position:absolute;top:-12px;width:8px;height:14px;border-radius:2px;opacity:0;animation:pm-fall 3.2s ease-in forwards}
@keyframes pm-spin{to{transform:rotate(360deg)}}
@keyframes pm-fall{10%{opacity:1}100%{opacity:0;transform:translateY(420px) rotate(600deg)}}
@media (prefers-reduced-motion:reduce){.pm *{animation:none!important;transition:none!important}}
`;

const toNumber = (value) => (value === "" || value == null || Number.isNaN(Number(value)) ? null : Number(value));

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

function useCountUp(target) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    const end = Number(target) || 0;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setValue(end);
      return undefined;
    }
    let frame;
    let start;
    const tick = (time) => {
      start ??= time;
      const progress = Math.min((time - start) / 1400, 1);
      setValue(end * (1 - (1 - progress) ** 3));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target]);
  return Math.round(value * 100) / 100;
}

function Ring({ percent, label, color }) {
  const shown = useCountUp(percent);
  return (
    <div className="relative h-36 w-36 text-center sm:h-40 sm:w-40">
      <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90" aria-hidden="true">
        <circle cx="60" cy="60" r="52" fill="none" stroke="currentColor" strokeOpacity=".15" strokeWidth="10" />
        <circle cx="60" cy="60" r="52" fill="none" stroke={color} strokeWidth="10" strokeLinecap="round" pathLength="100" strokeDasharray="100" strokeDashoffset={100 - Math.min(shown, 100)} />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="num text-3xl font-extrabold tabular-nums">{shown}%</span>
        <span className="text-xs opacity-70">{label}</span>
      </div>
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
  const [sharing, setSharing] = useState(false);
  const [preparedShare, setPreparedShare] = useState(null);
  const [isDesignModalOpen, setIsDesignModalOpen] = useState(false);
  const [pendingAction, setPendingAction] = useState(null);
  const [selectedDesign, setSelectedDesign] = useState(() => {
    const defaultId = MARKSHEET_CONFIG.default;
    const defaultDesign = MARKSHEET_CONFIG.designs[defaultId];
    return defaultDesign ? { id: defaultId, ...defaultDesign } : null;
  });
  const [pickedExam, setPickedExam] = useState("");
  const [pickedSubject, setPickedSubject] = useState("");
  const [copyText, setCopyText] = useState("Copy link");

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
    const qrValue = `https://schooldigify.com/marksheet/${encodeURIComponent(token || "")}`;
    const recordWithQr = {
      ...record,
      student: {
        ...(record.student || {}),
        encrypted_student_id: qrValue,
      },
    };
    const formatted = record.marksheet || {};
    const marks = formatted.marks || {};
    const subjects = Array.isArray(formatted.subject_order) ? formatted.subject_order : [];
    const exams = Array.isArray(formatted.exam_order)
      ? formatted.exam_order.filter((exam) => exam in marks)
      : Object.keys(marks);
    return { record: recordWithQr, formatted, marks, subjects, exams };
  }, [data, token]);

  function openDesignModal(action) {
    setPendingAction(action);
    setIsDesignModalOpen(true);
  }

  async function handleDownload(design = selectedDesign) {
    if (!marksheetRecord || downloading) return;
    setDownloading(true);
    setError("");
    try {
      const blob = await getMarksheetImage({
        student: marksheetRecord.record,
        designId: design?.id,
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

  async function handleShare(design = selectedDesign) {
    if (!marksheetRecord || sharing) return;
    setSharing(true);
    setError("");
    try {
      const blob = await getMarksheetImage({
        student: marksheetRecord.record,
        designId: design?.id,
        school: data.school,
        session: data.session,
        teacherSign: data.teacher.sign,
        teacherName: data.teacher.name,
        principalSign: data.principal.sign,
        principalName: data.principal.name,
      });
      const safeName = (data.student.name || "student").replace(/[^a-z0-9]+/gi, "-");
      setPreparedShare({
        blob,
        fileName: `${safeName}-marksheet.jpg`,
        studentName: data.student.name || "Student",
      });
    } catch (shareError) {
      setError(shareError.message || "Unable to prepare the marksheet for sharing.");
    } finally {
      setSharing(false);
    }
  }

  async function handleNativeShare() {
    if (!preparedShare) return;

    const file = new File([preparedShare.blob], preparedShare.fileName, {
      type: preparedShare.blob.type || "image/jpeg",
    });

    try {
      if (navigator.share && navigator.canShare?.({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: `${preparedShare.studentName} - Marksheet`,
          text: `Marksheet of ${preparedShare.studentName}`,
        });
        setPreparedShare(null);
      } else {
        downloadBlob(preparedShare.blob, preparedShare.fileName);
        setPreparedShare(null);
      }
    } catch (shareError) {
      if (shareError.name !== "AbortError") {
        setError(shareError.message || "Unable to share the marksheet.");
      }
    }
  }

  function handlePrint(design) {
    if (!marksheetRecord) return;
    const html = buildMarksheetHtml({
      students: [marksheetRecord.record],
      designId: design?.id,
      school: data.school,
      session: data.session,
      teacherSign: data.teacher.sign,
      teacherName: data.teacher.name,
      principalSign: data.principal.sign,
      principalName: data.principal.name,
    });
    openPrintWindow(html);
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopyText("Link copied");
    } catch {
      setCopyText("Copy from address bar");
    }
    setTimeout(() => setCopyText("Copy link"), 2500);
  }

  const shell = `pm min-h-screen ${theme === "dark" ? "bg-slate-950 text-white" : "bg-indigo-50 text-slate-900"}`;

  if (status !== "success") {
    return (
      <main className={`${shell} grid place-items-center p-6 text-center`}>
        <style>{CSS}</style>
        <ThemeToggle className="fixed right-4 top-4 z-50" />
        {status === "loading" ? (
          <div role="status">
            <div className="mx-auto h-14 w-14 animate-spin rounded-full border-4 border-indigo-500/20 border-t-indigo-500" />
            <p className="mt-4 font-medium">Loading student marksheet…</p>
          </div>
        ) : (
          <div className={`${PANEL} max-w-md`}>
            <h1 className="text-2xl font-extrabold">Marksheet unavailable</h1>
            <p className="mt-3 opacity-70">{error}</p>
          </div>
        )}
      </main>
    );
  }

  const { student, attendance, school } = data;
  const summary = marksheetRecord?.record.summary || {};
  const overall = Number(summary.overall_percentage) || 0;
  const { subjects = [], exams = [], marks = {} } = marksheetRecord || {};

  const exam = exams.includes(pickedExam) ? pickedExam : exams[exams.length - 1];
  const scores = subjects.map((name, index) => ({
    name,
    raw: marks[exam]?.subject_marks_dict?.[name] ?? "—",
    value: toNumber(marks[exam]?.subject_marks_dict?.[name]),
    color: COLORS[index % COLORS.length],
  }));
  const top = Math.max(1, ...scores.map((s) => s.value ?? 0));
  const best = scores.reduce((a, b) => ((b.value ?? -1) > (a?.value ?? -1) ? b : a), null);
  const focus = scores.find((s) => s.name === pickedSubject) || best;
  const daysAway = toNumber(attendance.working_days) == null ? null : attendance.working_days - (attendance.present ?? 0);

  const actions = (
    <>
      <button type="button" onClick={() => openDesignModal("download")} disabled={!marksheetRecord || downloading} className="min-h-11 rounded-full bg-amber-400 px-6 py-3 font-bold text-indigo-950 transition hover:-translate-y-0.5 hover:bg-amber-300 disabled:opacity-50">
        {downloading ? "Preparing download…" : "Download marksheet"}
      </button>
      <button type="button" onClick={() => openDesignModal("share")} disabled={!marksheetRecord || sharing} className="min-h-11 rounded-full border border-white/40 px-6 py-3 font-bold text-white transition hover:bg-white/10 disabled:opacity-50">
        {sharing ? "Preparing image…" : "Share marksheet"}
      </button>
      <button type="button" onClick={() => openDesignModal("print")} disabled={!marksheetRecord} className="min-h-11 rounded-full border border-white/40 px-6 py-3 font-bold text-white transition hover:bg-white/10 disabled:opacity-50">
        Print marksheet
      </button>
      <button type="button" onClick={handleCopy} className="min-h-11 rounded-full px-4 py-3 font-semibold text-indigo-100 hover:bg-white/10">
        <span aria-live="polite">{copyText}</span>
      </button>
    </>
  );

  return (
    <main className={shell}>
      <style>{CSS}</style>
      <ThemeToggle className="fixed right-4 top-4 z-50" />

      <header className="pm-sky relative overflow-hidden px-4 pb-24 pt-16 text-white">
        {overall >= 75 && Array.from({ length: 30 }, (_, i) => (
          <span key={i} aria-hidden="true" className="pm-confetti" style={{ left: `${(i * 37) % 100}%`, background: COLORS[i % COLORS.length], animationDelay: `${(i % 10) * 0.18}s` }} />
        ))}
        <div className="relative mx-auto flex max-w-6xl flex-col items-center gap-8 text-center lg:flex-row lg:text-left">
          <div className="relative grid h-44 w-44 shrink-0 place-items-center">
            <div className="pm-orbit absolute inset-0 rounded-full border-2 border-dashed border-amber-300/70" />
            {student.image ? (
              <img src={`${imageBaseUrl}${student.image}=s320`} alt={student.name} className="h-36 w-36 rounded-full object-cover ring-4 ring-white" />
            ) : (
              <div className="num grid h-36 w-36 place-items-center rounded-full bg-white text-5xl font-extrabold text-indigo-900">{(student.name || "S").charAt(0)}</div>
            )}
            {summary.rank != null && summary.rank !== "" && (
              <span className="num absolute -bottom-2 rounded-full bg-amber-400 px-4 py-1 text-sm font-extrabold text-indigo-950 shadow-lg">Rank {summary.rank}</span>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-semibold text-amber-300">{school.name}</p>
            <h1 className="mt-1 break-words text-4xl font-extrabold leading-tight sm:text-6xl">{student.name}</h1>
            <p className="mt-3 text-indigo-100">
              Class {student.class}{student.section ? `, section ${student.section}` : ""}, roll {student.roll ?? "—"}, session {student.session_year}
            </p>
            {school.udise && <p className="mt-1 text-sm text-indigo-200/70">UDISE {school.udise}</p>}
            <div className="mt-6 flex flex-wrap justify-center gap-3 lg:justify-start">{actions}</div>
          </div>
          <div className="flex flex-wrap justify-center gap-4">
            <Ring percent={overall} label="Overall" color="#fbbf24" />
            <Ring percent={attendance.percentage} label="Attendance" color="#34d399" />
          </div>
        </div>
      </header>

      <div className="relative mx-auto -mt-12 max-w-6xl space-y-6 px-4 pb-10">
        {error && <p role="alert" className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

        <dl className={`${PANEL} grid grid-cols-2 gap-4 text-center md:grid-cols-4`}>
          {[
            ["Total marks", `${summary.grand_total ?? 0} / ${summary.grand_max_total ?? 0}`],
            ["Days present", `${attendance.present ?? 0} / ${attendance.working_days ?? "—"}`],
            ["Days not present", daysAway ?? "—"],
            [exam ? `Top subject in ${exam}` : "Top subject", best?.value != null ? best.name : "—"],
          ].map(([label, value]) => (
            <div key={label} className="flex flex-col-reverse">
              <dt className="text-sm opacity-60">{label}</dt>
              <dd className="num break-words text-2xl font-extrabold">{value}</dd>
            </div>
          ))}
        </dl>

        {!marksheetRecord || !exams.length ? (
          <p className={`${PANEL} text-center opacity-70`}>No marks have been published for this student yet.</p>
        ) : (
          <>
            <section className={PANEL}>
              <h2 className="text-3xl font-extrabold">Subject bloom</h2>
              <p className="mt-1 text-sm opacity-60">A longer petal means more marks in this exam. Tap a subject to follow it.</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {exams.map((name) => (
                  <button key={name} type="button" aria-pressed={name === exam} onClick={() => setPickedExam(name)} className={`rounded-full px-5 py-2 text-sm font-bold transition ${name === exam ? "bg-indigo-600 text-white shadow-lg" : "bg-indigo-100 text-indigo-900 dark:bg-white/10 dark:text-indigo-100"}`}>
                    {name}
                  </button>
                ))}
              </div>

              <div className="mt-6 grid items-center gap-8 lg:grid-cols-2">
                <svg viewBox="-130 -130 260 260" className="mx-auto w-full max-w-md" aria-hidden="true">
                  {[40, 80, 120].map((r) => <circle key={r} r={r} fill="none" stroke="currentColor" strokeOpacity=".12" strokeDasharray="3 5" />)}
                  {scores.map((s, i) => (
                    <g key={s.name} transform={`rotate(${(360 / scores.length) * i})`} onClick={() => setPickedSubject(s.name)} className="cursor-pointer">
                      <path d="M0 0C34-35 30-112 0-120C-30-112-34-35 0 0Z" fill={s.color} className="pm-petal" style={{ transform: `scale(${Math.max((s.value ?? 0) / top, 0.12)})`, opacity: focus?.name === s.name ? 1 : 0.5 }} />
                    </g>
                  ))}
                  <circle r="28" fill="#17134a" />
                  <text textAnchor="middle" dy="7" fill="#fff" fontSize="20" fontWeight="800" className="num">{focus?.raw}</text>
                </svg>

                <ul className="space-y-2">
                  {scores.map((s) => (
                    <li key={s.name}>
                      <button type="button" aria-pressed={focus?.name === s.name} onClick={() => setPickedSubject(s.name)} className={`w-full rounded-2xl p-3 text-left transition ${focus?.name === s.name ? "bg-indigo-50 dark:bg-white/10" : "hover:bg-slate-50 dark:hover:bg-white/5"}`}>
                        <span className="flex justify-between gap-3 font-semibold"><span>{s.name}</span><span className="num tabular-nums">{s.raw}</span></span>
                        <span className="mt-2 block h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                          <span className="pm-grow block h-full rounded-full" style={{ width: `${((s.value ?? 0) / top) * 100}%`, background: s.color }} />
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              {focus && (
                <div className="mt-6 rounded-2xl border-2 p-4" style={{ borderColor: focus.color }}>
                  <h3 className="font-bold">{focus.name} across exams</h3>
                  <div className="mt-3 flex gap-3 overflow-x-auto">
                    {exams.map((name) => (
                      <div key={name} className="min-w-24 flex-1 rounded-xl bg-slate-100 p-3 text-center dark:bg-white/5">
                        <p className="num text-2xl font-extrabold">{marks[name]?.subject_marks_dict?.[focus.name] ?? "—"}</p>
                        <p className="text-xs opacity-60">{name}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </section>

            <section className={PANEL}>
              <h2 className="text-2xl font-extrabold">All marks</h2>
              <div className="mt-4 overflow-x-auto">
                <table className="min-w-full text-left text-sm">
                  <thead>
                    <tr className="border-b-2 border-indigo-200 dark:border-white/20">
                      <th className="px-4 py-3">Subject</th>
                      {exams.map((name) => <th key={name} className={`px-4 py-3 ${name === exam ? "bg-indigo-100 dark:bg-indigo-500/20" : ""}`}>{name}</th>)}
                    </tr>
                  </thead>
                  <tbody>
                    {subjects.map((subject) => (
                      <tr key={subject} className="border-b border-slate-100 transition hover:bg-amber-50 dark:border-white/10 dark:hover:bg-white/5">
                        <th className="px-4 py-4 font-semibold">{subject}</th>
                        {exams.map((name) => <td key={name} className={`px-4 py-4 tabular-nums ${name === exam ? "bg-indigo-50 font-bold dark:bg-indigo-500/10" : ""}`}>{marks[name]?.subject_marks_dict?.[subject] ?? "—"}</td>)}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}

        <section className={PANEL}>
          <h2 className="text-2xl font-extrabold">Student details</h2>
          <dl className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[["Father", student.father_name], ["Mother", student.mother_name], ["Date of birth", student.dob], ["Gender", student.gender], ["Phone", student.phone], ["Address", student.address]].map(([label, value]) => (
              <div key={label} className="rounded-2xl bg-indigo-50 p-4 dark:bg-white/5">
                <dt className="text-xs opacity-60">{label}</dt>
                <dd className="mt-1 break-words font-semibold">{value || "—"}</dd>
              </div>
            ))}
          </dl>
        </section>

        <p className="text-center text-xs opacity-50">This public marksheet link can be opened without signing in.</p>
      </div>

      <MarksheetDesignModal
        open={isDesignModalOpen}
        selectedDesignId={selectedDesign?.id}
        onClose={() => setIsDesignModalOpen(false)}
        onSelect={(design) => {
          setSelectedDesign(design);
          setIsDesignModalOpen(false);
          if (pendingAction === "download") handleDownload(design);
          if (pendingAction === "share") handleShare(design);
          if (pendingAction === "print") handlePrint(design);
          setPendingAction(null);
        }}
      />

      {preparedShare && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setPreparedShare(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="share-marksheet-title"
            className="w-full max-w-sm overflow-hidden rounded-2xl border border-gray-700 bg-[#1A1A1A] text-white shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="border-b border-gray-800 p-6 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-500/15 text-indigo-400 ring-1 ring-inset ring-indigo-400/20">
                <i className="fas fa-file-image text-2xl" aria-hidden="true"></i>
              </div>
              <h3 id="share-marksheet-title" className="mt-4 text-lg font-bold">
                Marksheet Ready
              </h3>
              <p className="mt-2 text-sm text-gray-400">
                The marksheet image for <span className="font-semibold text-gray-200">{preparedShare.studentName}</span> is ready to share.
              </p>
            </div>
            <div className="flex gap-3 p-4">
              <button
                type="button"
                onClick={() => setPreparedShare(null)}
                className="flex-1 rounded-xl border border-gray-700 bg-white/[0.04] py-3 text-sm font-semibold text-gray-300 transition hover:bg-white/[0.08]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleNativeShare}
                className="flex-1 rounded-xl bg-gradient-to-b from-indigo-500 to-indigo-600 py-3 text-sm font-semibold text-white shadow-lg transition hover:from-indigo-400 hover:to-indigo-500"
              >
                <i className="fas fa-share-alt mr-2" aria-hidden="true"></i>
                Share Image
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}