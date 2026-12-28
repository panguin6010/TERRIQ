export interface Owner {
  name: string;
  address: string;
}

const PLACE = /^(?:CH-)?\d{4}\s+\p{L}/u;
const NOISE = /^(?:schweiz|suisse|svizzera|switzerland|alleineigentum|eigentum|eigentümer(?:in)?|(?:mit|gesamt)eigentum.*|einfache gesellschaft|erbengemeinschaft|propriété.*|zu \d+\/\d+)$/iu;

/**
 * Reads owners from text copied off a cantonal owner page, such as
 * "Muster, Anna, Seestrasse 1, 8000 Zürich, Schweiz, Miteigentum zu 1/2". One owner per line.
 */
export function readOwners(text: string): Owner[] {
  const owners: Owner[] = [];
  for (const line of text.split(/\r?\n/)) {
    const parts = line.split(/[,;\t]/).map((part) => part.trim()).filter((part) => part && !NOISE.test(part));
    const place = parts.findIndex((part) => PLACE.test(part));
    if (place < 1) continue;
    const before = parts.slice(0, place);
    const last = before.at(-1)!;
    const hasStreet = before.length > 1 && (/\s\d+\s?[a-z]?$/i.test(last) || /^(?:postfach|c\/o)/i.test(last) || /(?:strasse|gasse|weg|platz|rain|matte|allee)$/i.test(last));
    const names = hasStreet ? before.slice(0, -1) : before;
    // Registers write "Surname, First name". Companies come as a single part.
    const name = names.length === 2 && !/\b(?:AG|SA|GmbH|Sàrl|Stiftung|Genossenschaft)\b/.test(names.join(" ")) ? `${names[1]} ${names[0]}` : names.join(", ");
    owners.push({ name, address: [...(hasStreet ? [last] : []), parts[place]!.replace(/^CH-/, "")].join("\n") });
  }
  return owners;
}

/** Joint owners at one address get one letter. Otherwise the first address is used and all names are kept. */
export function combineOwners(owners: Owner[]): Owner | null {
  if (owners.length === 0) return null;
  return { name: [...new Set(owners.map((owner) => owner.name))].join("\n"), address: owners[0]!.address };
}
