"use client";
import { useEffect, useId, useState } from "react";
import { useLanguage } from "@/i18n/context";
import { MAX_PLACES, type Filters, type Place } from "@/search/types";
import { api, placeKey } from "./client";
import { Icon, NumberField, Segmented } from "./ui";

export function FilterPanel({ filters, cantonName, onChange }: { filters: Filters; cantonName: (code: string) => string; onChange: (filters: Filters) => void }) {
  const { t } = useLanguage();
  const set = (change: Partial<Filters>) => onChange({ ...filters, ...change });
  const areaMax = (value: number | null) => set({ areaMax: value });
  return (
    <div className="filters">
      <div className="places">
        {filters.places.map((place) => {
          const name = place.kind === "canton" ? t.canton(cantonName(place.canton)) : place.name;
          return (
            <span key={placeKey(place)} className="chip">
              {name}
              <button type="button" aria-label={t.removePlace(name)} onClick={() => set({ places: filters.places.filter((other) => other !== place) })}><Icon name="close" size={13} /></button>
            </span>
          );
        })}
        {filters.places.length < MAX_PLACES && <PlacePicker onPick={(place) => {
          if (!filters.places.some((other) => placeKey(other) === placeKey(place))) set({ places: [...filters.places, place] });
        }} />}
      </div>
      <div className="filter-grid">
        <NumberField label={t.areaMin} unit="m²" value={filters.areaMin} onChange={(areaMin) => set({ areaMin })} />
        <NumberField label={t.areaMax} unit="m²" value={filters.areaMax} onChange={areaMax} />
        <NumberField label={t.azMin} value={filters.azMin} onChange={(azMin) => { if (azMin === null || azMin <= 10) set({ azMin }); }} />
        <label className="field">
          <span>{t.floorsMin}</span>
          <select value={filters.floorsMin ?? ""} onChange={(event) => set({ floorsMin: event.target.value ? Number(event.target.value) : null })}>
            <option value="">{t.any}</option>
            {[2, 3, 4, 5, 6, 7].map((floors) => <option key={floors} value={floors}>W{floors}</option>)}
          </select>
        </label>
      </div>
      <div className="filter-row"><span>{t.development}</span>
        <Segmented label={t.development} value={filters.development} onChange={(development) => set({ development })}
          options={[{ value: "all", label: t.devAll }, { value: "empty", label: t.devEmpty }, { value: "underused", label: t.devUnderused }]} />
      </div>
      <div className="filter-row"><span>{t.use}</span>
        <Segmented label={t.use} value={filters.use} onChange={(use) => set({ use })}
          options={[{ value: "any", label: t.useAny }, { value: "housing", label: t.useHousing }, { value: "work", label: t.useWork }]} />
      </div>
    </div>
  );
}

function PlacePicker({ onPick }: { onPick: (place: Place) => void }) {
  const { t } = useLanguage();
  const listId = useId();
  const [text, setText] = useState("");
  const [hits, setHits] = useState<{ bfs: number; name: string; canton: string }[]>([]);
  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(() => {
      if (text.trim().length < 2) return setHits([]);
      api.places(text, controller.signal).then(({ places }) => setHits(places.slice(0, 6)), () => {});
    }, 200);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [text]);
  const pick = (hit: (typeof hits)[number]) => {
    onPick({ kind: "municipality", bfs: hit.bfs, name: hit.name, canton: hit.canton as Extract<Place, { kind: "canton" }>["canton"] });
    setText("");
    setHits([]);
  };
  return (
    <span className="place-picker">
      <Icon name="plus" size={14} />
      <input
        value={text} placeholder={t.addPlace} aria-label={t.addPlace} role="combobox" aria-expanded={hits.length > 0} aria-controls={listId} autoComplete="off"
        onChange={(event) => setText(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter" && hits[0]) { event.preventDefault(); pick(hits[0]); }
          if (event.key === "Escape") setText("");
        }}
      />
      {hits.length > 0 && (
        <ul id={listId} role="listbox" className="menu">
          {hits.map((hit) => (
            <li key={hit.bfs} role="option" aria-selected={false}><button type="button" onClick={() => pick(hit)}>{hit.name.replace(/ \([A-Z]{2}\)$/, "")}<span className="secondary">{hit.canton}</span></button></li>
          ))}
        </ul>
      )}
    </span>
  );
}
