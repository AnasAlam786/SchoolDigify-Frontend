
import ClassicalMarksheet from "./classical/classical"
import ClassicalMarksheetFrontPage from "./classical/classicalFront"

import LandscapeMarksheet from "./landscape/landscape"
import LandscapeMarksheetFrontPage from "./landscape/landscapeFront"

import PremiumMarksheet from "./premium/premium"
import PremiumMarksheetFrontPage from "./premium/premiumFront"

export const MARKSHEET_CONFIG = {
  default: "classical",

  designs: {
    classical: {
      name: "Classical",
      marksheet: ClassicalMarksheet,
      front: ClassicalMarksheetFrontPage,
    },

    premium: {
      name: "Premium",
      marksheet: PremiumMarksheet,
      front: PremiumMarksheetFrontPage,
    },

    landscape: {
      name: "Landscape",
      marksheet: LandscapeMarksheet,
      front: LandscapeMarksheetFrontPage,
    },
  },
}