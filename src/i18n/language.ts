export type Language = "de" | "en";
export const LANGUAGE_COOKIE = "terriq_language";

/** The person's own choice wins. Otherwise German, unless the browser clearly prefers English. */
export function pickLanguage(chosen: string | undefined, acceptLanguage: string | null): Language {
  if (chosen === "de" || chosen === "en") return chosen;
  const first = acceptLanguage?.split(",").map((part) => part.trim().slice(0, 2).toLowerCase()).find((code) => code === "de" || code === "en");
  return first === "en" ? "en" : "de";
}
