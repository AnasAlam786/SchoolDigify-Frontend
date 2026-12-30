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
*, *::before, *::after {
  box-sizing: border-box;
  print-color-adjust: exact;
  -webkit-print-color-adjust: exact;
}

@media print {
  @page { size: A4 portrait; margin: 0; }
  html, body { padding: 0; margin: 0; }
  .classic-front,
  .student-result { width: 210mm; height: 297mm; margin: 0; }
  .student-result:last-child { page-break-after: auto; break-after: auto; }
}

@font-face { font-family: 'SignatureFont'; src: url("${BastligaOne}") format('truetype'); }

body { margin: 0; padding: 0; color: #222; font-family: "Segoe UI", Tahoma, Geneva, Verdana, sans-serif; }

.student-result {
  --navy: #1f2a5c;
  --gold: #c49a3a;
  --red: #c1272d;
  --green: #177a45;
  --cream: #fdf6e3;
  --line: #cdd0dd;
  width: 210mm;
  height: 297mm;
  background: #fff;
  position: relative;
  overflow: hidden;
  isolation: isolate;
  padding: 7.5mm;
}

/* Frame and corner jewels */
.student-result::before,
.student-result::after { content: ""; position: absolute; pointer-events: none; }
.student-result::before { inset: 4mm; border: 1.1mm solid var(--navy); }
.student-result::after { inset: 5.8mm; border: 0.35mm solid var(--gold); }
.corner { position: absolute; width: 4.2mm; height: 4.2mm; background: var(--gold); border: 0.6mm solid #fff; transform: rotate(45deg); z-index: 2; }
.corner.tl { top: 2.45mm; left: 2.45mm; }
.corner.tr { top: 2.45mm; right: 2.45mm; }
.corner.bl { bottom: 2.45mm; left: 2.45mm; }
.corner.br { bottom: 2.45mm; right: 2.45mm; }

.decorative-icon { position: absolute; width: 80px; height: 80px; z-index: 0; opacity: 0.22; }

.result-container {
  display: grid;
  grid-template-rows: 13% 20% minmax(0, 1fr) 10% 7%;
  row-gap: 2mm;
  width: 100%;
  height: 100%;
}

/* Header */
.header {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  text-align: center;
  border-bottom: 0.5mm solid var(--gold);
}

.header::after { content: "◆"; position: absolute; left: 50%; bottom: -1.8mm; transform: translateX(-50%); color: var(--gold); font-size: 8pt; line-height: 3mm; }
.logo-img { width: 26mm; height: 26mm; object-fit: contain; }
.heading-img { display: block; width: 134mm; height: 26.8mm; }

.report-title {
  display: inline-block;
  margin-top: 0.5mm;
  padding: 0.6mm 6mm;
  border-radius: 4mm;
  background: var(--navy);
  color: #fff;
  font-size: 12.5pt;
  font-weight: 700;
  line-height: 1.35;
  letter-spacing: 3px;
  text-transform: uppercase;
}

.report-title span { color: #ffdc85; font-weight: 800; letter-spacing: 2px; }
.report-title::before,
.report-title::after { content: "✦"; color: #ffdc85; margin: 0 2mm; }

/* Student details */
.detail-block { display: flex; flex-direction: column; justify-content: center; padding: 0 4mm; font-size: 12.5pt; }
.detail-top { display: flex; align-items: center; justify-content: space-between; gap: 5mm; }
.detail-block table { width: 100%; border-collapse: collapse; }
.detail-block td { padding: 1.2mm 1.5mm; border-bottom: 0.3mm dotted #b4b9cc; overflow-wrap: anywhere; }
.detail-block td strong { color: var(--navy); white-space: nowrap; overflow-wrap: normal; }
.detail-block .student-name { color: var(--navy); font-size: 13.5pt; font-weight: 800; }

.student-image {
  width: 34mm;
  height: 34mm;
  flex-shrink: 0;
  margin-right: 1.5mm;
  padding: 1mm;
  object-fit: cover;
  object-position: top;
  background: #fff;
  border: 0.9mm solid var(--gold);
  border-radius: 30%;
  outline: 0.4mm solid var(--navy);
  outline-offset: 0.7mm;
}

/* Marks */
.main { position: relative; isolation: isolate; text-align: center; }

.center-logo {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 90%;
  max-height: 92%;
  object-fit: contain;
  opacity: 0.09;
  z-index: -1;
}

.marks-table { width: 100%; height: 100%; border-collapse: collapse; border: 0.6mm solid var(--navy); }
.light-border { border: 0.25mm solid var(--line); }
.red { color: var(--red); }

.marks-table thead th { padding: 1.5mm 1mm; background: var(--cream); border-bottom: 0.6mm solid var(--navy); font-size: 17px; line-height: 1.2; }
.marks-table thead th.subject-head { background: var(--navy); color: #fff; font-size: 23px; letter-spacing: 0.5px; }
.marks-table thead th.term-total-header { background: #e9ebf5; }
.marks-table thead th.grand-total-header { background: #f3dfa8; }
.exam-base-text { color: #4b4f63; font-size: 0.75rem; font-weight: 600; }

.subject-row th,
.subject-row td { padding: 0.8mm 1mm; font-size: 18px; }
.subject-row td { font-weight: 500; }
.subject-row:nth-child(even) { background: rgba(31, 42, 92, 0.045); }
.subject-row .term-total-cell { font-weight: 800; background: rgba(31, 42, 92, 0.06); }
.subject-row .grand-total-cell { font-weight: 800; font-size: 19px; background: rgba(196, 154, 58, 0.18); }

.total-row { background: rgba(193, 39, 45, 0.05); color: var(--red); }
.total-row th,
.total-row td { padding: 1mm; font-size: 19px; font-weight: 700; }
.total-row.grand-row > * { border-top: 0.6mm solid var(--navy); }
.total-row .max-total { font-size: 0.7em; opacity: 0.75; font-weight: 400; white-space: nowrap; }

/* Rank / attendance band */
.awards {
  display: grid;
  align-items: center;
  text-align: center;
  font-weight: 700;
  border-top: 0.35mm solid var(--gold);
  border-bottom: 0.35mm solid var(--gold);
  background: linear-gradient(90deg, #fff, var(--cream) 20%, var(--cream) 80%, #fff);
  overflow: hidden;
}

.awards > div { min-width: 0; padding: 0 1mm; }
.awards > div + div { border-left: 0.35mm dashed var(--gold); }
.award-value { display: flex; align-items: center; justify-content: center; height: 17mm; color: var(--green); font-size: 22px; font-weight: 800; white-space: nowrap; }
.award-value img { width: 60px; max-height: 17mm; object-fit: contain; }
.award-value.rank-text { color: #0083b0; font-size: 30px; }
.award-value sup { font-size: 0.5em; }
.award-value .days { color: #111; }
.award-label { color: var(--navy); font-size: 11px; letter-spacing: 1.2px; }
.score-seal { width: 22mm; height: 22mm; display: block; margin: auto; }

/* Signatures */
.bottom { display: flex; gap: 6mm; padding: 0 2mm; }

.XYcenter {
  position: relative;
  flex: 1;
  display: flex;
  justify-content: center;
  align-items: center;
  color: rgba(31, 42, 92, 0.15);
  font-size: 24px;
  font-weight: 700;
  border-bottom: 0.4mm dotted var(--navy);
}

.XYcenter img { position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); max-width: 80%; max-height: 90%; object-fit: contain; }
.signature-box { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; }
.signature-box span { font-family: 'SignatureFont', cursive; font-weight: 100; color: #c20000; white-space: nowrap; line-height: 1; transform: rotate(-12deg); }
.signature-box .teacher-signature { font-size: 16mm; }
.signature-box .principal-signature { font-size: 55px; letter-spacing: 0.5px; }
`

// [file, style] in the same order as the original template
const ICONS = [
  { icon: BookIcon, style: { top: "300px", right: "100px", transform: "rotate(45deg)" } },
  { icon: ComputerIcon, style: { top: "200px", right: "350px", transform: "rotate(15deg)" } },
  { icon: ColorPlateIcon, style: { top: "940px", right: "700px", transform: "rotate(45deg)" } },
  { icon: DnaIcon, style: { top: "930px", right: "20px", width: "50px", transform: "rotate(45deg)" } },
  { icon: EquationIcon, style: { top: "140px", right: "630px", width: "90px", height: "40px", transform: "rotate(20deg)" } },
  { icon: GlobeIcon, style: { top: "1000px", right: "300px", width: "70px" } },
  { icon: MicroscopeIcon, style: { top: "250px", right: "650px", width: "50px", transform: "rotate(24deg)" } },
  { icon: GeometryIcon, style: { top: "150px", right: "10px", transform: "rotate(-10deg)" } },
]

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
  if (isGrand(name)) return "red light-border grand-total-header";
  if (name.includes("Total") || name.includes("Grades"))
    return "red light-border term-total-header";
  return "red light-border";
}

function MarkCell({ name, mark }) {
  if (isGrand(name)) return <td className="light-border grand-total-cell">{mark}</td>;
  if (name.includes("Total")) return <td className="light-border term-total-cell">{mark}</td>;
  return <td className="light-border">{hasValue(mark) ? mark : "-"}</td>;
}

function ScoreSeal({ percentage, total, max }) {
  const value = parseFloat(percentage);
  const valid = value > 0;
  const ring = 2 * Math.PI * 38;

  return (
    <svg className="score-seal" viewBox="0 0 100 100">
      <circle cx="50" cy="50" r="47" fill="#fdf6e3" stroke="#1f2a5c" strokeWidth="1.6" />
      <circle cx="50" cy="50" r="43.5" fill="none" stroke="#c49a3a" strokeWidth="0.9" />
      <circle cx="50" cy="50" r="38" fill="none" stroke="#e4e7f1" strokeWidth="5.5" />
      {valid && (
        <circle
          cx="50"
          cy="50"
          r="38"
          fill="none"
          stroke="#1f2a5c"
          strokeWidth="5.5"
          strokeLinecap="round"
          strokeDasharray={`${(Math.min(value, 100) / 100) * ring} ${ring}`}
          transform="rotate(-90 50 50)"
        />
      )}
      <g textAnchor="middle" fill="#1f2a5c" fontFamily='"Segoe UI", Tahoma, Geneva, Verdana, sans-serif'>
        <text x="50" y="34" fontSize="8.5" fontWeight="700" letterSpacing="0.8" fill="#c49a3a">OVERALL</text>
        <text x="50" y="56.5" fontSize="18.5" fontWeight="800">{valid ? `${percentage}%` : "-"}</text>
        {hasValue(total) && (
          <text x="50" y="70" fontSize="8.8" fontWeight="600" fill="#4b4f63">
            {total} / {max}
          </text>
        )}
      </g>
    </svg>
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
  const rank = Number(summary.rank);
  const showRank = rank <= 10;
  const grand = exam_columns.find((exam) => isGrand(exam.name));

  const details = [
    [["Class:", student.CLASS], ["Roll no:", student.ROLL]],
    [["Name:", student.STUDENTS_NAME, "student-name"], ["PEN:", student.PEN]],
    [["Gender:", student.GENDER], ["DOB:", student.DOB]],
    [["Father:", student.FATHERS_NAME], ["Mother:", student.MOTHERS_NAME]],
    [["Phone:", student.PHONE]],
  ];

  return (
    <div className="student-result">
      <i className="corner tl" />
      <i className="corner tr" />
      <i className="corner bl" />
      <i className="corner br" />

      {ICONS.map(({ icon, style }) => (
        <img key={icon} className="decorative-icon" src={icon} style={style} />
      ))}

      <div className="result-container">
        <div className="header">
          <img className="logo-img" src={logo} />
          <div>
            <img className="heading-img" src={school_heading_image} />
            <div className="report-title">
              PROGRESS REPORT <span>{sesion_year}</span>
            </div>
          </div>
          <div
            className="qr-code"
            dangerouslySetInnerHTML={{
              __html: createStudentQRCode(student.encrypted_student_id, "28mm", "28mm"),
            }}
          />
        </div>

        <div className="detail-block">
          <div className="detail-top">
            <table>
              <tbody>
                {details.map((row) => (
                  <tr key={row[0][0]}>
                    {row.map(([label, value, className]) => [
                      <td key={label}><strong>{label}</strong></td>,
                      <td key={`${label}v`} className={className}>{value}</td>,
                    ])}
                    {row.length === 1 && <td colSpan={2} />}
                  </tr>
                ))}
              </tbody>
            </table>
            <img
              className="student-image"
              src={student.IMAGE ? `${drive(student.IMAGE)}=s600` : FALLBACK_PHOTO}
            />
          </div>

          <table>
            <tbody>
              <tr>
                <td style={{ width: "15%", verticalAlign: "top" }}><strong>Address:</strong></td>
                <td style={{ verticalAlign: "top" }}>{student.ADDRESS}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="main">
          <img className="center-logo" src={logo} alt="School Logo" />
          <table className="marks-table">
            <thead>
              <tr>
                <th className="light-border subject-head">Subjects</th>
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
                  <th className="light-border">{subject.name}</th>
                  {exam_columns.map((exam) => (
                    <MarkCell key={exam.name} name={exam.name} mark={exam.subject_marks[subject.name]} />
                  ))}
                </tr>
              ))}

              <tr className="total-row grand-row">
                <th className="light-border">G.Total</th>
                {exam_columns.map((exam) => (
                  <td key={exam.name} className="light-border">
                    {exam.exam_total}
                    {isGrand(exam.name) && (
                      <>
                        {" "}
                        <span className="max-total">/ {summary.grand_max_total}</span>
                      </>
                    )}
                  </td>
                ))}
              </tr>

              <tr className="total-row">
                <th className="light-border">%age</th>
                {exam_columns.map((exam) => (
                  <td key={exam.name} className="light-border">
                    {exam.percentage && exam.percentage !== "0.0" ? exam.percentage : "-"}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>

        <div className="awards" style={{ gridTemplateColumns: `repeat(${showRank ? 5 : 4}, 1fr)` }}>
          {showRank && (
            <div>
              {rank <= 3 ? (
                <div className="award-value">
                  <img src={`${RANK_IMAGES[rank]}`} />
                </div>
              ) : (
                <div className="award-value rank-text">
                  {summary.rank}<sup>th</sup>
                </div>
              )}
              <div className="award-label">RANK</div>
            </div>
          )}
          <div>
            <div className="award-value">
              {student.Attendance}
              <span className="days">/{student.working_days ?? "NA"}</span>
            </div>
            <div className="award-label">ATTENDANCE</div>
          </div>
          <div>
            <div className="award-value">Very Good</div>
            <div className="award-label">REMARK</div>
          </div>
          <div>
            <ScoreSeal percentage={grand?.percentage} total={grand?.exam_total} max={summary.grand_max_total} />
          </div>
          <div>
            <div className="award-value">
              <img src={PassedStamp} />
            </div>
            <div className="award-label">RESULT</div>
          </div>
        </div>

        <div className="bottom">
          <div className="XYcenter">Parent's Sign</div>

          <div className="XYcenter">
            Teacher's Sign
            {shared.teacher_sign ? (
              <img src={`https://lh3.googleusercontent.com/d/${shared.teacher_sign}`} alt="Teacher's signature" />
            ) : (
              <div className="signature-box">
                <span className="teacher-signature">{shared.teacher_name}</span>
              </div>
            )}
          </div>

          <div className="XYcenter">
            Principal's Sign
            {shared.principle_sign ? (
              <img src={`https://lh3.googleusercontent.com/d/${shared.principle_sign}`} alt="Principal's signature" />
            ) : (
              <div className="signature-box">
                <span className="principal-signature">{shared.principal_name}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}


export default function ClassicalMarksheet({ students, ...rest }) {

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