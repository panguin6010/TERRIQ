/**
 * The canton's page with the owner of one plot, by section and number, such as /eigentum/5/626 and /eigentum/RF/192.
 * Opened in the person's own browser, never read by the server: the limit counts per IP address.
 * Districts are "BSS500000000" in Basel, and "BSRRF0000000" in Riehen.
 */
export function ownerPage(plot: { number: string; district: string } | null): string | null {
  const section = plot && (/^BSS(\d)0+$/.exec(plot.district)?.[1] ?? /^BSR(R[A-Z])0+$/.exec(plot.district)?.[1]);
  const number = plot && /^0*(\d+)$/.exec(plot.number)?.[1];
  return section && number ? `https://api.geo.bs.ch/eigentum/${section}/${number}` : null;
}
