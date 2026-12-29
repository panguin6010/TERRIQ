"use client";
import { useEffect, useRef } from "react";
import type { SearchResponse } from "@/app/api/search/route";
import { useLanguage } from "@/i18n/context";
import type { Namesake } from "@/search/resolve";
import type { Filters, PlotResult } from "@/search/types";
import { Icon } from "./ui";
import type { PlaceLoad } from "./useSearch";
import { azText, squareMetres, zoneNames } from "./zoneText";


interface Props {
  filters: Filters;
  answer: SearchResponse | null;
  loads: PlaceLoad[];
  notFound: string[];
  namesakes: Namesake[];
  onFilters: (filters: Filters) => void;
  busy: boolean;
  failed: boolean;
  selected: string | null;
  hovered: string | null;
  saved: ReadonlySet<string>;
  onSelect: (id: string) => void;
  onHover: (id: string | null) => void;
  onAgain: () => void;
  cantonLoad: { done: number; total: number } | null;
  onLoadCantons: () => void;
  onStopLoading: () => void;
}

export function Results({ filters, answer, loads, notFound, namesakes, onFilters, busy, failed, selected, hovered, saved, onSelect, onHover, onAgain, cantonLoad, onLoadCantons, onStopLoading }: Props) {
  const { t, language } = useLanguage();
  const nationalOnly = answer?.covered.filter((row) => !row.exact && !row.lookup).map((row) => row.name) ?? [];
  const areas = [...new Set(answer?.covered.filter((row) => row.areas).map((row) => row.canton))];
  const pending = new Set(answer?.pendingCutover.map(({ bfs }) => bfs));
  const showsPossible = answer?.results.some((plot) => plot.verdict === "possible");
  return (
    <div className="results" aria-busy={busy}>
      {notFound.map((name) => <p key={name} className="note warning">{t.notFound(name)}</p>)}
      {namesakes.map(({ bfs, others }) => (
        <p key={bfs} className="note">{t.namesake}{" "}
          {others.map((other) => (
            <button key={other.bfs} type="button" className="link" onClick={() => onFilters({ ...filters, places: filters.places.map((place) => (place.kind === "municipality" && place.bfs === bfs ? { kind: "municipality", ...other } : place)) })}>{other.name}{other.name.includes("(") ? "" : ` (${other.canton})`}</button>
          )).flatMap((link, i) => (i ? [", ", link] : [link]))}
        </p>
      ))}
      {filters.places.length === 0 && <p className="note">{t.noPlace}</p>}
      {failed && <p className="note warning" role="alert">{t.offline} <button type="button" className="link" onClick={onAgain}>{t.retry}</button></p>}
      {answer?.pendingCutover.map(({ bfs, name, successor }) => <p key={bfs} className="note warning" role="status">{language === "de"
        ? `${name}${name !== successor ? ` (jetzt ${successor})` : ""}: Daten zur Gemeindefusion vom 1. Januar 2027 sind noch nicht vollständig geprüft. Keine Grundstücke angezeigt.`
        : `${name}${name !== successor ? ` (now ${successor})` : ""}: coverage after the January 1, 2027 merger has not been fully verified. Plots are not shown.`}</p>)}
      {loads.map((load) => load.failed ? (
        <p key={load.bfs} className="note warning" role="alert">{t.loadFailed(load.name)} <button type="button" className="link" onClick={onAgain}>{t.retry}</button></p>
      ) : (
        <div key={load.bfs} className="loading" role="status">
          <strong>{t.loadingPlace(load.name)}</strong>
          <progress max={1} value={Math.max(0.03, load.progress)} aria-label={t.loadingPlace(load.name)} />
          <p className="secondary caption">{t.loadingHint}</p>
        </div>
      ))}
      {cantonLoad ? (
        <div className="loading" role="status">
          <strong>{t.cantonLoading(cantonLoad.done, cantonLoad.total)}</strong>
          <progress max={cantonLoad.total} value={cantonLoad.done} aria-label={t.cantonLoading(cantonLoad.done, cantonLoad.total)} />
          <p className="secondary caption">{t.cantonLoadingHint} <button type="button" className="link" onClick={onStopLoading}>{t.stop}</button></p>
        </div>
      ) : answer?.cantons.map(({ canton, total, missing }) => missing.length > 0 && (
        <p key={canton} className="note">{t.cantonCovered(canton, total - missing.length, total)} {missing.some((bfs) => !pending.has(bfs)) && <button type="button" className="link" onClick={onLoadCantons}>{t.cantonLoad(missing.filter((bfs) => !pending.has(bfs)).length)}</button>}</p>
      ))}
      {answer?.capped && <p className="note">{t.capped}</p>}
      {answer && answer.covered.length > 0 && (
        <>
          <div className="result-head">
            <h2 aria-live="polite">{t.results(answer.total)}</h2>
            <p className="secondary caption">
              {answer.counts.match > 0 && <span className="dot match">{answer.counts.match} {t.match}</span>}
              {answer.counts.possible > 0 && <span className="dot possible">{answer.counts.possible} {t.possible}</span>}
            </p>
          </div>
          {areas.length > 0 && <p className="note">{t.areasOnly(areas.join(", "))}</p>}
          {showsPossible && nationalOnly.length > 0 && <p className="note">{t.nationalOnly(nationalOnly.length > 3 ? `${nationalOnly.slice(0, 3).join(", ")} …` : nationalOnly.join(", "))}</p>}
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
            <p>{t.source} {answer.attributions.join(" · ")}</p>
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
        <span className="plot-row-title">{plot.address ? plot.address.split(",")[0] : plot.number ? t.plot(plot.number) : t.unbuiltArea}<span className="secondary"> · {plot.municipality}</span></span>
        <span className="secondary caption">{[zoneNames(plot.zone.options), az && `${t.az} ${az}`, t[plot.development], plot.plannedBuildings > 0 && t.projectShort].filter(Boolean).join(" · ")}</span>
      </button>
    </li>
  );
}
