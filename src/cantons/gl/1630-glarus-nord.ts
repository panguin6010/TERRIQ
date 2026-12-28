import type { MunicipalRules } from "../types";

export const glarusNord: MunicipalRules = {
  bfs: 1630,
  name: "Glarus Nord",
  source: {
    title: "Baureglement der Gemeinde Glarus Nord, Art. 9",
    url: "https://oereblex.gl.ch/api/attachments/656",
    inForceSince: "2024-08-20",
    checkedOn: "2026-12-28",
  },
  // The code limits the eaves height and the share of the plot that may be covered ("bebaute Fläche"), but
  // neither storeys, floor area nor total height. The share stands in `uezMax`. It is stricter than an
  // ordinary Überbauungsziffer, because it includes balconies and side buildings, so the name says what it is.
  zones: [
    { code: "DK", name: "Dorfkernzone (bebaute Fläche max. 50 %)", use: "centre", floors: null, azMin: null, azMax: null, uezMax: 0.5 },
    { code: "DE", name: "Dorfzone Ebene (bebaute Fläche max. 40 %)", use: "mixed", floors: null, azMin: null, azMax: null, uezMax: 0.4 },
    { code: "DH", name: "Dorfzone Hang (bebaute Fläche max. 30 %)", use: "mixed", floors: null, azMin: null, azMax: null, uezMax: 0.3 },
    { code: "WE", name: "Wohnzone Ebene (bebaute Fläche max. 40 %)", use: "residential", floors: null, azMin: null, azMax: null, uezMax: 0.4 },
    { code: "WH", name: "Wohnzone Hang (bebaute Fläche max. 30 %)", use: "residential", floors: null, azMin: null, azMax: null, uezMax: 0.3 },
    { code: "Wd II", name: "Wohnzone dicht (bebaute Fläche max. 40 %)", use: "residential", floors: null, azMin: null, azMax: null, uezMax: 0.4 },
    { code: "Wd III", name: "Wohnzone dicht (bebaute Fläche max. 40 %)", use: "mixed", floors: null, azMin: null, azMax: null, uezMax: 0.4 },
    { code: "ZhB", name: "Zone für höhere Bauten (bebaute Fläche max. 30 %)", use: "mixed", floors: null, azMin: null, azMax: null, uezMax: 0.3 },
    { code: "A III", name: "Arbeitszone", use: "work", floors: null, azMin: null, azMax: null },
    { code: "A IV", name: "Arbeitszone", use: "work", floors: null, azMin: null, azMax: null },
  ],
};
