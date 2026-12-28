"use client";
import { useState, type ReactNode } from "react";
import type { PlotDetails } from "@/app/api/plots/[id]/route";
import { useLanguage } from "@/i18n/context";
import { combineOwners, readOwners } from "@/lib/owner";
import { STATUSES, type ShortlistEntry, type ShortlistPatch, type Status } from "@/lib/shortlist";
import type { ZoneOption } from "@/search/types";
import { api } from "./client";
import { LetterDialog } from "./LetterDialog";
import { Icon, SaveNote, useAutosave } from "./ui";
import { ratio, squareMetres } from "./zoneText";

interface Props {
  details: PlotDetails | null;
  failed: boolean;
  onClose: () => void;
  onRetry: () => void;
  onDetails: (details: PlotDetails) => void;
  onEntry: (id: string, entry: ShortlistEntry | null) => void;
  onZoneChange: () => void;
}

export function Inspector({ details, failed, onClose, onRetry, onDetails, onEntry, onZoneChange }: Props) {
  const { t } = useLanguage();
  return (
    <aside className="glass inspector" aria-label={details ? (details.plot.number ? t.plot(details.plot.number) : t.unbuiltArea) : undefined}>
      <button type="button" className="icon-button close" aria-label={t.close} title={t.close} onClick={onClose}><Icon name="close" /></button>
      {failed && !details && <p className="note warning" role="alert">{t.offline} <button type="button" className="link" onClick={onRetry}>{t.retry}</button></p>}
      {!failed && !details && <div className="skeleton" aria-busy />}
      {details && <Body key={details.plot.id} details={details} onDetails={onDetails} onEntry={onEntry} onZoneChange={onZoneChange} />}
    </aside>
  );
}

function Body({ details, onDetails, onEntry, onZoneChange }: { details: PlotDetails } & Pick<Props, "onDetails" | "onEntry" | "onZoneChange">) {
  const { t } = useLanguage();
  const { plot, entry } = details;
  const [saveFailed, setSaveFailed] = useState(false);
  const store = async (patch: ShortlistPatch) => {
    const { entry: next } = await api.save(plot.id, patch);
    onEntry(plot.id, next);
  };
  const toggle = async () => {
    setSaveFailed(false);
    try {
      if (!entry) return await store({});
      await api.remove(plot.id);
      onEntry(plot.id, null);
    } catch {
      setSaveFailed(true);
    }
  };
  const floorArea = plot.floorArea === null ? null : `${squareMetres(plot.floorArea)}${plot.floorAreaSource === "estimate" ? ` (${t.estimated})` : ""}`;
  const reserve = plot.allowedFloorArea !== null && plot.floorArea !== null ? Math.max(0, plot.allowedFloorArea - plot.floorArea) : null;
  // Saving is only a toggle while nothing was typed. After that, removing is a separate, quieter button.
  const worked = Boolean(entry && (entry.ownerName || entry.notes || entry.letter));
  return (
    <>
      <header className="inspector-head">
        <p className="secondary">{plot.municipality} {plot.canton} · {plot.number ? t.plot(plot.number) : t.unbuiltArea}</p>
        <h2>{squareMetres(plot.buildableArea)}</h2>
        <p>{plot.address ?? " "}</p>
        <p className="badges"><span className="badge neutral">{t[plot.development]}</span>{plot.zone.certainty !== "exact" && plot.zone.certainty !== "confirmed" && <span className="badge possible">{t.zoneOpen}</span>}</p>
      </header>
      <button type="button" className={`button large ${entry ? "" : "primary"}`} aria-pressed={Boolean(entry)} disabled={worked} onClick={() => void toggle()}>
        <Icon name="bookmark" filled={Boolean(entry)} /> {entry ? t.saved : t.save}
      </button>
      {saveFailed && <p className="error" role="alert">{t.saveFailed}</p>}
      {plot.isArea && <p className="note">{t.areaHint(plot.number)}</p>}
      {plot.plannedBuildings > 0 && <p className="note warning">{t.plannedWarning}</p>}

      <ZoneSection details={details} onDetails={(next) => { onDetails(next); onZoneChange(); }} />

      <Section title={t.buildings}>
        <dl>
          <Row label={t.area}>{squareMetres(plot.area)}</Row>
          <Row label={t.buildings}>{plot.buildings || t.noBuildings}</Row>
          {plot.plannedBuildings > 0 && <Row label="">{t.planned(plot.plannedBuildings)}</Row>}
          {plot.development !== "empty" && <Row label={t.existingFloor}>{floorArea ?? t.unknownValue}</Row>}
          {(plot.allowedFloorArea !== null || plot.allowedFootprint === null) && <Row label={t.allowedFloor}>{plot.allowedFloorArea === null ? t.unknownValue : squareMetres(plot.allowedFloorArea)}</Row>}
          {reserve !== null && plot.development !== "empty" && <Row label={t.reserve}>{squareMetres(reserve)}</Row>}
          {plot.allowedFootprint !== null && <Row label={t.covered}>{squareMetres(plot.footprint)}</Row>}
          {plot.allowedFootprint !== null && <Row label={t.coverable}>{squareMetres(plot.allowedFootprint)}</Row>}
          <Row label={t.width}>{plot.usableWidth} m</Row>
        </dl>
        {plot.development === "empty" && <p className="secondary caption">{t.sharedLand}</p>}
      </Section>

      <OwnerSection details={details} store={store} />
      {entry && <TrackSection entry={entry} store={store} />}
      {worked && <button type="button" className="link danger" onClick={() => void toggle()}>{t.remove}</button>}
    </>
  );
}

function ZoneSection({ details, onDetails }: { details: PlotDetails; onDetails: (details: PlotDetails) => void }) {
  const { t } = useLanguage();
  const { zone, id } = details.plot;
  const [state, setState] = useState<"idle" | "busy" | "failed">("idle");
  const run = async (work: () => Promise<PlotDetails>) => {
    setState("busy");
    try {
      onDetails(await work());
      setState("idle");
    } catch {
      setState("failed");
    }
  };
  const single = zone.options.length === 1 ? zone.options[0]! : null;
  const certainty = { exact: t.zoneExact, confirmed: t.zoneConfirmed, candidates: `${t.zoneNational}: ${zone.nationalName}`, national: t.zoneNational }[zone.certainty];
  return (
    <Section title={t.zone}>
      {single ? <ZoneFigures option={single} certain={zone.certainty !== "national"} /> : (
        <>
          <p className="secondary caption">{t.zoneOneOf}</p>
          <table className="zone-table">
            <thead><tr><th>{t.zone}</th><th>{t.az}</th><th>{t.floors}</th></tr></thead>
            <tbody>{zone.options.map((option) => (
              <tr key={option.code}><th scope="row" title={option.name}>{option.code}</th><td>{azSpan(option, t.azRange)}</td><td>{option.floors ?? "–"}</td></tr>
            ))}</tbody>
          </table>
        </>
      )}
      <p className="secondary caption">{certainty}</p>
      {details.canLookUpZone && <button type="button" className="button wide" disabled={state === "busy"} onClick={() => void run(() => api.lookUpZone(id))}>{state === "busy" ? t.lookingUp : t.lookUpZone}</button>}
      {state === "failed" && <p className="error" role="alert">{details.canLookUpZone ? t.lookupFailed : t.saveFailed}</p>}
      {details.zoneChoices.length > 0 && zone.certainty !== "confirmed" && <p className="secondary caption">{t.checkZoneHint}</p>}
      {details.restrictionsUrl && <a className="button wide" href={details.restrictionsUrl} target="_blank" rel="noreferrer">{t.openExtract} <Icon name="external" size={15} /></a>}
      {details.zoneChoices.length > 0 && (zone.certainty === "confirmed"
        ? <button type="button" className="link" disabled={state === "busy"} onClick={() => void run(() => api.confirmZone(id, null))}>{t.undoZone}</button>
        : <label className="field"><span>{t.checkZone}</span>
            <select value="" disabled={state === "busy"} onChange={(event) => { const code = event.target.value; if (code) void run(() => api.confirmZone(id, code)); }}>
              <option value="">{t.chooseZone}</option>
              {details.zoneChoices.map((choice) => <option key={choice.code} value={choice.code}>{choice.code} · {choice.name}</option>)}
            </select>
          </label>)}
      {details.rulesSource
        ? <p className="caption"><a href={details.rulesSource.url} target="_blank" rel="noreferrer">{t.rules}</a> <span className="secondary">{t.rulesDate(details.rulesSource.inForceSince.split("-").reverse().join("."))}</span></p>
        : zone.documentUrl && <p className="caption"><a href={zone.documentUrl} target="_blank" rel="noreferrer">{t.document}</a></p>}
      {details.attribution && <p className="secondary caption">{details.attribution}</p>}
    </Section>
  );
}

const azSpan = (option: ZoneOption, range: (min: string, max: string) => string) =>
  option.azMax === null ? "–" : option.azMin === null ? ratio(option.azMax) : range(ratio(option.azMin), ratio(option.azMax));

function ZoneFigures({ option, certain }: { option: ZoneOption; certain: boolean }) {
  const { t } = useLanguage();
  // Where a municipality limits volume or coverage instead, that figure replaces the empty AZ.
  const other = option.bmzMax !== null || option.uezMax !== null;
  return (
    <>
      <p className="zone-name">{option.code && option.code !== option.name && <strong>{option.code}</strong>} {option.name}</p>
      {certain && (
        <dl>
          {(option.azMax !== null || !other) && <Row label={t.az}>{option.azMax === null ? t.unknownValue : azSpan(option, t.azRange)}{option.azHousingMax !== null && <small className="secondary">{t.azHousing(ratio(option.azHousingMax))}</small>}</Row>}
          {option.bmzMax !== null && <Row label={t.bmz}>{ratio(option.bmzMax)}</Row>}
          {option.uezMax !== null && <Row label={t.uez}>{ratio(option.uezMax)}</Row>}
          {(option.floors !== null || option.heightMax === null) && <Row label={t.floors}>{option.floors ?? t.unknownValue}</Row>}
          {option.heightMax !== null && <Row label={t.height}>{option.heightMax} m</Row>}
        </dl>
      )}
    </>
  );
}

function OwnerSection({ details, store }: { details: PlotDetails; store: (patch: ShortlistPatch) => Promise<void> }) {
  const { t } = useLanguage();
  const { entry } = details;
  const [owner, setOwner] = useState({ ownerName: entry?.ownerName ?? "", ownerAddress: entry?.ownerAddress ?? "" });
  const [pasted, setPasted] = useState(false);
  const [writing, setWriting] = useState(false);
  const [state, save] = useAutosave(store);
  const change = (next: typeof owner) => {
    setOwner(next);
    save(next);
  };
  return (
    <Section title={t.owner}>
      {!owner.ownerName && <p className="secondary caption">{t.ownerHint} {details.ownerDailyLimit !== null && t.ownerLimit(details.ownerDailyLimit)}</p>}
      <a className="button wide" href={details.ownerUrl} target="_blank" rel="noreferrer">{t.ownerOpen} <Icon name="external" size={15} /></a>
      {!owner.ownerName && (
        <label className="field"><span>{t.ownerPaste}</span>
          <textarea rows={2} onChange={(event) => {
            const found = combineOwners(readOwners(event.target.value));
            if (!found) return;
            setPasted(true);
            change({ ownerName: found.name, ownerAddress: found.address });
          }} />
        </label>
      )}
      {pasted && <p className="caption" role="status">{t.ownerPasted}</p>}
      <label className="field"><span>{t.ownerName}</span><textarea rows={owner.ownerName.split("\n").length} value={owner.ownerName} onChange={(event) => change({ ...owner, ownerName: event.target.value })} /></label>
      <label className="field"><span>{t.ownerAddress}</span><textarea rows={2} value={owner.ownerAddress} onChange={(event) => change({ ...owner, ownerAddress: event.target.value })} /></label>
      <SaveNote state={state} />
      <button type="button" className="button wide" disabled={!owner.ownerName} onClick={() => setWriting(true)}><Icon name="letter" /> {t.writeLetter}</button>
      {!owner.ownerName && <p className="secondary caption">{t.letterNeedsOwner}</p>}
      {writing && <LetterDialog plot={details.plot} owner={owner} letter={entry?.letter ?? null} store={store} onClose={() => setWriting(false)} />}
    </Section>
  );
}

function TrackSection({ entry, store }: { entry: ShortlistEntry; store: (patch: ShortlistPatch) => Promise<void> }) {
  const { t } = useLanguage();
  const [notes, setNotes] = useState(entry.notes);
  const [state, save] = useAutosave(store);
  return (
    <Section title={t.status}>
      <label className="field"><span className="visually-hidden">{t.status}</span>
        <select value={entry.status} onChange={(event) => save({ status: event.target.value as Status, notes })}>
          {STATUSES.map((status) => <option key={status} value={status}>{t.statuses[status]}</option>)}
        </select>
      </label>
      <label className="field"><span>{t.notes}</span><textarea rows={3} value={notes} onChange={(event) => { setNotes(event.target.value); save({ notes: event.target.value }); }} /></label>
      <SaveNote state={state} />
    </Section>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return <section className="section"><h3>{title}</h3>{children}</section>;
}
function Row({ label, children }: { label: string; children: ReactNode }) {
  return <div><dt>{label}</dt><dd>{children}</dd></div>;
}
