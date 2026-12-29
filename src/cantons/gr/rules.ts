import { municipality } from "../shared/figures";
import { byNumber } from "../shared/rules";

const code = (id: number) => `https://oereblex.gr.ch/api/attachments/${id}`;

/** Where former municipalities still have their own codes, each zone names its part and the source links the largest one. */
/** Heights are left out where a code limits the building height at the eaves, not the total height. */
export const rules = byNumber([
  municipality(3901, "Chur", "Baugesetz der Stadt Chur, Zonenschema (die früheren Gemeinden Haldenstein, Maladers, Tschiertschen und Praden haben eigene)", code(12340), "2018-03-04", {
    residential: `
      W1 = Wohnzone 1: az.3
      W2 = Wohnzone 2: az.4
      W3 = Wohnzone 3: az.6
      W4 = Wohnzone 4: az.8
      W5 = Wohnzone 5: az.9
      W1 Haldenstein = Wohnzone 1 (Haldenstein, Flachdach 3 m weniger hoch): az.55 h7.5
      W2 Haldenstein = Wohnzone 2 (Haldenstein, Flachdach 3 m weniger hoch): az.65 h12
      W3 Haldenstein = Wohnzone 3 (Haldenstein, Flachdach 3 m weniger hoch): az.85 h13
      W Maladers = Wohnzone (Maladers): az.65
      W Tschiertschen = Wohnzone (Tschiertschen): f2 az.5
      Wohnzone Praden = Wohnzone (Praden)`,
    mixed: `
      G3 = Gemischte Zone 3: az.6
      G4 = Gemischte Zone 4: az.8
      WG3 Haldenstein = Wohn-Gewerbezone (Haldenstein, reine Gewerbebauten AZ 0.95, Flachdach 3 m weniger hoch): az.85 h13
      GW Maladers = Gewerbe- und Wohnzone (Maladers)`,
    centre: `
      ZA1 = Zentrumszone Altstadt 1
      ZA2 = Zentrumszone Altstadt 2
      ZC = Zentrumszone City: az2
      ZB = Zentrumszone Bahnhof (offene Bauweise 1.2, geschlossene 2.0): az2
      ZW = Zentrumszone Chur West: az2
      DA Haldenstein = Dorfzone (Haldenstein, Flachdach 3 m weniger hoch): az1.1 h13.5
      Dorfkernzone Maladers = Dorfkernzone (Maladers)
      Dorfzone Maladers = Dorfzone (Maladers)
      DE Maladers = Dorferweiterungszone (Maladers): az.9
      D Tschiertschen = Dorfzone (Tschiertschen): f2 az.5
      Dorfzone Praden = Dorfzone (Praden)`,
    work: `
      A1 = Arbeitszone 1
      A2 = Arbeitszone 2
      G Haldenstein = Gewerbezone (Haldenstein, Flachdach 3 m weniger hoch): h13
      Lagerzone Haldenstein = Lagerzone (Haldenstein)
      L Maladers = Lagerzone (Maladers)
      G Tschiertschen = Gewerbezone (Tschiertschen): f2 az.8`,
    other: `
      T Tschiertschen = Touristikzone (Tschiertschen): f2 az.8
      H Tschiertschen = Hotelzone (Tschiertschen): az1`,
  }),
  municipality(3851, "Davos", "Baugesetz der Landschaft Davos, Art. 93 (Wiesen hat ein eigenes)", code(20324), "2026-01-09", {
    residential: `
      Städtisches Wohnen: f5 az1
      Wohnen Dorf/Platz: f4 az.85
      Wohnzone Valbella
      Ortsrandzone I: f3 az.45
      Ortsrandzone II: f2 az.35
      Wohnzone Wald: f3
      Wohnzone II Wiesen = Wohnzone II (Wiesen): az.4
      Wohnzone I Wiesen = Wohnzone I (Wiesen): az.25`,
    mixed: `
      Zone für Arbeiten und Wohnen: f4 home.5 az.9
      Wohn-Gewerbezone Wiesen = Wohn-Gewerbezone (Wiesen, 0.6 nur für reine Gewerbebauten): home.4 az.6`,
    centre: `
      Zentrumszone (im inneren Bereich bis 1.5 und 6 Geschosse möglich): f5 az1.25
      Dorfkernzone: f3 az.55
      Kernzone Wiesen = Kernzone (Wiesen)
      Dorfzone Wiesen = Dorfzone (Wiesen)`,
    work: `
      Gewerbezone: f4 az2
      Gewerbezone Wiesen = Gewerbezone (Wiesen)`,
    other: `
      Forschungszone: f4 az1
      Zone für Kurbetriebe
      Zone für touristische Infrastruktur
      Bauzone Schatzalp
      Bauzone Stilli`,
  }),
  municipality(3619, "Ilanz/Glion", "Baugesetz der Gemeinde Ilanz/Glion, Art. 17", code(19522), "2023-02-13", {
    residential: `
      W4 = Wohnzone 4: min.8 az1 h16
      W3 = Wohnzone 3: min.6 az.8 h13
      W2 = Wohnzone 2: az.6 h12
      W1 = Wohnzone 1: az.4 h10`,
    mixed: `
      WM3 = Wohnmischzone 3: min.6 az.8 h13
      WM2 = Wohnmischzone 2: az.8 h12
      GM4 = Gewerbemischzone 4: h16`,
    centre: `
      A = Altstadtzone
      K = Kernzone: min.8 h18
      KS = Kernzone Spitalquartier
      KB = Kernzone Bahnhof (max. 6'000 m2 aGF): h28
      D = Dorfzone: h12
      KE = Kernerweiterungszone: min.8 az1 h16
      DE = Dorferweiterungszone: az.7 h12`,
    work: `
      G2 = Gewerbezone 2: h15
      G1 = Gewerbezone 1: h11
      GGW = Gewerbezone Grüneck West: h15
      IG = Industrie- und Gewerbezone: h15
      AG = Agro-Gewerbezone`,
    other: "Freizeitzone Pendas",
  }),
  municipality(3947, "Zizers", "Baugesetz der Gemeinde Zizers, Zonenschema", code(18746), "2023-11-21", {
    residential: `
      W I = Wohnzone I: az.5
      W II = Wohnzone II: az.65
      W III = Wohnzone III: az.7`,
    mixed: "WG = Wohn- und Gewerbezone: az.7",
    centre: `
      K I = Kernzone 1
      K II = Kernzone 2: az.8
      Zentrumszone Stiftbungert: az.5`,
    work: `
      G = Gewerbezone
      I = Industriezone`,
    other: "C = Campuszone: az1",
  }),
  municipality(3787, "St. Moritz", "Baugesetz der Gemeinde St. Moritz, Art. 86", code(19537), "2025-03-11", {
    residential: `
      AWZ = Allgemeine Wohnzone: az.5
      VZ = Villenzone: az.2
      Villenzone Chantarella
      Spezialzone God Laret`,
    centre: `
      IDZ = Innere Dorfzone
      ÄDZ = Äussere Dorfzone: az.7
      Spezialzone Serletta`,
    other: `
      HZST = Hotelzone Stille
      HZL = Hotelzone Laudinella
      HZSH = Hotelzone Suvretta House
      Hotelzone La Margna
      Spezialzone Du Lac`,
  }),
  municipality(3986, "Tujetsch", "Lescha da baghegiar dalla vischnaunca da Tujetsch, art. 12", code(1338), "2019-02-05", {
    residential: `
      H1 = Zona da habitar 1: az.55 h9.2
      H2 = Zona da habitar 2: az.65 h11.2
      H3 = Zona da habitar 3: az.85 h14.2
      H4 = Zona da habitar 4: az1.05 h17.2
      HS = Zona da habitar speciala
      ZI = Zona per indigens: az.65 h11.2`,
    mixed: `
      M2 = Zona mischedada 2: az.65 h11.2
      M3 = Zona mischedada 3: az.85 h14.2`,
    centre: `
      V = Zona dil vitg (cefra d'utilisaziun mo per parcellas buc surbaghegiadas): az1.05 h11.2
      VA = Zona dil vitg augmentada: az.85 h9.2
      ZC = Zona dil center`,
    work: "Mi = Zona da mistregn: h16.2",
    other: `
      H = Zona da hotels: az1.1 h16.2
      Zona da resort Dieni
      C = Zona da campar`,
  }),
  municipality(3668, "Thusis", "Baugesetz der Gemeinde Thusis, Art. 66 (Mutten hat ein eigenes)", code(15980), "2020-10-27", {
    residential: `
      W2 = Wohnzone W2: az.5
      W3a = Wohnzone W3a: az.7
      W3 = Wohnzone W3: az.7
      W4 = Wohnzone W4: az.9
      W5 = Wohnzone W5: az.9
      W2 Mutten = Wohnzone 2 Geschosse (Mutten): f2 az.3
      W2 Spina Mutten = Wohnzone 2 Geschosse Spina (Mutten): f2 az.25
      W2E Mutten = Wohnzone 2 Geschosse, 2. Etappe (Mutten): f2
      W3 Mutten = Wohnzone 3 Geschosse (Mutten): f3 az.6`,
    mixed: "Gemischte Zone: min.8 az1",
    centre: `
      Kernzone Altdorf
      Kernzone Neudorf
      Kernzone mit obligatorischem Quartierplan
      Erweiterungszone
      D2 Mutten = Dorfzone 2 Geschosse (Mutten): f2 az.45`,
    work: `
      Arbeitszone A
      Arbeitszone B
      Arbeitszone C`,
    other: `
      Bahnhofzone
      Raststättenzone`,
  }),
  municipality(3506, "Vaz/Obervaz", "Baugesetz der Gemeinde Vaz/Obervaz, Art. 61", code(20669), "2026-05-26", {
    residential: `
      WZ 0,7 = Wohnzone 0,7: az.7
      WZ 0,5 = Wohnzone 0,5: az.5
      WZ 0,4 = Wohnzone 0,4: az.4
      WZ 0,3 = Wohnzone 0,3: az.3
      WZ 0,2 = Wohnzone 0,2: az.2
      WZ 0,15 = Wohnzone 0,15: az.15`,
    mixed: "WGZ = Wohn-Gewerbezone (AZ 0.25 für Wohnen, keine AZ für Gewerbe)",
    centre: `
      K = Kernzone: az1
      DZ = Dorfzone: az.6
      DEZ 0,6 = Dorferweiterungszone 0,6: az.6
      DEZ 0,4 = Dorferweiterungszone 0,4: az.4
      DEZ 0,2 = Dorferweiterungszone 0,2: az.2`,
    other: `
      Hotelzone Fadail
      Touristikzone A
      Touristikzone B
      Zone für öffentliche Wohn- und Ferienhausbauten
      Campingzone`,
  }),
  municipality(3513, "Lantsch/Lenz", "Baugesetz der Gemeinde Lantsch/Lenz, Art. 22", code(21067), "2026-09-22", {
    residential: `
      W2 = Wohnzone 2: az.5 h10
      W3 = Wohnzone 3: az.7 h11.5
      WE = Wohnzone für Einheimische: az.4 h10`,
    mixed: `
      Wohnmischzone: az.8 h14.5
      WG = Wohn- und Gewerbezone (höchstens 75 % Wohnen): az.8 h12`,
    centre: "DZ = Dorfzone: h12",
    other: `
      H = Hotelzone: az1 h14.5
      Spezialzone Bual`,
  }),
  municipality(3514, "Schmitten (GR)", "Baugesetz der Gemeinde Schmitten, Art. 15 und Anhang 3", code(19526), "2023-04-25", {
    residential: `
      W2 = Wohnzone 2: az.5
      W3 = Wohnzone 3: az.6
      Wohnzone II (Baugesetz 1983, soweit noch gültig): az.4
      Wohnzone III (Baugesetz 1983, soweit noch gültig): az.5`,
    mixed: "Wohn- und Gewerbezone (Baugesetz 1983, soweit noch gültig): az.4",
    centre: "D = Dorfzone",
    work: "G = Gewerbezone",
  }),
  municipality(3542, "Albula/Alvra", "Baugesetze der früheren Gemeinden Alvaneu (Art. 56), Alvaschein (Art. 10), Brienz/Brinzauls (Art. 14), Mon (Art. 13), Stierva (Art. 13), Surava (Art. 46) und Tiefencastel (Art. 13)", code(14229), "2011-05-03", {
    residential: `
      W Alvaneu = Wohnzone (Alvaneu): az.5
      W2 Alvaschein = Wohnzone 2 (Alvaschein): az.5 h10.5
      W1 Brienz/Brinzauls = Wohnzone 1 (Brienz/Brinzauls): az.3
      W2 Brienz/Brinzauls = Wohnzone 2 (Brienz/Brinzauls): az.25
      W3 Brienz/Brinzauls = Wohnzone 3 Vazerol (Brienz/Brinzauls, für Gestaltungsquartierpläne gilt der Generelle Gestaltungsplan): az.25
      Wohnzone Mon = Wohnzone (Mon): az.4
      W2 Stierva = Wohnzone 2 (Stierva): az.45
      Wohnzone Surava = Wohnzone (Surava): az.4
      WZ 3 Tiefencastel = Wohnzone 3 (Tiefencastel): az.65 h10.9
      WZ 2 Tiefencastel = Wohnzone 2 (Tiefencastel): az.5 h9.5`,
    mixed: `
      WG Alvaneu = Wohn- und Gewerbezone (Alvaneu, Wohnen höchstens 30%): az1
      WM3 Alvaschein = Wohnmischzone 3 (Alvaschein): az.6 h13.5
      GMZ Stierva = Gewerbemischzone (Stierva, nur betriebsgebundenes Wohnen): az.8
      WG A Tiefencastel = Wohn- und Gewerbezone A (Tiefencastel, Wohnen höchstens 30%): az.65 h10.9
      WG B Tiefencastel = Wohn- und Gewerbezone B (Tiefencastel, Wohnen höchstens 30%): h10.9`,
    centre: `
      D Alvaneu = Dorfzone (Alvaneu)
      DE Alvaneu = Dorferweiterungszone (Alvaneu): az.6
      D Alvaschein = Dorfzone (Alvaschein): h13.5
      DE Alvaschein = Dorferweiterungszone (Alvaschein): az.6 h12.5
      DB Brienz/Brinzauls = Dorfzone Brienz/Brinzauls
      DV Brienz/Brinzauls = Dorfzone Vazerol (Brienz/Brinzauls)
      Dorfkernzone Mon = Dorfkernzone (Mon)
      Dorfzone I Mon = Dorfzone I (Mon)
      Dorfzone II Mon = Dorfzone II (Mon, AZ von der Regierung übergangsmässig festgelegt): az.6
      D1 Stierva = Dorfzone 1 (Stierva)
      D2 Stierva = Dorfzone 2 (Stierva)
      Dorfzone Surava = Dorfzone (Surava)
      D Tiefencastel = Dorfzone (Tiefencastel): h13.5`,
    work: `
      G Alvaneu = Gewerbezone (Alvaneu)
      G Alvaschein = Gewerbezone (Alvaschein): az1 h16
      Gewerbezone Surava = Gewerbezone (Surava): az.6
      GZ Tiefencastel = Gewerbezone (Tiefencastel): az.8 h10.9
      IGZ Tiefencastel = Industrie-Gewerbezone (Tiefencastel): h15.1`,
    other: `
      KG Alvaneu = Kur- und Golfzone (Alvaneu, Wohnnutzung höchstens die Hälfte): az.8
      HA Alvaneu = Zone für Heimstätten und Alterswohnungen (Alvaneu): az.7
      Campingzone Tiefencastel = Campingzone (Tiefencastel)`,
  }),
  municipality(3543, "Surses", "Baugesetze der früheren Gemeinden Savognin, Bivio, Cunter, Marmorera, Mulegns, Riom-Parsonz, Salouf, Sur und Tinizong-Rona, Zonenschemas", code(19539), "2025-01-20", {
    residential: `
      W4 Savognin = Wohnzone 4 (Savognin): az.75 h14
      W3 Savognin = Wohnzone 3 (Savognin): az.55 h14
      W2 Savognin = Wohnzone 2 (Savognin): az.4 h11.6
      W1 Savognin = Wohnzone 1 (Savognin): az.3 h9
      Wohnzone 2 Bivio = Wohnzone 2 (Bivio): az.5 h9
      Wohnzone 3 Bivio = Wohnzone 3 (Bivio): az.7 h11.5
      Wohnzone 4 Bivio = Wohnzone 4 (Bivio): az.85 h12.5
      W2 Cunter = Wohnzone 2 (Cunter): az.45
      W3 Cunter = Wohnzone 3 (Cunter): az.6
      W4 Cunter = Wohnzone 4 (Cunter): az.7
      W2 Marmorera = Wohnzone W2 (Marmorera): az.4
      W3 Marmorera = Wohnzone W3 (Marmorera): az.5
      Wohnzone 1. Etappe Mulegns = Wohnzone 1. Etappe (Mulegns): f2 az.3
      Wohnzone 2. Etappe Mulegns = Wohnzone 2. Etappe (Mulegns): f2 az.3
      Wohnzone 1 Riom-Parsonz = Wohnzone 1 (Riom): az.5
      Wohnzone 2 Riom-Parsonz = Wohnzone 2 (Rodas/Tigignas/Talvangas): az.4
      Zone für Einheimische Riom-Parsonz = Zone für Einheimische (Riom-Parsonz): az.5
      FA Salouf = Ferienhauszone A (Salouf): az.4
      FB Salouf = Ferienhauszone B (Salouf): az.4
      W Sur = Wohnzone (Sur): f2 az.5 h10
      W2 Tinizong-Rona = Zona d'abitar 2 (Tinizong-Rona): az.5
      W3 Tinizong-Rona = Zona d'abitar 3 (Tinizong-Rona): az.5`,
    mixed: `
      Wohn- und Gewerbezone Bivio = Wohn- und Gewerbezone (Bivio, Wohnanteil höchstens 70 %): az.85 h12.5
      Gemischte Zone Mulegns = Gemischte Zone (Mulegns): f3 az.4
      Wohn- und Gewerbezone Riom-Parsonz = Wohn- und Gewerbezone (Riom-Parsonz): az.6
      WM Sur = Wohnmischzone (Sur): f3 az.6 h13`,
    centre: `
      DK Savognin = Dorfkernzone (Savognin): h14
      D Savognin = Dorfzone (Savognin): az1 h12.6
      Kernzone Bivio = Kernzone (Bivio): h12.5
      Kernerweiterungszone Bivio = Kernerweiterungszone (Bivio): az.9 h12.5
      K Cunter = Kernzone (Cunter, AZ nur für nicht überbaute Parzellen oder Parzellenteile): az.8
      Dorfkernzone Mulegns = Dorfkernzone (Mulegns): f4 az.5
      Dorfzone Riom = Dorfzone Riom (Riom-Parsonz)
      Dorfzone Parsonz = Dorfzone Parsonz (Riom-Parsonz)
      D Salouf = Dorfzone (Salouf)
      DE Salouf = Dorferweiterungszone (Salouf): az.8
      D Sur = Dorfzone (Sur): f3 h14
      D Tinizong-Rona = Zona da vischnanca (Tinizong-Rona)
      DE Tinizong-Rona = Zona da vischnanca amplifitgeida (Tinizong-Rona): az.8`,
    work: `
      GM Savognin = Gewerbemischzone Bursa (Savognin): az.75 h14
      G Savognin = Gewerbezone (Savognin): h14
      Gewerbezone Bivio = Gewerbezone (Bivio): az.85 h12.5
      G Cunter = Gewerbezone (Cunter): az1
      Gewerbezone Kieswerk Mulegns = Gewerbezone Kieswerk (Mulegns)
      Gewerbezone Riom-Parsonz = Gewerbezone (Riom-Parsonz): az.8
      G Salouf = Gewerbezone (Salouf)
      GWZ Sur = Gewerbezone (Sur): az.8 h13
      G Tinizong-Rona = Zona industriala (Tinizong-Rona): az.8`,
    other: `
      GB Savognin = Gemischte Zone Bergbahnen (Savognin, Höhe vorbehältlich Gestaltungsplan): h14
      HA Savognin = Hotelzone A (Savognin): az.85 h14
      HB Savognin = Hotelzone B (Savognin): az1 h17
      HB 10423 Savognin = Hotelzone B, Parzelle 10423 (Savognin): h17
      HC Savognin = Hotelzone C (Savognin)
      C Savognin = Campingzone (Savognin)
      Hotelzone Bivio = Hotelzone (Bivio): az.85 h12.5
      Hotelzone Cresta Bivio = Hotelzone Cresta (Bivio, Arealplanpflicht)
      KBZ Mulegns = Zone für Kultur und Beherbergung (Mulegns)
      FC Salouf = Ferienhauszone C (Salouf, nur gastgewerbliche Betriebe): az.5`,
  }),
  municipality(3544, "Bergün Filisur", "Baugesetze der früheren Gemeinden Bergün/Bravuogn und Filisur, Art. 38 und Art. 41", code(20166), "2025-02-18", {
    residential: `
      Wohnzone 3 Bergün = Wohnzone 3 (Bergün): az.55
      Wohnzone 2 Bergün = Wohnzone 2 (Bergün): az.35
      Wohnzone Spounda da Latsch Bergün = Wohnzone Spounda da Latsch (Bergün): az.3
      W2 Filisur = Wohnzone 2 (Filisur): az.4
      W3 Filisur = Wohnzone 3 (Filisur): az.6`,
    mixed: `
      Wohn- und Gewerbezone Bergün = Wohn- und Gewerbezone (Bergün, höchstens 50 % Wohnen): az.5
      WG 3 Filisur = Wohn- und Gewerbezone 3 (Filisur): az.6`,
    centre: `
      Dorfzone Bergün = Dorfzone (Bergün)
      DZ Filisur = Dorfzone (Filisur)
      DE Filisur = Dorferweiterungszone (Filisur): az.6`,
    work: `
      Gewerbezone Bergün = Gewerbezone (Bergün): az.6
      G Filisur = Gewerbezone (Filisur)`,
    other: `
      Hotelzone Bergün = Hotelzone (Bergün): az.9
      Bahnhofzone Bergün = Bahnhofzone (Bergün)
      Campingzone Bergün = Campingzone (Bergün)
      H Filisur = Hotelzone (Filisur)`,
  }),
  municipality(3551, "Brusio", "Legge edilizia del Comune di Brusio, art. 4.2 e schema delle zone", code(18222), "2023-02-28", {
    residential: `
      ZR2 = Zona residenziale 2: az.5
      R2AP = Zona residenziale per abitazioni primarie: az.5
      ZR3 = Zona residenziale 3: az.8
      ZR4 = Zona residenziale 4: az1`,
    mixed: "ZM = Zona mista: az.8",
    centre: `
      ZP = Zona paese
      ZAP2 = Zona ampliamento del paese 2: az.6
      ZAP3 = Zona ampliamento del paese 3: az.8`,
    work: `
      ZA = Zona artigianale: bmz3
      ZI = Zona industriale: bmz5
      ZSM = Zona scalo merci 1 e 2`,
    other: "ZALB = Zona alberghiera: az.5",
  }),
  municipality(3561, "Poschiavo", "Legge edilizia del Comune di Poschiavo, art. 53", code(19987), "2003-04-29", {
    residential: `
      R = Zona residenziale: az.6
      VA = Zona vacanze: az.4`,
    centre: `
      N = Zona nucleo (IS per costruzioni nuove su terreni non edificati): az1.2
      V = Zona villaggio: az.8`,
    work: `
      AR = Zona artigianale: az.9
      AR-A = Zona artigianale Apollo
      IA = Zona industriale/artigianale`,
    other: `
      TU = Zona per il turismo
      C = Zona di campeggio`,
  }),
  municipality(3572, "Falera", "Baugesetz der Gemeinde Falera, Art. 17", code(17496), "2016-04-12", {
    residential: `
      W2 = Wohnzone 2: uz.3 h9
      WE = Wohnzone Er Liung (im Quartiergestaltungsplan gilt dessen Geschossfläche): uz.3 h9`,
    mixed: `
      WG 3 = Wohnmischzone WG3: uz.3 h11
      WG 2 = Wohnmischzone WG2: uz.33 h11`,
    centre: "D = Dorfzone",
    other: `
      HS = Hotelzone La Siala: h11
      TM = Touristikzone Hotel La Mutta`,
  }),
  municipality(3575, "Laax", "Baugesetz der Gemeinde Laax, Art. 15", code(18725), "2012-05-08", {
    residential: "W = Wohnzone 2: uz.3 h9.5",
    mixed: `
      WMZ3 = Wohnmischzone 3: uz.3 h13
      WMZ4 = Wohnmischzone 4: uz.3 h16`,
    centre: `
      D = Dorfzone: uz.3 h12
      ZZ = Zentrumszone: uz.4 h14`,
    work: "GM = Gewerbemischzone: uz.5 h14",
    other: `
      MBB = Mischzone für Beherbergungsbetriebe und Betriebsstätten: uz.5 h16
      T = Zone für touristische Einrichtungen`,
  }),
  municipality(3581, "Sagogn", "Baugesetz der Gemeinde Sagogn, Art. 17", code(7485), "2018-11-20", {
    residential: "W2 = Wohnzone 2: uz.3 h12",
    centre: `
      K = Kernzone (nach Arealplan, höchstens 50 % Wohnen): uz.5 h14.5
      D = Dorfzone (ÜZ nur für unbebaute Grundstücke): uz.4 h13.5
      DE2 = Dorferweiterungszone DE2: uz.33 h13.5
      DE1 = Dorferweiterungszone DE1: uz.33 h12`,
    work: "G = Gewerbezone: h14",
  }),
  municipality(3582, "Schluein", "Baugesetz der Gemeinde Schluein, Art. 21", code(19301), "2024-07-02", {
    residential: "W = Wohnzone: uz.38 h11",
    mixed: "WMZ = Wohnmischzone: uz.38 h11",
    centre: "D = Dorfzone",
    work: "G = Gewerbezone: uz.7 h16",
  }),
  municipality(3603, "Vals", "Baugesetze der früheren Gemeinden Vals und St. Martin", code(18100), "1990-09-10", {
    residential: `
      Wohnzone II Vals = Wohnzone II (Vals): f2 az.5
      Wohnzone III Vals = Wohnzone III (Vals): f3 az.8`,
    mixed: "Wohn- und Gewerbezone Vals = Wohn- und Gewerbezone (Vals): f3 az.8",
    centre: `
      Dorfkernzone Vals = Dorfkernzone (Vals): f3
      Dorfzone St. Martin = Dorfzone (St. Martin): h9.5`,
    work: `
      Gewerbezone Vals = Gewerbezone (Vals)
      Zone für Lagerplätze Vals = Zone für Lagerplätze (Vals)`,
    other: `
      Kurbetriebszone Vals = Kurbetriebszone (Vals): az1.7
      Tourismuszone Vals = Tourismuszone (Vals): f4 az1`,
  }),
  municipality(3618, "Lumnezia", "Baugesetz der Gemeinde Lumnezia, Art. 14; Lescha da baghegiar Vrin, art. 44", code(18027), "2019-09-10", {
    residential: `
      Wohnzone (Cumbel): uz.35 h11
      Wohnzone (Degen): uz.35 h11
      Wohnzone 3 (Lumbrein): uz.3 h11.5
      Wohnzone 2 (Lumbrein): uz.35 h9.75
      Wohnzone A und B (Morissen): uz.35 h11.5
      Wohnzone 2 (Vella): uz.35 h10.5
      Wohnzone 2 (Vignogn): uz.3 h8.5`,
    mixed: `
      Wohn- und Dienstleistungszone (Cumbel): uz.4 h16
      Wohnmischzone 3 (Lumbrein): uz.35 h12
      Wohnmischzone 2 (Lumbrein): uz.35 h9.75
      Wohnmischzone (Suraua): az.6 h11
      Gewerbemischzone (Suraua): az.6 h11
      Wohnmischzone 2 (Vella): uz.35 h10.5
      Wohnmischzone 3 (Vella): uz.3 h13
      Wohnmischzone 4 (Vella): uz.3 h14.5
      Gewerbemischzone (Vella): uz.4 h11.5`,
    centre: `
      Dorfzone (Cumbel): h13
      Dorferweiterungszone (Cumbel): uz.35 h13
      Dorfzone (Degen): h13
      Dorferweiterungszone II (Degen): uz.35 h11
      Dorferweiterungszone III (Degen): uz.35 h13
      Dorfzone (Lumbrein, Vignogn)
      Dorferweiterungszone 2 (Lumbrein): uz.35 h9.75
      Dorfzone (Morissen): uz.35 h13
      Dorferweiterungszone (Morissen): uz.4 h13
      Dorfzone (Suraua): h11
      Dorferweiterungszone (Suraua): h11
      Dorfkernzone (Vella)
      Dorferweiterungszone 3 (Vella): uz.3 h12.5
      Dorferweiterungszone 2 (Vella): uz.35 h10
      Zentrumszone (Vella): uz.6 h13
      Dorferweiterungszone 2 (Vignogn): uz.4 h10.5
      Dorferweiterungszone 1 (Vignogn): uz.35 h9.5
      V Vrin = Zona dil vitg (Vrin)
      VE Vrin = Zona d’engrondir il vitg (Vrin)`,
    work: `
      Gewerbezone (Cumbel): uz.6 h15
      Gewerbe- und Industriezone (Degen): uz.8 h15
      Gewerbezone (Lumbrein): uz.45 h13.5
      Gewerbezone (Morissen): uz.35 h13
      Gewerbezone (Suraua): az.6 h11
      Gewerbezone (Vella): uz.5 h13.5
      M Vrin = Zona da mistregn (Vrin)`,
    other: `
      Kurzone (Degen): uz.4 h15
      Zone für touristische Einrichtungen (Vella)
      Zeltplatzzone`,
  }),
  municipality(3633, "Fürstenau", "Baugesetz der Stadt Fürstenau, Art. 20", code(19603), "2025-02-25", {
    residential: "W = Wohnzone: az.6 h11.1",
    mixed: "WM = Wohnmischzone: az.8 h14",
    centre: `
      KZ = Kernzone
      D = Dorfzone: h14`,
    other: "E = Erholungszone (Neubauten insgesamt höchstens 100 m2 Geschossfläche)",
  }),
  municipality(3637, "Rothenbrunnen", "Baugesetz der Gemeinde Rothenbrunnen, Art. 11", code(17520), "2014-09-30", {
    residential: "W2 = Wohnzone W2: az.5",
    mixed: "GW = Gewerbe- und Wohnzone (Wohnen max. 50 %): az.8",
    centre: `
      D = Dorfkernzone
      DE = Dorfkernerweiterungszone: az.8`,
  }),
  municipality(3638, "Scharans", "Baugesetz der Gemeinde Scharans, Art. 41", code(18279), "2023-04-25", {
    residential: `
      W2 = Wohnzone W2 (GFZ 0.6): h12
      W3 = Wohnzone W3 (GFZ 0.8): h14`,
    mixed: "Wohn- und Gewerbezone (GFZ Wohnbauten 0.6, Gewerbebauten 0.8): h11.5",
    centre: "Dorfzone (GFZ 1.5): h14",
    work: "Gewerbezone (GFZ 0.8): h12",
  }),
  municipality(3640, "Sils im Domleschg", "Baugesetz der Gemeinde Sils im Domleschg, Art. 12", code(18649), "2021-05-25", {
    residential: `
      W2 = Wohnzone 2: az.4
      W2a = Wohnzone 2a: az.5
      W3 = Wohnzone 3: az.6
      W4 = Wohnzone 4: az.8`,
    mixed: "WM = Wohnmischzone (höchstens 70 % Wohnen): az.8",
    centre: `
      KZ = Kernzone
      DZ = Dorfzone: az.5`,
    work: `
      G = Gewerbezone
      GB = Gewerbezone B
      KWZ = Kraftwerkzone`,
  }),
  municipality(3661, "Cazis", "Baugesetz der Gemeinde Cazis, Art. 9", code(19576), "2025-04-08", {
    residential: `
      W1 = Wohnzone 1: az.6 h11
      W2 = Wohnzone 2: az.7 h12.5`,
    mixed: "WM = Wohnmischzone: az.7 h14",
    centre: `
      D1 = Dorfzone 1: h14
      D2 = Dorfzone 2: h11`,
    work: "I = Industriezone",
    other: `
      GIA = Zone Gianal (Genehmigung sistiert)
      ZBA = Zone Bündner Arena`,
  }),
  municipality(3662, "Flerden", "Baugesetz der Gemeinde Flerden, Art. 21", code(20735), "2025-06-24", {
    residential: `
      W1 = Wohnzone 1: az.5
      W2 = Wohnzone 2: az.4`,
    centre: "D = Dorfzone",
  }),
  municipality(3663, "Masein", "Baugesetz der Gemeinde Masein, Art. 21", code(19468), "2024-12-10", {
    residential: `
      W 0.6 = Wohnzone 0.6: az.6 h10.5
      W 0.7 = Wohnzone 0.7: az.7 h11.5
      W 0.8 = Wohnzone 0.8: az.8 h12.5`,
    mixed: "WM = Wohnmischzone: az.8 h12.5",
    centre: `
      D = Dorfzone: h13.5
      DE = Dorferweiterungszone: az.7 h12.5`,
    work: "G = Gewerbezone: h13.5",
  }),
  municipality(3669, "Tschappina", "Baugesetz der Gemeinde Tschappina, Art. 16", code(20243), "2025-12-16", {
    residential: "W = Wohnzone: az.4 h10.5",
    centre: `
      D = Dorfzone: h10.5
      DE = Dorferweiterungszone: az.6 h10.5`,
    other: `
      ZGB = Zone für Gaststätten und Beherbergung: az.7 h11.5
      F = Ferienhauszone: az.4 h9
      ZTE = Zone für touristische Einrichtungen`,
  }),
  municipality(3670, "Urmein", "Baugesetz der Gemeinde Urmein, Art. 17", code(19634), "2024-12-10", {
    residential: `
      W2 = Wohnzone 2: az.5 h10
      W3 = Wohnzone 3: az.6 h13.1
      WEB = Wohnzone für Einheimische Baltermeins: az.4 h9.5
      WEM = Wohnzone für Einheimische Mühli: az.5 h9.5`,
    centre: "D = Dorfzone: h13.1",
    other: `
      FA = Ferienhauszone Aclas Heinzenberg: az.4 h9
      TZ = Tourismuszone: az.8`,
  }),
  municipality(3672, "Safiental", "Baugesetze der früheren Gemeinden Safien (Art. 31), Tenna (Art. 11), Valendas (Art. 14) und Versam (Art. 42)", code(5158), "2005-12-05", {
    residential: `
      W2 Valendas = Wohnzone 2 (Valendas): az.4 h10.5
      W Versam = Wohnzone (Versam): az.4`,
    centre: `
      D1 Safien = Dorfzone 1 (Safien)
      D2 Safien = Dorfzone 2 (Safien)
      DE Safien = Dorferweiterungszone (Safien)
      D Tenna = Dorfzone (Tenna): h13.5
      D1 Valendas = Dorfzone 1 (Valendas): h11
      D2 Valendas = Dorfzone 2 (Valendas): h14
      D Versam = Dorfzone (Versam): az.8
      DE Versam = Dorferweiterungszone (Versam): az.6`,
    work: `
      G Safien = Gewerbezone (Safien)
      G Valendas = Gewerbezone (Valendas): az.5 h11.5
      Gewerbezone Versam = Gewerbezone (Versam, Genehmigung sistiert)`,
    other: `
      BBZ Safien = Beherbergungszone Ober Gassli (Safien)
      Campingzone Valendas = Campingzone (Valendas)`,
  }),
  municipality(3673, "Domleschg", "Baugesetze der früheren Gemeinden Almens, Paspels, Pratval, Rodels und Tomils", code(1109), "2014-04-22", {
    residential: `
      Wohnzone (Paspels): az.35
      W1 Pratval = Wohnzone 1 (Pratval): az.4
      W2 Pratval = Wohnzone 2 (Pratval): az.5
      W Rodels = Wohnzone (Rodels): az.6 h10.5
      W Tomils = Wohnzone (Tomils): az.6 h10.5`,
    mixed: "Gewerbe- und Wohnzone (Paspels): az.5",
    centre: `
      D Almens = Dorfzone (Almens): uz.6 h9
      DE Almens = Dorferweiterungszone (Almens): uz.3 h9
      Dorfzone (Paspels)
      DZ Pratval = Dorfzone (Pratval, kein Anspruch auf AZ 1.0): az1
      D Rodels = Dorfzone (Rodels): h14
      DE Rodels = Dorferweiterungszone (Rodels): az.8 h12
      D Tomils = Dorfzone (Tomils): h12
      DE Tomils = Dorferweiterungszone (Tomils): az.6 h10.5`,
    work: `
      Gewerbezone (Paspels): az.6
      G Tomils = Gewerbezone (Tomils): az.6 h12`,
    other: `
      Bauzone mit Spezialvorschriften (Paspels)
      SZ Pratval = Schlosszone (Pratval)
      ZH Tomils = Zone für Heimstätten (Tomils): az.9 h13.5
      H Tomils = Hotelzone (Tomils)
      SZ Tomils = Schlosszone (Tomils)
      TE Tomils = Zone für touristische Einrichtungen (Tomils)`,
  }),
  municipality(3681, "Avers", "Baugesetz der Gemeinde Avers, Art. 12", code(7615), "2014-02-04", {
    centre: `
      DK = Dorfkernzone
      DZ = Dorfzone: h11`,
    work: "G = Gewerbezone: h12",
    other: "H = Hotelzone: h14.5",
  }),
  municipality(3695, "Sufers", "Baugesetz der Gemeinde Sufers, Art. 12", code(18858), "2022-04-26", {
    residential: `
      W2 = Wohnzone 2: az.55
      W3 = Wohnzone 3: az.8`,
    centre: "D = Dorfzone",
    work: "G = Gewerbezone",
    other: "H = Hotelzone",
  }),
  municipality(3701, "Andeer", "Baugesetz der Gemeinde Andeer, Art. 11", code(19221), "2024-08-13", {
    residential: "W2 = Wohnzone 2: az.5",
    mixed: "WG = Wohn-Gewerbezone: az.8",
    centre: `
      DK = Dorfkernzone
      DA = Dorfzone Andeer: az.6
      D P/C = Dorfzone Pignia / Clugin: az.8
      DE = Dorferweiterungszone: az.6`,
    work: "G = Gewerbezone",
    other: `
      T = Touristikzone: az.9
      Campingzone`,
  }),
  municipality(3711, "Rongellen", "Baugesetz der Gemeinde Rongellen, Art. 13", code(18311), "2023-05-30", {
    centre: `
      D = Dorfzone: min.5 az.8 h11
      DE = Dorferweiterungszone: min.5 az.6 h11`,
    work: "G = Gewerbezone: az.8 h11",
  }),
  municipality(3712, "Zillis-Reischen", "Baugesetz der Gemeinde Zillis-Reischen, Art. 11", code(14031), "2017-08-22", {
    residential: `
      W 0.35 = Wohnzone 0.35: az.35 h10
      W 0.4 = Wohnzone 0.4: az.4 h10
      W 0.5 = Wohnzone 0.5: az.5 h10`,
    mixed: "GW = Gewerbe-/Wohnzone (Wohnen max. 30 %): az.85 h13.8",
    centre: `
      Ke = Kernzone: h13.5
      D = Dorfzone (vorbehältlich Generellem Gestaltungsplan): az.8 h12.5
      DA = Dorfzone A (AZ gemäss Generellem Gestaltungsplan): h12.5`,
    work: "GN = Gewerbezone Nislas: az.85 h13.8",
    other: "C = Campingzone: h10",
  }),
  municipality(3713, "Ferrera", "Baugesetz der Gemeinde Ferrera, Art. 12", code(8144), "2011-07-05", {
    centre: "D = Dorfzone",
    work: "G = Gewerbezone",
  }),
  municipality(3714, "Rheinwald", "Baugesetze der früheren Gemeinden Hinterrhein, Nufenen und Splügen", code(16123), "2015-05-05", {
    residential: `
      W2 Splügen = Wohnzone 2 (Splügen): min.4 h10
      W3 Splügen = Wohnzone 3 (Splügen): min.6 h12.5`,
    mixed: "WG Splügen = Wohn-/Gewerbezone (Splügen): min.6 h12",
    centre: `
      DK Splügen = Dorfkernzone (Splügen)
      D Splügen = Dorfzone (Splügen): min.6 h12
      D Hinterrhein = Dorfzone (Hinterrhein)
      De Hinterrhein = Dorferweiterungszone (Hinterrhein)
      Dorfzone 1 (Nufenen): h12.5
      Dorfzone 2 (Nufenen): h10`,
    work: `
      G Splügen = Gewerbezone (Splügen): h13
      G Hinterrhein = Gewerbezone (Hinterrhein)
      Stallbau- und Gewerbezone (Nufenen): h14.5`,
    other: `
      TA Splügen = Tourismuszone A (Splügen): min.8 h13
      TB Splügen = Tourismuszone B (Splügen): min.8 h13
      RZ Hinterrhein = Raststättezone (Hinterrhein)
      Campingzone (Splügen)`,
  }),
  municipality(3715, "Muntogna da Schons", "Baugesetze der früheren Gemeinden Donat (Art. 9), Casti-Wergenstein, Lohn und Mathon", code(7671), "2016-04-26", {
    residential: `
      Wohnzone Donat = Wohnzone (Donat): f2 az.4
      Wohnzone Lohn = Wohnzone (Lohn): f2 az.3
      Wohnzone für Einheimische Lohn = Wohnzone für Einheimische (Lohn): f3 az.4
      Wohnzone Mathon = Wohnzone (Mathon): az.4`,
    mixed: "Wohn-Gewerbezone Mathon = Wohn-Gewerbezone (Mathon): az.5",
    centre: `
      Dorfzone Donat = Dorfzone (Donat): f3
      Dorfzone Lohn = Dorfzone (Lohn): f3
      Dorfzone Casti-Wergenstein = Dorfzone (Casti-Wergenstein)
      Dorferweiterungszone Casti-Wergenstein = Dorferweiterungszone (Casti-Wergenstein, mit Quartierplan): az.35
      Dorfkernzone Mathon = Dorfkernzone (Mathon)`,
    work: "Gewerbezone Donat = Gewerbezone (Donat)",
  }),
  municipality(3721, "Bonaduz", "Baugesetz der Gemeinde Bonaduz, Art. 13", code(18323), "2023-04-04", {
    residential: `
      W3 = Wohnzone 3: az.65 h14
      W2 = Wohnzone 2: az.5 h11`,
    mixed: `
      WM3 = Wohnmischzone 3: az.7 h14
      GWM3 = Gewerbemischzone 3 (höchstens 40 % Wohnen): az.8 h14`,
    centre: "KZ = Kernzone (im Gewerbebereich mit Gewerbe im Erdgeschoss bis 1.2 und 17.4 m): az1 h13.4",
    work: `
      IGZ = Industrie- und Gewerbezone: h15
      IGF = Industrie-Gewerbezone Farsch
      APV = Arbeitsplatzzone Vicrusch (reine Gewerbebauten bis 18 m): h14
      E = Zone für Energieverteilanlagen`,
    other: "BH = Bahnhofzone: h14",
  }),
  municipality(3722, "Domat/Ems", "Baugesetz der Gemeinde Domat/Ems, Art. 9", code(17638), "2022-09-06", {
    residential: `
      W2 = Wohnzone 2: az.6 h10
      W3 = Wohnzone 3: az.8 h12.5
      W4 = Wohnzone 4: az1 h15.3`,
    centre: `
      Kernzone A: f4 h14
      Kernzone B: f4 h14
      Kernzone C: f4 h14
      Kernzone D: f3 h11
      Kernzone E: f4 h14`,
    work: `
      Gewerbezone: h13.5
      Industriezone A
      Industriezone B: h19.5
      Industriezone C (mit Arealplan)
      Zone für Energieanlagen`,
    other: "Bahnhofzone",
  }),
  municipality(3723, "Rhäzüns", "Baugesetz der Gemeinde Rhäzüns, Art. 12", code(20117), "2025-03-18", {
    residential: `
      W3 = Wohnzone 3: az.8 h14
      W2 = Wohnzone 2: az.6 h11`,
    mixed: `
      WM3 = Wohnmischzone 3: az.8 h14
      WM2 = Wohnmischzone 2: az.6 h12`,
    centre: `
      D3 = Dorfzone 3: min.8 h14
      D2 = Dorfzone 2: min.6 h12`,
    work: `
      GZ = Gewerbezone: az.7 h14
      IG = Industrie- und Gewerbezone: az1 h15`,
    other: `
      SZ = Schlosszone
      BH = Bahnhofzone: h12`,
  }),
  municipality(3731, "Felsberg", "Baugesetz der Gemeinde Felsberg, Art. 16", code(20649), "2026-04-14", {
    residential: `
      W2A = Wohnzone W2A: bmz2.4
      W2 = Wohnzone W2: bmz2.4
      W3 = Wohnzone W3: bmz3`,
    mixed: `
      G2 = Gemischte Zone G2: bmz2.4
      G3 = Gemischte Zone G3: bmz3
      Dienstleistungszone: bmz3`,
    centre: `
      Dorfkernzone Altdorf A
      Dorfkernzone Altdorf B
      Dorfkernzone Neudorf`,
    work: `
      Gewerbezone
      Lagerzone`,
  }),
  municipality(3732, "Flims", "Baugesetz der Gemeinde Flims, Art. 26", code(20399), "2026-03-17", {
    residential: `
      Wohnzone A: az.35
      Wohnzone B: az.55
      Wohnzone C: az.7`,
    centre: `
      Kernzone I
      Kernzone II`,
    work: "Gewerbezone",
    other: `
      Hotelzone: az.8
      Touristische Gewerbezone`,
  }),
  municipality(3733, "Tamins", "Baugesetz der Gemeinde Tamins, Art. 11", code(2928), "2016-11-15", {
    residential: `
      W1 = Wohnzone 1: az.3
      W2 = Wohnzone 2: az.5
      W3 = Wohnzone 3: az.7`,
    mixed: `
      WG2 = Wohn-Gewerbezone 2 (Wohnen max. 60 % der AZ): az.5
      WG3 = Wohn-Gewerbezone 3 (Wohnen max. 60 % der AZ): az.7`,
    centre: "DKZ = Dorfkernzone",
    work: "G = Gewerbezone: az.8",
  }),
  municipality(3734, "Trin", "Baugesetz der Gemeinde Trin, Art. 17", code(20407), "2026-03-03", {
    residential: `
      W3 = Wohnzone 3: uz.35 h13
      W2 = Wohnzone 2: uz.3 h11
      W1 = Wohnzone 1: uz.3 h10`,
    mixed: "WM3 = Wohnmischzone 3: uz.35 h13",
    centre: `
      D = Dorfzone
      DE3 = Dorferweiterungszone 3: uz.35 h13
      DER = Dorferweiterungszone Ruegna: uz.3 h14.5
      DE2 = Dorferweiterungszone 2: uz.35 h11.5`,
    work: `
      G = Gewerbezone: h14
      K = Kraftwerkzone: h14`,
    other: "Campingzone",
  }),
  municipality(3746, "Zernez", "Baugesetze der früheren Gemeinden Zernez (Art. 11), Lavin (Art. 51) und Susch (Art. 39)", code(9937), "2014-04-29", {
    residential: `
      W2 Zernez = Wohnzone 2 (Zernez): az.5
      W3 Zernez = Wohnzone 3 (Zernez): az.6
      Zona d'abitar Pragliver Lavin = Zona d'abitar Pragliver (Lavin)
      Wohnzone Susch = Wohnzone (Susch): f2`,
    mixed: "Wohn-Gewerbezone Zernez = Wohn-Gewerbezone (Zernez, AZ 1.0 bei über 60% Gewerbeanteil): az.6",
    centre: `
      Dorfzone 1 Zernez = Dorfzone alt (Zernez)
      Dorfzone 2 Zernez = Dorfzone neu (Zernez)
      Zona dal cumün Lavin = Zona dal cumün (Lavin)
      Dorfzone Susch = Dorfzone (Susch): f2`,
    work: `
      Gewerbezone Zernez = Gewerbezone (Zernez)
      Materialaufbereitungszone Zernez = Materialaufbereitungszone (Zernez)
      Zona da lavur e da servezzan Lavin = Zona da lavur e da servezzan (Lavin)
      Gärtnereizone Susch = Gärtnereizone (Susch): f2`,
    other: `
      Hotelzone Zernez = Hotelzone (Zernez)
      Campingzone`,
  }),
  municipality(3752, "Samnaun", "Baugesetz der Gemeinde Samnaun, Art. 14", code(18937), "2023-08-22", {
    residential: "Wohnzone: az.9 h15",
    mixed: "Gemischte Zone: az.9 h15",
    centre: "Dorfzone: h15",
    work: `
      Gewerbezone: az1 h15
      Lagerzone`,
    other: `
      Hotel- und Kurzone: az1.05 h18
      Zone für touristische Einrichtungen`,
  }),
  municipality(3762, "Scuol", "Baugesetze der früheren Gemeinden Scuol (Art. 62), Ardez, Ftan, Guarda, Sent und Tarasp", code(19387), "2022-10-11", {
    residential: `
      W1 Scuol = Wohnzone 1 S-charl (Scuol): az.25
      W2 Scuol = Wohnzone 2 (Scuol): az.45
      W3 Scuol = Wohnzone 3 (Scuol): az.65
      W4 Tarasp = Wohnzone W4 (Tarasp): az1
      W2 Tarasp = Wohnzone W2 (Tarasp): az.65
      WZC Tarasp = Wohnzone Curtin (Tarasp, nach Generellem Gestaltungsplan)
      Zona d'abitar Ftan = Zona d'abitar (Ftan): az.45 h10.5
      Zona d'abitar Fionas = Zona d'abitar Fionas (Ftan): az.5 h11
      ZA Ardez = Zona d'abitar (Ardez)
      Zona d'abitar Sent = Zona d'abitar (Sent)
      Wohnzone Guarda = Wohnzone (Guarda, nach Quartierplan)`,
    mixed: `
      Wohn- und Gewerbezone Guarda = Wohn- und Gewerbezone (Guarda): az.7
      Zona d'abitar e d'industria Ftan = Zona d'abitar e d'industria (Ftan)
      ZMA Ardez = Zona da mansteranza e d'abitar (Ardez)
      Zona d'abitar e mansteranza Sent = Zona d'abitar e mansteranza (Sent)`,
    centre: `
      DK Scuol = Dorfkernzone (Scuol)
      KZ Scuol = Kernzone (Scuol): az1.1
      DZ Tarasp = Dorfzone (Tarasp, Neubauten): az1
      Kernzone Guarda = Kernzone (Guarda)
      Zona da cumün Ftan = Zona da cumün (Ftan): uz.35
      Zona da cumün Quadras = Zona da cumün Quadras (Ftan, mit Arealplan): h12
      Zona da cumün ingrondida Ftan = Zona da cumün ingrondida (Ftan): az.6 h12
      ZC Ardez = Zona dal cumün (Ardez)
      ZIC Ardez = Zona d'ingrondimaint dal cumün (Ardez)
      Zona da cumün Sent = Zona da cumün (Sent)
      Zona da cumün schlargiada Sent = Zona da cumün schlargiada (Sent)`,
    work: `
      G Scuol = Gewerbezone (Scuol): az1
      GS Scuol = Gewerbezone Sot Ruinas (Scuol)
      GZ Tarasp = Gewerbezone (Tarasp): az1
      ZM Ardez = Zona da mansteranza (Ardez)
      Zona da mansteranza Sent = Zona da mansteranza (Sent)`,
    other: `
      H Scuol = Hotelzone (Scuol): az1
      T Scuol = Tourismuszone (Scuol)
      N Scuol = Bauzone Nairs (Scuol)
      HZ Tarasp = Hotelzone (Tarasp, nach Generellem Gestaltungsplan)
      TZ Tarasp = Tourismuszone (Tarasp)
      Hotelzone Guarda = Hotelzone (Guarda, nach Arealplan)
      Zona Hotel Paradis = Zona Hotel Paradis (Ftan, nach Generellem Gestaltungsplan)
      Zona da l'institut Ftan = Zona da l'institut (Ftan): h15
      Zona d'achampar Sent = Zona d'achampar (Sent)`,
  }),
  municipality(3764, "Valsot", "Ledscha da fabrica dal cumün da Valsot, Art. 17", code(20642), "2026-02-09", {
    residential: `
      ZA = Zona d'abitar: az.5
      ZAC = Zona d'abitar Chaflur (cun plan d'areal)`,
    mixed: "ZMA = Zona da mansteranza e d'abitar (almain 60 % mansteranza): az.9",
    centre: "ZC = Zona da cumün",
    work: "ZM = Zona da mansteranza",
  }),
  municipality(3781, "Bever", "Baugesetz der Gemeinde Bever, Art. 15", code(7714), "2019-03-19", {
    residential: `
      W2A = Wohnzone 2 A: az.39
      W2B = Wohnzone 2 B: az.45`,
    mixed: "Gewerbe-/Wohnzone",
    centre: `
      Dorfkernzone
      Dorfzone: az.63`,
    other: `
      Hotelzone: az1.15
      Bahnhofzone: az.9`,
  }),
  municipality(3782, "Celerina/Schlarigna", "Baugesetz der Gemeinde Celerina/Schlarigna, Art. 52", code(15508), "2014-05-13", {
    residential: `
      Wohnzone A: az.6
      Wohnzone B: az.4
      Wohnzone C: az.2
      Zone für öffentlichen und einheimischen Wohnungsbau: az.6`,
    mixed: `
      Wohn-Gewerbezone D (höchstens 3/4 Wohnen): az.8
      Wohn-Gewerbezone E (höchstens 1/3 Wohnen): az.6
      Wohn-Gewerbezone F (Hotelanteil vorgeschrieben): az.6`,
    centre: `
      Dorfzone
      Dorferweiterungszone (Festlegung im Einzelfall): az.6`,
    work: "Gewerbezone",
  }),
  municipality(3783, "Madulain", "Baugesetz der Gemeinde Madulain, Art. 10", code(5744), "2011-02-14", {
    residential: `
      WA = Wohnzone A: az.4
      WB = Wohnzone B: az.2
      WO = Wohnzone für Ortsansässige: az.4`,
    centre: `
      KZ = Kernzone
      KEZ = Kernerweiterungszone: az.5`,
    work: "G = Gewerbezone: az.8",
    other: `
      HZ = Hotelzone: az1
      Campingzone`,
  }),
  municipality(3784, "Pontresina", "Baugesetz der Gemeinde Pontresina, Art. 60", code(21068), "2026-06-30", {
    residential: `
      W4 = Wohnzone W4: az.65
      W4 Laret = Wohnzone W4 Laret (Vorschriften der Wohnzone W4, vorbehältlich Generellem Gestaltungsplan): az.65
      W3 = Wohnzone W3: az.55
      W2A = Wohnzone W2A: az.4
      W2B = Wohnzone W2B: az.3`,
    mixed: "Wohn- und Gewerbezone (Wohnen max. 70 % der Geschossfläche): az1",
    centre: `
      Dorfkernzone (AZ 1.0 als Richtwert)
      Dorfkernzone Laret (AZ 1.0 als Richtwert)
      Kernzone: az1`,
    work: `
      Gewerbezone: az1
      Lagerplatzzone`,
    other: `
      Hotelzone: az1
      Hotelzone Sportpavillon: az1
      Hotelzone Post
      Campingzone`,
  }),
  municipality(3785, "La Punt Chamues-ch", "Baugesetz der Gemeinde La Punt Chamues-ch, Art. 16", code(19298), "2024-09-03", {
    residential: `
      WA = Wohnzone A: az.3
      WB = Wohnzone B: az.35
      WC = Wohnzone C: az.4`,
    mixed: `
      WGZ = Wohn-Gewerbezone (höchstens 50 % Wohnen): az.8
      WGZT = Wohn-Gewerbezone Truochs / La Resgia (mit Quartierplan): az.85`,
    centre: "DZ = Dorfzone",
  }),
  municipality(3786, "Samedan", "Baugesetz der Gemeinde Samedan, Art. 18", code(18367), "2023-09-12", {
    residential: `
      Wohnzone 1: az.3 h10
      Wohnzone 2: az.45 h10.5
      Wohnzone 2 Chiss: az.45 h10.5
      Wohnzone 3: az.6 h13.5
      Wohnzone 3 Cristansains: az.6 h13.5
      Wohnzone 3 Puoz: az.5 h13.5
      Wohnzone 4: az.7 h17.5
      Wohnzone 4 Cristansains: az.8 h13.5
      Wohnzone 4 Promulins: az.8 h16.5`,
    mixed: `
      Gewerbe- und Wohnzone 3: az.7 h13.5
      Gewerbe- und Wohnzone 3P: az.84 h13.5
      Gewerbe- und Wohnzone 4: az.8 h16
      Hotel- und Wohnzone Sper l'En: az.8`,
    centre: "Kernzone: h14.5",
    work: `
      Gewerbezone Cho d'Punt: h12.5
      Gewerbezone Punt Muragl: h12.5
      Zone für Güterumschlag
      Belagsaufbereitungs- und Recyclingzone`,
    other: `
      Bahnhofzone: h16
      Campingzone: h10.5`,
  }),
  municipality(3788, "S-chanf", "Ledscha da fabrica da la vschinauncha da S-chanf, art. 12", code(18711), "2023-12-19", {
    residential: `
      Zona d'abiter: az.65 h12
      Zona d'indigens S-chanf: az.55 h10
      Zona d'indigens Chapella: az.65 h12`,
    mixed: "Zona masdeda: az.65 h12",
    centre: "Zona abiteda da vegl innò",
    work: "Zona da misteraunza: h12",
    other: "Zona d'hotels: h15",
  }),
  municipality(3789, "Sils im Engadin/Segl", "Baugesetz der Gemeinde Sils i.E./Segl, Art. 14", code(18926), "2024-05-14", {
    residential: `
      Allgemeine Zone für Wohnquartiere: az.15
      Zone Wohnquartier Seglias
      Landhauszone: az.1`,
    centre: `
      Dorfkernzone
      Dorferweiterungszone Pas-chs
      Kernzone Fextal (keine Neubauten)`,
    work: "Gewerbezone",
    other: `
      Hotelzone Furtschellas
      Sportzone`,
  }),
  municipality(3790, "Silvaplana", "Baugesetz der Gemeinde Silvaplana, Art. 106", code(16343), "2017-10-24", {
    residential: `
      W0 = Wohnzone 0: bmz2.4
      W1 = Wohnzone I: bmz1.2
      W2 = Wohnzone II: bmz1.05
      W3 = Wohnzone III: bmz.75
      W4 = Wohnzone IV: bmz.6
      W5 = Wohnzone V: bmz.45`,
    centre: `
      DKSJ = Dorfkernzone Surlej: bmz2.4
      DKSN = Dorfkernzone Seglias Nord: bmz2.4
      DK = Dorfkernzonen Silvaplana und Champfèr
      ADSC = Alter Dorfteil Silvaplana und Champfèr`,
    work: "GWZ = Gewerbezone: bmz2.4",
    other: `
      ZTA = Zone für touristische Anlagen: bmz1.05
      HZDK = Hotelzone Dorfkern
      HZB = Hotelzone Brasera (ohne Gastgewerbebetrieb gilt die angrenzende Wohnzone): bmz2.4
      BQ = Bauzone mit rechtskräftiger Quartierplanung`,
  }),
  municipality(3791, "Zuoz", "Baugesetz der Gemeinde Zuoz, Art. 58", code(16765), "2007-08-28", {
    residential: `
      W2 = Wohnzone 2: az.3
      W3a = Wohnzone 3a (Vorgaben des Generellen Gestaltungsplans gehen vor): az.6
      W3 = Wohnzone 3: az.5
      W4 = Wohnzone 4: az.8`,
    mixed: "GW = Gewerbe- und Wohnzone (Wohnen bei Neubauten höchstens 50%): az1",
    centre: `
      DZ = Dorfkernzone: az1
      DEZ = Dorfkernerweiterungszone: az.8`,
    work: "G = Gewerbezone",
    other: `
      LA = Zone Lyceum Alpinum
      CAS = Zone Castell
      HZCA = Hotelzone Crusch Alva
      HZC = Hotelzone Engiadina`,
  }),
  municipality(3792, "Bregaglia", "Leggi edilizie degli ex Comuni di Bondo, Castasegna, Soglio, Stampa e Vicosoprano", code(17507), "2009-12-03", {
    residential: `
      R Bondo = Zona residenziale (Bondo): az.5
      R2 Castasegna = Zona residenziale 2 (Castasegna): az.5
      RB Castasegna = Zona residenziale Brentan per abitazioni primarie (Castasegna): az.5
      R Soglio = Zona residenziale (Soglio, 0.75 con piano di quartiere): az.65
      R3 Stampa = Zona residenziale 3 (Stampa): az.8
      R2 Stampa = Zona residenziale 2 (Stampa): az.6
      R2 La Motta = Zona residenziale piano di quartiere La Motta (Stampa): az.5
      RPQ Valle = Zona residenziale piani di quartiere Stampa-Valle (Stampa): az.7
      R3 Vicosoprano = Zona residenziale 3 (Vicosoprano): az.7
      R2 Vicosoprano = Zona residenziale 2 (Vicosoprano): az.5
      RAP2 = Zona residenziale 2 per abitazioni primarie (Vicosoprano): az.5`,
    mixed: `
      M Bondo = Zona mista (Bondo): az.6
      M Stampa = Zona mista (Stampa): bmz3`,
    centre: `
      N = Zona nucleo (Bondo, Castasegna, Stampa, Vicosoprano)
      PN Soglio = Zona di protezione del nucleo (Soglio)
      VM = Zona villaggio Maloja (Stampa)
      AN Bondo = Zona ampliamento nucleo (Bondo): az.8
      AN3 Castasegna = Zona ampliamento nucleo 3 (Castasegna): az.9
      AN2 Castasegna = Zona ampliamento nucleo 2 (Castasegna): az.7
      AN1 Castasegna = Zona ampliamento nucleo 1 (Castasegna): az.5
      AN Soglio = Zona ampliamento nucleo (Soglio): az.9
      AN3 Stampa = Zona ampliamento nucleo 3 (Stampa): az.9
      AN2 Stampa = Zona ampliamento nucleo 2 (Stampa): az.7
      AN Vicosoprano = Zona ampliamento nucleo (Vicosoprano): az.7`,
    work: `
      A Bondo = Zona artigianale (Bondo): az.8
      A Castasegna = Zona artigianale (Castasegna): az.8
      A Soglio = Zona artigianale (Soglio): az.7 bmz5
      A Stampa = Zona artigianale (Stampa): bmz3
      A1 Vicosoprano = Zona artigianale 1 (Vicosoprano): bmz3
      A2 Vicosoprano = Zona artigianale 2 (Vicosoprano): bmz5`,
    other: `
      AB = Zona albergo Bregaglia (Bondo)
      G = Zona grotti (Bondo)
      Zona cascine (Castasegna)
      MP = Zona Maloja Palace (Stampa)
      MK = Zona Maloja Kulm (Stampa)
      ALB = Zona alberghiera (Vicosoprano): az.6
      Zona di campeggio`,
  }),
  municipality(3804, "Buseno", "Legge edilizia del Comune di Buseno, art. 18", code(14331), "1988-07-11", {
    residential: `
      R3 = Zona residenziale semi-intensiva: f3 az.6
      R2 = Zona residenziale estensiva: f2 az.4`,
    centre: "NV = Zona nucleo del villaggio",
    work: "AR = Zona artigianale: az.8",
  }),
  municipality(3805, "Castaneda", "Legge edilizia del Comune di Castaneda, art. 12", code(4252), "2014-08-26", {
    residential: `
      R = Zona residenziale: az.5
      RAP = Zona residenziale per abitazioni primarie: az.5`,
    centre: `
      N = Zona nucleo
      V = Zona villaggio: az.9`,
    work: "A = Zona artigianale",
    other: "C = Zona di cura",
  }),
  municipality(3808, "Rossa", "Legge edilizia del Comune di Rossa, art. 14", code(3212), "2012-05-22", {
    residential: "R = Zona residenziale: az.5",
    centre: `
      N = Zona nucleo
      V = Zona villaggio: az.9`,
    work: `
      A = Zona artigianale: az.6
      Zona pescicoltura`,
  }),
  municipality(3810, "Santa Maria in Calanca", "Legge edilizia del Comune di Santa Maria in Calanca, art. 12", code(14316), "2010-05-11", {
    residential: "R = Zona residenziale: az.5",
    centre: `
      N = Zona nucleo
      AN = Zona villaggio: az.9`,
    work: "A = Zona artigianale: az.6",
  }),
  municipality(3821, "Lostallo", "Legge edilizia del Comune di Lostallo, art. 12", code(14024), "2020-06-23", {
    residential: `
      R2 = Zona residenziale 2: az.5
      R3 = Zona residenziale 3: az.6
      R4 = Zona residenziale 4: az.8`,
    centre: `
      N = Zona nucleo
      V = Zona villaggio: az.8`,
    work: `
      A = Zona artigianale: bmz4
      I = Zona industriale: bmz5
      I Camp di Polac = Zona industriale Camp di Polac: bmz5
      C = Zona commerciale (secondo il piano generale delle strutture)`,
  }),
  municipality(3822, "Mesocco", "Legge edilizia del Comune di Mesocco, art. 15", code(18181), "2023-04-04", {
    residential: `
      R2 = Zona residenziale 2: az.5
      R2PSG = Zona residenziale 2 P. S. Giacomo: az.3
      R2C = Zona residenziale 2 Cebbia: az.3
      R3 = Zona residenziale 3: az.7
      R4 = Zona residenziale 4: az.9`,
    mixed: `
      M2 = Zona mista 2: az.6
      M3 = Zona mista 3: az.8`,
    centre: `
      N = Zona nucleo
      AN2 = Zona ampliamento nucleo 2: az.6
      AN3 = Zona ampliamento nucleo 3: az.8
      AN4 = Zona ampliamento nucleo 4: az1`,
    work: `
      A = Zona artigianale: bmz3
      FM = Zona fonte minerale: bmz3`,
    other: `
      AA = Zona alberghiera Acuforta: az.9
      ALB = Zona Albarella
      IT = Zona per insediamenti turistici
      ITF = Zona per insediamenti turistici Frach (sospesa)
      Zona di campeggio`,
  }),
  municipality(3823, "Soazza", "Legge edilizia del Comune di Soazza, art. 12", code(13582), "2019-04-17", {
    residential: `
      RU2 = Zona residenziale estensiva a 2 piani: az.5
      R2 = Zona residenziale semi-intensiva a 2 piani: az.6`,
    centre: `
      NV = Zona nucleo storico
      NT2 = Zona nucleo di tamponamento a 2 piani: az.9
      NT3 = Zona nucleo di tamponamento a 3 piani: az1.1`,
    work: "Ar D = Zona artigianale: bmz4",
  }),
  municipality(3831, "Cama", "Legge edilizia del Comune di Cama, art. 20", code(13149), "2016-06-30", {
    residential: `
      R2 = Zona residenziale estensiva: f2 az.5
      R3 = Zona residenziale semi-estensiva: f3 az.6`,
    mixed: "ZM = Zona mista (costruzioni con abitazione): f3 az.6",
    centre: "NV = Zona nucleo del villaggio",
    work: `
      IN = Zona industriale (solo come piano direttore): bmz2.5
      AR = Zona artigianale (solo come piano direttore)`,
    other: `
      ZG = Zona grotti
      ZV = Zona Val Cama`,
  }),
  municipality(3832, "Grono", "Leggi edilizie degli ex comuni di Grono, Leggia e Verdabbio", code(15979), "2012-05-15", {
    residential: `
      R4 Grono = Zona residenziale 4 (Grono): az1
      R3 Grono = Zona residenziale 3 (Grono): az.8
      R2 Grono = Zona residenziale 2 (Grono): az.5
      R1 Grono = Zona residenziale 1 (Grono): az.4
      Zona residenziale Leggia = Zona residenziale (Leggia): az.5
      R3 Verdabbio = Zona residenziale semi-estensiva (Verdabbio): f3 az.6
      R2 Verdabbio = Zona residenziale estensiva (Verdabbio): f2 az.4`,
    mixed: `
      M3 Grono = Zona mista 3 (Grono): az.8
      M2 Grono = Zona mista 2 (Grono): az.5
      ZM Verdabbio = Zona mista (Verdabbio, costruzioni con abitazione): f3 az.6`,
    centre: `
      N Grono = Zona nucleo (Grono)
      AN3 Grono = Zona ampliamento del nucleo 3 (Grono): az.8
      AN2 Grono = Zona ampliamento del nucleo 2 (Grono): az.6
      Zona villaggio Leggia = Zona villaggio (Leggia)
      NV Verdabbio = Zona nucleo del villaggio (Verdabbio)`,
    work: `
      A Grono = Zona artigianale (Grono): bmz3
      I Grono = Zona industriale (Grono): bmz5
      DS Grono = Zona di deposito sassi (Grono)
      Zona artigianale Leggia = Zona artigianale (Leggia)`,
    other: "C Grono = Zona di cura (Grono)",
  }),
  municipality(3834, "Roveredo (GR)", "Legge edilizia del Comune di Roveredo, art. 15", code(4372), "2015-07-07", {
    residential: `
      R2 PQ = Zona residenziale con piano di quartiere: az.4
      R2 = Zona residenziale 2: az.5
      R3 = Zona residenziale 3: az.7
      R3-PdA = Zona residenziale, piano di area Ricucitura, comparto A
      R4 = Zona residenziale 4: az.8`,
    mixed: "ZM = Zona artigianale-residenziale (IS se SPc residenziale oltre 30 %, altrimenti IE 4.0): az.8",
    centre: `
      NV = Zona nucleo
      NN = Zona nucleo di nuova formazione: az1
      NN-PdA = Zona nucleo di nuova formazione, piano di area Ricucitura, comparto B
      NN-PQ = Zona nucleo di nuova formazione, piano di quartiere particella 947: az1`,
    work: "AR-IN = Zona artigianale-industriale: bmz4",
    other: "ZC = Zona di cura: az.8",
  }),
  municipality(3835, "San Vittore", "Legge edilizia del Comune di San Vittore, art. 15", code(20003), "2013-05-07", {
    residential: `
      R2 = Zona residenziale 2: az.5
      R3 = Zona residenziale 3: az.8`,
    centre: `
      N = Zona nucleo
      AN2 = Zona ampliamento nucleo 2: az.8
      AN3 = Zona ampliamento nucleo 3: az1`,
    work: `
      IN1 = Zona industriale 1: bmz3
      IN2 = Zona industriale 2: bmz5`,
    other: "MS = Zona mista stazione",
  }),
  municipality(3837, "Calanca", "Leggi edilizie degli ex comuni di Arvigo, Braggio, Cauco e Selma", code(16290), "2021-02-23", {
    residential: `
      R Arvigo = Zona residenziale (Arvigo): az.5
      R2 Braggio = Zona residenziale a due piani (Braggio): f2 az.3
      R2 Selma = Zona residenziale estensiva (Selma): f2 az.4
      R2-II. tappa Selma = Zona residenziale estensiva, II. tappa (Selma): f2 az.4`,
    centre: `
      N Arvigo = Zona nucleo (Arvigo)
      AN Arvigo = Zona ampliamento nucleo (Arvigo): az.6
      NT Braggio = Zona nucleo tradizionale (Braggio)
      N Cauco = Zona nucleo (Cauco)
      V Cauco = Zona villaggio (Cauco): az.6
      NV Selma = Zona nucleo del villaggio (Selma)`,
    work: `
      A Arvigo = Zona artigianale (Arvigo): bmz2
      I Arvigo = Zona industriale (Arvigo): bmz4
      AR Selma = Zona artigianale (Selma): f1`,
    other: "IT Cauco = Zona per infrastrutture turistiche (Cauco): az.6",
  }),
  municipality(3847, "Val Müstair", "Baugesetz der Gemeinde Val Müstair, Art. 13", code(20201), "2024-09-24", {
    residential: "W2 = Wohnzone 2: az.5 h11.5",
    mixed: "GW = Gewerbe- und Wohnzone: az.8 h13",
    centre: `
      DA = Dorfzone A: h13.5
      DB = Dorfzone B: h12.5`,
    work: "G = Gewerbezone: h13.5",
    other: `
      T = Touristikzone: az.6 h12.5
      HA = Hotelzone A: h15.5
      HB = Hotelzone B La Sassa (Masse gemäss Generellem Gestaltungsplan)
      Campingzone`,
  }),
  municipality(3861, "Fideris", "Baugesetz der Gemeinde Fideris, Art. 15", code(19390), "2024-10-15", {
    residential: "W = Wohnzone: az.6 h11.2",
    centre: "DK = Dorfzone: h11.2",
    work: `
      GR = Gewerbezone Rüfi (Wohnen höchstens ein Drittel): az1.5 h11.2
      G = Gewerbezone: h16
      GS = Gewerbezone Spanplattenwerk: h16
      I = Industriezone: h18`,
    other: "ZTE = Zone für touristische Einrichtungen",
  }),
  municipality(3862, "Furna", "Baugesetz der Gemeinde Furna, Art. 10", code(16585), "2021-08-10", {
    residential: `
      WZB = Wohnzone Börtji: az.35 h11
      WZR = Wohnzone Ruedischhus: az.5 h11`,
    mixed: "GMZ = Gewerbemischzone (höchstens 35 % Wohnen): az.6 h11",
    centre: "DZ = Dorfzone: az.8 h11",
    work: "L = Lagerzone: h11",
    other: "ZtE = Zone für touristische Einrichtungen: h11",
  }),
  municipality(3863, "Jenaz", "Baugesetz der Gemeinde Jenaz, Zonenschema", code(8664), "2017-12-19", {
    residential: "W2 = Wohnzone 2: az.45",
    mixed: "GW = Gewerbe-Wohnzone: az.5",
    centre: `
      DI = Dorfzone I
      D II = Dorfzone II: az.65
      De = Dorferweiterungszone: az.6`,
    work: `
      G = Gewerbezone
      GS = Gewerbezone Spannplattenwerk
      I = Industriezone
      KL = Kiesaufbereitungs- und Lagerzone`,
  }),
  municipality(3871, "Klosters", "Baugesetze der früheren Gemeinden Klosters (Art. 17) und Saas i.P. (Art. 9)", code(20415), "2026-05-26", {
    residential: `
      Wa Klosters = Wohnzone a (Klosters): az.55
      Wb Klosters = Wohnzone b (Klosters): az.65
      Wc Klosters = Wohnzone c (Klosters): az.8
      Wd Klosters = Wohnzone d (Klosters): az1
      WA Saas = Wohnzone A (Saas): az.5
      WB Saas = Wohnzone B (Saas): az.3`,
    mixed: `
      GW Klosters = Gewerbe- und Wohnzone (Klosters): az1
      GW Saas = Gewerbe-Wohnzone (Saas): az.5`,
    centre: `
      K Klosters = Kernzone (Klosters)
      D = Dorfzone`,
    work: `
      G Klosters = Gewerbezone (Klosters)
      GZ Saas = Gewerbezone (Saas)
      LZ Saas = Lagerzone (Saas)`,
    other: `
      KU Klosters = Hotel- und Kurzone (Klosters)
      SZOG Klosters = Spezialzone Ober Ganda (Klosters, nach Generellem Gestaltungsplan)
      HZ Saas = Hotelzone (Saas)
      TE Saas = Zone für touristische Einrichtungen (Saas)`,
  }),
  municipality(3881, "Conters im Prättigau", "Baugesetz der Gemeinde Conters im Prättigau, Zonenschema", code(20396), "2026-04-07", {
    residential: `
      Wohnzone: az.6
      Wohnzone für Einheimische: az.6`,
    centre: "Dorfzone: az.7",
  }),
  municipality(3882, "Küblis", "Baugesetz der Gemeinde Küblis, Art. 15", code(8744), "2016-02-02", {
    residential: `
      WZ 2 = Wohnzone 2: min.25 az.6 h11
      WZ 3 = Wohnzone 3: min.25 az.7 h12`,
    mixed: `
      GWZ-A = Gewerbe-Wohnzone A: min.8 h12
      GWZ-B = Gewerbe-Wohnzone B: min.8 h15`,
    centre: `
      DZ K = Dorfzone Küblis: h14
      DZ T = Dorfzone Tälfsch: h8`,
    work: "GZ = Gewerbezone: min.8 h15",
  }),
  municipality(3891, "Luzein", "Baugesetz der Gemeinde Luzein, Art. 14", code(13456), "2019-05-08", {
    residential: `
      W1 = Wohnzone 1: uz.25 h10
      W2 = Wohnzone 2: uz.3 h12
      W3 = Wohnzone 3: uz.35 h14`,
    mixed: "WG3 = Wohn- und Gewerbezone 3: uz.5 h14",
    centre: `
      D = Dorfzone: h14
      DE = Dorferweiterungszone: uz.5 h14`,
    work: `
      G = Gewerbezone: uz.6 h16
      GS = Gewerbezone Sandlöser: h16`,
    other: "H = Hotelzone (nach Generellem Gestaltungsplan)",
  }),
  municipality(3911, "Churwalden", "Baugesetz der Gemeinde Churwalden, Art. 16", code(18034), "2021-02-09", {
    residential: `
      W2 = Wohnzone 2: az.5 h10.5
      W2A = Wohnzone 2A Brambrüesch (Geschossfläche pro Parzelle im Zonenplan): h7.5
      W3 = Wohnzone 3: az.65 h12.5`,
    mixed: "GMZ = Gewerbemischzone: h12.5",
    centre: `
      KA = Kernzone A: h13
      KB = Kernzone B: h10.5
      KP = Kernzone Portal: az1.2 h14.5
      D = Dorfzone: az.6`,
    work: `
      DL = Dienstleistungszone: az.8 h12.5
      GA = Gewerbezone A: h15
      GB = Gewerbezone B: h12.5
      L = Lagerplatzzone`,
    other: `
      KUP = Kurhauszone Passugg: az.3
      BL = Zone für Bildungs- und Lernstätten Riedwiesli: az.25 h15
      HA = Hotelzone A: az1 h14.5
      HB = Hotelzone B (Geschossfläche pro Parzelle im Zonenplan): h10.5
      HZK = Hotelzone Sporthotel Krone
      TZ = Touristikzone: az.8 h10.5
      Campingzone`,
  }),
  municipality(3921, "Arosa", "Baugesetz der Gemeinde Arosa, Art. 11", code(19995), "2023-07-04", {
    residential: `
      WFat = Wohnzone Fatschél
      W4 = Wohnzone 4: uz.3 h17.2
      W3 = Wohnzone 3: uz.3 h14
      W2 = Wohnzone 2: uz.3 h12
      W1 = Wohnzone 1: uz.25 h11.8
      WE4 = Wohnzone für Einheimische 4: uz.4 h17.2`,
    mixed: `
      WM5 = Wohnmischzone 5: uz.5 h17.5
      WMBof = Wohnmischzone Bofel: uz.3 h13.5
      WMHas = Wohnmischzone Hassler’s Boden (ÜZ gemäss Quartierplan): h16`,
    centre: `
      Ka = Kernzone a: h18.5
      Kb = Kernzone b: uz.75 h16.5
      Da = Dorfzone a: h17.2
      Db = Dorfzone b: h15
      Dc = Dorfzone c: h14
      Dd = Dorfzone d: h12`,
    work: `
      Ga = Gewerbezone a: uz.35 h13.7
      Gb = Gewerbezone b: uz.35 h15
      Gc = Gewerbezone c: uz.35 h17`,
    other: `
      HC = Hotelzone Carmenna: uz.75 h23.5
      HV = Hotelzone Vetter`,
  }),
  municipality(3945, "Trimmis", "Baugesetz der Gemeinde Trimmis, Art. 13", code(16776), "2021-06-22", {
    residential: `
      Wohnzone W2: az.55 h10
      Wohnzone W2 mit QPP: az.55 h10
      Wohnzone W2a: az.65 h10
      Wohnzone W3: az.75 h13
      Wohnzone W3 mit QPP: az.75 h13
      Entwicklungszone Wohnen: az.75 h13`,
    mixed: "Gemischte Zone: az.75 h13",
    centre: `
      Dorfzone Trimmis: az1 h13
      Dorfzone Ober Quadera A
      Dorfzone Ober Quadera B: az.3 h13
      Dorfzone Ortsteil Says: az.6 h11
      Dorfkernzone Ortsteil Says: h11`,
    work: `
      Gewerbezone: az1 h14
      Gewerbezone I: az1 h14
      Industriezone: h20
      Lagerzone`,
  }),
  municipality(3946, "Untervaz", "Baugesetz der Gemeinde Untervaz, Art. 13", code(17252), "2016-05-17", {
    residential: `
      WII = Wohnzone II: az.7 h11.5
      WIII = Wohnzone III: az.9 h14.5`,
    mixed: "WM = Wohnmischzone: az.9 h14.5",
    centre: "DK = Dorfkernzone: h14.5",
    work: `
      I = Industriezone
      IGI = Industrie- und Gewerbezone I: h27.5
      IGII = Industrie- und Gewerbezone II: h18.5`,
  }),
  municipality(3951, "Fläsch", "Baugesetz der Gemeinde Fläsch, Art. 13", code(17435), "2022-04-19", {
    centre: `
      KZ = Kernzone: h14
      DZ = Dorfzone: uz.45 h11`,
    other: "Raststättenzone",
  }),
  municipality(3952, "Jenins", "Baugesetz der Gemeinde Jenins, Art. 19", code(20263), "2025-07-01", {
    residential: "W = Wohnzone: az.6 h11.5",
    centre: `
      DZ = Dorfzone: h15
      DEZ = Dorferweiterungszone: az.7 h15`,
    work: `
      G = Gewerbezone: h15
      SPL = Spezialzone Lohnunternehmen: h15`,
    other: `
      HZ = Hotelzone (Folgeplanpflicht)
      RZ = Rebsiedlungszone: h11.5`,
  }),
  municipality(3953, "Maienfeld", "Baugesetz der Stadt Maienfeld, Art. 13", code(11688), "2011-07-05", {
    residential: `
      W1 = Wohnzone 1: az.5 h9
      W2 = Wohnzone 2: az.6 h10.5
      W3 = Wohnzone 3: az.7 h12
      W4 = Wohnzone 4: az.6 h12`,
    mixed: "G = Gemischte Zone: az.9 h12",
    centre: `
      KA = Kernzone, Altstadtzone: h13.8
      KAB = Kernzone, Anpassungszone B (AZ je nach Gebiet 0.1 bis 0.5)
      KAC = Kernzone, Anpassungszone C (Höhe ab öffentlicher Strasse): h14
      D = Dorfzone: az.6 h11`,
    work: `
      IG = Industrie- und Gewerbezone: h13
      I = Industriezone: h13
      Kiesaufbereitungs- und Lagerzone`,
    other: `
      H = Hotelzone: h13
      R = Raststättezone
      Re = Rebsiedlungszone: h11`,
  }),
  municipality(3954, "Malans", "Baugesetz der Gemeinde Malans, Art. 13", code(20163), "2025-07-01", {
    residential: `
      WA = Wohnzone A: az.45
      WB = Wohnzone B: az.65
      WB1 = Wohnzone B1: az.65
      WC = Wohnzone C: az.9`,
    mixed: `
      WG A = Wohn-Gewerbezone A (höchstens 70 % Wohnen): az.65
      WG B = Wohn-Gewerbezone B: az.65`,
    centre: `
      DK = Dorfkernzone
      ÜZ = Übergangszone: az.55`,
    work: "G = Gewerbezone",
  }),
  municipality(3955, "Landquart", "Baugesetz der Gemeinde Landquart, Art. 20", code(21077), "2026-06-30", {
    residential: `
      W1 = Wohnzone 1: az.3 h10.5
      W2 = Wohnzone 2: az.48 h12
      W2a = Wohnzone 2a: az.53 h12
      W2b = Wohnzone 2b: az.6 h12
      W3 = Wohnzone 3: az.6 h12.5
      W3a = Wohnzone 3a: az.65 h12.5
      W4 = Wohnzone 4: az.8 h15.5
      W5 = Wohnzone 5: az1 h18.5
      W6 = Wohnzone 6: az1.2 h21
      Wohnzone Mastrils: az.5 h11.5`,
    mixed: `
      Wohnmischzone: az.45 h10.5
      Gewerbemischzone: az.7 h13.5`,
    centre: `
      Kernzone Igis (AZ gemäss Generellem Gestaltungsplan)
      Kernzone Mastrils: h13.5
      Z1 = Zentrumszone 1 Landquart: az1.4 h21
      Z2 = Zentrumszone 2 RhB (Wohnanteil max. 50 %): az1.5 h18
      Z3 = Zentrumszone 3 Urbane Zone: az1.5 h21
      Z4 = Zentrumszone 4 Campuszone (Wohnanteil max. 20 %): az1 h17
      Z5 = Zentrumszone 5 Tardis (Wohnanteil max. 5 %): az1.8 h24`,
    work: `
      Gewerbezone: h13.5
      Industriezone: h23`,
    other: "Campingzone",
  }),
  municipality(3961, "Grüsch", "Baugesetz der Gemeinde Grüsch, Art. 15", code(19210), "2024-04-22", {
    residential: `
      W2 = Wohnzone 2: az.55
      W3 = Wohnzone 3: az.8
      WB = Wohnzone Bahnhof: az.9
      WS = Wohnzone Sagaplatz (nach Arealplan)`,
    centre: `
      DA = Dorfzone A
      DB = Dorfzone B
      DE = Dorferweiterungszone: az.8
      D PZ = Dorfzone Pussanal-Zwy: az.6`,
    work: `
      G = Gewerbezone
      I = Industriezone`,
    other: `
      H = Hotelzone: az.85
      F1 = Ferienhauszone 1: az.2
      F2 = Ferienhauszone 2: az.4`,
  }),
  municipality(3962, "Schiers", "Baugesetz der Gemeinde Schiers, Art. 74", code(18635), "2023-12-04", {
    residential: `
      Wohnzone 2: az.5
      Wohnzone 3: az.65
      Wohnzone 4: az.85`,
    mixed: `
      Wohn- und Gewerbezone 1: az.65
      Wohn- und Gewerbezone 2
      Gewerbe- und Wohnzone 3`,
    centre: `
      Dorfkernzone
      Kernzone Bahnhof
      Dorfzone`,
    work: "Industriezone",
  }),
  municipality(3972, "Seewis im Prättigau", "Baugesetz der Gemeinde Seewis, Art. 13", code(10963), "2019-05-07", {
    residential: "W = Wohnzone: uz.4 h9",
    mixed: "GMZ = Gewerbemischzone (nur betriebsgebundenes Wohnen): h14",
    centre: `
      KZ = Kernzone
      DZ = Dorfzone: uz.4 h12`,
    work: `
      G = Gewerbezone: h14
      I = Industriezone: h20`,
    other: "H = Hotelzone: uz.4 h15",
  }),
  municipality(3981, "Breil/Brigels", "Baugesetze der früheren Gemeinden Breil/Brigels, Waltensburg/Vuorz und Andiast, Zonenschemas", code(18097), "2016-10-17", {
    residential: `
      W1 Breil/Brigels = Wohnzone 1 (Breil/Brigels): uz.3 h9
      W2 Breil/Brigels = Wohnzone 2 (Breil/Brigels): uz.3 h11
      W3 Breil/Brigels = Wohnzone 3 (Breil/Brigels): uz.3 h13
      W2 Waltensburg/Vuorz = Wohnzone W2 (Waltensburg/Vuorz): az.5
      WE2 Waltensburg/Vuorz = Wohnzone WE2 (Waltensburg/Vuorz): az.5
      W3 Waltensburg/Vuorz = Wohnzone W3 (Waltensburg/Vuorz): az.6
      H2 Andiast = Wohnzone 2 (Andiast): az.6`,
    mixed: `
      WMZ 2 Breil/Brigels = Wohnmischzone 2 (Breil/Brigels): uz.3 h11
      WMZ 3 Breil/Brigels = Wohnmischzone 3 (Breil/Brigels): uz.35 h13`,
    centre: `
      D Breil/Brigels = Dorfzone (Breil/Brigels)
      DE2 Breil/Brigels = Dorferweiterungszone 2 (Breil/Brigels): uz.3 h11
      D Waltensburg/Vuorz = Dorfzone (Waltensburg/Vuorz)
      DE2 Waltensburg/Vuorz = Dorferweiterungszone DE2 (Waltensburg/Vuorz): az.6
      DE3 Waltensburg/Vuorz = Dorferweiterungszone DE3 (Waltensburg/Vuorz): az.8
      V Andiast = Dorfzone (Andiast)
      VE 2 Andiast = Dorferweiterungszone 2 (Andiast): az.6
      VE 3 Andiast = Dorferweiterungszone 3 (Andiast): az.7`,
    work: `
      GMZ Breil/Brigels = Gewerbemischzone (Breil/Brigels): uz.4 h13
      G Breil/Brigels = Gewerbezone (Breil/Brigels): h11
      GW Waltensburg/Vuorz = Gewerbezone (Waltensburg/Vuorz): az.8`,
    other: `
      Mischzone für Beherbergungsbetriebe Breil/Brigels = Mischzone für Beherbergungsbetriebe und Betriebsstätten (Breil/Brigels): h14
      ZBZ Breil/Brigels = Zone für touristisch bewirtschaftete Zweitwohnungen (Breil/Brigels)
      ZTE Breil/Brigels = Zone für touristische Einrichtungen (Breil/Brigels)
      T Waltensburg/Vuorz = Touristikbauzone (Waltensburg/Vuorz): az.6`,
  }),
  municipality(3982, "Disentis/Mustér", "Baugesetz der Gemeinde Disentis/Mustér, Art. 15", code(18098), "2009-05-26", {
    residential: `
      W1 = Wohnzone 1: min.3 az.45 h8.5
      W2 = Wohnzone 2: min.35 az.55 h11
      W3 = Wohnzone 3: min.4 az.7 h14
      W4 = Wohnzone 4: min.45 az.85 h16`,
    mixed: `
      WM2 = Wohnmischzone 2: min.35 az.55 h11
      WM3 = Wohnmischzone 3: min.4 az.7 h14`,
    centre: `
      K = Kernzone: h14
      D = Dorfzone: h11
      DE = Dorferweiterungszone: min.4 az.7 h11`,
    work: `
      G = Gewerbezone: min.4 az1 h16
      G-P = Gewerbezone Pignola: min.4 az1 h16`,
    other: `
      SA = Spezialzone Acla da Fontauna (bei Arealplanpflicht nur Richtwerte): min.8 az1 h20
      SR = Spezialzone Catrina (Masse gemäss Arealplan)
      SD = Spezialzone Disentiserhof: min.8 az1 h20
      B = Bahnhofzone: h11
      T = Zone für touristische Einrichtungen: h16
      Campingzone`,
  }),
  municipality(3983, "Medel (Lucmagn)", "Baugesetz der Gemeinde Medel (Lucmagn), Art. 19", code(20315), "2026-01-13", {
    centre: `
      D = Dorfzone
      DE1 = Dorferweiterungszone 1: uz.4 h10
      DE2 = Dorferweiterungszone 2: uz.4 h12`,
    work: `
      G = Gewerbezone: uz.6 h12
      Lagerzone`,
    other: "H = Hotelzone: uz.6 h12",
  }),
  municipality(3985, "Sumvitg", "Baugesetz der Gemeinde Sumvitg, Art. 44", code(17466), "1999-10-26", {
    residential: `
      H-A = Wohnzone A: az.6
      H-B = Wohnzone B: az.5`,
    mixed: "MH = Gewerbe- und Wohnzone: az.8",
    centre: `
      V = Dorfzone
      VE 3 = Dorferweiterungszone 3: az.8
      VE 2 = Dorferweiterungszone 2: az.7`,
    work: "M = Gewerbezone",
    other: `
      H = Hotelzone Tenigerbad (AZ nur für die 2. Erschliessungsetappe): az.5
      Campingzone`,
  }),
  municipality(3987, "Trun", "Lescha da baghegiar Trun, Art. 52, und lescha da baghegiar da Schlans, Art. 51", code(1273), "2003-09-09", {
    residential: `
      H2 Trun = Zona da habitar 2 (Trun): az.5
      H3 Trun = Zona da habitar 3 (Trun): az.65
      H Schlans = Zona d'habitar (Schlans): az.5`,
    mixed: `
      M2 Trun = Zona d'habitar e da mistregn 2 (Trun, 0.6 mo per baghetgs da mistregn): home.5 az.6
      M3 Trun = Zona d'habitar e da mistregn 3 (Trun, 0.8 mo per baghetgs da mistregn): home.65 az.8`,
    centre: `
      V Trun = Zona dil vitg (Trun)
      VA Trun = Zona d'adattaziun al vitg (Trun): az.6
      V Schlans = Zona dil vitg (Schlans)
      VE Schlans = Zona dil vitg engrondida (Schlans)`,
    work: "Mi Trun = Zona da mistregn (Trun)",
  }),
  municipality(3988, "Obersaxen Mundaun", "Baugesetze der früheren Gemeinden Obersaxen (Art. 61), Flond (Art. 46) und Surcuolm (Anhang 1)", code(21024), "1994-09-26", {
    residential: `
      W1 Obersaxen = Wohnzone 1 (Obersaxen): min.3 az.5
      W2 Obersaxen = Wohnzone 2 (Obersaxen): min.3 az.5
      ZE Obersaxen = Zone für Einheimische (Obersaxen): min.3 az.5
      W Flond = Wohnzone (Flond): az.5
      Wohnzone I Surcuolm = Wohnzone I (Surcuolm): az.4
      Wohnzone II Surcuolm = Wohnzone II (Surcuolm): az.45
      Wohnzone III Surcuolm = Wohnzone III (Surcuolm): az.5`,
    mixed: `
      Gemischte Zone Surcuolm = Gemischte Zone (Surcuolm): az.6
      Wohnmischzone 2 Surcuolm = Wohnmischzone 2 (Surcuolm): az.45`,
    centre: `
      DZ Obersaxen = Dorfzone (Obersaxen)
      DE Obersaxen = Dorferweiterungszone (Obersaxen): min.4 az.7
      D Flond = Dorfzone (Flond)
      DE Flond = Dorferweiterungszone (Flond): az.6
      Dorfkernzone Surcuolm = Dorfkernzone (Surcuolm): az.6`,
    work: `
      G Obersaxen = Gewerbezone (Obersaxen): az.7
      G Flond = Gewerbezone (Flond)
      Gewerbezone Surcuolm = Gewerbezone (Surcuolm)`,
    other: `
      HO Obersaxen = Hotelzone (Obersaxen): min.6 az1
      HGK Obersaxen = Zone für Hotel, Gesundheit und Kultur (Obersaxen)
      HZ Obersaxen = Hofzone (Obersaxen, Landwirtschaft und Kleingewerbe)
      T Obersaxen = Touristikzone (Obersaxen)
      Campingzone Surcuolm = Campingzone (Surcuolm)`,
  }),
]);
