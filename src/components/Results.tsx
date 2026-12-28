"use client";
import { useEffect, useRef, useState } from "react";
import type { SearchResponse } from "@/app/api/search/route";
import { useLanguage } from "@/i18n/context";
import type { Filters, PlotResult } from "@/search/types";
import { api } from "./client";
import { Icon } from "./ui";
import type { PlaceLoad } from "./useSearch";
import { azText, squareMetres, zoneNames } from "./zoneText";

const BATCH = 20;

interface Props {
  filters: Filters;
  answer: SearchResponse | null;
  loads: PlaceLoad[];
  notFound: string[];
  busy: boolean;
  failed: boolean;
  selected: string | null;
  hovered: string | null;
  saved: ReadonlySet<string>;
  onSelect: (id: string) => void;
  onHover: (id: string | null) => void;
  onAgain: () => void;
}

export function Results({ filters, answer, loads, notFound, busy, failed, selected, hovered, saved, onSelect, onHover, onAgain }: Props) {
  const { t } = useLanguage();
  const canton = filters.places.some((place) => place.kind === "canton");
  const loadedInCantons = answer?.covered.filter((row) => filters.places.some((place) => place.kind === "canton" && place.canton === row.canton)).length ?? 0;
  const nationalOnly = answer?.covered.filter((row) => !row.exact && !row.lookup).map((row) => row.name) ?? [];
  const showsPossible = answer?.results.some((plot) => plot.verdict === "possible");
  return (
    <div className="results" aria-busy={busy}>
      {notFound.map((name) => <p key={name} className="note warning">{t.notFound(name)}</p>)}
      {filters.places.length === 0 && <p className="note">{t.noPlace}</p>}
      {failed && <p className="note warning" role="alert">{t.offline} <button type="button" className="link" onClick={onAgain}>{t.retry}</button></p>}
      {loads.map((load) => load.failed ? (
        <p key={load.bfs} className="note warning" role="alert">{t.loadFailed(load.name)} <button type="button" className="link" onClick={onAgain}>{t.retry}</button></p>
      ) : (
        <div key={load.bfs} className="loading" role="status">
          <strong>{t.loadingPlace(load.name)}</strong>
          <progress max={1} value={Math.max(0.03, load.progress)} aria-label={t.loadingPlace(load.name)} />
          <p className="secondary caption">{t.loadingHint}</p>
        </div>
      ))}
      {canton && answer && <p className="note">{loadedInCantons ? t.cantonCovered(loadedInCantons) : t.cantonNone}</p>}
      {answer && answer.covered.length > 0 && (
        <>
          <div className="result-head">
            <h2 aria-live="polite">{t.results(answer.total)}</h2>
            <p className="secondary caption">
              {answer.counts.match > 0 && <span className="dot match">{answer.counts.match} {t.match}</span>}
              {answer.counts.possible > 0 && <span className="dot possible">{answer.counts.possible} {t.possible}</span>}
            </p>
          </div>
          <CheckZones answer={answer} onDone={onAgain} />
          {answer.total === 0 && <div className="empty-state"><h3>{t.noResults}</h3><p className="secondary">{t.noResultsHint}</p></div>}
          <ul className="plot-list">
            {answer.results.map((plot) => (
              <PlotRow key={plot.id} plot={plot} selected={plot.id === selected} hovered={plot.id === hovered} saved={saved.has(plot.id)} onSelect={onSelect} onHover={onHover} />
            ))}
          </ul>
          <div className="secondary caption footnotes">
            {answer.total > answer.results.length && <p>{t.shown(answer.results.length)}</p>}
            {answer.leftOut.built > 0 && <p>{t.leftOutBuilt(answer.leftOut.built)}</p>}
            {answer.leftOut.unknown > 0 && <p>{t.leftOutUnknown(answer.leftOut.unknown)}</p>}
            {showsPossible && nationalOnly.length > 0 && <p>{t.nationalOnly(nationalOnly.join(", "))}</p>}
            <p>{t.source} {answer.attributions.join(" ")}</p>
          </div>
        </>
      )}
    </div>
  );
}

function PlotRow({ plot, selected, hovered, saved, onSelect, onHover }: { plot: PlotResult; selected: boolean; hovered: boolean; saved: boolean; onSelect: (id: string) => void; onHover: (id: string | null) => void }) {
  const { t } = useLanguage();
  const row = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (selected) row.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [selected]);
  const az = azText(plot.zone.options);
  return (
    <li>
      <button ref={row} type="button" className="plot-row" aria-current={selected || undefined} data-hovered={hovered || undefined}
        onClick={() => onSelect(plot.id)} onMouseEnter={() => onHover(plot.id)} onMouseLeave={() => onHover(null)} onFocus={() => onHover(plot.id)} onBlur={() => onHover(null)}>
        <span className="plot-row-main">
          <strong>{squareMetres(plot.buildableArea)}</strong>
          <span className={`badge ${plot.verdict}`}>{t[plot.verdict]}</span>
          {saved && <span className="saved-mark" title={t.saved}><Icon name="bookmark" size={14} filled /><span className="visually-hidden">{t.saved}</span></span>}
        </span>
        <span className="plot-row-title">{plot.address ? plot.address.split(",")[0] : t.plot(plot.number)}<span className="secondary"> · {plot.municipality}</span></span>
        <span className="secondary caption">{[zoneNames(plot.zone.options), az && `${t.az} ${az}`, t[plot.development]].filter(Boolean).join(" · ")}</span>
      </button>
    </li>
  );
}

/** For cantons that name the zone one plot at a time. A click checks the first plots, two at a time. */
function CheckZones({ answer, onDone }: { answer: SearchResponse; onDone: () => void }) {
  const { t } = useLanguage();
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => void (alive.current = false);
  }, []);
  const withLookup = new Set(answer.covered.filter((row) => row.lookup).map((row) => row.bfs));
  const open = answer.results.filter((plot) => withLookup.has(plot.bfs) && (plot.zone.certainty === "national" || plot.zone.certainty === "candidates")).slice(0, BATCH);
  if (open.length === 0) return null;
  const run = async () => {
    const queue = open.map((plot) => plot.id);
    let done = 0;
    setProgress({ done, total: open.length });
    const work = async () => {
      for (let id = queue.shift(); id && alive.current; id = queue.shift()) {
        await api.lookUpZone(id).catch(() => {}); // The plot then simply stays "check zone".
        done++;
        if (alive.current) setProgress({ done, total: open.length });
      }
    };
    await Promise.all([work(), work()]);
    if (!alive.current) return;
    setProgress(null);
    onDone();
  };
  return progress
    ? <div className="loading" role="status"><progress max={progress.total} value={progress.done} /><p className="secondary caption">{t.checkingZones(progress.done, progress.total)}</p></div>
    : <button type="button" className="button wide" onClick={() => void run()}>{t.checkZones(open.length)}</button>;
}
