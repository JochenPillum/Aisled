/**
 * The unfinished Items note: whatever is typed in the note pad on Step 2 and
 * the stops picked for its lines, kept until a list is actually created. It is
 * stored separately from the list data so switching steps (or reloading the
 * page) never loses a half-written list.
 */
export interface ItemsDraft {
  /** Raw text of the note pad. */
  text: string;
  /** Picked stop per preview line, keyed by `${lineIndex}-${itemName}`. */
  assigned: Record<string, string>;
}

/** localStorage key holding the unfinished Items note. */
export const ITEMS_DRAFT_KEY = "aisled:items-draft";

/** A blank note with no picks. */
export const EMPTY_ITEMS_DRAFT: ItemsDraft = { text: "", assigned: {} };

/** True when there is nothing typed and nothing picked. */
export function isEmptyItemsDraft(draft: ItemsDraft): boolean {
  return draft.text.length === 0 && Object.keys(draft.assigned).length === 0;
}

/** Turns stored or unknown JSON into a usable draft, dropping anything malformed. */
export function sanitizeItemsDraft(value: unknown): ItemsDraft {
  if (!value || typeof value !== "object") return EMPTY_ITEMS_DRAFT;
  const raw = value as { text?: unknown; assigned?: unknown };
  const text = typeof raw.text === "string" ? raw.text.slice(0, 2000) : "";
  const assigned: Record<string, string> = {};
  if (raw.assigned && typeof raw.assigned === "object" && !Array.isArray(raw.assigned)) {
    for (const [key, sectionId] of Object.entries(raw.assigned as Record<string, unknown>)) {
      if (typeof sectionId === "string" && sectionId.length > 0) assigned[key] = sectionId;
    }
  }
  return isEmptyItemsDraft({ text, assigned }) ? EMPTY_ITEMS_DRAFT : { text, assigned };
}

/** Parses the stored draft text (what `localStorage` holds under `ITEMS_DRAFT_KEY`). */
export function parseItemsDraft(raw: string | null | undefined): ItemsDraft {
  if (!raw) return EMPTY_ITEMS_DRAFT;
  try {
    return sanitizeItemsDraft(JSON.parse(raw));
  } catch {
    return EMPTY_ITEMS_DRAFT;
  }
}

/** Reads the unfinished note saved in this browser, if there is one. */
export function loadStoredItemsDraft(): ItemsDraft {
  try {
    return parseItemsDraft(window.localStorage.getItem(ITEMS_DRAFT_KEY));
  } catch {
    // Storage unavailable: start with a blank note.
    return EMPTY_ITEMS_DRAFT;
  }
}
