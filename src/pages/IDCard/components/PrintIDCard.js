import leagueSpartanFont from "../../../assets/fonts/LeagueSpartanFont.ttf";
import { createStudentQRCode } from "../../utils/studentQRCode";

const imageBaseUrl = "https://lh3.googleusercontent.com/d/";

const safeText = (value) => {
    if (value === null || value === undefined) return "";
    return String(value).trim();
};

const firstName = (value) => safeText(value).split(/\s+/)[0] || "";

function applyCardData(cardNode, student, school) {
    const fields = [
        ["school-name", "school-name", school?.name || "School Name"],
        ["school-udise", "school-UDISE", `UDISE: ${school?.udise || ""}`],
        ["school-logo", "school-logo", school?.logo || ""],
        ["session-year", "session-year", student?.session_year || "2025-26"],
        ["student-image", "student-image", student?.image
            ? `${imageBaseUrl}${student.image}=s220`
            : "/static/no-student-boy-image.png"],
        ["student-name", "student-name", student?.student_name || "Student Name"],
        ["student-father", "student-father", `C/O ${student?.father_name || student?.student_father || "Father Name"}`],
        ["student-class-roll", "student-class-roll", student?.class_roll || "Class - Roll"],
        ["student-dob", "student-DOB", student?.dob || "DOB"],
        ["student-phone", "student-phone", student?.phone || "N/A"],
        ["student-address", "student-address", student?.address || "N/A"],
        ["teacher-sign", "teacher-sign", student?.teacher_sign
            ? `${imageBaseUrl}${student.teacher_sign}=s200`
            : ""],
        ["teacher-name", "teacher-name", firstName(student?.teacher_name)],
        ["principal-sign", "principal-sign", school?.principal_sign
            ? `${imageBaseUrl}${school.principal_sign}=s200`
            : ""],
        ["principal-name", "principal-name", firstName(school?.principal_name)],
        ["school-address", "school-address", school?.address || "School Address"],
        ["school-phone", "school-phone", school?.phone || "School Phone"],
    ];

    fields.forEach(([field, id, value]) => {
        const element = cardNode.querySelector(`[data-field="${field}"]`)
            || cardNode.querySelector(`[id="${id}" i]`);

        if (!element) return;

        if (element.tagName === "IMG") {
            element.src = value || "";
            element.alt = id;
            element.style.display = value ? "block" : "none";
            return;
        }

        element.textContent = safeText(value);
    });

    const qrContainer = cardNode.querySelector("#student-qr");
    const qrCodeContainer = cardNode.querySelector("#student-qr-code");
    if (qrContainer && qrCodeContainer) {
        const qrCode = createStudentQRCode(
            student?.qr_value,
            qrContainer.dataset.qrWidth || "21mm",
            qrContainer.dataset.qrHeight || "26mm"
        );
        qrCodeContainer.innerHTML = qrCode;
        qrContainer.style.display = qrCode ? "flex" : "none";
    }

    const teacherSign = cardNode.querySelector("#teacher-sign");
    const principalSign = cardNode.querySelector("#principal-sign");

    [[teacherSign, cardNode.querySelector("#teacher-name"), cardNode.querySelector("#teacher-sign-label")],
        [principalSign, cardNode.querySelector("#principal-name"), cardNode.querySelector("#principal-sign-label")]].forEach(([image, name, label]) => {
        if (!image || !name || !label) return;

        const showName = () => {
            image.style.display = "none";
            name.style.display = name.textContent.trim() ? "block" : "none";
            label.style.display = name.textContent.trim() ? "block" : "none";
        };

        image.addEventListener("error", showName, { once: true });
        if (image.getAttribute("src")) {
            image.style.display = "block";
            name.style.display = "none";
            label.style.display = "block";
        } else {
            showName();
        }
    });
}

function makePrintableCard(student, school, design) {
    const printDoc = document.implementation.createHTMLDocument("ID Card Print");
    const template = printDoc.createElement("template");
    template.innerHTML = design.html;

    const cardNode = template.content.firstElementChild?.cloneNode(true);
    if (!cardNode) {
        return null;
    }

    applyCardData(cardNode, student, school);
    return cardNode;
}

export function PrintIDCard(studentsData, schoolData, design) {
    if (!Array.isArray(studentsData) || studentsData.length === 0) {
        alert("No data available for printing.");
        return;
    }

    if (!design) {
        alert("No ID card design selected.");
        return;
    }

    const printWindow = window.open("", "_blank");

    if (!printWindow) {
        alert("Popup blocked.");
        return;
    }

    const doc = printWindow.document;
    doc.open();
    doc.write(`<!DOCTYPE html><html><head><meta charset="UTF-8" /><title>ID Cards</title>

        <style>
        ${design.css}

                /* ---------- PRINT LAYOUT ONLY ---------- */
                            @font-face {
                font-family: "League Spartan";
                src: url("${leagueSpartanFont}") format("truetype");
                font-weight: 400;
                font-style: normal;
                font-display: block;
            }
                
                .print-page {
                    display: grid; 

                    width: calc(297mm - 10mm);
                    height: calc(210mm - 10mm);
                    margin: 5mm;

                    grid-template-columns: repeat(5, max-content); 
                    grid-template-rows: repeat(2, max-content);

                    column-gap: 4mm; row-gap: 5mm; 
                    

                    justify-content:center;   /* horizontal center */
                    align-content:center;

                    box-sizing: border-box; 
                    page-break-after: always;
                }
                .print-page:last-child { page-break-after: auto; }
                .print-card {
                    display: block;

                    width: 54mm;
                    height: 85.6mm;

                    break-inside: avoid;
                    page-break-inside: avoid;
                }
                .print-card > * {
                    width: 54mm !important;
                    height: 85.6mm !important;
                    margin: 0 !important;
                }
                .id-card-container,
                .card {
                    break-after: auto !important;
                    page-break-after: auto !important;
                }
                @media print {
                    body { margin:0; padding:0; }
                    .print-card { position:relative; }
                }
                @page { size: A4 landscape; margin: 0mm;}
            </style>


            </head><body></body></html>`);

    const waitPrintScript = (`
            <script>
            (function() {
                function waitForImagesAndFonts() {
                    const imgs = Array.from(document.images);
                    const imgPromises = imgs.map(img => img.complete ? Promise.resolve() : new Promise(r => { img.addEventListener('load', r); img.addEventListener('error', r); }));
                    const fontsReady = (document.fonts && document.fonts.ready) ? document.fonts.ready : Promise.resolve();
                    return Promise.all([...imgPromises, fontsReady]);
                }

                function kickPrint() {
                    setTimeout(() => { try { window.focus(); window.print(); } catch(e) { console.error(e); } }, 200);
                }

                if (document.readyState === 'complete') {
                    waitForImagesAndFonts().then(kickPrint);
                } else {
                    window.addEventListener('load', () => waitForImagesAndFonts().then(kickPrint));
                }
            })();
            <\/script>
            `);


    doc.close();

    for (let index = 0; index < studentsData.length; index += 10) {
        const page = doc.createElement("div");
        page.className = "print-page";

        studentsData.slice(index, index + 10).forEach((student) => {
            const card = makePrintableCard(
                student, schoolData, design
            );
            if (!card) return;

            const cardWrap = doc.createElement("div");
            cardWrap.className = "print-card";
            cardWrap.appendChild(card);
            page.appendChild(cardWrap);
        });

        doc.body.appendChild(page);
    }

    const images = Array.from(doc.images);
    const fontReady = doc.fonts && doc.fonts.ready ? doc.fonts.ready : Promise.resolve();
    const imageLoads = images.map((img) =>
        img.complete
            ? Promise.resolve()
            : new Promise((resolve) => {
                img.addEventListener("load", resolve, { once: true });
                img.addEventListener("error", resolve, { once: true });
            })
    );

    Promise.all([...imageLoads, fontReady]).finally(() => {
        setTimeout(() => {
            try {
                printWindow.focus();
                printWindow.print();
            } catch (error) {
                console.error("Print failed:", error);
            }
        }, 300);
    });
}