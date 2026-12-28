import { searchMunicipalities } from "@/data/geoadmin";
import { handler } from "@/lib/api";

export const GET = handler(async (request) => {
  const text = new URL(request.url).searchParams.get("q")?.trim().slice(0, 80) ?? "";
  return { places: text.length < 2 ? [] : await searchMunicipalities(text) };
});
