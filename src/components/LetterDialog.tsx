"use client";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useLanguage } from "@/i18n/context";
import { draftLetter } from "@/lib/letter";
import type { Sender, ShortlistPatch } from "@/lib/shortlist";
import type { PlotResult } from "@/search/types";
import { api } from "./client";
import { Icon, SaveNote, useAutosave } from "./ui";

interface Props {
  plot: PlotResult;
  owner: { ownerName: string; ownerAddress: string };
  letter: string | null;
  store: (patch: ShortlistPatch) => Promise<void>;
  onClose: () => void;
}

const NOBODY: Sender = { name: "", address: "", contact: "" };

export function LetterDialog({ plot, owner, letter, store, onClose }: Props) {
  const { t } = useLanguage();
  const dialog = useRef<HTMLDialogElement>(null);
  const [sender, setSender] = useState<Sender>(NOBODY);
  // Null until the person changes the text. Until then the letter follows the sender details.
  const [own, setOwn] = useState(letter);
  const [letterState, saveLetter] = useAutosave((text: string | null) => store({ letter: text }));
  const [senderState, saveSender] = useAutosave(api.saveSender);
  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    let open = true;
    api.sender().then(({ sender: saved }) => { if (open) setSender((typed) => (typed === NOBODY ? saved : typed)); }, () => {});
    return () => {
      open = false;
      element?.close();
    };
  }, []);
  const text = own ?? draftLetter({ number: plot.number, municipality: plot.municipality, area: plot.buildableArea, address: plot.address, sender });
  const changeSender = (change: Partial<Sender>) => {
    const next = { ...sender, ...change };
    setSender(next);
    saveSender(next);
  };
  const changeText = (next: string | null) => {
    setOwn(next);
    saveLetter(next);
  };
  const missing = !sender.name.trim() || !(sender.contact.trim() || sender.address.trim());
  const place = sender.address.split("\n").map((line) => /^\d{4}\s+(.+)/.exec(line.trim())?.[1]).find(Boolean);
  const date = new Date().toLocaleDateString("de-CH", { day: "numeric", month: "long", year: "numeric" });
  const [subject, ...body] = text.split("\n");
  return createPortal(
    <>
      <dialog ref={dialog} className="letter-dialog" aria-labelledby="letter-title" onCancel={(event) => { event.preventDefault(); onClose(); }}>
        <header>
          <h2 id="letter-title">{t.letter}</h2>
          <button type="button" className="icon-button" aria-label={t.close} onClick={onClose}><Icon name="close" /></button>
        </header>
        <div className="letter-columns">
          <div className="letter-side">
            <h3>{t.sender}</h3>
            <label className="field"><span>{t.senderName}</span><input value={sender.name} autoComplete="name" onChange={(event) => changeSender({ name: event.target.value })} /></label>
            <label className="field"><span>{t.senderAddress}</span><textarea rows={2} value={sender.address} autoComplete="street-address" onChange={(event) => changeSender({ address: event.target.value })} /></label>
            <label className="field"><span>{t.senderContact}</span><input value={sender.contact} onChange={(event) => changeSender({ contact: event.target.value })} /></label>
            <SaveNote state={senderState} />
            <h3>{t.owner}</h3>
            <p className="pre">{owner.ownerName}{"\n"}{owner.ownerAddress}</p>
          </div>
          <label className="field letter-text"><span>{t.letterText}</span><textarea value={text} lang="de" onChange={(event) => changeText(event.target.value)} /></label>
        </div>
        <footer>
          <SaveNote state={letterState} />
          {own !== null && <button type="button" className="button" onClick={() => changeText(null)}>{t.resetLetter}</button>}
          {missing && <p className="secondary caption" role="status">{t.senderMissing}</p>}
          <button type="button" className="button primary" disabled={missing} onClick={() => window.print()}>{t.print}</button>
        </footer>
      </dialog>
      <article className="print-letter" lang="de" aria-hidden>
        <p className="pre print-sender">{[sender.name, sender.address, sender.contact].filter(Boolean).join("\n")}</p>
        <p className="pre print-owner">{owner.ownerName}{"\n"}{owner.ownerAddress}</p>
        <p className="print-date">{[place, date].filter(Boolean).join(", ")}</p>
        <h1>{subject}</h1>
        <div className="pre">{body.join("\n").trim()}</div>
      </article>
    </>,
    document.body,
  );
}
