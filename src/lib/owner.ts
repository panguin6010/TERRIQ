/** The lookup was understood but not answered. `canton` carries the canton's own words, which are shown as they are. */
export class OwnerRefused extends Error {
  constructor(readonly reason: "limit" | "phone" | "plot" | "canton", readonly detail = "") {
    super(`Owner lookup refused: ${reason}`);
    this.name = "OwnerRefused";
  }
}

export interface Owner {
  name: string;
  address: string;
}

const PLACE = /^(?:CH-)?\d{4}\s+\p{L}/u;
const NOISE = /^(?:schweiz|suisse|svizzera|switzerland|alleineigentum|eigentum|eigentümer(?:in)?|(?:mit|gesamt)eigentum.*|einfache gesellschaft|erbengemeinschaft|propriété.*|zu \d+\/\d+)$/iu;

const LABEL = /^(?:eigentümer(?:in|schaft)?|grundeigentümer(?:in)?|name(?: und adresse)?|adresse|wohnort|ort|propriétaires?|nom|adresse postale|proprietari[oa]?|nome|indirizzo)\s*:\s*/iu;

function readOwner(line: string): Owner | null {
  const parts = line.split(/[,;\t]/).map((part) => part.replace(LABEL, "").trim()).filter((part) => part && !NOISE.test(part));
  const place = parts.findIndex((part) => PLACE.test(part));
  if (place < 1) return null;
  const before = parts.slice(0, place);
  const last = before.at(-1)!;
  const hasStreet = before.length > 1 && (/\s\d+\s?[a-z]?$/i.test(last) || /^(?:postfach|case postale|casella postale|c\/o)/i.test(last) || /(?:strasse|gasse|weg|platz|rain|matte|allee)$/i.test(last));
  const names = hasStreet ? before.slice(0, -1) : before;
  // Registers write "Surname, First name". Companies come as a single part.
  const name = names.length === 2 && !/\b(?:AG|SA|GmbH|Sàrl|Stiftung|Genossenschaft)\b/.test(names.join(" ")) ? `${names[1]} ${names[0]}` : names.join(", ");
  return { name, address: [...(hasStreet ? [last] : []), parts[place]!.replace(/^CH-/, "")].join("\n") };
}

/**
 * Reads owners from text copied off a cantonal owner page. Either one owner per line, such as
 * "Muster, Anna, Seestrasse 1, 8000 Zürich, Schweiz, Miteigentum zu 1/2", or one part per line, ending with the town.
 */
export function readOwners(text: string): Owner[] {
  const owners: Owner[] = [];
  let block: string[] = [];
  for (const line of text.split(/\r?\n/).map((part) => part.trim())) {
    if (!line) block = [];
    else {
      const whole = readOwner(line);
      block.push(line);
      // "Weg 2, 4800 Zofingen" is only the address. The name stands above it.
      const onlyAddress = whole ? !whole.address.includes("\n") && /\s\d+\s?[a-z]?$/i.test(whole.name) : PLACE.test(line.replace(LABEL, ""));
      const owner = onlyAddress ? readOwner(block.join(",")) : whole;
      if (!owner) continue;
      owners.push(owner);
      block = [];
    }
  }
  return owners;
}

/** Joint owners at one address get one letter. Otherwise the first address is used and all names are kept. */
export function combineOwners(owners: Owner[]): Owner | null {
  if (owners.length === 0) return null;
  return { name: [...new Set(owners.map((owner) => owner.name))].join("\n"), address: owners[0]!.address };
}
