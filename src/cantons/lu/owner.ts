import { fetchRegister } from "@/data/geoadmin";
import { UpstreamError } from "@/data/http";
import { OwnerRefused } from "@/lib/owner";
import type { OwnerAnswer, OwnerLookup, PlotRef } from "../types";

/**
 * The canton's public owner form. A person signs up with their own Swiss mobile number, gets a code by SMS that is valid
 * for seven days, and may look up ten plots a day. The form has no captcha, and its terms (on the page, read on 2026-12-29)
 * do not mention scripts. They forbid serial lookups, passing owners on, and more than one number per person. There
 * is no robots.txt either. Silence is not permission, and svc.geo.lu.ch, another server of the canton, excludes automated
 * requests. So the person uses the form itself, already filled in with the plot, and `inApp` below stays off.
 */
const FORM = "https://gravis.lu.ch/Eigentuemerabfrage";

export interface LuzernAnswer {
  errorDto: { errorMessage: string } | null;
  infos: { identity: string; address: string | null }[] | null;
  verbleibendeAbfragen: number | null;
}

/** "LU04GBPER112" -> "112", the number the form uses for "Luzern (rechtes Ufer)". */
export const registerOf = (district: string) => /^LU\d{2}GBPER(\d{3})$/.exec(district)?.[1] ?? null;

/** "079 123 45 67" -> "+41791234567", the only form that the canton accepts. */
export function luzernPhone(phone: string): string {
  const digits = /^(?:0041|\+?41|0)?(7[3-9]\d{7})$/.exec(phone.replace(/\(0\)|[^\d+]/g, ""))?.[1];
  if (!digits) throw new OwnerRefused("phone");
  return `+41${digits}`;
}

export function readAnswer(answer: LuzernAnswer): OwnerAnswer {
  if (answer.errorDto) throw new OwnerRefused("canton", answer.errorDto.errorMessage);
  const infos = answer.infos ?? [];
  // A community of owners is listed without an address, above its members.
  const reachable = infos.filter((info) => info.address?.trim());
  return {
    owners: (reachable.length > 0 ? reachable : infos).map(({ identity, address }) => ({
      name: identity.trim(),
      address: (address ?? "").split(",").map((part) => part.trim()).filter(Boolean).join("\n"),
    })),
    left: answer.verbleibendeAbfragen,
  };
}

/** Never retried, because a repeated request could count twice or send a second SMS. */
async function post(path: string, body: object): Promise<LuzernAnswer> {
  const host = new URL(FORM).host;
  let response: Response;
  try {
    response = await fetch(`${FORM}/api/${path}`, {
      method: "POST", headers: { accept: "application/json", "content-type": "application/json" }, body: JSON.stringify(body),
      cache: "no-store", signal: AbortSignal.timeout(25_000),
    });
  } catch {
    throw new UpstreamError(host, null, "no answer");
  }
  if (!response.ok || !response.headers.get("content-type")?.includes("json")) throw new UpstreamError(host, response.status, `HTTP ${response.status}`);
  return (await response.json()) as LuzernAnswer;
}

async function register(plot: PlotRef) {
  const found = await fetchRegister(plot.e, plot.n);
  const grundbuch = found && registerOf(found.district);
  return found && grundbuch && /^\d+$/.test(found.number) ? { grundbuch, number: found.number } : null;
}

export const owner: OwnerLookup = {
  url: () => FORM,
  findUrl: async (plot) => {
    const found = await register(plot);
    return found && `${FORM}/query;grundbuch=${found.grundbuch};grundstueckNummer=${found.number}`;
  },
  dailyLimit: 10,
  check: "sms",
};

/**
 * The same lookup from inside the app: one request per click, with the person's own number and code, neither of them kept on
 * the server. Add it to `owner` as `inApp` once the canton has agreed.
 */
export const inApp: NonNullable<OwnerLookup["inApp"]> = {
  termsUrl: FORM,
  async sendCode(phone) {
    const answer = await post("requestPIN", { mobileNummer: luzernPhone(phone), testsystem: { isTestsystem: false, testsystemMobileNumber: "" } });
    if (answer.errorDto) throw new OwnerRefused("canton", answer.errorDto.errorMessage);
  },
  async ask(plot, phone, code) {
    const mobileNummer = luzernPhone(phone);
    const found = await register(plot);
    if (!found) throw new OwnerRefused("plot");
    return readAnswer(await post("query", { grundbuch: found.grundbuch, grundstueckNummer: found.number, mobileNummer, pin: code, abfragegrund: "" }));
  },
};
