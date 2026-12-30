"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import type { SearchResponse } from "@/app/api/search/route";
import { filtersSchema, type Filters } from "@/search/types";
import type { Merged, Namesake } from "@/search/resolve";
import { api } from "./client";

export interface PlaceLoad { bfs: number; name: string; progress: number; failed: boolean }

/** One after the other, so that the database stays quick for the person who waits. */
const CANTON_PARALLEL = 1;
/** A long list of towns can require several large survey downloads. */
const MUNICIPALITY_BATCH = 3;

async function loadOne(bfs: number, signal: AbortSignal): Promise<void> {
  await api.load(bfs);
  while (!signal.aborted) {
    await new Promise((resolve) => setTimeout(resolve, 4000));
    if (signal.aborted || (await api.status(bfs, signal)).status !== "loading") return;
  }
}

/** The search as the page sees it: a sentence becomes filters, filters become plots, missing places get loaded. */
export function useSearch() {
  const [filters, setFilters] = useState<Filters | null>(null);
  const [notFound, setNotFound] = useState<string[]>([]);
  const [namesakes, setNamesakes] = useState<Namesake[]>([]);
  const [merged, setMerged] = useState<Merged[]>([]);
  const [answer, setAnswer] = useState<SearchResponse | null>(null);
  const [loads, setLoads] = useState<PlaceLoad[]>([]);
  const [cantonLoad, setCantonLoad] = useState<{ done: number; total: number } | null>(null);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const running = useRef<AbortController | null>(null);
  const latest = useRef<Filters | null>(null);

  const search = useCallback(async (next: Filters) => {
    running.current?.abort();
    const { signal } = (running.current = new AbortController());
    latest.current = next;
    setFilters(next);
    // A town typed for another search is no longer in question.
    setNamesakes((all) => all.filter(({ bfs }) => next.places.some((place) => place.kind === "municipality" && place.bfs === bfs)));
    setCantonLoad(null);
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
        setLoads(found.missing.map(({ bfs, name, progress }) => ({ bfs, name, progress, failed: gaveUp.has(bfs) })));
        // Places that failed are not tried again until the person asks for it.
        const waiting = found.missing.filter(({ bfs }) => !gaveUp.has(bfs));
        const batch = waiting.slice(0, MUNICIPALITY_BATCH);
        const loaded = await Promise.all(batch.map((place) => follow(place, signal)));
        batch.forEach(({ bfs }, i) => { if (!loaded[i]) gaveUp.add(bfs); });
        more = !signal.aborted && (waiting.length > batch.length || loaded.includes(true));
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
          await new Promise((resolve) => setTimeout(resolve, 2500));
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
      setNamesakes(parsed.namesakes);
      setMerged(parsed.merged);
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

  /** Loads every missing municipality of the requested cantons. Goes on until it is done, stopped, or another search starts. */
  const loadCantons = useCallback(async () => {
    const wanted = latest.current;
    const waiting = answer?.cantons.flatMap(({ missing }) => missing) ?? [];
    if (!wanted || waiting.length === 0) return;
    running.current?.abort();
    const { signal } = (running.current = new AbortController());
    const total = waiting.length;
    let done = 0;
    setCantonLoad({ done, total });
    const show = async () => {
      const found = await api.search(wanted, signal).catch(() => null);
      if (found && !signal.aborted) setAnswer(found);
    };
    const worker = async () => {
      for (let bfs = waiting.shift(); bfs !== undefined && !signal.aborted; bfs = waiting.shift()) {
        // One town that fails is left out. It stays in the list for the next attempt.
        await loadOne(bfs, signal).catch(console.error);
        if (signal.aborted) return;
        setCantonLoad({ done: ++done, total });
        if (done % 6 === 0) await show();
      }
    };
    await Promise.all(Array.from({ length: CANTON_PARALLEL }, worker));
    if (signal.aborted) return;
    await show();
    setCantonLoad(null);
  }, [answer]);

  const stopLoading = useCallback(() => {
    running.current?.abort();
    setCantonLoad(null);
  }, []);

  const again = useCallback(() => {
    if (latest.current) void search(latest.current);
  }, [search]);

  return { filters, notFound, namesakes, merged, answer, loads, busy, failed, ask, search, again, cantonLoad, loadCantons, stopLoading };
}
