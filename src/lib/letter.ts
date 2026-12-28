import type { Sender } from "./shortlist";

export interface LetterFacts {
  number: string;
  municipality: string;
  area: number;
  address: string | null;
  sender: Sender;
}

/** Swiss number style: 1'500 */
export const swissNumber = (value: number) => String(Math.round(value)).replace(/\B(?=(\d{3})+(?!\d))/g, "’");

/** The subject and body of a first letter. Everything stays editable, and nothing is sent by the app. */
export function draftLetter({ number, municipality, area, address, sender }: LetterFacts): string {
  const street = address ? ` (${address.split(",")[0]})` : "";
  return `Ihr Grundstück Nr. ${number} in ${municipality}

Guten Tag

Ich interessiere mich für Ihr Grundstück Nr. ${number}${street} in ${municipality} mit rund ${swissNumber(area)} m² Bauzone und möchte Sie anfragen, ob ein Verkauf für Sie grundsätzlich in Frage kommt.

Gerne würde ich Sie persönlich kennenlernen und Ihnen unverbindlich zeigen, was ich mir vorstelle. Auch wenn Sie heute noch nicht an einen Verkauf denken, freue ich mich über ein Gespräch. Ihre Antwort behandle ich vertraulich.

Sie erreichen mich ${sender.contact ? `unter ${sender.contact}` : "unter den oben stehenden Angaben"}.

Freundliche Grüsse


${sender.name}`;
}
