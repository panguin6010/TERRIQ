import type { Polygon, Position } from "geojson";
import { expect, it } from "vitest";
import ag from "@/cantons/ag";

const inside = ([x, y]: Position, ring: Position[]) =>
  ring.reduce((odd, [ax, ay], i) => {
    const [bx, by] = ring[(i || ring.length) - 1]!;
    return ay! > y! !== by! > y! && x! < ((bx! - ax!) * (y! - ay!)) / (by! - ay!) + ax! ? !odd : odd;
  }, false);
const plan = (bfs: number) => ag.fetchExactZones!({ bfs, name: "", bbox: [0, 0, 0, 0] });
const zonesAt = (zones: Awaited<ReturnType<typeof plan>>, point: Position) =>
  zones.filter(({ geometry }) => {
    const [outer, ...holes] = (geometry as Polygon).coordinates;
    return inside(point, outer!) && !holes.some((hole) => inside(point, hole));
  });

it("AG draws every zone of Zofingen's plan with the figures of its building code", async () => {
  const zones = await plan(4289);
  expect(new Set(zones.map(({ code }) => code))).toEqual(
    new Set(["W2", "W3", "W4", "WA2", "WA3", "WA4", "N", "A", "SB", "AR", "ÖBA", "GR", "GG", "PG"]));
  expect(zones.find(({ code }) => code === "W3")).toMatchObject({ use: "residential", floors: 3, azMax: 0.6 });
  expect(new Set(zones.map(({ sourceId }) => sourceId)).size).toBe(zones.length);
});

/** Compared by eye with the approved plans on 2026-12-29. */
it("AG finds known plots of Zofingen in their zone, once", async () => {
  const zones = await plan(4289);
  const at = (point: Position) => zonesAt(zones, point);
  const known: [plot: string, point: Position, code: string][] = [
    ["1817", [2637766, 1238313], "WA4"],
    ["754", [2638299, 1237942], "WA3"],
    ["2286", [2638620, 1236944], "WA3"],
    ["212", [2638590, 1238638], "W3"],
    ["3734", [2637788, 1237110], "W3"],
    ["2645", [2637723, 1237295], "W4"],
    ["1565", [2638209, 1237296], "WA4"],
    ["3351", [2639012, 1236529], "W2"],
    ["3670", [2638715, 1237069], "W2"],
    ["1212", [2638419, 1237685], "A"],
    ["1547", [2638185, 1237486], "SB"],
  ];
  for (const [plot, point, code] of known) expect(at(point).map((zone) => zone.code), plot).toEqual([code]);
  // Industrial land until 2021.
  expect(at(known.find(([plot]) => plot === "1565")![1])[0]?.documentUrl).toBe("https://oereblex.ag.ch/api/attachments/8261");
});

it.each<[town: string, bfs: number, codes: string, known: [plot: string, point: Position, code: string][]]>([
  ["Aarau", 4001, "ASA|ASB|OR|ZE3|ZE4|ZE5|ZE6|AW3|AW4|AW5|AR|WO2|WO3|GS2|GS3|WD|ÖN|FR", [
    ["6497", [2647692, 1250366], "WO3"], ["7166", [2646020, 1249555], "ZE4"], ["4466", [2646038, 1249189], "ZE6"], ["1530", [2645810, 1249106], "ASA"],
    ["3941", [2644651, 1249645], "WO2"], ["1042", [2645935, 1249296], "ZE5"], ["4353", [2645923, 1249479], "ZE3"], ["2836", [2646300, 1249654], "AW3"],
    ["617", [2646668, 1249094], "AW5"], ["676", [2647149, 1249130], "AW4"], ["4130", [2646835, 1250276], "WD"], ["2421", [2646540, 1249546], "GS3"],
    ["4242", [2647311, 1250330], "AR"], ["5932", [2648891, 1250584], "OR"], ["3384", [2645900, 1247958], "GS2"],
  ]],
  ["Suhr", 4012, "L|W2|W3|W4|WA|D|K3|K4|A1|A2|SA|OE|GR", [
    ["1739", [2647537, 1248181], "W2"], ["3007", [2647682, 1247047], "L"], ["1463", [2647163, 1248466], "W3"], ["618", [2648108, 1247701], "WA"],
    ["3146", [2647323, 1248356], "W4"], ["3309", [2648802, 1246956], "K3"], ["48", [2649216, 1247842], "A2"], ["754", [2648216, 1247102], "D"],
    ["771", [2648364, 1247244], "K4"], ["380", [2649393, 1248026], "A1"], ["347", [2648953, 1247527], "SA"],
  ]],
  ["Rheinfelden", 4258, "A|WA|WB|WC|A I|A II|A IIa|A III|A IV|ÖBA|Stadtgraben", [
    ["462", [2627332, 1267492], "WA"], ["1291", [2627525, 1268042], "WB"], ["377", [2627411, 1266875], "WC"], ["316", [2627050, 1267238], "A I"],
    ["1919", [2626050, 1266710], "A II"], ["96", [2626392, 1266184], "A IIa"], ["2283", [2627144, 1267588], "A IV"], ["652", [2627837, 1266949], "ÖBA"],
    ["1229", [2626850, 1267331], "Stadtgraben"], ["968", [2626582, 1267157], "A"], ["1412", [2625671, 1266710], "WA"], ["574", [2624602, 1266330], "WB"],
    ["3009", [2625241, 1266432], "WC"], ["1618", [2625467, 1266611], "A II"], ["746", [2629329, 1268276], "A III"], ["818", [2628625, 1268747], "A II"],
  ]],
  ["Spreitenbach", 4040, "E2|W2|W3|W5|WB|D|EZ|HG|WG3|WG4|WGK|A1|A1K|A2|A3|A4|OE|G|WP|RH", [
    ["3102", [2669959, 1253328], "A1"], ["1221", [2670965, 1252321], "A1K"], ["662", [2669455, 1253426], "A2"], ["664", [2669379, 1253607], "A3"],
    ["3196", [2670712, 1252710], "A4"], ["3266", [2669809, 1252370], "D"], ["2955", [2670048, 1251986], "E2"], ["1179", [2670125, 1252714], "EZ"],
    ["3439", [2670182, 1251827], "G"], ["1235", [2670375, 1252784], "HG"], ["2452", [2669864, 1252655], "OE"], ["2242", [2671241, 1250825], "RH"],
    ["3474", [2670404, 1252290], "W2"], ["1076", [2669658, 1252728], "W3"], ["2915", [2669619, 1252859], "W5"], ["2616", [2669422, 1253328], "WB"],
    ["1630", [2670531, 1252311], "WG3"], ["1210", [2670458, 1252649], "WG4"], ["3644", [2670885, 1252239], "WGK"], ["2241", [2671130, 1250931], "WP"],
  ]],
  ["Möhlin", 4254, "K1|K2|K3|Z|W1|W2|W3|W4|WA|SBR|A I-N|A I-D|A I-S|A II|ÖBA|SZ|GR|NZ", [
    ["2078", [2629751, 1268510], "A I-D"], ["3154", [2630831, 1268881], "A II"], ["921", [2629924, 1269475], "A I-N"], ["1380", [2631461, 1266631], "A I-S"],
    ["674", [2630892, 1267319], "GR"], ["98", [2630086, 1268541], "K1"], ["2991", [2630752, 1267095], "K2"], ["560", [2630430, 1267463], "K3"],
    ["3593", [2629840, 1268793], "NZ"], ["878", [2631237, 1266867], "ÖBA"], ["3641", [2629859, 1267890], "SBR"], ["1038", [2631381, 1269139], "SZ"],
    ["2901", [2630980, 1267376], "W1"], ["47", [2630056, 1269039], "W2"], ["1905", [2630523, 1268031], "W3"], ["774", [2630964, 1267135], "W4"],
    ["4182", [2630577, 1267966], "WA"], ["1762", [2630426, 1267843], "Z"],
  ]],
  ["Oberentfelden", 4010, "W2|W3|WG3|WG4|Z|I|ÖBA|US|PG", [
    ["421", [2646242, 1245435], "I"], ["1098", [2645274, 1244933], "ÖBA"], ["3", [2645444, 1244546], "PG"], ["1677", [2645887, 1244872], "US"],
    ["1814", [2645653, 1244632], "W2"], ["888", [2645568, 1245969], "W3"], ["2665", [2645522, 1244790], "WG3"], ["108", [2645969, 1244893], "WG4"],
    ["86", [2645863, 1245073], "Z"],
  ]],
  ["Reinach (AG)", 4141, "K1|K2|D|WG3|W4|W3|W2|A1|A2|OE|Bürgerheim", [
    ["4090", [2655797, 1234979], "A1"], ["3411", [2655999, 1235110], "A2"], ["1055", [2656679, 1234048], "D"], ["1371", [2656395, 1233672], "K1"],
    ["3041", [2656412, 1233341], "K2"], ["2410", [2655438, 1234487], "OE"], ["804", [2657171, 1234610], "Bürgerheim"], ["4399", [2656770, 1234070], "W2"],
    ["2964", [2655898, 1233922], "W3"], ["3607", [2655861, 1234687], "W4"], ["1521", [2656140, 1233931], "WG3"],
  ]],
  ["Brugg", 4095, "C|ZC|K|WA2|WA3|WA4|WAZ4|WA5|W2|W3|W4|EZ|W2-N|Quartiererhaltungszone|ÖBA|WP", [
    ["1746", [2657382, 1258597], "W3"],
    ["1236", [2657191, 1258838], "W2"],
    ["855", [2657952, 1259070], "WAZ4"],
    ["1875", [2658735, 1260458], "W2-N"],
    ["4050", [2659823, 1261485], "WA2"],
    ["1872", [2657322, 1259335], "WA3"],
    ["923", [2657776, 1259135], "W4"],
    ["5264", [2656546, 1259247], "K"],
    ["1920", [2658653, 1260207], "WA5"],
    ["2335", [2657234, 1259373], "WA4"],
    ["730", [2657979, 1259312], "C"],
    ["370", [2657621, 1259510], "Quartiererhaltungszone"],
    ["4108", [2658958, 1260644], "EZ"],
  ]],
  ["Baden", 4021, "W2|W3|W4|V|WG3|WG4|Z3|Z4|Z5|K4|K5|IN|Aa|Ab|D|B|Ba|G3|G4|G5|ÖB|PA|FR|GR|DK1 (Turgi)|DK2 (Turgi)|DZ (Turgi)|W2 (Turgi)|W2E (Turgi)|W3 (Turgi)|W3+ (Turgi)|WG3 (Turgi)|WG BS (Turgi)|GW (Turgi)|GE (Turgi)|SZ (Turgi)|OE|PZ|FH", [
    ["1948", [2665465, 1257251], "W3"], ["5129", [2665869, 1257903], "WG3"], ["2239", [2665483, 1258583], "Z4"], ["1886", [2665547, 1259013], "K4"],
    ["1020", [2665101, 1258701], "W4"], ["571", [2665643, 1258393], "Aa"], ["716", [2665467, 1258283], "Ab"], ["2298", [2666189, 1258398], "W2"],
    ["2928", [2665397, 1258572], "Z5"], ["6006", [2663478, 1258607], "D"], ["4575", [2665869, 1258303], "K5"], ["141", [2664664, 1257867], "WG4"],
    ["5802", [2665250, 1259007], "IN"], ["1194", [2665541, 1258434], "Z3"], ["2279", [2665216, 1258359], "V"], ["1460", [2665552, 1259129], "G5"],
    ["7149", [2661175, 1260302], "W2E (Turgi)"], ["7728", [2661561, 1259983], "W2 (Turgi)"], ["7788", [2661377, 1260050], "W3 (Turgi)"], ["7589", [2661814, 1260094], "W3+ (Turgi)"],
  ]],
  ["Buchs", 4003, "Wa|Ga|Wb|ZM|ZA|WA|WAF|A I|A II|ÖBA|Gr", [
    ["1702", [2648028, 1249287], "Wa"], ["862", [2647552, 1248720], "Ga"], ["702", [2648644, 1249275], "Wb"], ["559", [2647774, 1248970], "ZM"],
    ["350", [2648140, 1248639], "WA"], ["1454", [2647727, 1249088], "ZA"], ["2229", [2649221, 1248672], "A II"], ["1319", [2647856, 1249719], "A I"],
    ["1029", [2648055, 1249401], "ÖBA"], ["1182", [2648519, 1248796], "WAF"],
  ]],
  ["Lenzburg", 4201, "A|R4|R4-|R3|WS|B|W2a|W2b|W3|W4|WA2|WA3|AR1|AR2|SpAN|SpGN|SpBM|WG 14.5|GR|ÖB", [
    ["3119", [2656027, 1249619], "W2a"], ["2840", [2656158, 1248662], "W2b"], ["2728", [2655032, 1249480], "W3"], ["3127", [2654727, 1248793], "W4"],
    ["447", [2655989, 1248359], "WA2"], ["3358", [2656711, 1249147], "WA3"], ["2836", [2655911, 1248928], "R4"], ["374", [2655765, 1248612], "R3"],
    ["2327", [2655317, 1249124], "B"], ["859", [2655362, 1247288], "AR1"], ["3257", [2654958, 1249715], "AR2"], ["1131", [2655556, 1249222], "SpGN"],
    ["1840", [2655854, 1249287], "SpAN"], ["513", [2655530, 1248993], "SpBM"],
  ]],
  ["Wettingen", 4045, "ZL|ZL B|ZL C|ZL D|ZB|ZBN A|ZBN B|ZBN C|D|BE|W2H|W2S|W2|W3A|W3|WA2|WA3|WA4|WA5|A1|A2|ÖBA|G", [
    ["1898", [2667551, 1258030], "W2H"], ["4560", [2666861, 1256974], "W2S"], ["4973", [2666645, 1257952], "W2"], ["3865", [2666480, 1257675], "W3A"],
    ["4457", [2666828, 1257248], "W3"], ["5313", [2667453, 1257465], "WA3"], ["5034", [2667241, 1257139], "WA4"], ["5249", [2666637, 1257457], "WA5"],
    ["5058", [2666847, 1257613], "ZL"], ["5288", [2666864, 1257806], "ZL B"], ["917", [2667957, 1257083], "ZL C"], ["4448", [2666282, 1257065], "ZBN A"],
    ["4198", [2665870, 1257059], "A1"], ["3413", [2668144, 1258011], "BE"],
  ]],
  ["Wohlen", 4082, "W1|W2|W3|WG2|WG3|WG4|K|Zone Steingasse|Spezialzone Bahnhof Süd|G|I|ÖBA|GR", [
    ["2377", [2663694, 1245265], "W1"], ["551", [2663689, 1245131], "W2"], ["426", [2662399, 1244689], "W3"], ["5940", [2662489, 1246183], "WG2"],
    ["5720", [2662331, 1246341], "WG3"], ["3350", [2663373, 1244461], "WG4"], ["2837", [2663455, 1244665], "K"], ["2408", [2663550, 1244882], "Zone Steingasse"],
    ["2778", [2663431, 1243689], "G"], ["3838", [2662290, 1244929], "I"], ["1720", [2663368, 1245044], "ÖBA"],
  ]],
  ["Oftringen", 4280, "K|W2|W3|W4|WG3|WG4|SPA|A1|A2|ÖBA|PG|US", [
    ["1560", [2636546, 1240258], "K"], ["3465", [2636929, 1240043], "W2"], ["487", [2637864, 1239047], "W3"], ["404", [2637284, 1239104], "W4"],
    ["3517", [2637332, 1240360], "WG3"], ["3730", [2638160, 1239602], "WG3"], ["2929", [2637409, 1238844], "WG4"], ["2416", [2637379, 1239041], "WG4"],
  ]],
  ["Rothrist", 4282, "Za|Zb|Zc|W2|W3|WA3|WA4|SpG|A1|A2|ÖBA|G", [
    ["1250", [2633368, 1239547], "Za"], ["237", [2633871, 1239534], "Zb"], ["931", [2634945, 1239464], "Zc"], ["2052", [2634746, 1239828], "W2"],
    ["1667", [2635277, 1239539], "W3"], ["1744", [2633369, 1239372], "WA3"], ["1720", [2633515, 1239588], "WA4"], ["172", [2632688, 1238974], "A1"],
    ["3159", [2633299, 1239874], "A2"], ["3480", [2632957, 1239055], "ÖBA"],
  ]],
])("AG draws every zone of %s's plan and finds known plots in theirs", async (_, bfs, codes, known) => {
  const zones = await plan(bfs);
  expect(new Set(zones.map(({ code }) => code))).toEqual(new Set(codes.split("|")));
  expect(new Set(zones.map(({ sourceId }) => sourceId)).size).toBe(zones.length);
  for (const [plot, point, code] of known) expect(zonesAt(zones, point).map((zone) => zone.code), plot).toEqual([code]);
});

it("AG has no exact zones for other municipalities", async () =>
  expect(await ag.fetchExactZones!({ bfs: 4006, name: "Gränichen", bbox: [0, 0, 0, 0] })).toEqual([]));

it("AG gives plausible figures from every building code", () => {
  for (const { name, zones, source } of Object.values(ag.rules)) {
    expect(new Set(zones.map(({ code }) => code)).size, name).toBe(zones.length);
    expect(source.inForceSince).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    for (const { code, floors, azMin, azHousingMax, azMax, heightMax } of zones) {
      const where = `${name} ${code}`;
      expect(floors ?? 1, where).toSatisfy((n: number) => n >= 1 && n <= 8);
      expect([azMin ?? 0.2, azHousingMax ?? azMin ?? 0.2, azMax ?? 2.5], where).toSatisfy(([a, b, c]: number[]) => 0.2 <= a! && a! <= b! && b! <= c! && c! <= 2.5);
      expect(heightMax ?? 10, where).toSatisfy((n: number) => n >= 6 && n <= 30);
    }
  }
});

it("AG reads housing caps, lowest figures, heights and the codes of merged municipalities", () => {
  const zone = (bfs: number, code: string) => ag.rules[bfs]!.zones.find((entry) => entry.code === code);
  expect(zone(4001, "WO3")).toMatchObject({ name: "Wohnen 3", use: "residential", floors: 3, azMax: 0.75 });
  expect(zone(4276, "Z")).toMatchObject({ use: "centre", floors: null, azMin: 0.55, azHousingMax: 0.75, azMax: 1, heightMax: 13.5 });
  expect(zone(4021, "W2 (Turgi)")).toMatchObject({ name: "Wohnzone W2 (Turgi)", floors: 2, azMax: 0.55 });
  expect(zone(4258, "WC")).toMatchObject({ use: "residential", floors: 4, azMax: 0.8 });
  expect(zone(4001, "ZE5")).toMatchObject({ name: "Zentrum 5", floors: 5, azMax: null });
  expect(zone(4040, "A1")).toMatchObject({ name: "Arbeitsplatzzone 1", floors: null, bmzMax: 7 });
  expect(zone(4045, "A2")).toMatchObject({ use: "work", azMax: null, bmzMax: 8 });
});
