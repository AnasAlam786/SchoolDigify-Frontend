import htmlTemplate from "./marigoldArch.html?raw";
import cssText from "./marigoldArch.css?raw";
import signatureFontUrl from "../../../../assets/fonts/BastligaOne.ttf?url";
import { createStudentQRCode } from "../../../utils/studentQRCode.js";

class MarigoldArchIDCard extends HTMLElement {
  static htmlTemplate = htmlTemplate;
  static cssSheet = null;
  static loadingPromise = null;
  static imageCache = new Map();
  static fontAdded = false;

  static observedAttributes = [
    "school-name", "school-udise", "school-logo", "session-year", "qr-value",
    "student-image", "student-name", "student-father", "student-class-roll",
    "student-dob", "student-phone", "student-address", "teacher-sign",
    "teacher-name", "principal-sign", "principal-name", "school-address",
    "school-phone",
  ];

  constructor() {
    super();
    this.attachShadow({ mode: "open" });
  }

  async loadSchoolLogo(url, img) {
    if (MarigoldArchIDCard.imageCache.has(url)) {
      const cached = MarigoldArchIDCard.imageCache.get(url);
      try {
        img.src = await cached;
      } catch {
        img.removeAttribute("src");
      }
      return;
    }

    const loading = fetch(url)
      .then(response => {
        if (!response.ok) {
          throw new Error(`Image request failed: ${response.status}`);
        }
        return response.blob();
      })
      .then(blob => {
        const blobUrl = URL.createObjectURL(blob);
        MarigoldArchIDCard.imageCache.set(url, blobUrl);
        return blobUrl;
      });

    // Store Promise immediately.
    // Other cards will wait for this same request.
    MarigoldArchIDCard.imageCache.set(url, loading);

    try {
      img.src = await loading;
    } catch (error) {
      MarigoldArchIDCard.imageCache.delete(url);
      console.error("School logo loading failed:", error);
    }
  }

  connectedCallback() {
    try {
      if (!MarigoldArchIDCard.cssSheet) {
        MarigoldArchIDCard.cssSheet = new CSSStyleSheet();
        MarigoldArchIDCard.cssSheet.replaceSync(
          cssText.replaceAll("__SIGNATURE_FONT_URL__", signatureFontUrl)
        );
      }

      // @font-face inside a shadow stylesheet is not registered by browsers.
      if (!MarigoldArchIDCard.fontAdded) {
        document.fonts.add(new FontFace("Bastliga One", `url("${signatureFontUrl}")`));
        MarigoldArchIDCard.fontAdded = true;
      }

      this.shadowRoot.innerHTML = MarigoldArchIDCard.htmlTemplate;
      this.shadowRoot.adoptedStyleSheets = [MarigoldArchIDCard.cssSheet];

      this.updateContent();
      this.updateStudentQRCode();
      document.fonts.addEventListener("loadingdone", this.fitText);
    } catch (error) {
      console.error("Error loading Marigold Arch ID card:", error);
      this.shadowRoot.innerHTML = `
        <div style="padding:20px;color:red;border:1px solid red;border-radius:8px;">
          <h3>Error Loading Marigold Arch ID Card</h3>
          <p>${error.message}</p>
        </div>
      `;
    }
  }

  disconnectedCallback() {
    document.fonts.removeEventListener("loadingdone", this.fitText);
  }

  attributeChangedCallback(name, oldValue, newValue) {
    if (oldValue === newValue) return;

    // The DOM may not be ready yet.
    if (!this.shadowRoot) return;

    this.updateContent();
    if (name === "qr-value") this.updateStudentQRCode();
  }

  updateContent() {
    const set = (attr, id) => {
      const el = this.shadowRoot.getElementById(id);
      if (!el) return;

      const value = this.getAttribute(attr)?.trim();

      if (el.tagName.toLowerCase() === "img") {
        if (!value) {
          el.removeAttribute("src");
        } else if (attr === "school-logo") {
          this.loadSchoolLogo(value, el);
        } else if (el.getAttribute("src") !== value) {
          el.onerror = () => el.removeAttribute("src");
          el.src = value;
        }
      } else {
        el.textContent = value || "Unknown";
      }
    };

    set("school-name", "school-name");
    set("school-udise", "school-UDISE");
    set("school-logo", "school-logo");
    set("session-year", "session-year");

    set("student-image", "student-image");
    set("student-name", "student-name");
    set("student-father", "student-father");

    set("student-class-roll", "student-class-roll");
    set("student-dob", "student-DOB");
    set("student-phone", "student-phone");
    set("student-address", "student-address");

    this.updateSignature("teacher-sign", "teacher-name");
    this.updateSignature("principal-sign", "principal-name");
    set("school-address", "school-address");
    set("school-phone", "school-phone");

    requestAnimationFrame(this.fitText);
  }

  // Shrinks long text (to 65% at most) until it fits its box.
  fitText = () => {
    this.shadowRoot.querySelectorAll("[data-fit]").forEach(el => {
      el.style.fontSize = "";
      let size = parseFloat(getComputedStyle(el).fontSize);
      const min = size * 0.65;
      while (size > min &&
        (el.scrollHeight > el.clientHeight + 1 || el.scrollWidth > el.clientWidth)) {
        size -= 0.25;
        el.style.fontSize = `${size}px`;
      }
    });
  };

  updateStudentQRCode() {
    const qrContainer = this.shadowRoot.getElementById("student-qr");
    const qrCodeContainer = this.shadowRoot.getElementById("student-qr-code");
    if (!qrContainer || !qrCodeContainer) return;

    const qrCode = createStudentQRCode(this.getAttribute("qr-value"));
    qrCodeContainer.innerHTML = qrCode;
    qrContainer.style.display = qrCode ? "flex" : "none";
  }

  updateSignature(sign, staffName) {
    const image = this.shadowRoot.getElementById(sign);
    const name = this.shadowRoot.getElementById(staffName);
    const label = this.shadowRoot.getElementById(`${sign}-label`);
    if (!image || !name || !label) return;

    const imageUrl = this.getAttribute(sign)?.trim();
    const firstName = this.getAttribute(staffName)?.trim().split(/\s+/)[0] || "";
    name.textContent = firstName;

    const showName = () => {
      image.style.display = "none";
      name.style.display = firstName ? "block" : "none";
      label.style.display = firstName ? "block" : "none";
    };

    image.onerror = () => {
      if (image.getAttribute("src") === imageUrl) showName();
    };

    if (imageUrl) {
      image.style.display = "block";
      name.style.display = "none";
      label.style.display = "block";
      image.setAttribute("src", imageUrl);
    } else {
      image.removeAttribute("src");
      showName();
    }
  }
}

customElements.define("marigold-arch-icard", MarigoldArchIDCard);