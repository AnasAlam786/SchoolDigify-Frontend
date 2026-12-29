import htmlTemplate from "./sunriseScholar.html?raw";
import cssText from "./sunriseScholar.css?raw";
import { createStudentQRCode } from "../../../utils/studentQRCode.js";

class SunriseScholarIDCard extends HTMLElement {
    static cssSheet = null;

    static observedAttributes = [
        "school-name", "school-udise", "school-logo", "session-year", "qr-value",
        "student-image", "student-name", "student-father", "student-class-roll",
        "student-dob", "student-phone", "student-address", "teacher-sign",
        "principal-sign", "school-address", "school-phone",
    ];

    constructor() {
        super();
        this.attachShadow({ mode: "open" });
    }

    connectedCallback() {
        if (!SunriseScholarIDCard.cssSheet) {
            SunriseScholarIDCard.cssSheet = new CSSStyleSheet();
            SunriseScholarIDCard.cssSheet.replaceSync(cssText);
        }

        this.shadowRoot.innerHTML = htmlTemplate;
        this.shadowRoot.adoptedStyleSheets = [SunriseScholarIDCard.cssSheet];
        this.updateContent();
        this.updateQRCode();
        document.fonts.ready.then(() => this.fitText());
    }

    attributeChangedCallback(name, oldValue, newValue) {
        if (oldValue === newValue || !this.shadowRoot.firstElementChild) return;

        if (name === "qr-value") {
            this.updateQRCode();
            return;
        }

        this.updateField(name);
        this.fitText();
    }

    updateContent() {
        SunriseScholarIDCard.observedAttributes.forEach((name) => {
            if (name !== "qr-value") this.updateField(name);
        });
        this.fitText();
    }

    updateField(name) {
        const element = this.shadowRoot.querySelector(`[data-field="${name}"]`);
        if (!element) return;

        const value = this.getAttribute(name)?.trim() || "";
        if (element.tagName === "IMG") {
            element.onerror = () => {
                element.style.display = "none";
            };
            element.style.display = value ? "block" : "none";
            if (value) element.src = value;
            else element.removeAttribute("src");
            return;
        }

        element.textContent = value;
    }

    // Shrinks long text (to 65% at most) until it fits its box.
    fitText() {
        this.shadowRoot.querySelectorAll("[data-fit]").forEach((el) => {
            el.style.fontSize = "";
            let size = parseFloat(getComputedStyle(el).fontSize);
            const min = size * 0.65;
            while (size > min &&
                (el.scrollHeight > el.clientHeight + 1 || el.scrollWidth > el.clientWidth)) {
                size -= 0.25;
                el.style.fontSize = `${size}px`;
            }
        });
    }

    updateQRCode() {
        const container = this.shadowRoot.getElementById("student-qr");
        const code = this.shadowRoot.getElementById("student-qr-code");
        if (!container || !code) return;

        const qrCode = createStudentQRCode(this.getAttribute("qr-value"), "11mm", "11mm");
        code.innerHTML = qrCode;
        container.style.display = qrCode ? "flex" : "none";
    }
}

customElements.define("sunrise-scholar-id-card", SunriseScholarIDCard);