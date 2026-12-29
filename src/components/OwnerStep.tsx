"use client";
import { useState, useSyncExternalStore } from "react";
import type { PlotDetails } from "@/app/api/plots/[id]/route";
import { useLanguage } from "@/i18n/context";
import { combineOwners, readOwners } from "@/lib/owner";
import type { ShortlistEntry, ShortlistPatch } from "@/lib/shortlist";
import { api, ApiError } from "./client";
import { LetterDialog } from "./LetterDialog";
import { Icon, SaveNote, useAutosave } from "./ui";

interface Props {
  details: PlotDetails;
  store: (patch: ShortlistPatch) => Promise<void>;
  onDetails: (details: PlotDetails) => void;
  onEntry: (id: string, entry: ShortlistEntry | null) => void;
}
type Fields = { ownerName: string; ownerAddress: string };

/** Finding the owner of one plot, always started by a click. See OwnerLookup in src/cantons/types.ts. */
export function OwnerStep({ details, store, onDetails, onEntry }: Props) {
  const { t } = useLanguage();
  const { entry, owner: lookup, plot } = details;
  const [owner, setOwner] = useState<Fields>({ ownerName: entry?.ownerName ?? "", ownerAddress: entry?.ownerAddress ?? "" });
  const [finding, setFinding] = useState(false);
  const [manual, setManual] = useState(false);
  const [filled, setFilled] = useState(false);
  const [writing, setWriting] = useState(false);
  const [state, save] = useAutosave(store);
  const known = Boolean(owner.ownerName);
  const change = (next: Fields) => {
    setOwner(next);
    save(next);
  };
  const count = (used: number | null, started: boolean) => onDetails({ ...details, owner: { ...lookup, used, started } });
  const finish = () => {
    setFilled(true);
    setFinding(false);
  };
  const search = { details, count, onManual: () => setManual(true) };

  return (
    <>
      {(!known || finding) && (lookup.check === "offline"
        ? <><p className="note">{t.ownerOffline}</p><a className="button wide" href={lookup.url} target="_blank" rel="noreferrer">{t.ownerOffice} <Icon name="external" size={15} /></a></>
        : lookup.termsUrl
          ? <InAppSearch {...search} termsUrl={lookup.termsUrl} onFound={(next) => {
              setOwner({ ownerName: next.ownerName, ownerAddress: next.ownerAddress });
              onEntry(plot.id, next);
              finish();
            }} />
          : <GuidedSearch {...search} onFound={(next) => { change(next); finish(); }} />)}
      {filled && known && <p className="caption" role="status">{t.ownerPasted}</p>}
      {(known || manual || lookup.check === "offline") ? (
        <>
          <label className="field"><span>{t.ownerName}</span><textarea rows={owner.ownerName.split("\n").length} value={owner.ownerName} onChange={(event) => change({ ...owner, ownerName: event.target.value })} /></label>
          <label className="field"><span>{t.ownerAddress}</span><textarea rows={2} value={owner.ownerAddress} onChange={(event) => change({ ...owner, ownerAddress: event.target.value })} /></label>
          <SaveNote state={state} />
          <button type="button" className="button wide" disabled={!known} onClick={() => setWriting(true)}><Icon name="letter" /> {t.writeLetter}</button>
          {known && !finding && lookup.check !== "offline" && <button type="button" className="link" onClick={() => setFinding(true)}>{t.ownerAgain}</button>}
        </>
      ) : <button type="button" className="link" onClick={() => setManual(true)}>{t.ownerManual}</button>}
      {writing && <LetterDialog plot={plot} owner={owner} letter={entry?.letter ?? null} store={store} onClose={() => setWriting(false)} />}
    </>
  );
}

interface SearchProps<T> {
  details: PlotDetails;
  count: (used: number | null, started: boolean) => void;
  onManual: () => void;
  onFound: (owner: T) => void;
}

const usedUp = ({ owner }: PlotDetails) => owner.limit !== null && owner.used !== null && owner.used >= owner.limit && !owner.started;

function Allowance({ details }: { details: PlotDetails }) {
  const { t } = useLanguage();
  const { limit, used } = details.owner;
  if (used === null)
    return <div className="allowance"><p className="allowance-text" role="status">{t.ownerCountUnknown(limit)}</p><p className="secondary caption">{t.ownerWhyLimit}</p></div>;
  const left = limit === null ? 0 : Math.max(0, limit - used);
  return (
    <div className="allowance">
      {limit !== null && <span className="allowance-dots" aria-hidden>{Array.from({ length: limit }, (_, index) => <i key={index} data-left={index < left || undefined} />)}</span>}
      <p className={left === 0 && limit !== null ? "error" : "allowance-text"} role="status">{limit === null ? t.ownerNoLimit(used) : left === 0 ? t.ownerNoLeft(limit) : t.ownerLeft(left, limit)}</p>
      <p className="secondary caption">{t.ownerWhyLimit}</p>
    </div>
  );
}

function useErrorText() {
  const { t } = useLanguage();
  return (error: unknown): string => {
    if (!(error instanceof ApiError)) return t.ownerFailed;
    if (error.reason === "canton" && error.detail) return error.detail;
    if (error.reason === "phone" || error.reason === "input") return t.ownerErrors.phone;
    return error.reason === "plot" ? t.ownerErrors.plot : error.reason === "upstream" ? t.ownerOutage : t.ownerFailed;
  };
}

/** The canton's page opens in a window beside the app. The person passes the check there and copies the owner over. */
function GuidedSearch({ details, count, onManual, onFound }: SearchProps<Fields>) {
  const { t } = useLanguage();
  const errorText = useErrorText();
  const { owner: lookup, plot } = details;
  const [url, setUrl] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [unread, setUnread] = useState<string | null>(null);

  const open = async () => {
    setError("");
    // Browsers only allow a new window during the click itself, so it opens empty and gets its address afterwards.
    const width = Math.min(1000, Math.round(window.screen.availWidth * 0.6));
    const page = window.open("", "terriq-owner", `popup,width=${width},height=${window.screen.availHeight},left=${window.screen.availWidth - width},top=0`);
    try {
      const { url: address, used, started } = await api.startOwner(plot.id);
      if (page) {
        page.opener = null;
        page.location.href = address;
        page.focus();
      }
      setUrl(address);
      count(used, started);
    } catch (failure) {
      page?.close();
      if (failure instanceof ApiError && failure.reason === "limit") count(lookup.limit ?? lookup.used, false);
      else setError(errorText(failure));
    }
  };
  const read = (text: string) => {
    const found = combineOwners(readOwners(text));
    if (found) return onFound({ ownerName: found.name, ownerAddress: found.address });
    setUnread(text);
    onManual();
  };
  const paste = async () => {
    try {
      read(await navigator.clipboard.readText());
    } catch {
      setUnread("");
    }
  };

  if (!url)
    return (
      <>
        <Allowance details={details} />
        <button type="button" className="button primary wide" disabled={usedUp(details)} onClick={() => void open()}><Icon name="search" /> {t.ownerFind}</button>
        {error && <p className="error" role="alert">{error}</p>}
      </>
    );
  return (
    <>
      <Allowance details={details} />
      <ol className="steps">
        <li>
          {plot.number ? t.ownerStepPlot : t.ownerStepPlain}
          {plot.number && <button type="button" className="button" onClick={() => void navigator.clipboard.writeText(plot.number).then(() => setCopied(true), () => {})}>{copied ? t.ownerCopied : t.ownerCopyNumber(plot.number)}</button>}
        </li>
        {lookup.check !== "offline" && <li>{t.ownerChecks[lookup.check]}</li>}
        <li>{t.ownerStepCopy}<button type="button" className="button primary" onClick={() => void paste()}>{t.ownerPasteButton}</button></li>
      </ol>
      {unread !== null && (
        <label className="field"><span role="status">{t.ownerUnread}</span>
          <textarea rows={3} autoFocus defaultValue={unread} onChange={(event) => {
            const found = combineOwners(readOwners(event.target.value));
            if (found) onFound({ ownerName: found.name, ownerAddress: found.address });
          }} />
        </label>
      )}
      <a className="link caption" href={url} target="_blank" rel="noreferrer">{t.ownerReopen}</a>
    </>
  );
}

/** Kept in this browser only, so that the person types their number and code once in seven days. */
const ACCESS = "terriq-owner-access";
const CODE_DAYS = 7;
interface Access { phone: string; code: string; until: number }
const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};
const readAccess = () => {
  try {
    return localStorage.getItem(ACCESS);
  } catch {
    return null;
  }
};
function keepAccess(access: Access) {
  try {
    localStorage.setItem(ACCESS, JSON.stringify(access));
  } catch {
    // Private windows may refuse. The person then types both again.
  }
  listeners.forEach((listener) => listener());
}

/** The canton's own form, filled in from the app: number, code by SMS, owner. */
function InAppSearch({ details, count, onFound, termsUrl }: SearchProps<ShortlistEntry> & { termsUrl: string }) {
  const { t } = useLanguage();
  const errorText = useErrorText();
  const { owner: lookup, plot } = details;
  const stored = useSyncExternalStore(subscribe, readAccess, () => null);
  const access = stored ? (JSON.parse(stored) as Access) : null;
  const [typedPhone, setPhone] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [accepted, setAccepted] = useState(false);
  const [step, setStep] = useState<"start" | "phone" | "code">("start");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const phone = typedPhone ?? access?.phone ?? "";

  const run = async (work: () => Promise<void>) => {
    setBusy(true);
    setError("");
    try {
      await work();
    } catch (failure) {
      if (failure instanceof ApiError && failure.reason === "limit") count(lookup.limit ?? lookup.used, false);
      else setError(errorText(failure));
      // The canton's refusal is mostly about the code, so let the person correct it.
      if (failure instanceof ApiError && failure.reason === "canton") setStep((now) => (now === "start" ? "code" : now));
    } finally {
      setBusy(false);
    }
  };
  const ask = (number: string, pin: string) => run(async () => {
    const { entry, used, started } = await api.askOwner(plot.id, number, pin);
    keepAccess({ phone: number, code: pin, until: access?.code === pin ? access.until : Date.now() + CODE_DAYS * 86_400_000 });
    count(used, started);
    if (entry) onFound(entry);
    else setError(t.ownerNobody);
  });
  const find = () => (access?.code && access.until > Date.now() ? ask(access.phone, access.code) : setStep("phone"));
  const sendCode = () => run(async () => {
    await api.sendOwnerCode(plot.id, phone);
    keepAccess({ phone, code: "", until: 0 });
    setCode("");
    setStep("code");
  });

  return (
    <>
      <Allowance details={details} />
      {step === "start" && <button type="button" className="button primary wide" disabled={busy || usedUp(details)} onClick={() => void find()}><Icon name="search" /> {busy ? t.ownerBusy : t.ownerFind}</button>}
      {step === "phone" && (
        <form className="owner-form" onSubmit={(event) => { event.preventDefault(); void sendCode(); }}>
          <label className="field"><span>{t.ownerPhone}</span><input type="tel" autoComplete="tel" autoFocus required placeholder="079 123 45 67" value={phone} onChange={(event) => setPhone(event.target.value)} /></label>
          <label className="check"><input type="checkbox" required checked={accepted} onChange={(event) => setAccepted(event.target.checked)} /> <span>{t.ownerTerms} <a href={termsUrl} target="_blank" rel="noreferrer">{t.ownerTermsLink}</a></span></label>
          <button type="submit" className="button primary wide" disabled={busy}>{busy ? t.ownerBusy : t.ownerSendCode}</button>
          <button type="button" className="link" onClick={() => { setError(""); setStep("code"); }}>{t.ownerHaveCode}</button>
        </form>
      )}
      {step === "code" && (
        <form className="owner-form" onSubmit={(event) => { event.preventDefault(); void ask(phone, code.trim()); }}>
          <label className="field"><span>{t.ownerPhone}</span><input type="tel" autoComplete="tel" required value={phone} onChange={(event) => setPhone(event.target.value)} /></label>
          <label className="field"><span>{t.ownerCode}</span><input inputMode="numeric" autoComplete="one-time-code" autoFocus required pattern="\s*\d{4,10}\s*" value={code} onChange={(event) => setCode(event.target.value)} /></label>
          <button type="submit" className="button primary wide" disabled={busy || usedUp(details)}>{busy ? t.ownerBusy : t.ownerShow}</button>
          <button type="button" className="link" onClick={() => { setError(""); setStep("phone"); }}>{t.ownerSendCode}</button>
        </form>
      )}
      {error && <p className="error" role="alert">{error}</p>}
      {step !== "start" && <p className="secondary caption">{t.ownerPrivacy}</p>}
      <a className="link caption" href={lookup.url} target="_blank" rel="noreferrer">{t.ownerOfficial}</a>
    </>
  );
}
