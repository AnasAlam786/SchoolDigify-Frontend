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


const styles = `@font-face { font-family: 'SignatureFont';
  src: url("${BastligaOne}") format('truetype'); }
@page { size: A4 landscape; margin: 0; }
* { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
body { margin: 0; padding: 0; font-family: "Segoe UI", Tahoma, Verdana, sans-serif; }
.student-result { --deep: #0f4c45; --sun: #f5b119; --red: #c94325; --mint: #e7f4ef;
  width: 297mm; height: 210mm; overflow: hidden; padding: 6mm; display: flex; gap: 6mm;
  background: #fff; color: #1d2b2a; break-after: page; page-break-after: always; }
.student-result:last-child { break-after: auto; page-break-after: auto; }

/* Profile panel */
.r-side { width: 70mm; flex-shrink: 0; display: flex; flex-direction: column; align-items: center;
  padding: 5mm 5mm 4mm; border-radius: 8mm; background: var(--deep); color: #fff; }
.student-image { width: 36mm; height: 36mm; flex-shrink: 0; border-radius: 50%; object-fit: cover; object-position: top;
  border: 1.2mm solid var(--sun); outline: .5mm solid #fff; outline-offset: 1mm; background: #fff; }
.r-name { margin: 4mm 0 2mm; text-align: center; font: 700 16pt/1.15 Georgia, serif; overflow-wrap: anywhere; }
.r-label { display: block; color: #ffd978; font-size: 8pt; font-weight: 700; }
.r-chips { display: flex; gap: 3mm; width: 100%; text-align: center; }
.r-chips div { flex: 1; padding: 1mm; border-radius: 3mm; background: var(--sun); color: #10332f; font-size: 13pt; font-weight: 800; }
.r-chips .r-label { color: #10332f; }
.r-facts { width: 100%; margin-top: 2mm; display: grid; grid-template-columns: 1fr 1fr; column-gap: 2mm; }
.r-facts div { min-width: 0; padding: 1.2mm 0; border-bottom: .25mm solid #3d7a71; font-size: 9.5pt; font-weight: 600; overflow-wrap: anywhere; }
.r-facts .r-wide { grid-column: 1 / -1; }
.r-icons { margin-top: auto; display: grid; grid-template-columns: repeat(4, 10mm); gap: 2mm; }
.decorative-icon { width: 10mm; height: 10mm; padding: 1.5mm; border-radius: 50%; object-fit: contain; background: #fff; }

/* Results panel */
.r-main { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 3mm; }
.r-head { display: flex; justify-content: space-between; align-items: center; }
.r-logo { width: 21mm; height: 21mm; object-fit: contain; }
.r-heading { width: 140mm; height: 28mm; }
.r-title { display: flex; align-items: center; gap: 4mm; color: var(--deep); font: 900 15pt "Arial Black", "Segoe UI", sans-serif; }
.r-title::after { content: ""; flex: 1; height: 1.8mm; border-radius: 1mm; background: var(--sun); }
.r-title span { color: var(--red); }
.r-marks { position: relative; flex: 1; min-height: 0; }
.center-logo { position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); height: 80%; max-width: 70%;
  object-fit: contain; opacity: .08; pointer-events: none; }
.r-table { position: relative; width: 100%; height: 100%; border-collapse: collapse; text-align: center; font-size: 12.5pt; }
.r-table th, .r-table td { padding: 1.1mm; border: .25mm solid #bfd5ce; }
.r-table thead th { background: rgba(15,76,69,.1); color: var(--deep); font-size: 10pt; line-height: 1.2; border-bottom: 1mm solid var(--deep); }
.r-table thead th.grand-total-header { background: var(--sun); color: #10332f; font-size: 11pt; }
.r-table thead th.term-total-header { background: rgba(15,76,69,.2); }
.exam-base-text { font-size: 7.8pt; font-weight: 400; }
.r-table tbody th { text-align: left; padding-left: 3mm; color: var(--deep); font-size: 11pt; }
.term-total-cell { font-weight: 800; background: rgba(15,76,69,.08); }
.grand-total-cell { font-weight: 800; font-size: 13.5pt; background: rgba(245,177,25,.2); }
.total-row { font-weight: 800; background: rgba(245,177,25,.16); color: var(--deep); }
.total-row.r-percent { background: var(--deep); color: #fff; }
.r-table .r-percent th { color: #fff; }
.r-max { font-size: .65em; font-weight: 400; white-space: nowrap; }
.r-dense .r-table { font-size: 9.5pt; }
.r-dense .r-table th, .r-dense .r-table td { padding: .4mm; }
.r-dense .r-table thead th, .r-dense .r-table tbody th { font-size: 8.5pt; }
.r-dense .grand-total-cell { font-size: 10pt; }

/* Awards and signatures */
.r-foot { display: flex; align-items: flex-end; gap: 5mm; height: 29mm; flex-shrink: 0; }
.r-awards { width: 108mm; flex-shrink: 0; display: grid; text-align: center; }
.r-medal { width: 22mm; height: 22mm; margin: 0 auto 1mm; display: flex; align-items: center; justify-content: center;
  border: .8mm solid var(--sun); border-radius: 50%; background: var(--mint); color: var(--deep);
  font-size: 12pt; font-weight: 800; line-height: 1.1; }
.r-medal img { width: 17mm; max-height: 17mm; object-fit: contain; }
.r-caption { font-size: 8pt; font-weight: 800; color: var(--deep); letter-spacing: 1px; }
.r-signs { flex: 1; min-width: 0; display: flex; gap: 4mm; text-align: center; }
.r-sign {
  position: relative;
  flex: 1;
  min-width: 0;
  height: 19mm;
  display: flex;
  align-items: center;
  justify-content: center;
  border-bottom: .4mm dotted var(--deep);
  color: rgba(15,76,69,.15);
  font-size: 8.5pt;
  font-weight: 700;
}
.r-sign-image,
.r-signature-box {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}
.r-sign-image { max-width: 90%; max-height: 17mm; margin: auto; object-fit: contain; }
.r-signature-box span {
  font-family: 'SignatureFont', cursive;
  font-weight: 100;
  color: #c20000;
  line-height: 1;
  white-space: nowrap;
  transform: rotate(-12deg);
}
.r-signature-box .teacher-signature { font-size: 15mm; }
.r-signature-box .principal-signature { font-size: 12mm; letter-spacing: .5px; }
@media screen { .student-result { margin: 0 auto 6mm; } }
@media print { .classic-front, .student-result { width: 297mm; height: 210mm; margin: 0; } }
`;

const ICONS = [
  BookIcon,
  ComputerIcon,
  ColorPlateIcon,
  DnaIcon,
  EquationIcon,
  GlobeIcon,
  MicroscopeIcon,
  GeometryIcon,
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
      <div className="r-medal">{children}</div>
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
  const { student, exam_columns, subjects, summary } = data;
  const { logo, school_heading_image, sesion_year } = shared;
  const dense = subjects.length > 9 || exam_columns.length > 10;
  const rank = Number(summary.rank);
  const showRank = rank <= 10;

  return (
    <div className={dense ? "student-result r-dense" : "student-result"}>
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
          <Fact wide label="PEN" value={student.PEN} />
          <Fact wide label="Phone" value={student.PHONE} />
          <Fact wide label="Address" value={student.ADDRESS} />
        </div>
        <div className="r-icons">
          {ICONS.map((icon) => (
            <img key={icon} className="decorative-icon" src={icon} />
          ))}
        </div>
      </aside>

      <main className="r-main">
        <header className="r-head">
          <img className="r-logo" src={logo} />
          <img className="r-heading" src={school_heading_image} />
          <img className="r-logo" src={logo} />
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
          <div className="r-awards" style={{ gridTemplateColumns: `repeat(${showRank ? 4 : 3}, 1fr)` }}>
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