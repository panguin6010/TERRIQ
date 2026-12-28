import type { SearchResponse } from "@/app/api/search/route";
import type { PlotDetails } from "@/app/api/plots/[id]/route";
import type { MunicipalityStatus } from "@/data/municipalities";
import type { Sender, ShortlistEntry, ShortlistPatch } from "@/lib/shortlist";
import type { Filters, Place } from "@/search/types";

async function call<T>(url: string, method = "GET", body?: unknown, signal?: AbortSignal): Promise<T> {
  const response = await fetch(url, {
    method, signal, headers: body === undefined ? undefined : { "content-type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- also stops everything still running
  if (response.status === 401) window.location.assign("/login");
  if (!response.ok) throw new Error(`${method} ${url}: HTTP ${response.status}`);
  return (await response.json()) as T;
}

const plotUrl = (id: string) => `/api/plots/${encodeURIComponent(id)}`;
const entryUrl = (id: string) => `/api/shortlist/${encodeURIComponent(id)}`;

export const api = {
  parse: (text: string, signal: AbortSignal) => call<{ filters: Filters; notFound: string[] }>("/api/parse", "POST", { text }, signal),
  search: (filters: Filters, signal: AbortSignal) => call<SearchResponse>("/api/search", "POST", filters, signal),
  places: (text: string, signal: AbortSignal) => call<{ places: { bfs: number; name: string; canton: string }[] }>(`/api/places?q=${encodeURIComponent(text)}`, "GET", undefined, signal),
  load: (bfs: number) => call<MunicipalityStatus>(`/api/municipalities/${bfs}`, "POST"),
  status: (bfs: number, signal: AbortSignal) => call<MunicipalityStatus>(`/api/municipalities/${bfs}`, "GET", undefined, signal),
  plot: (id: string, signal: AbortSignal) => call<PlotDetails>(plotUrl(id), "GET", undefined, signal),
  confirmZone: (id: string, confirmedZone: string | null) => call<PlotDetails>(plotUrl(id), "PATCH", { confirmedZone }),
  lookUpZone: (id: string) => call<PlotDetails>(plotUrl(id), "POST"),
  shortlist: () => call<{ entries: ShortlistEntry[] }>("/api/shortlist"),
  save: (id: string, patch: ShortlistPatch) => call<{ entry: ShortlistEntry }>(entryUrl(id), "PUT", patch),
  remove: (id: string) => call<unknown>(entryUrl(id), "DELETE"),
  sender: () => call<{ sender: Sender }>("/api/sender"),
  saveSender: (sender: Sender) => call<{ sender: Sender }>("/api/sender", "PUT", sender),
};

export const placeKey = (place: Place) => (place.kind === "canton" ? place.canton : String(place.bfs));
