
import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { apiGet } from "../../api/api";
import StudentDetailsModal from "../utils/StudentsDetailsModal.jsx/StudentDetailsModal";
import FeeDrawer from "../utils/feeDrawer/FeeDrawer";
import TransactionModal from "../utils/feeTransactionsModal/TransactionModal";
import AttendanceCalendar from "../Attendance/dailyAttendance/Modals/AttendanceCalendar";
import ThemeToggle from "../../components/ThemeToggle.jsx";
import useTheme from "../../components/useTheme.js";

const imageBaseUrl = "https://lh3.googleusercontent.com/d/";

const icons = {
  user: <><circle cx="12" cy="8" r="4" /><path d="M5 21a7 7 0 0 1 14 0" /></>,
  wallet: <><rect x="3" y="5" width="18" height="15" rx="3" /><path d="M3 9h18M16 14h2" /><path d="M3 5l3-2h12" /></>,
  receipt: <><path d="M4 3h16v18l-3-2-3 2-2-2-3 2-2-2-3 2z" /><path d="M8 8h8M8 12h8M8 16h4" /></>,
  chart: <><path d="M3 3v18h18" /><path d="m7 14 4-4 4 3 6-7" /></>,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18" /><path d="m9 15 2 2 4-4" /></>,
  arrow: <><path d="M5 12h14M12 5l7 7-7 7" /></>,
  share: <><circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" /><path d="m8.7 10.7 6.6-4.4M8.7 13.3l6.6 4.4" /></>,
  copy: <><rect x="8" y="8" width="13" height="13" rx="2" /><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3" /></>,
  print: <><path d="M6 9V3h12v6M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" /><path d="M6 14h12v7H6zM18 12h.01" /></>,
  check: <><path d="m5 12 4 4L19 6" /></>,
  school: <><path d="m3 10 9-7 9 7M5 9v11h14V9M9 20v-7h6v7" /></>,
  shield: <><path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11z" /><path d="m9 12 2 2 4-4" /></>,
  spark: <><path d="m12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2z" /><path d="m19 14 1 3 3 1-3 1-1 3-1-3-3-1 3-1z" /></>,
};

function Icon({ name, size = 20, className = "" }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {icons[name]}
    </svg>
  );
}

function Modal({ title, onClose, children }) {
  return (
    <div
      className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/70 p-3 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section className="max-h-[92vh] w-full max-w-5xl overflow-hidden rounded-2xl border border-slate-700 bg-slate-900 shadow-2xl">
        <header className="flex items-center justify-between border-b border-slate-700 px-5 py-4">
          <h2 className="text-xl font-bold text-white">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-lg px-3 py-2 text-slate-300 hover:bg-slate-800"
          >
            ✕
          </button>
        </header>
        <div className="max-h-[calc(92vh-4rem)] overflow-auto p-4 sm:p-6">
          {children}
        </div>
      </section>
    </div>
  );
}

function Summary({ label, value }) {
  return (
    <div className="min-w-36 rounded-xl border border-slate-700 bg-slate-800/70 px-4 py-3">
      <p className="text-xs uppercase tracking-wide text-slate-400">{label}</p>
      <p className="mt-1 text-lg font-semibold text-white">{value}</p>
    </div>
  );
}

function MarksheetModal({ marksheet, onClose }) {
  const record = Array.isArray(marksheet) ? marksheet[0] : marksheet;

  if (!record) {
    return (
      <Modal onClose={onClose} title="Marksheet">
        <p className="py-12 text-center text-slate-300">
          No marksheet is available for this session.
        </p>
      </Modal>
    );
  }

  const summary = record.summary || {};
  const formattedMarksheet = record.marksheet || {};
  const marks = formattedMarksheet.marks || {};

  const examNames = Array.isArray(formattedMarksheet.exam_order)
    ? formattedMarksheet.exam_order.filter((examName) => examName in marks)
    : Object.keys(marks);

  const subjectNames = Array.isArray(formattedMarksheet.subject_order)
    ? formattedMarksheet.subject_order
    : [];

  return (
    <Modal onClose={onClose} title="Academic performance">
      <div className="mb-4 flex flex-wrap gap-3">
        <Summary label="Overall" value={`${summary.overall_percentage ?? 0}%`} />
        <Summary
          label="Total marks"
          value={`${summary.grand_total ?? 0} / ${summary.grand_max_total ?? 0}`}
        />
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-700">
        <table className="min-w-full text-left text-sm text-slate-200">
          <thead className="bg-slate-800 text-xs uppercase text-slate-300">
            <tr>
              <th className="px-4 py-3">Exam</th>
              {subjectNames.map((subject) => (
                <th key={subject} className="px-4 py-3">{subject}</th>
              ))}
              <th className="px-4 py-3">Total</th>
              <th className="px-4 py-3">Percentage</th>
            </tr>
          </thead>
          <tbody>
            {examNames.map((examName) => {
              const exam = marks[examName] || {};

              return (
                <tr key={examName} className="border-t border-slate-700">
                  <th className="px-4 py-3 font-semibold">{examName}</th>
                  {subjectNames.map((subject) => (
                    <td key={subject} className="px-4 py-3">
                      {exam.subject_marks_dict?.[subject] ?? "—"}
                    </td>
                  ))}
                  <td className="px-4 py-3">{exam.exam_total ?? "—"}</td>
                  <td className="px-4 py-3">
                    {exam.percentage ?? "—"}
                    {exam.percentage == null ? "" : "%"}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Modal>
  );
}

function FeatureCard({ icon, title, description, accent, onClick, index }) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{ animationDelay: `${index * 90}ms` }}
      className="feature-card group relative flex min-h-[185px] flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-5 text-left shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl dark:border-white/[0.09] dark:bg-[#111c2e] dark:hover:border-white/20"
    >
      <div
        className={`absolute -right-8 -top-8 h-28 w-28 rounded-full opacity-[0.08] blur-2xl transition-all duration-500 group-hover:scale-150 ${accent}`}
      />

      <div className="relative flex items-center justify-between">
        <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${accent} bg-opacity-10`}>
          <Icon name={icon} size={23} />
        </div>

        <span className="text-slate-400 transition-all duration-300 group-hover:translate-x-1 group-hover:text-sky-500">
          <Icon name="arrow" size={20} />
        </span>
      </div>

      <div className="relative mt-5">
        <h3 className="text-base font-bold text-slate-800 dark:text-white">
          {title}
        </h3>
        <p className="mt-1.5 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
          {description}
        </p>
      </div>

      <div className="relative mt-auto pt-4 text-xs font-bold tracking-wide text-sky-600 dark:text-sky-400">
        EXPLORE RECORDS
      </div>
    </button>
  );
}

function PerformanceRing({ percentage }) {
  const numericPercentage = Number(percentage);
  const validPercentage = Number.isFinite(numericPercentage)
    ? Math.max(0, Math.min(100, numericPercentage))
    : 0;

  return (
    <div className="relative flex h-[112px] w-[112px] shrink-0 items-center justify-center">
      <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
        <circle
          cx="60"
          cy="60"
          r="49"
          fill="none"
          stroke="currentColor"
          strokeWidth="8"
          className="text-slate-200 dark:text-white/10"
        />
        <circle
          cx="60"
          cy="60"
          r="49"
          fill="none"
          stroke="url(#performanceGradient)"
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={`${validPercentage * 3.079} 308`}
          className="performance-ring"
        />
        <defs>
          <linearGradient id="performanceGradient">
            <stop offset="0%" stopColor="#38bdf8" />
            <stop offset="100%" stopColor="#818cf8" />
          </linearGradient>
        </defs>
      </svg>

      <div className="absolute text-center">
        <p className="text-2xl font-black tracking-tight text-slate-900 dark:text-white">
          {percentage ?? 0}%
        </p>
        <p className="text-[9px] font-bold uppercase tracking-widest text-slate-400">
          Overall
        </p>
      </div>
    </div>
  );
}

function InfoItem({ label, value }) {
  return (
    <div className="min-w-0">
      <p className="text-[10px] font-bold uppercase tracking-[0.13em] text-slate-400">
        {label}
      </p>
      <p className="mt-1 truncate text-sm font-semibold text-slate-800 dark:text-slate-200">
        {value || "—"}
      </p>
    </div>
  );
}

function Toast({ message }) {
  if (!message) return null;

  return (
    <div className="fixed bottom-6 left-1/2 z-[1100] -translate-x-1/2 animate-toast">
      <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-slate-900 px-5 py-3 text-sm font-semibold text-white shadow-2xl">
        <span className="text-emerald-400">
          <Icon name="check" size={18} />
        </span>
        {message}
      </div>
    </div>
  );
}

export default function PublicIDCard() {
  const { theme } = useTheme();
  const { token } = useParams();

  const [status, setStatus] = useState("loading");
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [activePanel, setActivePanel] = useState(null);
  const [toast, setToast] = useState("");

  const isDark = theme === "dark";

  useEffect(() => {
    let cancelled = false;

    async function loadStudentCard() {
      setStatus("loading");
      setError("");

      try {
        const response = await apiGet(
          `/api/public/idcard/${encodeURIComponent(token || "")}`
        );

        const payload = await response.json();

        if (!response.ok) {
          throw new Error(payload.error || "Unable to load this ID card.");
        }

        if (!cancelled) {
          setData(payload);
          setStatus("success");
        }
      } catch (requestError) {
        if (!cancelled) {
          setError(requestError.message || "Unable to load this ID card.");
          setStatus("error");
        }
      }
    }

    loadStudentCard();

    return () => {
      cancelled = true;
    };
  }, [token]);

  useEffect(() => {
    if (!toast) return;

    const timeout = setTimeout(() => setToast(""), 2500);
    return () => clearTimeout(timeout);
  }, [toast]);

  const profileStudent = useMemo(() => {
    if (!data?.student) return null;
    return { ...data.student };
  }, [data]);

  const initialFeeStudents = useMemo(
    () => (data?.fees ? [data.fees] : []),
    [data]
  );

  const showToast = (message) => {
    setToast(message);
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      showToast("Student portal link copied!");
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = window.location.href;
      document.body.appendChild(textarea);
      textarea.select();

      try {
        document.execCommand("copy");
        showToast("Student portal link copied!");
      } catch {
        showToast("Unable to copy link. Please copy it manually.");
      }

      textarea.remove();
    }
  };

  const shareLink = async () => {
    const student = data?.student;

    const shareData = {
      title: `${student?.name || "Student"} - Student Portal`,
      text: `View the student profile and academic records of ${student?.name || "this student"}.`,
      url: window.location.href,
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        await copyLink();
      }
    } catch (shareError) {
      if (shareError.name !== "AbortError") {
        await copyLink();
      }
    }
  };

  const printPage = () => {
    window.print();
  };

  if (status === "loading") {
    return (
      <main className="grid min-h-screen place-items-center bg-[#080f1d] text-white">
        <style>{`
          @keyframes loaderPulse {
            0%, 100% { transform: scale(.9); opacity: .5; }
            50% { transform: scale(1.1); opacity: 1; }
          }
        `}</style>
        <div className="text-center">
          <div className="relative mx-auto mb-6 h-16 w-16">
            <div className="absolute inset-0 rounded-2xl bg-sky-500/20 blur-xl" />
            <div className="relative grid h-16 w-16 place-items-center rounded-2xl border border-sky-400/30 bg-slate-800 text-sky-400">
              <Icon name="school" size={30} />
            </div>
          </div>
          <p className="text-sm font-semibold tracking-widest text-slate-300">
            LOADING STUDENT PORTAL
          </p>
          <p className="mt-2 text-xs text-slate-500">
            Preparing your academic records...
          </p>
        </div>
        <ThemeToggle className="fixed right-4 top-4 z-50" />
      </main>
    );
  }

  if (status === "error") {
    return (
      <main className="grid min-h-screen place-items-center bg-[#080f1d] p-6 text-center text-white">
        <ThemeToggle className="fixed right-4 top-4 z-50" />
        <div className="max-w-md">
          <div className="mx-auto mb-6 grid h-20 w-20 place-items-center rounded-3xl border border-red-400/20 bg-red-500/10 text-red-400">
            <Icon name="shield" size={34} />
          </div>
          <h1 className="text-3xl font-black">Portal unavailable</h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-400">
            {error}
          </p>
          <button
            onClick={() => window.location.reload()}
            className="mt-7 rounded-xl bg-sky-500 px-6 py-3 text-sm font-bold text-white transition hover:bg-sky-400"
          >
            Try again
          </button>
        </div>
      </main>
    );
  }

  const { student, school, transactions, marksheet } = data;
  const safeStudent = student || {};
  const safeSchool = school || {};
  const safeTransactions = Array.isArray(transactions) ? transactions : [];

  const summary = (
    Array.isArray(marksheet) ? marksheet[0] : marksheet
  )?.summary || {};

  const studentInitials = (safeStudent.name || "S")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();

  const features = [
    {
      title: "Student profile",
      description: "Personal information, guardian details and school records.",
      icon: "user",
      accent: "text-violet-500 bg-violet-500",
      panel: "details",
    },
    {
      title: "Fee management",
      description: "Explore fee records, payment status and outstanding amounts.",
      icon: "wallet",
      accent: "text-emerald-500 bg-emerald-500",
      panel: "fees",
    },
    {
      title: "Payment history",
      description: "Access recorded transactions and payment information.",
      icon: "receipt",
      accent: "text-orange-500 bg-orange-500",
      panel: "transactions",
    },
    {
      title: "Academic results",
      description: "View examination results, subject-wise marks and performance.",
      icon: "chart",
      accent: "text-sky-500 bg-sky-500",
      panel: "marksheet",
    },
    {
      title: "Attendance",
      description: "Explore the attendance calendar and session records.",
      icon: "calendar",
      accent: "text-pink-500 bg-pink-500",
      panel: "attendance",
    },
  ];

  return (
    <main className={`public-portal min-h-screen overflow-hidden ${isDark ? "dark bg-[#080f1d] text-white" : "bg-[#f5f7fb] text-slate-900"}`}>

      <style>{`
        @keyframes portalEnter {
          from { opacity: 0; transform: translateY(22px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @keyframes floatOrb {
          0%, 100% { transform: translate(0, 0); }
          50% { transform: translate(20px, -25px); }
        }

        @keyframes toastEnter {
          from { opacity: 0; transform: translateY(15px) translateX(-50%); }
          to { opacity: 1; transform: translateY(0) translateX(-50%); }
        }

        @keyframes ringReveal {
          from { stroke-dasharray: 0 308; }
        }

        .portal-enter {
          animation: portalEnter .7s cubic-bezier(.2,.8,.2,1) both;
        }

        .feature-card {
          animation: portalEnter .6s cubic-bezier(.2,.8,.2,1) both;
        }

        .performance-ring {
          animation: ringReveal 1.5s ease-out both;
        }

        .animate-toast {
          animation: toastEnter .3s ease-out both;
        }

        .orb {
          animation: floatOrb 10s ease-in-out infinite;
        }

        .portal-noise {
          background-image: radial-gradient(rgba(148,163,184,.13) .7px, transparent .7px);
          background-size: 19px 19px;
        }

        @media (prefers-reduced-motion: reduce) {
          .portal-enter, .feature-card, .performance-ring, .orb, .animate-toast {
            animation: none !important;
          }

          .feature-card {
            transition: none !important;
          }
        }

        @media print {
          .no-print {
            display: none !important;
          }

          .public-portal {
            background: white !important;
            color: black !important;
          }

          .portal-enter, .feature-card {
            animation: none !important;
          }
        }
      `}</style>

      {/* Decorative background */}

      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="orb absolute -left-40 top-20 h-96 w-96 rounded-full bg-sky-500/10 blur-[110px]" />
        <div className="orb absolute -right-40 top-96 h-96 w-96 rounded-full bg-indigo-500/10 blur-[110px]" />
        {isDark && <div className="portal-noise absolute inset-0 opacity-30" />}
      </div>

      {/* Navigation */}

      <nav className={`no-print relative z-20 border-b ${isDark ? "border-white/[0.07] bg-[#0b1424]/75" : "border-slate-200 bg-white/75"} backdrop-blur-xl`}>
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4 sm:px-8">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-sky-500 to-indigo-600 text-white shadow-lg shadow-sky-500/20">
              <Icon name="school" size={22} />
            </div>
            <div>
              <p className="text-sm font-extrabold tracking-tight">
                Student Portal
              </p>
              <p className="text-[10px] font-semibold uppercase tracking-[.17em] text-slate-400">
                Digital identity
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1.5 sm:flex">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                Verified portal
              </span>
            </div>
            <ThemeToggle />
          </div>
        </div>
      </nav>

      <div className="relative z-10 mx-auto max-w-6xl px-5 pb-16 pt-8 sm:px-8 sm:pt-12">

        {/* School identity */}

        <header className="portal-enter mb-8 flex flex-col items-center text-center">
          {safeSchool.logo ? (
            <div className="mb-4 grid h-[76px] w-[76px] place-items-center overflow-hidden rounded-2xl border border-slate-200 bg-white p-2 shadow-lg dark:border-white/10">
              <img
                src={safeSchool.logo}
                alt={`${safeSchool.name} logo`}
                className="h-full w-full object-contain"
              />
            </div>
          ) : (
            <div className="mb-4 grid h-[76px] w-[76px] place-items-center rounded-2xl bg-gradient-to-br from-sky-500 to-indigo-600 text-white shadow-xl">
              <Icon name="school" size={34} />
            </div>
          )}

          <p className="text-[11px] font-black uppercase tracking-[.25em] text-sky-600 dark:text-sky-400">
            OFFICIAL STUDENT IDENTITY
          </p>

          <h1 className="mt-2 max-w-2xl text-2xl font-black tracking-tight sm:text-3xl">
            {safeSchool.name}
          </h1>

          {safeSchool.udise && (
            <p className="mt-2 text-xs font-medium tracking-wide text-slate-400">
              UDISE CODE · {safeSchool.udise}
            </p>
          )}
        </header>

        {/* Main student hero */}

        <section className="portal-enter relative mb-7 overflow-hidden rounded-[28px] border border-white/10 bg-gradient-to-br from-[#101e35] via-[#132b4a] to-[#17234b] p-6 text-white shadow-2xl shadow-slate-900/10 sm:p-9">

          <div className="pointer-events-none absolute -right-24 -top-36 h-96 w-96 rounded-full border-[45px] border-white/[0.035]" />
          <div className="pointer-events-none absolute -bottom-40 -left-24 h-96 w-96 rounded-full bg-sky-400/10 blur-[90px]" />
          <div className="pointer-events-none absolute right-0 top-0 h-full w-1/2 bg-gradient-to-l from-indigo-400/[0.06] to-transparent" />

          <div className="relative z-10">
            <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="rounded-full border border-sky-300/20 bg-sky-300/10 px-3 py-1.5 text-[10px] font-black uppercase tracking-[.17em] text-sky-300">
                  Student identity
                </span>
                <span className="rounded-full border border-emerald-300/20 bg-emerald-300/10 px-3 py-1.5 text-[10px] font-bold text-emerald-300">
                  <span className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  ACTIVE SESSION
                </span>
              </div>

              <div className="flex items-center gap-1.5 text-xs font-medium text-slate-400">
                <Icon name="shield" size={15} />
                Digital student record
              </div>
            </div>

            <div className="flex flex-col gap-8 md:flex-row md:items-center md:justify-between">

              <div className="flex min-w-0 flex-col items-center gap-5 text-center sm:flex-row sm:text-left">

                <div className="relative shrink-0">
                  <div className="absolute -inset-2 rounded-full bg-gradient-to-br from-sky-400/40 to-indigo-500/40 blur-lg" />

                  <div className="relative grid h-28 w-28 place-items-center overflow-hidden rounded-full border-[3px] border-sky-300/50 bg-gradient-to-br from-sky-400 to-indigo-600 text-3xl font-black text-white shadow-xl sm:h-32 sm:w-32">
                    {safeStudent.image ? (
                      <img
                        src={`${imageBaseUrl}${safeStudent.image}=s220`}
                        alt={safeStudent.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      studentInitials
                    )}
                  </div>

                  <div className="absolute bottom-1 right-1 grid h-8 w-8 place-items-center rounded-full border-4 border-[#132b4a] bg-emerald-400 text-white">
                    <Icon name="check" size={14} />
                  </div>
                </div>

                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-[.2em] text-sky-300">
                    WELCOME TO YOUR PORTAL
                  </p>

                  <h2 className="mt-2 break-words text-3xl font-black tracking-tight sm:text-4xl">
                    {safeStudent.name}
                  </h2>

                  <p className="mt-2 text-sm text-slate-300">
                    {safeStudent.father_name
                      ? `Son / Daughter of ${safeStudent.father_name}`
                      : "Student"}
                  </p>

                  <div className="mt-4 flex flex-wrap justify-center gap-2 sm:justify-start">
                    <span className="rounded-lg border border-white/10 bg-white/[0.07] px-3 py-2 text-xs font-semibold text-slate-200">
                      Class {safeStudent.class || "—"}
                    </span>
                    {safeStudent.section && (
                      <span className="rounded-lg border border-white/10 bg-white/[0.07] px-3 py-2 text-xs font-semibold text-slate-200">
                        Section {safeStudent.section}
                      </span>
                    )}
                    <span className="rounded-lg border border-white/10 bg-white/[0.07] px-3 py-2 text-xs font-semibold text-slate-200">
                      Roll No. {safeStudent.roll ?? "—"}
                    </span>
                  </div>
                </div>
              </div>

              {/* Student ID information */}

              <div className="grid min-w-[180px] grid-cols-2 gap-x-6 gap-y-5 rounded-2xl border border-white/10 bg-white/[0.055] p-5 backdrop-blur-md sm:grid-cols-1">
                <div>
                  <p className="text-[9px] font-bold uppercase tracking-[.17em] text-slate-400">
                    Academic session
                  </p>
                  <p className="mt-1.5 text-lg font-black text-white">
                    {safeStudent.session_year || "—"}
                  </p>
                </div>
                <div>
                  <p className="text-[9px] font-bold uppercase tracking-[.17em] text-slate-400">
                    Roll number
                  </p>
                  <p className="mt-1.5 text-lg font-black text-white">
                    {safeStudent.roll ?? "—"}
                  </p>
                </div>
                <div className="col-span-2 border-t border-white/10 pt-3 sm:col-span-1">
                  <p className="text-[9px] font-bold uppercase tracking-[.17em] text-slate-400">
                    Record type
                  </p>
                  <p className="mt-1 text-xs font-semibold text-sky-300">
                    Official student record
                  </p>
                </div>
              </div>

            </div>

            <div className="my-8 h-px bg-gradient-to-r from-transparent via-white/15 to-transparent" />

            {/* Quick information */}

            <div className="grid grid-cols-2 gap-5 sm:grid-cols-4">
              <InfoItem label="Student name" value={safeStudent.name} />
              <InfoItem label="Father's name" value={safeStudent.father_name} />
              <InfoItem label="Class / Section" value={`${safeStudent.class || "—"}${safeStudent.section ? ` / ${safeStudent.section}` : ""}`} />
              <InfoItem label="Academic session" value={safeStudent.session_year} />
            </div>
          </div>
        </section>

        {/* Quick actions */}

        <section className="no-print portal-enter mb-9 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-white/[0.08] dark:bg-[#101b2c]">
          <div>
            <p className="text-sm font-bold">Your student portal</p>
            <p className="mt-1 text-xs text-slate-400">
              Access and share your digital academic identity.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={copyLink}
              className="flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-bold transition hover:border-sky-400 hover:bg-sky-50 dark:border-white/10 dark:hover:bg-white/5"
            >
              <Icon name="copy" size={16} />
              Copy link
            </button>

            <button
              onClick={shareLink}
              className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 to-indigo-600 px-4 py-2.5 text-xs font-bold text-white shadow-lg shadow-sky-500/20 transition hover:-translate-y-0.5 hover:shadow-sky-500/30"
            >
              <Icon name="share" size={16} />
              Share portal
            </button>

            <button
              onClick={printPage}
              className="flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-bold transition hover:border-sky-400 hover:bg-sky-50 dark:border-white/10 dark:hover:bg-white/5"
            >
              <Icon name="print" size={16} />
              Print
            </button>
          </div>
        </section>

        {/* Academic overview */}

        <section className="portal-enter mb-10 grid gap-4 md:grid-cols-3">

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-white/[0.08] dark:bg-[#101b2c]">
            <div className="flex items-center gap-3">
              <div className="grid h-10 w-10 place-items-center rounded-xl bg-sky-500/10 text-sky-500">
                <Icon name="chart" size={21} />
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-400">Academic performance</p>
                <p className="text-sm font-black">Overall results</p>
              </div>
            </div>

            <div className="mt-5 flex items-center gap-5">
              <PerformanceRing percentage={summary.overall_percentage} />
              <div>
                <p className="text-sm font-bold">
                  {marksheet ? "Results available" : "Awaiting results"}
                </p>
                <p className="mt-1 max-w-[140px] text-xs leading-relaxed text-slate-400">
                  {marksheet
                    ? "Your examination performance is available to view."
                    : "No marksheet has been provided for this session."}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-white/[0.08] dark:bg-[#101b2c]">
            <div className="flex items-center gap-3">
              <div className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-500/10 text-emerald-500">
                <Icon name="wallet" size={21} />
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-400">Financial records</p>
                <p className="text-sm font-black">Fee account</p>
              </div>
            </div>

            <div className="mt-6">
              <p className="text-3xl font-black tracking-tight">
                {data.fees ? "Available" : "—"}
              </p>
              <p className="mt-2 text-xs text-slate-400">
                {data.fees
                  ? "Your fee records are accessible."
                  : "No fee record available."}
              </p>
            </div>

            <button
              onClick={() => setActivePanel("fees")}
              className="mt-5 text-xs font-bold text-emerald-500 transition hover:translate-x-1"
            >
              Explore fee records →
            </button>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-white/[0.08] dark:bg-[#101b2c]">
            <div className="flex items-center gap-3">
              <div className="grid h-10 w-10 place-items-center rounded-xl bg-orange-500/10 text-orange-500">
                <Icon name="receipt" size={21} />
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-400">Payment activity</p>
                <p className="text-sm font-black">Transactions</p>
              </div>
            </div>

            <div className="mt-6">
              <p className="text-3xl font-black tracking-tight">
                {safeTransactions.length.toString().padStart(2, "0")}
              </p>
              <p className="mt-2 text-xs text-slate-400">
                Recorded payment transactions.
              </p>
            </div>

            <button
              onClick={() => setActivePanel("transactions")}
              className="mt-5 text-xs font-bold text-orange-500 transition hover:translate-x-1"
            >
              View payment history →
            </button>
          </div>

        </section>

        {/* Features */}

        <section className="mb-10">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-[10px] font-black uppercase tracking-[.2em] text-sky-500">
                EVERYTHING IN ONE PLACE
              </p>
              <h2 className="mt-2 text-2xl font-black tracking-tight sm:text-3xl">
                Explore your portal
              </h2>
              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                Your academic life, organized in one digital space.
              </p>
            </div>

            <span className="rounded-lg border border-slate-200 px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:border-white/10">
              05 SERVICES
            </span>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature, index) => (
              <FeatureCard
                key={feature.panel}
                {...feature}
                index={index}
                onClick={() => setActivePanel(feature.panel)}
              />
            ))}
          </div>
        </section>

        {/* Footer */}

        <footer className="portal-enter border-t border-slate-200 py-8 text-center dark:border-white/[0.08]">
          <div className="mb-3 flex items-center justify-center gap-2 text-sky-500">
            <Icon name="spark" size={17} />
            <span className="text-xs font-black uppercase tracking-[.2em]">
              Your future, your journey
            </span>
          </div>

          <p className="text-xs leading-relaxed text-slate-400">
            Powered by {safeSchool.name || "Student Portal"}
          </p>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-3 text-[10px] font-semibold text-slate-400">
            <span className="flex items-center gap-1.5">
              <Icon name="shield" size={13} />
              Digital student records
            </span>
            <span>•</span>
            <span>Academic session {safeStudent.session_year || "—"}</span>
          </div>

          <p className="mt-5 text-[10px] text-slate-400/70">
            This page is accessible to anyone possessing this student's QR link.
          </p>
        </footer>

      </div>

      {/* Toast */}

      <Toast message={toast} />

      {/* Existing functionality */}

      {activePanel === "details" && (
        <StudentDetailsModal
          student={profileStudent}
          onClose={() => setActivePanel(null)}
        />
      )}

      {activePanel === "fees" && (
        <FeeDrawer
          feeDrawerStudent={{
            studentSessionId: safeStudent.student_session_id,
          }}
          initialStudents={initialFeeStudents}
          readOnly
          onClose={() => setActivePanel(null)}
          onSetupFeeSession={() => {}}
          setTransactionModalOpen={() => {}}
        />
      )}

      {activePanel === "transactions" && (
        <TransactionModal
          transactionModalStudent={{
            studentSessionId: safeStudent.student_session_id,
          }}
          initialTransactions={transactions}
          readOnly
          onClose={() => setActivePanel(null)}
        />
      )}

      {activePanel === "marksheet" && (
        <MarksheetModal
          marksheet={marksheet}
          onClose={() => setActivePanel(null)}
        />
      )}

      {activePanel === "attendance" && (
        <AttendanceCalendar
          student={{
            student_session_id: safeStudent.student_session_id,
          }}
          qrToken={token}
          onClose={() => setActivePanel(null)}
        />
      )}

    </main>
  );
}
