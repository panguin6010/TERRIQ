"use client";
import { useLanguage } from "@/i18n/context";
import type { ShortlistEntry } from "@/lib/shortlist";
import { squareMetres } from "./zoneText";

export function Shortlist({ entries, selected, onSelect }: { entries: ShortlistEntry[]; selected: string | null; onSelect: (id: string) => void }) {
  const { t } = useLanguage();
  if (entries.length === 0) return <div className="empty-state"><h3>{t.shortlistEmpty}</h3><p className="secondary">{t.shortlistEmptyHint}</p></div>;
  return (
    <ul className="plot-list">
      {entries.map((entry) => (
        <li key={entry.plotId}>
          <button type="button" className="plot-row" aria-current={entry.plotId === selected || undefined} onClick={() => onSelect(entry.plotId)}>
            <span className="plot-row-main"><strong>{entry.number ? t.plot(entry.number) : t.unbuiltArea}</strong><span className={`badge status-${entry.status}`}>{t.statuses[entry.status]}</span></span>
            <span className="plot-row-title">{entry.municipality}{entry.area !== null && <span className="secondary"> · {squareMetres(entry.area)}</span>}</span>
            {entry.ownerName && <span className="secondary caption">{entry.ownerName.replaceAll("\n", ", ")}</span>}
          </button>
        </li>
      ))}
    </ul>
  );
}
