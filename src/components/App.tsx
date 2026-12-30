"use client";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import type { PlotDetails } from "@/app/api/plots/[id]/route";
import { useLanguage } from "@/i18n/context";
import { CANTON_NAMES } from "@/i18n/cantons";
import type { ShortlistEntry } from "@/lib/shortlist";
import type { Filters, PlotResult } from "@/search/types";
import { api } from "./client";
import { FilterPanel } from "./FilterPanel";
import { Lens } from "./Lens";
import { Inspector } from "./Inspector";
import { Results } from "./Results";
import { Shortlist } from "./Shortlist";
import { Icon, LanguageSwitch, Segmented } from "./ui";
import { useSearch } from "./useSearch";

const PlotMap = dynamic(() => import("./map/PlotMap").then((module) => module.PlotMap), { ssr: false });
const NO_PLOTS: PlotResult[] = [];
const NO_OUTLINES: GeoJSON.FeatureCollection = { type: "FeatureCollection", features: [] };
const PHONE = "(max-width: 760px)";

export function App() {
  const { t, language } = useLanguage();
  const search = useSearch();
  const { filters, answer } = search;
  const [text, setText] = useState("");
  const [tab, setTab] = useState<"search" | "shortlist">("search");
  const [showFilters, setShowFilters] = useState<boolean | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const [details, setDetails] = useState<PlotDetails | null>(null);
  const [detailsFailed, setDetailsFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [entries, setEntries] = useState<ShortlistEntry[]>([]);
  const phone = usePhone();
  const heroForm = useRef<HTMLFormElement>(null);
  const filtersOpen = showFilters ?? !phone;
  const started = filters !== null || tab === "shortlist" || search.busy;

  // Text typed before the page was ready is in the field, but React does not know it yet.
  const field = useRef<HTMLInputElement>(null);
  useEffect(() => {
     
    if (field.current?.value) setText(field.current.value);
  }, []);

  useEffect(() => {
    api.shortlist().then(({ entries: saved }) => setEntries(saved), console.error);
  }, []);

  useEffect(() => {
    if (!selected) return;
    const controller = new AbortController();
    api.plot(selected, controller.signal).then(setDetails, (error) => {
      if (controller.signal.aborted) return;
      console.error(error);
      setDetailsFailed(true);
    });
    return () => controller.abort();
  }, [selected, attempt]);

  const select = useCallback((id: string | null) => {
    setSelected(id);
    setDetailsFailed(false);
    setDetails((known) => (known?.plot.id === id ? known : null));
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !document.querySelector("dialog[open]")) select(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [select]);

  // An answer can arrive after the person moved on to another plot. Shortlist entries only change through onEntry.
  const onDetails = useCallback((next: PlotDetails) => {
    setDetails((known) => (known?.plot.id === next.plot.id ? { ...next, entry: known.entry } : known));
  }, []);
  const onEntry = useCallback((id: string, entry: ShortlistEntry | null) => {
    setDetails((known) => (known?.plot.id === id ? { ...known, entry } : known));
    setEntries((all) => {
      if (!entry) return all.filter((other) => other.plotId !== id);
      return all.some((other) => other.plotId === id) ? all.map((other) => (other.plotId === id ? entry : other)) : [entry, ...all];
    });
  }, []);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!text.trim()) return;
    ask(text);
  };
  const ask = (sentence: string) => {
    setText(sentence);
    setTab("search");
    select(null);
    void search.ask(sentence);
  };
  // Typing in a number field should not start a search on every digit.
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [draft, setDraft] = useState<Filters | null>(null);
  const changeFilters = (next: Filters) => {
    setDraft(next);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      setDraft(null);
      void search.search(next);
    }, 350);
  };

  const plots = answer?.results ?? NO_PLOTS;
  const saved = useMemo(() => new Set(entries.map((entry) => entry.plotId)), [entries]);
  const center = plots.find((plot) => plot.id === selected)?.center ?? details?.plot.center ?? entries.find((entry) => entry.plotId === selected)?.center ?? null;
  const open = selected !== null;
  const padding = phone
    ? { left: 0, right: 0, top: 20, bottom: started ? Math.round(window.innerHeight * 0.55) : 0 }
    : { left: started ? 400 : 0, right: open ? 390 : 0, top: 0, bottom: 0 };

  const searchForm = (
    <form ref={started ? undefined : heroForm} className={`search-form ${started ? "" : "glass"}`} onSubmit={submit} role="search">
      <Icon name="search" size={started ? 18 : 22} />
      <input ref={field} value={text} onChange={(event) => setText(event.target.value)} placeholder={t.searchPlaceholder} aria-label={t.searchLabel} autoFocus={!started} enterKeyHint="search"
        onPaste={(event) => {
          // A single-line input would join the last town on one line to the first word on the next.
          const pasted = event.clipboardData.getData("text/plain");
          if (!pasted.includes("\n")) return;
          event.preventDefault();
          const input = event.currentTarget;
          input.setRangeText(pasted.trim().replace(/\s*\n\s*/g, ", "), input.selectionStart!, input.selectionEnd!, "end");
          setText(input.value);
        }}
      />
      <button className="button primary" disabled={!text.trim()}>{t.search}</button>
    </form>
  );

  return (
    <main className={started ? "app started" : "app"}>
      <PlotMap plots={plots} outlines={answer?.outlines ?? NO_OUTLINES} extraOutline={details?.outline ?? null} selected={selected ? { id: selected, center } : null}
        hovered={hovered} padding={padding} onSelect={select} onHover={setHovered} />
      {!started && (
        <>
          <div className="hero">
            <h1>{t.tagline}</h1>
            {searchForm}
            <Lens of={heroForm} />
            <ul className="examples">
              {t.examples.map((example) => <li key={example}><button type="button" className="glass capsule" onClick={() => ask(example)}>{example}</button></li>)}
            </ul>
          </div>
          <nav className="glass capsule corner">
            {entries.length > 0 && <button type="button" className="corner-button" onClick={() => setTab("shortlist")}><Icon name="bookmark" size={16} /> {t.tabShortlist}</button>}
            <LanguageSwitch />
          </nav>
        </>
      )}
      {started && (
        <section className="glass sidebar" data-covered={open || undefined}>
          <div className="sidebar-top">
            <div className="sidebar-bar">
              <Segmented label="TERRIQ" value={tab} onChange={setTab} options={[{ value: "search", label: t.tabSearch }, { value: "shortlist", label: `${t.tabShortlist}${entries.length ? ` ${entries.length}` : ""}` }]} />
              <LanguageSwitch />
            </div>
            {tab === "search" && searchForm}
            {tab === "search" && filters && (
              <button type="button" className="disclosure" aria-expanded={filtersOpen} onClick={() => setShowFilters(!filtersOpen)}><Icon name="filter" size={16} /> {t.filters}</button>
            )}
          </div>
          <div className="sidebar-scroll">
            {tab === "search" && search.busy && <div className="loading" role="status"><strong>{t.searching}</strong><progress className="search-progress" aria-label={t.searching} /></div>}
            {tab === "search" && filters && filtersOpen && <FilterPanel filters={draft ?? filters} cantonName={(code) => CANTON_NAMES[code as keyof typeof CANTON_NAMES][language]} onChange={changeFilters} />}
            {tab === "search" && !filters && search.failed && <p className="note warning" role="alert">{t.offline}</p>}
            {tab === "search" && filters && (
              <Results filters={filters} answer={answer} loads={search.loads} notFound={search.notFound} namesakes={search.namesakes} merged={search.merged} onFilters={(next) => void search.search(next)} busy={search.busy} failed={search.failed}
                selected={selected} hovered={hovered} saved={saved} onSelect={select} onHover={setHovered} onAgain={search.again}
                cantonLoad={search.cantonLoad} onLoadCantons={() => void search.loadCantons()} onStopLoading={search.stopLoading} />
            )}
            {tab === "shortlist" && <Shortlist entries={entries} selected={selected} onSelect={select} />}
          </div>
        </section>
      )}
      {open && (
        <Inspector details={details?.plot.id === selected ? details : null} failed={detailsFailed} onClose={() => select(null)}
          onRetry={() => { setDetailsFailed(false); setAttempt(attempt + 1); }} onDetails={onDetails} onEntry={onEntry} onZoneChange={search.again} />
      )}
    </main>
  );
}

function usePhone(): boolean {
  const [phone, setPhone] = useState(false);
  useEffect(() => {
    const query = window.matchMedia(PHONE);
    const update = () => setPhone(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  return phone;
}
