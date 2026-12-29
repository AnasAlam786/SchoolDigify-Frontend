import pastelBloomHTML from "./pastelBloomIDCard/pastelBloomIDCard.html?raw";
import pastelBloomCSS from "./pastelBloomIDCard/pastelBloomIDCard.css?raw";
import "./pastelBloomIDCard/pastelBloomIDCard.js";

import kidsHTML from "./kidsIDCard/kidsIDCard.html?raw";
import kidsCSS from "./kidsIDCard/kidsIDCard.css?raw";
import "./kidsIDCard/kidsIDCard.js";

import sunriseScholarHTML from "./sunriseScholar/sunriseScholar.html?raw";
import sunriseScholarCSS from "./sunriseScholar/sunriseScholar.css?raw";
import "./sunriseScholar/sunriseScholar.js";

import marigoldArchHTML from "./marigoldArch/marigoldArch.html?raw";
import marigoldArchCSS from "./marigoldArch/marigoldArch.css?raw";
import "./marigoldArch/marigoldArch.js";

import signatureFontUrl from "../../../assets/fonts/BastligaOne.ttf?url";

export const ID_CARD_DESIGNS = {
    pastelBloomIDCard: {
        id: "pastelBloomIDCard",
        name: "Pastel Bloom ID Card",
        componentTag: "pastel-bloom-icard",
        description: "Classic hanging format with a premium school identity look.",
        html: pastelBloomHTML,
        css: pastelBloomCSS.replaceAll("__SIGNATURE_FONT_URL__", signatureFontUrl),
    },

    kidsIDCard: {
        id: "kidsIDCard",
        name: "Kids ID Card",
        componentTag: "kids-id-card",
        description: "Classic ID card for kids with a premium school identity look.",
        html: kidsHTML,
        css: kidsCSS.replaceAll("__SIGNATURE_FONT_URL__", signatureFontUrl),
    },

    sunriseScholar: {
        id: "sunriseScholar",
        name: "Sunrise Scholar",
        componentTag: "sunrise-scholar-id-card",
        description: "Quiet navy portrait card with a QR code.",
        html: sunriseScholarHTML,
        css: sunriseScholarCSS,
    },
    marigoldArch: {
        id: "marigoldArch",
        name: "Marigold Arch",
        componentTag: "marigold-arch-icard",
        description: "A beautiful arch design for ID cards.",
        html: marigoldArchHTML,
        css: marigoldArchCSS.replaceAll("__SIGNATURE_FONT_URL__", signatureFontUrl),
    }
};

export const DESIGN_OPTIONS = Object.values(ID_CARD_DESIGNS);