import type { MunicipalRules } from "../types";
import { einsiedeln } from "./1301-einsiedeln";
import { gersau } from "./1311-gersau";
import { feusisberg } from "./1321-feusisberg";
import { freienbach } from "./1322-freienbach";
import { wollerau } from "./1323-wollerau";
import { kuessnacht } from "./1331-kuessnacht";
import { altendorf } from "./1341-altendorf";
import { galgenen } from "./1342-galgenen";
import { innerthal } from "./1343-innerthal";
import { lachen } from "./1344-lachen";
import { reichenburg } from "./1345-reichenburg";
import { schuebelbach } from "./1346-schuebelbach";
import { tuggen } from "./1347-tuggen";
import { vorderthal } from "./1348-vorderthal";
import { wangen } from "./1349-wangen";
import { alpthal } from "./1361-alpthal";
import { arth } from "./1362-arth";
import { illgau } from "./1363-illgau";
import { ingenbohl } from "./1364-ingenbohl";
import { lauerz } from "./1365-lauerz";
import { morschach } from "./1366-morschach";
import { muotathal } from "./1367-muotathal";
import { oberiberg } from "./1368-oberiberg";
import { riemenstalden } from "./1369-riemenstalden";
import { rothenthurm } from "./1370-rothenthurm";
import { sattel } from "./1371-sattel";
import { schwyz } from "./1372-schwyz";
import { steinen } from "./1373-steinen";
import { steinerberg } from "./1374-steinerberg";
import { unteriberg } from "./1375-unteriberg";

/** All 30 municipalities. The key of each entry is also the municipality's part of the layer name. */
export const municipalities: Record<string, MunicipalRules> = {
  einsiedeln, gersau, feusisberg, freienbach, wollerau, kuessnacht, altendorf,
  galgenen, innerthal, lachen, reichenburg, schuebelbach, tuggen, vorderthal,
  wangen, alpthal, arth, illgau, ingenbohl, lauerz, morschach,
  muotathal, oberiberg, riemenstalden, rothenthurm, sattel, schwyz, steinen,
  steinerberg, unteriberg,
};
