"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import type { SearchResponse } from "@/app/api/search/route";
import { filtersSchema, type Filters } from "@/search/types";
import { api } from "./client";

export interface PlaceLoad { bfs: number; name: string; progress: number; failed: boolean; unavailable: boolean }

/** The search as the page sees it: a sentence becomes filters, filters become plots, missing places get loaded. */
export function useSearch() {
  const [filters, setFilters] = useState<Filters | null>(null);
  const [notFound, setNotFound] = useState<string[]>([]);
  const [answer, setAnswer] = useState<SearchResponse | null>(null);
  const [loads, setLoads] = useState<PlaceLoad[]>([]);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const running = useRef<AbortController | null>(null);
  const latest = useRef<Filters | null>(null);

  const search = useCallback(async (next: Filters) => {
    running.current?.abort();
    const { signal } = (running.current = new AbortController());
    latest.current = next;
    setFilters(next);
    setFailed(false);
    const url = new URL(window.location.href);
    url.searchParams.set("f", JSON.stringify(next));
    window.history.replaceState(null, "", url);
    if (next.places.length === 0) {
      setAnswer(null);
      setLoads([]);
      setBusy(false);
      return;
    }
    setBusy(true);
    try {
      const gaveUp = new Set<number>();
      for (let more = true; more; ) {
        const found = await api.search(next, signal);
        if (signal.aborted) return;
        setAnswer(found);
        setBusy(false);
        setLoads(found.missing.map(({ bfs, name, progress, unavailable }) => ({ bfs, name, progress, unavailable, failed: gaveUp.has(bfs) })));
        // Places that failed are not tried again until the person asks for it.
        const waiting = found.missing.filter(({ bfs, unavailable }) => !unavailable && !gaveUp.has(bfs));
        const loaded = await Promise.all(waiting.map((place) => follow(place, signal)));
        waiting.forEach(({ bfs }, i) => { if (!loaded[i]) gaveUp.add(bfs); });
        more = loaded.includes(true) && !signal.aborted;
      }
    } catch (error) {
      if (signal.aborted) return;
      console.error(error);
      setBusy(false);
      setFailed(true);
    }

    async function follow({ bfs, status }: { bfs: number; status: string }, signal: AbortSignal): Promise<boolean> {
      const update = (change: Partial<PlaceLoad>) => {
        if (!signal.aborted) setLoads((all) => all.map((load) => (load.bfs === bfs ? { ...load, ...change } : load)));
      };
      try {
        if (status !== "loading") await api.load(bfs);
        while (!signal.aborted) {
          await new Promise((resolve) => setTimeout(resolve, 1500));
          if (signal.aborted) return false;
          const state = await api.status(bfs, signal);
          update({ progress: state.progress });
          if (state.searchable) return true;
          if (state.status === "error" || state.status === "none") break;
        }
      } catch (error) {
        if (signal.aborted) return false;
        console.error(error);
      }
      update({ failed: true });
      return false;
    }
  }, []);

  const ask = useCallback(async (text: string) => {
    running.current?.abort();
    const { signal } = (running.current = new AbortController());
    setBusy(true);
    setFailed(false);
    try {
      const parsed = await api.parse(text, signal);
      setNotFound(parsed.notFound);
      await search(parsed.filters);
    } catch (error) {
      if (signal.aborted) return;
      console.error(error);
      setBusy(false);
      setFailed(true);
    }
  }, [search]);

  // A reload or a shared link brings back the same search.
  useEffect(() => {
    const saved = new URL(window.location.href).searchParams.get("f");
    if (saved) {
      try {
        const parsed = filtersSchema.safeParse(JSON.parse(saved));
        // eslint-disable-next-line react-hooks/set-state-in-effect -- the address is only known in the browser
        if (parsed.success) void search(parsed.data);
      } catch {
        // A broken link simply opens the start screen.
      }
    }
    return () => running.current?.abort();
  }, [search]);

  const again = useCallback(() => {
    if (latest.current) void search(latest.current);
  }, [search]);

  return { filters, notFound, answer, loads, busy, failed, ask, search, again };
}
