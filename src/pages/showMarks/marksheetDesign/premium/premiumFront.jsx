const styles = `
@page { size: A4 portrait; margin: 0; }

* {
  box-sizing: border-box;
  -webkit-print-color-adjust: exact;
  print-color-adjust: exact;
}

html, body { width: 210mm; height: 297mm; margin: 0; padding: 0; }

.classic-front {
  --navy: #17285c;
  --gold: #c5972f;
  --coral: #d9534a;
  --teal: #13857b;
  --violet: #6b4fa3;
  --cream: #fffaf0;
  --ink: #25293a;
  position: relative;
  width: 210mm;
  height: 297mm;
  overflow: hidden;
  background: #fff;
  color: var(--ink);
  font-family: "Segoe UI", Tahoma, Geneva, Verdana, sans-serif;
  padding: 10mm;
}

/* Double certificate border */
.classic-front::before,
.classic-front::after { content: ""; position: absolute; pointer-events: none; }
.classic-front::before { inset: 5mm; border: 1.6mm solid var(--navy); }
.classic-front::after { inset: 7.6mm; border: 0.4mm solid var(--gold); }

.classic-front-frame {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  height: 100%;
}

/* Sunrise header */
.classic-front-hero {
  padding: 3.5mm 6mm 5mm;
  border-bottom: 1.4mm solid var(--gold);
  border-radius: 0 0 16mm 16mm;
  background: radial-gradient(circle at 50% 100%,
    #48609f 0, #48609f 17mm,
    #35498a 17.2mm, #35498a 31mm,
    #24386f 31.2mm, #24386f 47mm,
    #17285c 47.2mm);
  color: #fff;
  text-align: center;
}

.classic-front-kicker {
  display: flex;
  justify-content: space-between;
  gap: 5mm;
  color: #ffe3a0;
  font-size: 9pt;
  font-weight: 700;
  letter-spacing: 1px;
}

.classic-front-logo {
  display: block;
  width: 24mm;
  height: 24mm;
  margin: 2.5mm auto 0;
  padding: 2mm;
  border: 1mm solid var(--gold);
  border-radius: 50%;
  background: #fff;
  object-fit: contain;
}

.classic-front-school-name {
  margin: 2.5mm 0 0;
  font-family: Georgia, "Times New Roman", serif;
  font-size: 27pt;
  line-height: 1.12;
  text-transform: uppercase;
  overflow-wrap: anywhere;
}

.classic-front-school-caption {
  margin: 1.5mm 0 0;
  color: #ffe3a0;
  font-family: Georgia, "Times New Roman", serif;
  font-size: 11.5pt;
  font-style: italic;
}

/* Title */
.classic-front-title { text-align: center; }

.classic-front-title h2 {
  display: flex;
  align-items: center;
  gap: 5mm;
  margin: 0;
  color: var(--navy);
  font-family: Georgia, "Times New Roman", serif;
  font-size: 29pt;
  line-height: 1.1;
  letter-spacing: 2.5px;
  white-space: nowrap;
}

.classic-front-title h2::before,
.classic-front-title h2::after {
  content: "★";
  flex: 1;
  color: var(--gold);
  font-size: 17pt;
}
.classic-front-title h2::before { text-align: right; }
.classic-front-title h2::after { text-align: left; }

.classic-front-title p {
  margin: 1mm 0 0;
  color: var(--coral);
  font-size: 10pt;
  font-weight: 700;
  letter-spacing: 1.6px;
}

/* School details */
.classic-front-details {
  display: grid;
  grid-template-columns: 1.35fr 1fr;
  border: 0.4mm solid var(--gold);
  border-radius: 4mm;
  background: var(--cream);
  padding: 1mm 4mm;
}

.classic-front-detail { min-width: 0; padding: 2mm 3mm; }
.classic-front-detail:nth-child(-n+2) { border-bottom: 0.3mm dashed #d9c48d; }

.classic-front-detail-label {
  display: block;
  color: var(--coral);
  font-size: 8.5pt;
  font-weight: 800;
  letter-spacing: 0.8px;
  text-transform: uppercase;
}

.classic-front-detail-value {
  margin-top: 0.6mm;
  font-size: 11.5pt;
  font-weight: 600;
  line-height: 1.3;
  overflow-wrap: anywhere;
}

/* Pillars */
.classic-front-pillars {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 4mm;
  padding-top: 4mm;
}

.classic-front-pillar {
  --accent: var(--coral);
  position: relative;
  padding: 6.5mm 3mm 3mm;
  border: 0.5mm solid var(--accent);
  border-radius: 12mm 12mm 3mm 3mm;
  text-align: center;
}
.classic-front-pillar:nth-child(2) { --accent: var(--teal); }
.classic-front-pillar:nth-child(3) { --accent: var(--violet); }

.classic-front-pillar-number {
  position: absolute;
  top: -5mm;
  left: 50%;
  width: 10mm;
  height: 10mm;
  margin-left: -5mm;
  border: 0.7mm solid #fff;
  border-radius: 50%;
  background: var(--accent);
  color: #fff;
  font-family: Georgia, "Times New Roman", serif;
  font-size: 10pt;
  font-weight: 700;
  line-height: 8.6mm;
}

.classic-front-pillar h3 { margin: 0 0 1.2mm; color: var(--accent); font-size: 11pt; }
.classic-front-pillar p { margin: 0; font-size: 9.5pt; line-height: 1.38; }

/* Grading */
.classic-front-section-title {
  margin: 0 0 2mm;
  color: var(--navy);
  font-family: Georgia, "Times New Roman", serif;
  font-size: 15pt;
  text-align: center;
}

.classic-front-grade-table {
  width: 100%;
  border-collapse: collapse;
  table-layout: fixed;
  font-size: 10pt;
}

.classic-front-grade-table th,
.classic-front-grade-table td {
  padding: 1.2mm 3mm;
  border-bottom: 0.3mm solid #d8dbe6;
  text-align: left;
  vertical-align: middle;
}

.classic-front-grade-table th {
  background: var(--navy);
  color: #fff;
  font-size: 9pt;
  padding-top: 2mm;
  padding-bottom: 2mm;
}

.classic-front-grade-table tbody tr:nth-child(even) { background: #f4f5fa; }
.classic-front-grade-table tr > :nth-child(1) { width: 20%; text-align: center; font-weight: 700; }
.classic-front-grade-table tr > :nth-child(2) { width: 12%; text-align: center; }
.classic-front-grade-table tr > :nth-child(3) { width: 24%; }
.classic-front-grade-table tr > :nth-child(4) { width: 44%; }

.classic-front-grade span {
  display: inline-block;
  width: 6.8mm;
  height: 6.8mm;
  border-radius: 50%;
  background: var(--badge);
  color: #fff;
  font-weight: 800;
  line-height: 6.8mm;
}

.classic-front-note {
  margin: 1.5mm 0 0;
  color: #555a6b;
  font-size: 8.8pt;
  font-style: italic;
  text-align: center;
}

/* Quote and footer */
.classic-front-quote {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4mm;
  padding: 2.5mm 6mm;
  border-top: 0.4mm solid var(--gold);
  border-bottom: 0.4mm solid var(--gold);
  background: var(--cream);
}

.classic-front-quote-mark {
  color: var(--gold);
  font-family: Georgia, "Times New Roman", serif;
  font-size: 36pt;
  line-height: 1;
}

.classic-front-quote p {
  margin: 0;
  color: var(--navy);
  font-family: Georgia, "Times New Roman", serif;
  font-size: 12.5pt;
  font-style: italic;
  line-height: 1.35;
  text-align: center;
}

.classic-front-footer {
  padding: 2.8mm 3mm;
  border-radius: 6mm;
  background: var(--navy);
  color: #fff;
  font-size: 8.8pt;
  font-weight: 700;
  letter-spacing: 0.7px;
  text-align: center;
  text-transform: uppercase;
}

@media print {
  .classic-front {
    margin: 0;
    page-break-after: auto;
    break-after: auto;
    page-break-inside: avoid;
    break-inside: avoid;
  }
}
`;

const PILLARS = [
  ["01", "Learn with Curiosity", "Build strong foundations, ask thoughtful questions and discover the joy of learning."],
  ["02", "Grow with Character", "Practice kindness, responsibility and respect in the classroom and beyond."],
  ["03", "Reach Your Potential", "Celebrate progress, develop confidence and make the most of every opportunity."],
];

// [marks range, grade, badge colour, achievement, learning support]
const GRADES = [
  ["80–100%", "A", "#13857b", "Excellent", "Enrichment and advanced activities"],
  ["60 to <80%", "B", "#2f63b5", "Very Good", "Regular practice and independent learning"],
  ["45 to <60%", "C", "#6b4fa3", "Good", "Reinforce concepts through practice"],
  ["33 to <45%", "D", "#a8741a", "Satisfactory", "Guided revision of core concepts"],
  ["Below 33%", "E", "#c0453d", "Needs Improvement", "Focused support with teacher guidance"],
];

function Detail({ label, children }) {
  return (
    <div className="classic-front-detail">
      <span className="classic-front-detail-label">{label}</span>
      <div className="classic-front-detail-value">{children}</div>
    </div>
  );
}

// Prop names match the Jinja variables
export default function PremiumMarksheetFrontPage({
  sesion_year,
  school_logo,
  school_name,
  school_address,
  school_phone,
  school_udise,
  school_legacy,
}) {
  return (
    <>
      <style>{styles}</style>

      <section className="classic-front">
        <div className="classic-front-frame">
          <header className="classic-front-hero">
            <div className="classic-front-kicker">
              <span>ACADEMIC SESSION {sesion_year}</span>
              <span>STUDENT PROGRESS REPORT</span>
            </div>

            {school_logo && (
              <img className="classic-front-logo" src={school_logo} alt="School logo" />
            )}

            <h1 className="classic-front-school-name">{school_name || "Our School"}</h1>
            <p className="classic-front-school-caption">Learning with purpose · Growing with values</p>
          </header>

          <div className="classic-front-title">
            <h2>PROGRESS REPORT</h2>
            <p>A RECORD OF LEARNING, EFFORT AND GROWTH</p>
          </div>

          <div className="classic-front-details">
            <Detail label="School address">{school_address || "Address not provided"}</Detail>
            <Detail label="Phone">{school_phone || "Not provided"}</Detail>
            <Detail label="UDISE code">{school_udise || "Not provided"}</Detail>
            <Detail label="School legacy">
              {school_legacy
                ? `Serving learners since ${school_legacy}`
                : "Legacy information not provided"}
            </Detail>
          </div>

          <div className="classic-front-pillars">
            {PILLARS.map(([number, title, text]) => (
              <div className="classic-front-pillar" key={number}>
                <span className="classic-front-pillar-number">{number}</span>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            ))}
          </div>

          <section className="classic-front-grading">
            <h2 className="classic-front-section-title">Grading System</h2>

            <table className="classic-front-grade-table">
              <thead>
                <tr>
                  <th>Marks Range</th>
                  <th>Grade</th>
                  <th>Achievement</th>
                  <th>Learning Support</th>
                </tr>
              </thead>
              <tbody>
                {GRADES.map(([range, grade, badge, achievement, support]) => (
                  <tr key={grade}>
                    <td>{range}</td>
                    <td className="classic-front-grade" style={{ "--badge": badge }}>
                      <span>{grade}</span>
                    </td>
                    <td>{achievement}</td>
                    <td>{support}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <p className="classic-front-note">
              For foundational-stage learners, interpret these bands alongside teacher observations and developmental progress.
            </p>
          </section>

          <aside className="classic-front-quote">
            <span className="classic-front-quote-mark">“</span>
            <p>Learning opens doors; character gives us the courage to walk through them.</p>
          </aside>

          <footer className="classic-front-footer">
            Every learner matters · Every effort counts · Every day is a new beginning
          </footer>
        </div>
      </section>
    </>
  );
}