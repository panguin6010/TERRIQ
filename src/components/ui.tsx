"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useLanguage } from "@/i18n/context";

const PATHS = {
  search: "M10.500 4a6.500 6.500 0 1 0 0 13 6.500 6.500 0 0 0 0-13zM15.500 15.500 20 20",
  close: "M6 6l12 12M18 6 6 18",
  bookmark: "M7 4h10v16l-5-4-5 4z",
  filter: "M4 7h16M7 12h10M10 17h4",
  external: "M9 5H5v14h14v-4M13 5h6v6M19 5l-9 9",
  letter: "M4 6h16v12H4zM4 7l8 6 8-6",
  check: "M5 12.500 10 17l9-10",
  warning: "M12 4 3 19h18zM12 10v4M12 16.500v.1",
  plus: "M12 5v14M5 12h14",
} as const;

export function Icon({ name, size = 18, filled = false }: { name: keyof typeof PATHS; size?: number; filled?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d={PATHS[name]} />
    </svg>
  );
}

export function LanguageSwitch() {
  const { language, setLanguage, t } = useLanguage();
  return (
    <div className="segmented small" role="group" aria-label={t.language}>
      {(["de", "en"] as const).map((code) => (
        <button key={code} type="button" aria-pressed={language === code} onClick={() => setLanguage(code)}>{code.toUpperCase()}</button>
      ))}
    </div>
  );
}

export function Segmented<T extends string>({ value, options, onChange, label }: { value: T; options: { value: T; label: ReactNode }[]; onChange: (value: T) => void; label: string }) {
  return (
    <div className="segmented" role="group" aria-label={label}>
      {options.map((option) => (
        <button key={option.value} type="button" aria-pressed={value === option.value} onClick={() => onChange(option.value)}>{option.label}</button>
      ))}
    </div>
  );
}

/** Accepts "0.6", "0,6" and "1'500". Reports a value only when the text is a number or empty. */
export function NumberField({ label, unit, value, onChange }: { label: string; unit?: string; value: number | null; onChange: (value: number | null) => void }) {
  const { t } = useLanguage();
  const [text, setText] = useState(value === null ? "" : String(value));
  const [known, setKnown] = useState(value);
  if (value !== known) {
    setKnown(value);
    setText(value === null ? "" : String(value));
  }
  return (
    <label className="field">
      <span>{label}</span>
      <span className="input-with-unit">
        <input
          inputMode="decimal" value={text} placeholder={t.any}
          onChange={(event) => {
            setText(event.target.value);
            const cleaned = event.target.value.replace(/['’\s]/g, "").replace(",", ".");
            const next = cleaned === "" ? null : Number(cleaned);
            if (next !== null && !(Number.isFinite(next) && next >= 0)) return;
            setKnown(next);
            onChange(next);
          }}
        />
        {unit && <span className="unit">{unit}</span>}
      </span>
    </label>
  );
}

export type SaveState = "idle" | "saving" | "saved" | "failed";

/** Saves a moment after the last change, and at once when the field goes away. */
export function useAutosave<T>(save: (value: T) => Promise<unknown>): [state: SaveState, change: (value: T) => void] {
  const [state, setState] = useState<SaveState>("idle");
  const pending = useRef<{ value: T; timer: ReturnType<typeof setTimeout> } | null>(null);
  const saver = useRef(save);
  useEffect(() => {
    saver.current = save;
  });
  const flush = useRef(async () => {
    if (!pending.current) return;
    const { value, timer } = pending.current;
    clearTimeout(timer);
    pending.current = null;
    try {
      await saver.current(value);
      if (!pending.current) setState("saved");
    } catch {
      setState("failed");
    }
  });
  useEffect(() => {
    const now = flush.current;
    return () => void now();
  }, []);
  const change = (value: T) => {
    if (pending.current) clearTimeout(pending.current.timer);
    pending.current = { value, timer: setTimeout(() => void flush.current(), 700) };
    setState("saving");
  };
  return [state, change];
}

export function SaveNote({ state }: { state: SaveState }) {
  const { t } = useLanguage();
  const text = { idle: "", saving: t.saving, saved: t.savedState, failed: t.saveFailed }[state];
  return <span className={state === "failed" ? "error" : "secondary caption"} role="status">{text}</span>;
}
