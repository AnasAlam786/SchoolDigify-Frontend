import {
  BookIcon,
  ComputerIcon,
  ColorPlateIcon,
  DnaIcon,
  EquationIcon,
  GlobeIcon,
  MicroscopeIcon,
  GeometryIcon,

  IstRankBadge,
  IIndRankBadge,
  IIIrdRankBadge,
  PassedStamp,
} from '../../../../assets/iconsDirectory';

import BastligaOne from '../../../../assets/fonts/BastligaOne.ttf'
import { createStudentQRCode } from '../../../utils/studentQRCode'

const styles = `
@font-face {
  font-family: 'SignatureFont';
  src: url("${BastligaOne}") format('truetype');
}

@page { size: A4 portrait; margin: 0; }

*, *::before, *::after {
  box-sizing: border-box;
  -webkit-print-color-adjust: exact;
  print-color-adjust: exact;
}

body {
  margin: 0;
  padding: 0;
  font-family: "Segoe UI", Tahoma, Geneva, Verdana, sans-serif;
}

.student-result {
  --navy: #17285c;
  --gold: #c5972f;
  --coral: #c9443c;
  --teal: #13857b;
  --violet: #6b4fa3;
  --cream: #fffaf0;
  --line: #cfd3e2;
  position: relative;
  width: 210mm;
  height: 297mm;
  overflow: hidden;
  padding: 10mm;
  background: #fff;
  color: #222739;
  display: flex;
  flex-direction: column;
  gap: 3mm;
  break-after: page;
  page-break-after: always;
}

.student-result:last-child { break-after: auto; page-break-after: auto; }

/* Double certificate frame */
.student-result::before,
.student-result::after { content: ""; position: absolute; pointer-events: none; }
.student-result::before { inset: 4.5mm; border: 1.4mm solid var(--navy); }
.student-result::after { inset: 6.9mm; border: 0.4mm solid var(--gold); }

/* Masthead */
.sr-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-shrink: 0;
}

.sr-logo { width: 24mm; height: 24mm; object-fit: contain; }
.sr-heading { display: block; width: 136mm; height: 27.2mm; }
.sr-seal { width: 20mm; height: 20mm; flex-shrink: 0; }

.sr-ribbon {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-shrink: 0;
  height: 12mm;
  padding: 0 3mm;
  border-radius: 6mm;
  border: 0.5mm solid var(--gold);
  background: var(--cream);
}

.sr-icons { display: flex; gap: 2.2mm; }
.decorative-icon { width: 7mm; height: 7mm; object-fit: contain; }

.sr-title {
  padding: 1.2mm 6mm;
  border-radius: 5mm;
  background: var(--navy);
  color: #fff;
  font-family: Georgia, "Times New Roman", serif;
  font-size: 13pt;
  font-weight: 700;
  letter-spacing: 1.5px;
  white-space: nowrap;
}

.sr-title span { margin-left: 2mm; color: #ffe3a0; }

/* Student profile */
.sr-profile { display: flex; align-items: center; gap: 4mm; flex-shrink: 0; }

.student-image {
  width: 31mm;
  height: 37mm;
  flex-shrink: 0;
  object-fit: cover;
  object-position: top;
  padding: 1mm;
  border: 0.8mm solid var(--gold);
  border-radius: 16mm 16mm 3mm 3mm;
}

/* QR card, same height as the photo */
.sr-qr {
  width: 28mm;
  height: 37mm;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1.5mm;
  border: 0.8mm solid var(--gold);
  border-radius: 3mm;
  background: var(--cream);
}

.sr-qr-code { padding: 0.8mm; background: #fff; line-height: 0; }

.sr-info {
  flex: 1;
  min-width: 0;
  border-collapse: collapse;
  table-layout: fixed;
  font-size: 10.5pt;
}

.sr-info td {
  padding: 0.8mm 2mm;
  border-bottom: 0.25mm dotted #b9bfd4;
  vertical-align: bottom;
  overflow-wrap: anywhere;
  font-weight: 600;
}

.sr-info td.sr-label { color: #5b627c; font-size: 9pt; font-weight: 700; padding-left: 1mm; padding-right: 1mm; }

.sr-info td.sr-name {
  color: var(--navy);
  font-family: Georgia, "Times New Roman", serif;
  font-size: 17pt;
  font-weight: 700;
  line-height: 1.15;
}

/* Marks table */
.sr-marks { position: relative; isolation: isolate; flex: 1; min-height: 0; }

.center-logo {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 65%;
  max-height: 90%;
  object-fit: contain;
  opacity: 0.08;
  z-index: -1;
}

.sr-table {
  width: 100%;
  height: 100%;
  border-collapse: collapse;
  text-align: center;
  font-size: 13pt;
  border: 0.6mm solid var(--navy);
}

.sr-table th,
.sr-table td { padding: 1.3mm 1.2mm; border: 0.25mm solid var(--line); }

/* Table header: light tint with bold, dark text */
.sr-table thead th {
  background: #e4e9f8;
  border-color: #8f9bc4;
  border-bottom: 0.7mm solid var(--navy);
  color: #101c4e;
  font-size: 11pt;
  font-weight: 800;
  line-height: 1.2;
}

.sr-table thead th.term-total-header { background: #cbd4f0; }
.sr-table thead th.grand-total-header { background: #fbdf94; font-size: 11.5pt; }
.exam-base-text { margin-top: 0.5mm; font-size: 8.5pt; font-weight: 700; color: #26346b; }


.sr-table tbody th {
  text-align: left;
  padding-left: 2.5mm;
  color: #16192a;
  font-size: 11.5pt;
}

.subject-row th { border-left: 1.4mm solid var(--coral) !important; }
.subject-row:nth-child(4n+2) th { border-left-color: var(--teal) !important; }
.subject-row:nth-child(4n+3) th { border-left-color: var(--violet) !important; }
.subject-row:nth-child(4n) th { border-left-color: var(--gold) !important; }
.subject-row:nth-child(even) { background: rgba(23, 40, 92, 0.035); }

.term-total-cell { font-weight: 800; background: rgba(23, 40, 92, 0.07); }
.grand-total-cell { font-weight: 800; font-size: 14pt; background: rgba(240, 207, 122, 0.3); }

.total-row { font-weight: 800; color: var(--navy); background: rgba(23, 40, 92, 0.09); }
.total-row.sr-percent { color: var(--coral); background: rgba(240, 207, 122, 0.25); }
.sr-table .total-row:first-of-type > * { border-top: 0.6mm solid var(--navy); }
.sr-max { font-size: 0.65em; font-weight: 400; opacity: 0.75; white-space: nowrap; }

/* Compact sizing for long mark lists */
.sr-dense .sr-table { font-size: 10.5pt; }
.sr-dense .sr-table th,
.sr-dense .sr-table td { padding: 0.6mm 0.7mm; }
.sr-dense .sr-table thead th,
.sr-dense .sr-table tbody th { font-size: 9pt; }
.sr-dense .grand-total-cell { font-size: 11pt; }
.sr-dense .exam-base-text { font-size: 7.5pt; }

/* Achievements */
.sr-awards {
  display: grid;
  flex-shrink: 0;
  border: 0.5mm solid var(--gold);
  border-radius: 4mm;
  background: var(--cream);
  padding: 2mm 0;
  text-align: center;
}

.sr-award { display: flex; flex-direction: column; align-items: center; justify-content: center; }
.sr-award + .sr-award { border-left: 0.3mm dashed var(--gold); }

.sr-value {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 16mm;
  font-size: 17pt;
  font-weight: 800;
  color: var(--teal);
}

.sr-value img { width: 16mm; max-height: 16mm; object-fit: contain; }
.sr-value.sr-rank { color: var(--violet); font-family: Georgia, serif; font-size: 25pt; }
.sr-value sup { font-size: 0.45em; }
.sr-value .sr-days { color: #222739; }
.sr-caption { color: var(--navy); font-size: 8.5pt; font-weight: 800; letter-spacing: 1.2px; }

/* Signatures */
.sr-signs { display: flex; gap: 8mm; flex-shrink: 0; padding: 0 3mm; }
.sr-sign {
  position: relative;
  flex: 1;
  min-width: 0;
  height: 17mm;
  display: flex;
  align-items: center;
  justify-content: center;
  border-bottom: 0.4mm dotted var(--navy);
  color: rgba(23,40,92,.15);
  font-size: 9.5pt;
  font-weight: 700;
}

.sr-sign-image,
.sr-signature-box {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}
.sr-sign-image { max-width: 85%; max-height: 16mm; margin: auto; object-fit: contain; }

.sr-signature-box span {
  font-family: 'SignatureFont', cursive;
  font-weight: 100;
  color: #c20000;
  line-height: 1;
  white-space: nowrap;
  transform: rotate(-6deg);
}
.sr-signature-box .teacher-signature { font-size: 16mm; }
.sr-signature-box .principal-signature { font-size: 55px; letter-spacing: .5px; }

@media screen {
  .student-result { margin: 0 auto 6mm; }
}

@media print {
  html, body { margin: 0; padding: 0; }

  .classic-front,
  .student-result { width: 210mm; height: 297mm; margin: 0; }
}
`;

const LEFT_ICONS = [
  BookIcon,
  ComputerIcon,
  ColorPlateIcon,
  DnaIcon,
];

const RIGHT_ICONS = [
  EquationIcon,
  GlobeIcon,
  MicroscopeIcon,
  GeometryIcon,
];

const RANK_IMAGES = {
  1: IstRankBadge,
  2: IIndRankBadge,
  3: IIIrdRankBadge,
};

const FALLBACK_PHOTO =
  "https://cdn.pixabay.com/photo/2016/04/22/04/57/graduation-1345143_1280.png";

const drive = (id) => `https://lh3.googleusercontent.com/d/${id}`;
const isGrand = (name) => name.includes("G. Total") || name.includes("Grand");
const hasValue = (v) => v !== null && v !== undefined && v !== "";

function headerClass(name) {
  if (isGrand(name)) return "grand-total-header";
  if (name.includes("Total") || name.includes("Grades")) return "term-total-header";
  return undefined;
}

function MarkCell({ name, mark }) {
  if (isGrand(name)) return <td className="grand-total-cell">{mark}</td>;
  if (name.includes("Total")) return <td className="term-total-cell">{mark}</td>;
  return <td>{hasValue(mark) ? mark : "-"}</td>;
}

function ScoreSeal({ percentage, total, max }) {
  const value = parseFloat(percentage);
  const valid = value > 0;
  const ring = 2 * Math.PI * 39;

  return (
    <svg className="sr-seal" viewBox="0 0 100 100">
      <circle cx="50" cy="50" r="46" fill="#fffaf0" stroke="#c5972f" strokeWidth="1.5" />
      <circle cx="50" cy="50" r="39" fill="none" stroke="#e4e7f1" strokeWidth="6" />
      {valid && (
        <circle
          cx="50"
          cy="50"
          r="39"
          fill="none"
          stroke="#17285c"
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={`${(Math.min(value, 100) / 100) * ring} ${ring}`}
          transform="rotate(-90 50 50)"
        />
      )}
      <g textAnchor="middle" fill="#17285c" fontFamily='Georgia, "Times New Roman", serif'>
        <text x="50" y="34" fontSize="9.5" fontWeight="700" fill="#c5972f">OVERALL</text>
        <text x="50" y="57" fontSize="19" fontWeight="700">{valid ? `${percentage}%` : "-"}</text>
        {hasValue(total) && (
          <text x="50" y="71" fontSize="9" fontWeight="600" fill="#5b627c">
            {total} / {max}
          </text>
        )}
      </g>
    </svg>
  );
}

function Icons({ files }) {
  return (
    <div className="sr-icons">
      {files.map((icon) => (
        <img key={icon} className="decorative-icon" src={icon} />
      ))}
    </div>
  );
}

function Award({ caption, rankText, children }) {
  return (
    <div className="sr-award">
      <div className={rankText ? "sr-value sr-rank" : "sr-value"}>{children}</div>
      <div className="sr-caption">{caption}</div>
    </div>
  );
}

function Signature({ label, signId, name, variant }) {
  return (
    <div className="sr-sign">
      {label}
      {signId ? (
        <img className="sr-sign-image" src={drive(signId)} alt={label} />
      ) : (
        <div className="sr-signature-box">
          <span className={`${variant}-signature`}>{name}</span>
        </div>
      )}
    </div>
  );
}

function StudentResult({ data, shared }) {
  const { student, summary } = data;
  const marksheet = data.marksheet || {};
  const exam_columns = Array.isArray(marksheet.exam_columns) ? marksheet.exam_columns : [];
  const subjects = Array.isArray(marksheet.subject_order)
    ? marksheet.subject_order.map((name) => ({ name }))
    : [];
  const { logo, school_heading_image, sesion_year } = shared;
  const dense = subjects.length > 10 || exam_columns.length > 8;
  const rank = Number(summary.rank);
  const showRank = rank > 0;
  const grand = exam_columns.find((exam) => isGrand(exam.name));

  const pairs = [
    [["Class:", student.CLASS], ["Roll no:", student.ROLL]],
    [["Gender:", student.GENDER], ["DOB:", student.DOB]],
    [["Father:", student.FATHERS_NAME], ["Mother:", student.MOTHERS_NAME]],
    [["PEN:", student.PEN], ["Phone:", student.PHONE]],
  ];

  return (
    <div className={dense ? "student-result sr-dense" : "student-result"}>
      <header className="sr-header">
        <img className="sr-logo" src={logo} alt="School Logo" />
        <img className="sr-heading" src={school_heading_image} alt="School Heading" />
        <img className="sr-logo" src={logo} alt="School Logo" />
      </header>

      <div className="sr-ribbon">
        <Icons files={LEFT_ICONS} />
        <div className="sr-title">
          PROGRESS REPORT <span>{sesion_year}</span>
        </div>
        <Icons files={RIGHT_ICONS} />
      </div>

      <section className="sr-profile">
        <img
          className="student-image"
          src={student.IMAGE ? `${drive(student.IMAGE)}=s600` : FALLBACK_PHOTO}
        />
        <table className="sr-info">
          <colgroup>
            <col style={{ width: "17mm" }} />
            <col />
            <col style={{ width: "17mm" }} />
            <col />
          </colgroup>
          <tbody>
            <tr>
              <td className="sr-label">Name:</td>
              <td className="sr-name" colSpan={3}>{student.STUDENTS_NAME}</td>
            </tr>
            {pairs.map(([[labelA, valueA], [labelB, valueB]]) => (
              <tr key={labelA}>
                <td className="sr-label">{labelA}</td>
                <td>{valueA}</td>
                <td className="sr-label">{labelB}</td>
                <td>{valueB}</td>
              </tr>
            ))}
            <tr>
              <td className="sr-label">Address:</td>
              <td colSpan={3}>{student.ADDRESS}</td>
            </tr>
          </tbody>
        </table>
        <div className="sr-qr">
          <div
            className="sr-qr-code"
            dangerouslySetInnerHTML={{
              __html: createStudentQRCode(student.encrypted_student_id, "24mm", "24mm"),
            }}
          />
          <div className="sr-caption">STUDENT ID</div>
        </div>
      </section>

      <section className="sr-marks">
        <img className="center-logo" src={logo} alt="School Logo" />
        <table className="sr-table">
          <thead>
            <tr>
              <th style={{ width: "20%" }}>Subjects</th>
              {exam_columns.map((exam) => (
                <th key={exam.name} className={headerClass(exam.name)}>
                  {exam.name}
                  {hasValue(exam.weightage) && (
                    <div className="exam-base-text">Out of {exam.weightage}</div>
                  )}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {subjects.map((subject) => (
              <tr key={subject.name} className="subject-row">
                <th>{subject.name}</th>
                {exam_columns.map((exam) => (
                  <MarkCell key={exam.name} name={exam.name} mark={exam.subject_marks[subject.name]} />
                ))}
              </tr>
            ))}
          </tbody>

          {/* A separate tbody keeps .total-row:first-of-type matching the G.Total row */}
          <tbody>
            <tr className="total-row">
              <th>G.Total</th>
              {exam_columns.map((exam) => (
                <td key={exam.name}>
                  {exam.exam_total}
                  {isGrand(exam.name) && (
                    <>
                      {" "}
                      <span className="sr-max">/ {summary.grand_max_total}</span>
                    </>
                  )}
                </td>
              ))}
            </tr>
            <tr className="total-row sr-percent">
              <th>%age</th>
              {exam_columns.map((exam) => (
                <td key={exam.name}>
                  {exam.percentage && exam.percentage !== "0.0" ? exam.percentage : "-"}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </section>

      <section className="sr-awards" style={{ gridTemplateColumns: `repeat(${showRank ? 5 : 4}, 1fr)` }}>
        {showRank && (
          <Award caption="RANK" rankText={rank > 3}>
            {rank <= 3 ? (
              <img src={`${RANK_IMAGES[rank]}`} />
            ) : (
              <>{summary.rank}<sup>th</sup></>
            )}
          </Award>
        )}
        <Award caption="ATTENDANCE">
          {student.Attendance}
          <span className="sr-days">/{student.working_days ?? "NA"}</span>
        </Award>
        <Award caption="REMARK">Very Good</Award>
        <div className="sr-award">
          <ScoreSeal percentage={grand?.percentage} total={grand?.exam_total} max={summary.grand_max_total} />
        </div>
        <Award caption="RESULT">
          <img src={PassedStamp} />
        </Award>
      </section>
      <footer className="sr-signs">
        <div className="sr-sign">Parent's Sign</div>
        <Signature
          label="Teacher's Sign"
          signId={shared.teacher_sign}
          name={shared.teacher_name}
          variant="teacher"
        />
        <Signature
          label="Principal's Sign"
          signId={shared.principle_sign}
          name={shared.principal_name}
          variant="principal"
        />
      </footer>
    </div>
  );
}

// Prop names match the Jinja variables. `logo` replaces session['logo'],
export default function PremiumMarksheet({ students, ...rest }) {

  return (
    <>
      {/* Must stay before the pages so .student-result:last-child still matches */}
      <style>{styles}</style>
      {students.map((data, i) => (
        <StudentResult key={i} data={data} shared={{ ...rest }} />
      ))}
    </>
  );
}