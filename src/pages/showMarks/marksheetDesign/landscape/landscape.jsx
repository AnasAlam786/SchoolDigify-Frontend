import {
  BookIcon, ComputerIcon, ColorPlateIcon, DnaIcon, EquationIcon, GlobeIcon,
  MicroscopeIcon, GeometryIcon, IstRankBadge, IIndRankBadge, IIIrdRankBadge, PassedStamp,
} from '../../../../assets/iconsDirectory';

import BastligaOne from '../../../../assets/fonts/BastligaOne.ttf'
import { createStudentQRCode } from '../../../utils/studentQRCode'


const styles = `@font-face { font-family: 'SignatureFont';
  src: url("${BastligaOne}") format('truetype'); }
@page { size: A4 landscape; margin: 0; }
* { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
body { margin: 0; padding: 0; font-family: "Segoe UI", Tahoma, Verdana, sans-serif; }
.student-result { --ink: #14283f; --teal: #0f5c52; --gold: #b8861b; --red: #a8341c;
  --mint: #eef7f4; --cream: #fdf6e3; --line: #c5d6d2;
  position: relative; width: 297mm; height: 210mm; overflow: hidden; padding: 8mm; display: flex; gap: 5mm;
  background: #fff; color: var(--ink); break-after: page; page-break-after: always; }
.student-result:last-child { break-after: auto; page-break-after: auto; }

/* Certificate frame */
.student-result::before, .student-result::after { content: ""; position: absolute; pointer-events: none; }
.student-result::before { inset: 3.2mm; border: .6mm solid var(--gold); outline: .2mm solid rgba(184,134,27,.35); outline-offset: .6mm; }
.student-result::after { inset: 4.6mm; border: .25mm solid var(--teal); }
.r-corner { position: absolute; width: 10mm; height: 10mm; z-index: 1; pointer-events: none; }
.r-corner.tl { top: 2.6mm; left: 2.6mm; }
.r-corner.tr { top: 2.6mm; right: 2.6mm; transform: rotate(90deg); }
.r-corner.br { bottom: 2.6mm; right: 2.6mm; transform: rotate(180deg); }
.r-corner.bl { bottom: 2.6mm; left: 2.6mm; transform: rotate(270deg); }

/* Student details */
.r-side { width: 68mm; flex-shrink: 0; display: flex; flex-direction: column; align-items: center;
  padding: 5mm 4mm 3mm; background: var(--mint); border: .3mm solid var(--line); border-radius: 34mm 34mm 4mm 4mm; }
.student-image { width: 36mm; height: 36mm; flex-shrink: 0; border-radius: 50%; object-fit: cover; object-position: top;
  border: 1mm solid var(--gold); outline: .3mm solid var(--gold); outline-offset: 1mm; background: #fff; }
.r-name { margin: 3mm 0 2mm; text-align: center; font: 700 16pt/1.15 Georgia, serif; overflow-wrap: anywhere; }
.r-label { display: block; color: var(--teal); font-size: 7.5pt; font-weight: 700; }
.r-chips { display: flex; gap: 2mm; width: 100%; text-align: center; }
.r-chips div { flex: 1; padding: .8mm; border-radius: 2mm; background: #fff; border: .4mm solid var(--gold);
  font-size: 13pt; font-weight: 800; }
.r-facts { width: 100%; margin-top: 1.5mm; display: grid; grid-template-columns: 1fr 1fr; column-gap: 2mm; }
.r-facts div { min-width: 0; padding: 1mm 0; border-bottom: .25mm dashed var(--line); font-size: 9.5pt;
  font-weight: 600; overflow-wrap: anywhere; }
.r-facts .r-wide { grid-column: 1 / -1; }
.r-qr { margin-top: auto; text-align: center; }
.r-qr-box { display: inline-block; padding: 1.5mm; background: #fff; border: .4mm solid var(--gold);
  border-radius: 2mm; line-height: 0; }
.r-qr .r-label { margin-top: .5mm; }
.r-icons { margin-top: 2mm; display: flex; gap: 1mm; }
.decorative-icon { width: 6.6mm; height: 6.6mm; padding: .8mm; border-radius: 50%; object-fit: contain;
  background: #fff; border: .2mm solid var(--line); }

/* Header */
.r-main { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2.5mm; }
.r-head { display: flex; justify-content: space-between; align-items: center; height: 35mm; flex-shrink: 0; }
.r-logo { width: 23mm; height: 23mm; object-fit: contain; flex-shrink: 0; }
.r-heading { width: 140mm; height: 29mm; object-fit: contain; }
.r-title { display: flex; align-items: center; gap: 4mm; flex-shrink: 0; white-space: nowrap;
  font: 700 15pt Georgia, serif; letter-spacing: 1.2mm; color: var(--teal); }
.r-title::before, .r-title::after { content: ""; flex: 1; height: 1.6mm;
  border-top: .5mm solid var(--gold); border-bottom: .25mm solid var(--gold); }
.r-title span { color: var(--red); letter-spacing: .3mm; }

/* Marks table */
.r-marks { position: relative; flex: 1; min-height: 0; }
.center-logo { position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); height: 80%; max-width: 70%;
  object-fit: contain; opacity: .07; pointer-events: none; }
.r-table { position: relative; width: 100%; height: 100%; border-collapse: collapse; text-align: center;
  font-size: 12.5pt; border: .6mm solid var(--teal); }
.r-table th, .r-table td { padding: 1mm; border: .25mm solid var(--line); }
.r-table thead th { background: #dcefe9; font-size: 10pt; line-height: 1.2; border-bottom: .7mm solid var(--gold); }
.r-table thead th.term-total-header { background: #c6e3da; }
.r-table thead th.grand-total-header { background: #f8dc8f; font-size: 11pt; }
.exam-base-text { font-size: 7.8pt; font-weight: 400; }
.r-table tbody th { text-align: left; padding-left: 3mm; font-size: 11pt; border-left: 1.4mm solid var(--gold); }
.term-total-cell { font-weight: 800; background: rgba(15,92,82,.08); }
.grand-total-cell { font-weight: 800; font-size: 13.5pt; background: rgba(248,220,143,.35); }
.total-row { font-weight: 800; background: var(--cream); }
.r-table .total-row:not(.r-percent) > * { border-top: .7mm solid var(--gold); }
.total-row.r-percent { background: #dcefe9; color: var(--teal); }
.r-max { font-size: .65em; font-weight: 400; white-space: nowrap; }
.r-dense .r-table { font-size: 9.5pt; }
.r-dense .r-table th, .r-dense .r-table td { padding: .4mm; }
.r-dense .r-table thead th, .r-dense .r-table tbody th { font-size: 8.5pt; }
.r-dense .grand-total-cell { font-size: 10pt; }

/* Awards and signatures */
.r-foot { display: flex; align-items: flex-end; gap: 4mm; height: 29mm; flex-shrink: 0; }
.r-awards { display: grid; gap: 2mm; text-align: center; flex-shrink: 0; }
.r-medal { position: relative; width: 23mm; height: 23mm; margin: 0 auto 1.2mm; display: flex; align-items: center;
  justify-content: center; font-size: 10.5pt; font-weight: 800; line-height: 1.1; }
.r-medal-ring { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
.r-medal > :not(.r-medal-ring) { position: relative; z-index: 1; }
.r-medal img { width: 13mm; max-height: 13mm; object-fit: contain; }
.r-caption { font-size: 8pt; font-weight: 800; color: var(--teal); letter-spacing: 1px; }
.r-seal-wrap { display: flex; align-items: center; justify-content: center; flex-shrink: 0; padding-bottom: 1mm; }
.r-seal { width: 23mm; height: 23mm; flex-shrink: 0; }
.r-signs { flex: 1; min-width: 0; display: flex; gap: 3mm; text-align: center; }
.r-sign { position: relative; flex: 1; min-width: 0; height: 19mm; display: flex; align-items: center;
  justify-content: center; border-bottom: .4mm solid var(--teal); color: rgba(15,92,82,.22);
  font-size: 8.5pt; font-weight: 700; }
.r-sign-image, .r-signature-box { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; }
.r-sign-image { max-width: 90%; max-height: 17mm; margin: auto; object-fit: contain; }
.r-signature-box span { font-family: 'SignatureFont', cursive; font-weight: 100; color: #c20000; line-height: 1;
  white-space: nowrap; transform: rotate(-12deg); }
.r-signature-box .teacher-signature { font-size: 15mm; }
.r-signature-box .principal-signature { font-size: 12mm; letter-spacing: .5px; }
@media screen { .student-result { margin: 0 auto 6mm; } }
@media print { .classic-front, .student-result { width: 297mm; height: 210mm; margin: 0; } }
`;

const ICONS = [BookIcon, ComputerIcon, ColorPlateIcon, DnaIcon, EquationIcon, GlobeIcon, MicroscopeIcon, GeometryIcon]

const RANK_IMAGES = { 1: IstRankBadge, 2: IIndRankBadge, 3: IIIrdRankBadge };

const FALLBACK_PHOTO =
  "https://cdn.pixabay.com/photo/2016/04/22/04/57/graduation-1345143_1280.png";

const drive = (id) => `https://lh3.googleusercontent.com/d/${id}`;
const isGrand = (name) => name.includes("G. Total") || name.includes("Grand");
const hasValue = (v) => v !== null && v !== undefined && v !== "";

// Wavy rings like the security pattern on certificates. Vector, so it prints sharp.
const rosette = (radius, wave, petals, phase) =>
  Array.from({ length: 361 }, (_, i) => {
    const t = (i * Math.PI) / 180;
    const r = radius + wave * Math.sin(petals * t + phase);
    return `${i ? "L" : "M"}${(50 + r * Math.cos(t)).toFixed(2)} ${(50 + r * Math.sin(t)).toFixed(2)}`;
  }).join("") + "Z";

const ROSETTES = [0, 2.1, 4.2].map((phase) => rosette(45, 3.5, 24, phase));

function Seal({ percentage, total, max }) {
  const value = parseFloat(percentage);
  const valid = value > 0;
  const ring = 2 * Math.PI * 35;

  return (
    <svg className="r-seal" viewBox="0 0 100 100">
      {ROSETTES.map((d) => (
        <path key={d} d={d} fill="none" stroke="#b8861b" strokeWidth=".5" />
      ))}
      <circle cx="50" cy="50" r="39" fill="#fdf6e3" />
      <circle cx="50" cy="50" r="35" fill="none" stroke="#dcefe9" strokeWidth="5" />
      {valid && (
        <circle cx="50" cy="50" r="35" fill="none" stroke="#0f5c52" strokeWidth="5"
          strokeDasharray={`${(Math.min(value, 100) / 100) * ring} ${ring}`} transform="rotate(-90 50 50)" />
      )}
      <g textAnchor="middle" fill="#14283f" fontFamily="Georgia, serif">
        <text x="50" y="37" fontSize="8" fill="#0f5c52">Overall</text>
        <text x="50" y="56" fontSize="17" fontWeight="700">{valid ? `${percentage}%` : "-"}</text>
        {hasValue(total) && <text x="50" y="68" fontSize="8.5">{total} / {max}</text>}
      </g>
    </svg>
  );
}

function Corner({ position }) {
  return (
    <svg className={`r-corner ${position}`} viewBox="0 0 40 40">
      <path d="M2 22V2H22" fill="none" stroke="#b8861b" strokeWidth="2.2" />
      <path d="M6 16V6H16" fill="none" stroke="#0f5c52" strokeWidth="1.2" />
      <rect x="4.5" y="4.5" width="3" height="3" transform="rotate(45 6 6)" fill="#b8861b" />
    </svg>
  );
}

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

function Fact({ label, value, wide }) {
  return (
    <div className={wide ? "r-wide" : undefined}>
      <span className="r-label">{label}</span>
      {value}
    </div>
  );
}

function Medal({ caption, children }) {
  return (
    <div>
      <div className="r-medal">
        <svg className="r-medal-ring" viewBox="0 0 100 100">
          {ROSETTES.map((d) => (
            <path key={d} d={d} fill="none" stroke="#b8861b" strokeWidth=".5" />
          ))}
          <circle cx="50" cy="50" r="39" fill="#fdf6e3" stroke="#b8861b" strokeWidth="1" />
        </svg>
        <div>{children}</div>
      </div>
      <div className="r-caption">{caption}</div>
    </div>
  );
}

function Signature({ label, signId, name, variant }) {
  return (
    <div className="r-sign">
      {label}
      {signId ? (
        <img className="r-sign-image" src={drive(signId)} alt={label} />
      ) : (
        <div className="r-signature-box">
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
  const dense = subjects.length > 9 || exam_columns.length > 10;
  const rank = Number(summary.rank);
  const showRank = rank <= 10;
  const grand = exam_columns.find((exam) => isGrand(exam.name));

  return (
    <div className={dense ? "student-result r-dense" : "student-result"}>
      {["tl", "tr", "br", "bl"].map((p) => <Corner key={p} position={p} />)}

      <aside className="r-side">
        <img
          className="student-image"
          src={student.IMAGE ? `${drive(student.IMAGE)}=s600` : FALLBACK_PHOTO}
        />
        <div className="r-name">
          <span className="r-label">Name</span>
          {student.STUDENTS_NAME}
        </div>
        <div className="r-chips">
          <div><span className="r-label">Class</span>{student.CLASS}</div>
          <div><span className="r-label">Roll no</span>{student.ROLL}</div>
        </div>
        <div className="r-facts">
          <Fact label="Gender" value={student.GENDER} />
          <Fact label="DOB" value={student.DOB} />
          <Fact wide label="Father" value={student.FATHERS_NAME} />
          <Fact wide label="Mother" value={student.MOTHERS_NAME} />
          <Fact label="PEN" value={student.PEN} />
          <Fact label="Phone" value={student.PHONE} />
          <Fact wide label="Address" value={student.ADDRESS} />
        </div>
        <div className="r-qr">
          <div
            className="r-qr-box"
            dangerouslySetInnerHTML={{
              __html: createStudentQRCode(student.encrypted_student_id, "24mm", "24mm"),
            }}
          />
          <span className="r-label">Student QR code</span>
        </div>
        <div className="r-icons">
          {ICONS.map((icon) => (
            <img key={icon} className="decorative-icon" src={icon} />
          ))}
        </div>
      </aside>

      <main className="r-main">
        <header className="r-head">
          <img className="r-logo" src={logo} alt="School Logo" />
          <img className="r-heading" src={school_heading_image} alt="School Heading" />
          <img className="r-logo" src={logo} alt="School Logo" />
        </header>
        <div className="r-title">
          PROGRESS REPORT <span>{sesion_year}</span>
        </div>

        <section className="r-marks">
          <img className="center-logo" src={logo} alt="School Logo" />
          <table className="r-table">
            <thead>
              <tr>
                <th style={{ width: "19%" }}>Subjects</th>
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
                <tr key={subject.name}>
                  <th>{subject.name}</th>
                  {exam_columns.map((exam) => (
                    <MarkCell key={exam.name} name={exam.name} mark={exam.subject_marks[subject.name]} />
                  ))}
                </tr>
              ))}
              <tr className="total-row">
                <th>G.Total</th>
                {exam_columns.map((exam) => (
                  <td key={exam.name}>
                    {exam.exam_total}
                    {isGrand(exam.name) && (
                      <>
                        {" "}
                        <span className="r-max">/ {summary.grand_max_total}</span>
                      </>
                    )}
                  </td>
                ))}
              </tr>
              <tr className="total-row r-percent">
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

        <footer className="r-foot">
          <div className="r-awards" style={{ gridTemplateColumns: `repeat(${showRank ? 4 : 3}, auto)` }}>
            {showRank && (
              <Medal caption="RANK">
                {rank <= 3 ? (
                  <img src={`${RANK_IMAGES[rank]}`} />
                ) : (
                  <span>{summary.rank}<sup>th</sup></span>
                )}
              </Medal>
            )}
            <Medal caption="ATTENDANCE">
              {`${student.Attendance ?? ""}/${student.working_days ?? "NA"}`}
            </Medal>
            <Medal caption="REMARK">Very<br />Good</Medal>
            <Medal caption="RESULT">
              <img src={PassedStamp} />
            </Medal>
          </div>

          <div className="r-seal-wrap">
            <Seal percentage={grand?.percentage} total={grand?.exam_total} max={summary.grand_max_total} />
          </div>

          <div className="r-signs">
            <div className="r-sign">Parent's Sign</div>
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
          </div>
        </footer>
      </main>
    </div>
  );
}

// Prop names match the Jinja variables. `logo` replaces session['logo'],
// `static_url` replaces url_for('static', ...).
export default function LandscapeMarksheet({ students, ...rest }) {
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