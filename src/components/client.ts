import type { SearchResponse } from "@/app/api/search/route";
import type { PlotDetails } from "@/app/api/plots/[id]/route";
import type { OwnerFound, OwnerStart } from "@/data/owner";
import type { MunicipalityStatus } from "@/data/municipalities";
import type { Sender, ShortlistEntry, ShortlistPatch } from "@/lib/shortlist";
import type { Merged, Namesake } from "@/search/resolve";
import type { Filters, Place } from "@/search/types";

/** An answer other than success. `reason` and `detail` are what the server said, see src/lib/api.ts. */
export class ApiError extends Error {
  constructor(message: string, readonly reason: string, readonly detail: string) {
    super(message);
  }
}

async function call<T>(url: string, method = "GET", body?: unknown, signal?: AbortSignal): Promise<T> {
  const response = await fetch(url, {
    method, signal, headers: body === undefined ? undefined : { "content-type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- also stops everything still running
  if (response.status === 401) window.location.assign("/login");
  // Vercel's own check for robots wants to see a page, not a request. A reload passes it, and the search is in the address.
  if (response.headers.get("x-vercel-mitigated") === "challenge" && !sessionStorage.getItem("checked")) {
    sessionStorage.setItem("checked", "1");
    window.location.reload();
  } else if (response.ok) sessionStorage.removeItem("checked");
  if (!response.ok) {
    const { error = "", detail = "" } = (await response.json().catch(() => ({}))) as { error?: string; detail?: string };
    throw new ApiError(`${method} ${url}: HTTP ${response.status}`, error, detail);
  }
  return (await response.json()) as T;
}

const plotUrl = (id: string) => `/api/plots/${encodeURIComponent(id)}`;
/** With the search on screen, so that the plot is judged like in the list. */
const judgedUrl = (id: string) => {
  const filters = new URL(window.location.href).searchParams.get("f");
  return filters ? `${plotUrl(id)}?f=${encodeURIComponent(filters)}` : plotUrl(id);
};
const entryUrl = (id: string) => `/api/shortlist/${encodeURIComponent(id)}`;

export const api = {
  parse: (text: string, signal: AbortSignal) => call<{ filters: Filters; notFound: string[]; namesakes: Namesake[]; merged: Merged[] }>("/api/parse", "POST", { text }, signal),
  search: (filters: Filters, signal: AbortSignal) => call<SearchResponse>("/api/search", "POST", filters, signal),
  places: (text: string, signal: AbortSignal) => call<{ places: { bfs: number; name: string; canton: string }[] }>(`/api/places?q=${encodeURIComponent(text)}`, "GET", undefined, signal),
  load: (bfs: number) => call<MunicipalityStatus>(`/api/municipalities/${bfs}`, "POST"),
  status: (bfs: number, signal: AbortSignal) => call<MunicipalityStatus>(`/api/municipalities/${bfs}`, "GET", undefined, signal),
  plot: (id: string, signal: AbortSignal) => call<PlotDetails>(judgedUrl(id), "GET", undefined, signal),
  confirmZone: (id: string, confirmedZone: string | null) => call<PlotDetails>(judgedUrl(id), "PATCH", { confirmedZone }),
  lookUpZone: (id: string) => call<PlotDetails>(judgedUrl(id), "POST"),
  startOwner: (id: string) => call<OwnerStart>(`${plotUrl(id)}/owner`, "POST", { step: "open" }),
  sendOwnerCode: (id: string, phone: string) => call<unknown>(`${plotUrl(id)}/owner`, "POST", { step: "code", phone }),
  askOwner: (id: string, phone: string, code: string) => call<OwnerFound>(`${plotUrl(id)}/owner`, "POST", { step: "ask", phone, code }),
  shortlist: () => call<{ entries: ShortlistEntry[] }>("/api/shortlist"),
  save: (id: string, patch: ShortlistPatch) => call<{ entry: ShortlistEntry }>(entryUrl(id), "PUT", patch),
  remove: (id: string) => call<unknown>(entryUrl(id), "DELETE"),
  sender: () => call<{ sender: Sender }>("/api/sender"),
  saveSender: (sender: Sender) => call<{ sender: Sender }>("/api/sender", "PUT", sender),
};

export const placeKey = (place: Place) => (place.kind === "canton" ? place.canton : String(place.bfs));
