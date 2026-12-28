"use client";
import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import { de, type Texts } from "./de";
import { en } from "./en";
import { LANGUAGE_COOKIE, type Language } from "./language";

const dictionaries: Record<Language, Texts> = { de, en };

const Context = createContext<{ language: Language; t: Texts; setLanguage: (language: Language) => void } | null>(null);

export function LanguageProvider({ initial, children }: { initial: Language; children: ReactNode }) {
  const [language, set] = useState(initial);
  const value = useMemo(
    () => ({
      language,
      t: dictionaries[language],
      setLanguage: (next: Language) => {
        document.cookie = `${LANGUAGE_COOKIE}=${next}; path=/; max-age=31536000; samesite=lax`;
        document.documentElement.lang = next;
        set(next);
      },
    }),
    [language],
  );
  return <Context value={value}>{children}</Context>;
}

export function useLanguage() {
  const value = useContext(Context);
  if (!value) throw new Error("useLanguage needs a LanguageProvider");
  return value;
}
