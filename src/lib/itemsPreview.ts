import { matchItemToSection, type Section } from "./groceries";

/** A typed line with the stop it got, or the choice it still needs. */
export interface PreviewLine {
  /** Key for `assigned`: `${lineIndex}-${itemName}` (same scheme on both steps). */
  key: string;
  name: string;
  quantity: string;
  /** The stop picked by hand or matched automatically; null when it needs one. */
  section: Section | null;
  /** True when no stop is picked and the item fits several stops of its category. */
  ambiguous: boolean;
  /** The stops of its category when `ambiguous` (with 1-based place on the walk). */
  candidates: { section: Section; position: number }[];
}

/**
 * Turns the parsed lines of a note into preview rows: every line is matched
 * against the layout's stops, unless a stop was picked for it in `assigned`.
 * Shared by the Items step and the quick-add box on the List step, so an item
 * that "needs a stop" looks and behaves the same in both places.
 */
export function buildItemPreview(
  parsed: { name: string; quantity: string }[],
  sections: Section[],
  assigned: Record<string, string>,
): PreviewLine[] {
  return parsed.map((entry, index) => {
    const key = `${index}-${entry.name}`;
    const chosenId = assigned[key];
    const chosen = chosenId ? sections.find((section) => section.id === chosenId) ?? null : null;
    const match = matchItemToSection(entry.name, sections);
    const automatic =
      match.status === "unique" && match.sectionId
        ? sections.find((candidate) => candidate.id === match.sectionId) ?? null
        : null;
    // When the category has several stops, list them all so the shopper can
    // say which one the item is meant for; the item waits until they do.
    const candidates =
      match.status === "ambiguous"
        ? sections.flatMap((section, position) =>
            match.candidateIds.includes(section.id) ? [{ section, position }] : [],
          )
        : [];
    return {
      key,
      name: entry.name,
      quantity: entry.quantity,
      section: chosen ?? automatic,
      ambiguous: !chosen && match.status === "ambiguous",
      candidates,
    };
  });
}
