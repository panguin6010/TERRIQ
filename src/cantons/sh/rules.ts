import { municipality } from "../shared/figures";
import { byNumber } from "../shared/rules";

const code = (id: number) => `https://oereblex.sh.ch/api/attachments/${id}`;

export const rules = byNumber([
  municipality(2937, "Neuhausen am Rheinfall", "Bauordnung der Gemeinde Neuhausen am Rheinfall, Art. 31-47", code(2390), "1988-09-01", {
    residential: `
      W I = Wohnzone I: f2 az.4
      W II = Wohnzone II: f2 az.5
      W III = Wohnzone III: f3 az.6
      W IV = Wohnzone IV: f4 az.8`,
    mixed: "WG = Wohn- und Gewerbezone: f4 home.6 az.8",
    centre: `
      K I = Kernzone I
      K II = Kernzone II: az.9
      K III = Kernzone III: az.9
      SRA = Sonderzone RhyTech-Quartier A`,
    work: `
      G I = Gewerbezone I
      G II = Gewerbezone II
      I I = Industriezone I
      I II = Industriezone II
      I III = Industriezone III
      I IV = Industriezone IV
      SRB = Sonderzone RhyTech-Quartier B`,
  }),
  municipality(2932, "Beringen", "Bau- und Nutzungsordnung Beringen, Art. 33",
    "https://www.beringen.ch/uploads/files/pdf/Beringen%20Online/Rechtsbuch/701.100%20Bau-%20und%20Nutzungsordnung.pdf", "2020-01-07", {
      residential: `
        W40 = Wohnzone 40: az.4 h9
        W50 = Wohnzone 50: az.5 h11
        W60 = Wohnzone 60: az.6 h16`,
      mixed: `
        WG40 = Wohn- und Gewerbezone 40: az.4 h9
        WG60 = Wohn- und Gewerbezone 60: az.6 h16`,
      centre: `
        DKB = Dorfkernzone Beringen: h14
        DKG = Dorfkernzone Guntmadingen: h12`,
      work: `
        IZ1 = Industriezone 1: h24
        IZ2 = Industriezone 2: h24
        IZ3 = Industriezone 3: h24`,
    }),
  municipality(2964, "Stein am Rhein", "Bauordnung der Stadt Stein am Rhein, Art. 51-60", code(2418), "2020-06-17", {
    residential: `
      W1 = Wohnzone W1: f1
      W2 = Wohnzone W2: f2
      W3 = Wohnzone W3: f3
      W4 = Wohnzone W4: f4`,
    mixed: `
      WG2 = Wohn- und Gewerbezone WG2: f2
      WG3 = Wohn- und Gewerbezone WG3: f3`,
    centre: `
      A = Altstadtzone
      V = Vorstadtzone: f2`,
    work: "I = Industriezone: h16.8",
  }),
]);
