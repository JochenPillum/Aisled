import { describe, expect, test } from "vite-plus/test";
import { createAppData, createLayout, makeList } from "../src/lib/groceries";
import {
  EMPTY_TRIP,
  defaultVisitOrder,
  needsVisitOrder,
  filledTripLayouts,
  parseTrip,
  selectedLayoutIds,
  serializeTrip,
  toggleSelectedStore,
  tripLayouts,
  type TripState,
} from "../src/lib/trip";

function twoStores() {
  const a = createLayout("Rewe", "grocery");
  const b = createLayout("dm", "drugstore");
  const base = createAppData(a);
  const data = { ...base, layouts: [a, b] };
  return { data, a, b };
}

describe("trip state", () => {
  test("reads stored trip and drops junk", () => {
    expect(parseTrip(null)).toEqual(EMPTY_TRIP);
    expect(parseTrip("not an object")).toEqual(EMPTY_TRIP);
    expect(parseTrip(JSON.parse(serializeTrip({ selected: ["a", "a", ""], order: ["b"] })))).toEqual({
      selected: ["a"],
      order: ["b"],
      explicit: false,
    });
    expect(parseTrip({ selected: "x", order: [3] })).toEqual(EMPTY_TRIP);
    // "None ticked" survives a save and reload.
    expect(parseTrip(JSON.parse(serializeTrip({ selected: [], order: [], explicit: true })))).toEqual({
      selected: [],
      order: [],
      explicit: true,
    });
    expect(parseTrip({ selected: [], order: [], explicit: "yes" })).toEqual(EMPTY_TRIP);
  });

  test("falls back to the active store and drops unknown ids", () => {
    const { data, a, b } = twoStores();
    expect(selectedLayoutIds(data, EMPTY_TRIP)).toEqual([a.id]);
    expect(selectedLayoutIds(data, { selected: ["gone", b.id], order: [] })).toEqual([b.id]);
    expect(selectedLayoutIds(data, { selected: ["gone"], order: [] })).toEqual([a.id]);
    // Once ticked by hand, no ticked store stays empty instead of falling back.
    expect(selectedLayoutIds(data, { selected: ["gone"], order: [], explicit: true })).toEqual([]);
    expect(selectedLayoutIds(data, { selected: [], order: [], explicit: true })).toEqual([]);
  });

  test("ticking adds and unticking removes — the last ticked store can be unticked", () => {
    const { data, a, b } = twoStores();
    const both = toggleSelectedStore(data, EMPTY_TRIP, b.id);
    expect(both.selected).toEqual([a.id, b.id]);
    expect(both.explicit).toBe(true);
    const onlyB = toggleSelectedStore(data, both, a.id);
    expect(onlyB.selected).toEqual([b.id]);
    const none = toggleSelectedStore(data, onlyB, b.id);
    expect(none.selected).toEqual([]);
    expect(none.explicit).toBe(true);
    expect(selectedLayoutIds(data, none)).toEqual([]);
    // Ticking again from "none" brings exactly that store back.
    expect(toggleSelectedStore(data, none, b.id).selected).toEqual([b.id]);
    // Unknown layouts are ignored.
    expect(toggleSelectedStore(data, both, "missing")).toEqual(both);
  });

  test("a store created after unticking everything is ticked, and none ticked has no filled stores", () => {
    const { data } = twoStores();
    const none: TripState = { selected: [], order: [], explicit: true };
    expect(tripLayouts(data, none)).toEqual([]);
    expect(filledTripLayouts(data, none)).toEqual([]);
    expect(defaultVisitOrder(data, none)).toEqual([]);
    expect(needsVisitOrder(data, none)).toBe(false);
  });

  test("stacks picked stores in visiting order", () => {
    const { data, a, b } = twoStores();
    const trip: TripState = { selected: [a.id, b.id], order: [b.id] };
    expect(tripLayouts(data, trip).map((layout) => layout.id)).toEqual([b.id, a.id]);
    expect(defaultVisitOrder(data, trip)).toEqual([a.id, b.id]);
  });

  test("asks for a visiting order once two picked stores have items", () => {
    const { data, a, b } = twoStores();
    const withItems = {
      ...data,
      layouts: [
        { ...a, lists: [{ ...makeList(), items: [{ id: "i1", name: "Milch", quantity: "", sectionId: null, checked: false, createdAt: 1 }] }] },
        { ...b, lists: [{ ...makeList(), items: [{ id: "i2", name: "Shampoo", quantity: "", sectionId: null, checked: false, createdAt: 2 }] }] },
      ],
    };
    withItems.layouts.forEach((layout) => (layout.activeListId = layout.lists[0].id));
    const trip: TripState = { selected: [a.id, b.id], order: [] };
    expect(needsVisitOrder(withItems, trip)).toBe(true);
    expect(needsVisitOrder(withItems, { ...trip, order: [a.id] })).toBe(true);
    expect(needsVisitOrder(withItems, { ...trip, order: [b.id, a.id] })).toBe(false);
    expect(needsVisitOrder(withItems, { selected: [a.id], order: [] })).toBe(false);
  });
});
