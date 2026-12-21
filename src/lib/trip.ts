import type { AppData, SavedLayout } from "./groceries";

/**
 * The shopping trip: which stores were picked on "Your Store" (multiple
 * choice) and, once two or more of them have items, the order they will be
 * visited in.
 */
export interface TripState {
  /**
   * Layout ids picked on Step 1. Empty means "none ticked" once the shopper
   * has ticked by hand (`explicit`); before that it falls back to the active store.
   */
  selected: string[];
  /** Layout ids in visiting order. Stores missing here are asked about once two have items. */
  order: string[];
  /**
   * True once the shopper has ticked or unticked a store themselves. Only then
   * does an empty `selected` mean "none ticked" (which blocks the later steps)
   * instead of "not chosen yet, use the active store".
   */
  explicit?: boolean;
}

/** localStorage key holding the JSON trip object. */
export const TRIP_KEY = "aisled:trip";

export const EMPTY_TRIP: TripState = { selected: [], order: [], explicit: false };

/** Reads a stored trip; anything missing, unreadable or junk becomes an empty trip. */
export function parseTrip(raw: unknown): TripState {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return EMPTY_TRIP;
  const record = raw as Record<string, unknown>;
  const ids = (value: unknown): string[] => {
    if (!Array.isArray(value)) return [];
    const seen = new Set<string>();
    const out: string[] = [];
    for (const entry of value) {
      if (typeof entry === "string" && entry && !seen.has(entry)) {
        seen.add(entry);
        out.push(entry);
      }
    }
    return out;
  };
  return { selected: ids(record.selected), order: ids(record.order), explicit: record.explicit === true };
}

export function serializeTrip(trip: TripState): string {
  return JSON.stringify({
    version: 1,
    selected: trip.selected,
    order: trip.order,
    explicit: trip.explicit === true,
  });
}

export function loadStoredTrip(): TripState {
  try {
    const raw = window.localStorage.getItem(TRIP_KEY);
    return raw ? parseTrip(JSON.parse(raw)) : EMPTY_TRIP;
  } catch {
    return EMPTY_TRIP;
  }
}

/**
 * Layout ids picked for this trip that still exist. Before the shopper has
 * ticked anything (or when every picked store was deleted) it falls back to
 * the active store. Once they have ticked by hand, unticking everything stays
 * empty: no store means the Items and List steps are blocked.
 */
export function selectedLayoutIds(data: AppData, trip: TripState): string[] {
  const known = new Set(data.layouts.map((layout) => layout.id));
  const picked = trip.selected.filter((id) => known.has(id));
  if (picked.length > 0) return picked;
  if (trip.explicit) return [];
  const active = data.layouts.find((layout) => layout.id === data.activeLayoutId) ?? data.layouts[0];
  return active ? [active.id] : [];
}

/**
 * Ticks or unticks a store on "Your Store". Any store — including the last
 * ticked one — can be unticked; the trip then remembers "none ticked"
 * (`explicit`), which blocks Next step, Items and List until one is ticked again.
 */
export function toggleSelectedStore(data: AppData, trip: TripState, layoutId: string): TripState {
  if (!data.layouts.some((layout) => layout.id === layoutId)) return trip;
  const selected = selectedLayoutIds(data, trip);
  const next = selected.includes(layoutId)
    ? selected.filter((id) => id !== layoutId)
    : [...selected, layoutId];
  return { ...trip, selected: next, explicit: true };
}

/**
 * The picked stores in visiting order: the saved order first, then every other
 * picked store in the order they are saved in, so nothing gets lost.
 */
export function tripLayouts(data: AppData, trip: TripState): SavedLayout[] {
  const selected = selectedLayoutIds(data, trip);
  const picked = new Set(selected);
  const out: SavedLayout[] = [];
  const add = (id: string) => {
    if (!picked.has(id) || out.some((layout) => layout.id === id)) return;
    const layout = data.layouts.find((candidate) => candidate.id === id);
    if (layout) out.push(layout);
  };
  for (const id of trip.order) add(id);
  for (const id of selected) add(id);
  return out;
}

/** Picked stores that have at least one list with items, in visiting order. */
export function filledTripLayouts(data: AppData, trip: TripState): SavedLayout[] {
  return tripLayouts(data, trip).filter((layout) =>
    layout.lists.some((list) => list.items.length > 0),
  );
}

/** The order the shopper is asked for when they skipped the question: picked stores in saved order. */
export function defaultVisitOrder(data: AppData, trip: TripState): string[] {
  return selectedLayoutIds(data, trip);
}

/**
 * True once two or more picked stores have items and at least one of them is
 * not in a saved visiting order yet — then the List step asks for the order.
 */
export function needsVisitOrder(data: AppData, trip: TripState): boolean {
  const filled = filledTripLayouts(data, trip);
  return filled.length >= 2 && filled.some((layout) => !trip.order.includes(layout.id));
}
