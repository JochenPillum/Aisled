import { describe, expect, test } from "vite-plus/test";
import {
  backupFilename,
  buildBackup,
  buildSelectiveBackup,
  mergeImportedData,
  parseImportedText,
  prepareImportedData,
  serializeBackup,
  summarizeData,
  type BackupSettings,
  type ExportSelection,
} from "../src/lib/backup";
import {
  activeLayout,
  createAppData,
  createLayout,
  type AppData,
  type Item,
  type SectionType,
} from "../src/lib/groceries";

function makeItem(
  id: string,
  name: string,
  sectionId: string | null,
  extra: Partial<Item> = {},
): Item {
  return { id, name, quantity: "1", sectionId, checked: false, createdAt: 1, ...extra };
}

function sectionOf(data: AppData, type: SectionType, layoutId?: string) {
  const layout = layoutId
    ? data.layouts.find((candidate) => candidate.id === layoutId)!
    : activeLayout(data);
  return layout.sections.find((section) => section.type === type)!;
}

/** App data with the given items on its chosen layout's main list. */
function withItems(data: AppData, items: Item[]): AppData {
  const activeId = data.activeLayoutId;
  return {
    ...data,
    layouts: data.layouts.map((layout) =>
      layout.id === activeId
        ? { ...layout, lists: [{ ...layout.lists[0], items }] }
        : layout,
    ),
  };
}

describe("backup files", () => {
  test("names the file after the day it was saved", () => {
    expect(backupFilename(new Date(2026, 11, 17))).toBe("aisled-backup-2026-12-17.json");
    expect(backupFilename(new Date(2027, 0, 5))).toBe("aisled-backup-2027-01-05.json");
  });

  test("exports every layout with its own list and the chosen layout", () => {
    const corner = createLayout("Corner shop");
    const market = createLayout("Market Street");
    const base: AppData = { version: 1, layouts: [corner, market], activeLayoutId: market.id };
    const cornerItems = [makeItem("c", "Brot", sectionOf(base, "bakery", corner.id).id)];
    const marketItems = [
      makeItem("a", "Quark", sectionOf(base, "dairy", market.id).id, { quantity: "500 g" }),
      makeItem("b", "Gouda", sectionOf(base, "cheese", market.id).id, { checked: true, createdAt: 2 }),
    ];
    const data: AppData = {
      version: 1,
      layouts: [
        { ...corner, lists: [{ ...corner.lists[0], items: cornerItems }] },
        { ...market, lists: [{ ...market.lists[0], items: marketItems }] },
      ],
      activeLayoutId: market.id,
    };

    const file = buildBackup(data, new Date("2026-12-17T10:00:00.000Z"));
    expect(file.app).toBe("aisled");
    expect(file.kind).toBe("backup");
    expect(file.version).toBe(1);
    expect(file.exportedAt).toBe("2026-12-17T10:00:00.000Z");

    const parsed = JSON.parse(serializeBackup(data, new Date("2026-12-17T10:00:00.000Z"))) as {
      data: AppData;
    };
    expect(parsed.data.layouts.map((layout) => layout.name)).toEqual(["Corner shop", "Market Street"]);
    expect(parsed.data.activeLayoutId).toBe(market.id);
    expect(parsed.data.layouts[0].lists[0].items.map((item) => item.name)).toEqual(["Brot"]);
    expect(parsed.data.layouts[1].lists[0].items.map((item) => item.name)).toEqual(["Quark", "Gouda"]);
    expect(parsed.data.layouts[1].lists[0].items[1].checked).toBe(true);
  });

  test("remembers each layout's store type", () => {
    const drugstore = createLayout("dm", "drugstore");
    const data = createAppData(drugstore);
    const result = parseImportedText(serializeBackup(data));
    expect(result.ok).toBe(true);
    if (!result.ok || !result.data) return;
    expect(activeLayout(result.data).storeType).toBe("drugstore");
    expect(activeLayout(result.data).sections).toHaveLength(21);
  });

  test("reads back a backup with its layouts, chosen layout and per-layout lists", () => {
    const corner = createLayout("Corner shop");
    const market = createLayout("Market Street");
    const seed: AppData = { version: 1, layouts: [corner, market], activeLayoutId: market.id };
    const withLists = withItems(seed, [
      makeItem("a", "Quark", sectionOf(seed, "dairy").id, { quantity: "500 g" }),
      makeItem("b", "Bratwurst", sectionOf(seed, "sausage").id, { checked: true, createdAt: 2 }),
      makeItem("c", "Sonderwunsch", null, { createdAt: 3 }),
    ]);
    const full: AppData = {
      ...withLists,
      layouts: withLists.layouts.map((layout) =>
        layout.id === corner.id
          ? {
              ...layout,
              lists: [
                { ...layout.lists[0], items: [makeItem("d", "Milch", sectionOf(seed, "dairy", corner.id).id)] },
              ],
            }
          : layout,
      ),
    };

    const result = parseImportedText(serializeBackup(full));
    expect(result.ok).toBe(true);
    if (!result.ok || !result.data) return;
    expect(result.data.layouts.map((layout) => layout.name)).toEqual(["Corner shop", "Market Street"]);
    expect(activeLayout(result.data).name).toBe("Market Street");
    expect(result.data.layouts[0].lists[0].items.map((item) => item.name)).toEqual(["Milch"]);
    expect(result.data.layouts[1].lists[0].items.map((item) => item.name)).toEqual([
      "Quark",
      "Bratwurst",
      "Sonderwunsch",
    ]);
    expect(result.data.layouts[1].lists[0].items[1].checked).toBe(true);
  });

  test("also reads plain saved data without the backup wrapper", () => {
    const layout = createLayout("Corner shop");
    const data = createAppData(layout);
    const result = parseImportedText(JSON.stringify(data));
    expect(result.ok).toBe(true);
    if (result.ok && result.data) expect(activeLayout(result.data).name).toBe("Corner shop");
  });

  test("keeps imported items on their own layout and unsorts stops that don't exist there", () => {
    const corner = createLayout("Corner shop");
    const market = createLayout("Market Street");
    const base: AppData = { version: 1, layouts: [corner, market], activeLayoutId: corner.id };
    const data: AppData = {
      version: 1,
      layouts: [
        {
          ...corner,
          lists: [
            {
              ...corner.lists[0],
              items: [
                makeItem("a", "Gouda", sectionOf(base, "cheese", corner.id).id),
                makeItem("b", "Katzenfutter", sectionOf(base, "pet", corner.id).id),
                makeItem("c", "Birthday card", sectionOf(base, "cheese", corner.id).id),
              ],
            },
          ],
        },
        {
          ...market,
          lists: [
            {
              ...market.lists[0],
              // The cheese stop points at a stop that only exists in the other layout.
              items: [makeItem("d", "Milch", sectionOf(base, "cheese", corner.id).id)],
            },
          ],
        },
      ],
      activeLayoutId: corner.id,
    };

    const prepared = prepareImportedData(data);
    expect(prepared.layouts[0].lists[0].items.map((item) => item.name)).toEqual([
      "Gouda",
      "Katzenfutter",
      "Birthday card",
    ]);
    expect(prepared.layouts[0].lists[0].items[0].sectionId).toBe(sectionOf(prepared, "cheese").id);
    expect(prepared.layouts[0].lists[0].items[1].sectionId).toBe(sectionOf(prepared, "pet").id);
    // A "birthday card" filed under cheese stays where it was put.
    expect(prepared.layouts[0].lists[0].items[2].sectionId).toBe(sectionOf(prepared, "cheese").id);
    // The foreign stop id doesn't exist in Market Street's layout, so it waits in Unsorted.
    expect(prepared.layouts[1].lists[0].items[0].sectionId).toBeNull();
  });

  test.each([
    ["an empty file", "", "empty"],
    ["a file that isn't JSON", "shopping list: milk", "isn’t valid JSON"],
    ["an empty object", "{}", "doesn’t contain any Aisled layouts"],
    ["another app's file", JSON.stringify({ app: "other", version: 1, data: {} }), "doesn’t contain"],
    ["a newer backup version", JSON.stringify({ app: "aisled", kind: "backup", version: 99, data: {} }), "different version"],
    [
      "a backup with a broken stop",
      JSON.stringify({
        app: "aisled",
        kind: "backup",
        version: 1,
        data: {
          version: 1,
          layouts: [{ id: "l", name: "Bad", sections: [{ id: "s", name: "X", type: "nope" }] }],
          activeLayoutId: "l",
          items: [],
        },
      }),
      "doesn’t contain any Aisled layouts",
    ],
    [
      "a backup with a nameless item",
      JSON.stringify({
        app: "aisled",
        kind: "backup",
        version: 1,
        data: {
          version: 1,
          layouts: [{ ...createLayout("Shop"), items: [{ id: "i" }] }],
          activeLayoutId: "x",
        },
      }),
      "doesn’t contain any Aisled layouts",
    ],
    [
      "a backup with a broken list",
      JSON.stringify({
        app: "aisled",
        kind: "backup",
        version: 1,
        data: {
          version: 1,
          layouts: [{ ...createLayout("Shop"), items: "not a list" }],
          activeLayoutId: "x",
        },
      }),
      "doesn’t contain any Aisled layouts",
    ],
  ])("refuses %s with a helpful message", (_label, text, expected) => {
    const result = parseImportedText(text);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toContain(expected);
      expect(result.code).toBeTruthy();
    }
  });

  test("summarises what a file holds across all lists", () => {
    const one = createAppData(createLayout("Corner shop"));
    expect(summarizeData(one)).toBe("1 layout and 0 items");
    const withOne = withItems(one, [makeItem("a", "Milk", null)]);
    expect(summarizeData(withOne)).toBe("1 layout and 1 item");

    const dm = createLayout("dm", "drugstore");
    const drugstore = {
      ...dm,
      lists: [{ ...dm.lists[0], items: [makeItem("b", "Shampoo", null)] }],
    };
    const two: AppData = { ...withOne, layouts: [...withOne.layouts, drugstore] };
    expect(summarizeData(two)).toBe("2 layouts and 2 items");
    expect(summarizeData(two, "de")).toBe("2 Layouts und 2 Artikel");
  });
});

describe("adding an imported backup to existing data", () => {
  function currentData() {
    const layout = createLayout("Corner shop");
    // Take the pet stop out so one imported item has nowhere to go.
    layout.sections = layout.sections.filter((section) => section.type !== "pet");
    const data = createAppData(layout);
    const cheese = sectionOf(data, "cheese").id;
    return withItems(data, [
      makeItem("old", "Milk", sectionOf(data, "dairy").id, { checked: true, createdAt: 50 }),
      makeItem("old2", "Gouda", cheese, { createdAt: 51 }),
    ]);
  }

  function importedData() {
    const duplicate = createLayout("Corner shop");
    const market = createLayout("Market Street");
    const imported: AppData = {
      version: 1,
      layouts: [duplicate, market],
      activeLayoutId: market.id,
    };
    // Every item points at a stop of the layout it belongs to, as a real file would.
    imported.layouts[0].lists[0].items = [
      makeItem("i1", "Gouda", sectionOf(imported, "cheese", duplicate.id).id, { quantity: "200 g" }),
    ];
    imported.layouts[1].lists[0].items = [
      makeItem("i2", "Katzenfutter", sectionOf(imported, "pet", market.id).id),
      makeItem("i3", "Schmand", sectionOf(imported, "dairy", market.id).id, { checked: true }),
      makeItem("i4", "Sonderwunsch", null),
    ];
    return imported;
  }

  test("adds the layouts with fresh ids and a name that doesn't clash", () => {
    const current = currentData();
    const imported = importedData();
    const { data, addedLayouts } = mergeImportedData(current, imported);

    expect(addedLayouts).toBe(2);
    expect(data.layouts.map((layout) => layout.name)).toEqual([
      "Corner shop",
      "Corner shop 2",
      "Market Street",
    ]);
    expect(data.activeLayoutId).toBe(current.activeLayoutId);
    expect(data.layouts[0]).toBe(current.layouts[0]);
    expect(data.layouts[1].storeType).toBe("grocery");
    expect(data.layouts[2].storeType).toBe("grocery");

    const originalIds = new Set(imported.layouts.flatMap((layout) => layout.sections.map((s) => s.id)));
    const added = data.layouts.slice(1);
    for (const layout of added) {
      expect(imported.layouts.some((candidate) => candidate.id === layout.id)).toBe(false);
      expect(layout.sections).toHaveLength(17);
      for (const section of layout.sections) expect(originalIds.has(section.id)).toBe(false);
    }
    // The original imported data is left untouched.
    expect(imported.layouts.map((layout) => layout.name)).toEqual(["Corner shop", "Market Street"]);
  });

  test("every imported layout keeps its own list, filed by category into its fresh stops", () => {
    const current = currentData();
    const { data, addedItems } = mergeImportedData(current, importedData());

    expect(addedItems).toBe(4);
    // The lists already in use are untouched.
    expect(data.layouts[0]).toBe(current.layouts[0]);
    expect(data.layouts[0].lists[0].items.map((item) => item.id)).toEqual(["old", "old2"]);

    const [copiedCorner, copiedMarket] = data.layouts.slice(1);
    const cornerItems = copiedCorner.lists[0].items;
    const marketItems = copiedMarket.lists[0].items;
    expect(cornerItems.map((item) => item.name)).toEqual(["Gouda"]);
    expect(copiedCorner.lists).toHaveLength(1);
    expect(cornerItems[0].sectionId).toBe(sectionOf(data, "cheese", copiedCorner.id).id);
    expect(cornerItems[0].quantity).toBe("200 g");

    expect(marketItems.map((item) => item.name)).toEqual([
      "Katzenfutter",
      "Schmand",
      "Sonderwunsch",
    ]);
    expect(marketItems[0].sectionId).toBe(sectionOf(data, "pet", copiedMarket.id).id);
    expect(marketItems[1].sectionId).toBe(sectionOf(data, "dairy", copiedMarket.id).id);
    expect(marketItems[1].checked).toBe(true);
    expect(marketItems[2].sectionId).toBeNull();
    // A stop from another layout never gets copied as-is.
    const importedSectionIds = new Set(importedData().layouts.flatMap((layout) => layout.sections.map((s) => s.id)));
    for (const layout of data.layouts.slice(1)) {
      for (const list of layout.lists) {
        for (const item of list.items) {
          if (item.sectionId) expect(importedSectionIds.has(item.sectionId)).toBe(false);
        }
      }
    }

    // Fresh item ids and creation times after the existing items.
    for (const item of [...cornerItems, ...marketItems]) {
      expect(item.id.startsWith("item_")).toBe(true);
      expect(["old", "old2", "i1", "i2", "i3", "i4"]).not.toContain(item.id);
      expect(item.createdAt).toBeGreaterThan(51);
    }
    // Existing data stays as it was.
    expect(current.layouts).toHaveLength(1);
    expect(current.layouts[0].lists[0].items).toHaveLength(2);
  });

  test("merging again keeps both imported layouts apart and preserves the drugstore type", () => {
    const current = currentData();
    const drugstore = createLayout("dm", "drugstore");
    drugstore.lists = [
      {
        ...drugstore.lists[0],
        items: [
          makeItem("d1", "Shampoo", drugstore.sections.find((s) => s.type === "haircare")!.id),
          makeItem("d2", "Vollmilch", drugstore.sections.find((s) => s.type === "nutrition")!.id),
        ],
      },
    ];
    const imported: AppData = { version: 1, layouts: [drugstore], activeLayoutId: drugstore.id };
    const { data, addedLayouts, addedItems } = mergeImportedData(current, imported);

    expect(addedLayouts).toBe(1);
    expect(addedItems).toBe(2);
    const copy = data.layouts[data.layouts.length - 1];
    expect(copy.storeType).toBe("drugstore");
    expect(copy.sections).toHaveLength(21);
    expect(copy.lists[0].items[0].sectionId).toBe(copy.sections.find((s) => s.type === "haircare")!.id);
    expect(copy.lists[0].items[1].sectionId).toBe(copy.sections.find((s) => s.type === "nutrition")!.id);
  });

  test("copies every extra list of a store with fresh list and item ids", () => {
    const current = currentData();
    const dm = createLayout("dm", "drugstore");
    const haircare = dm.sections.find((s) => s.type === "haircare")!.id;
    const nutrition = dm.sections.find((s) => s.type === "nutrition")!.id;
    dm.lists = [
      { ...dm.lists[0], items: [makeItem("d1", "Shampoo", haircare)] },
      { id: "list_extra", name: "List 2", items: [makeItem("d2", "Vollmilch", nutrition)] },
    ];
    dm.activeListId = "list_extra";
    const imported: AppData = { version: 1, layouts: [dm], activeLayoutId: dm.id };

    const { data, addedLayouts, addedItems } = mergeImportedData(current, imported);
    expect(addedLayouts).toBe(1);
    expect(addedItems).toBe(2);
    const copy = data.layouts[data.layouts.length - 1];
    expect(copy.lists).toHaveLength(2);
    expect(copy.lists[0].name).toBe("");
    expect(copy.lists[1].name).toBe("List 2");
    expect(copy.lists[0].id).not.toBe(copy.lists[1].id);
    expect(copy.lists[1].id).not.toBe("list_extra");
    // The imported list that was shown stays the shown one, under its new id.
    expect(copy.activeListId).toBe(copy.lists[1].id);
    expect(copy.lists[0].items[0].sectionId).toBe(copy.sections.find((s) => s.type === "haircare")!.id);
    expect(copy.lists[1].items[0].sectionId).toBe(copy.sections.find((s) => s.type === "nutrition")!.id);
  });

  test("a backup with several lists of one store comes back with all of them", () => {
    const dm = createLayout("dm", "drugstore");
    dm.lists = [
      { ...dm.lists[0], items: [makeItem("a", "Shampoo", null)] },
      { id: "list_2", name: "List 2", items: [makeItem("b", "Duschgel", null)] },
    ];
    dm.activeListId = "list_2";
    const data = createAppData(dm);

    const result = parseImportedText(serializeBackup(data));
    expect(result.ok).toBe(true);
    if (!result.ok || !result.data) return;
    const layout = activeLayout(result.data);
    expect(layout.lists.map((list) => list.name)).toEqual(["", "List 2"]);
    expect(layout.lists.map((list) => list.items.map((item) => item.name))).toEqual([
      ["Shampoo"],
      ["Duschgel"],
    ]);
    expect(layout.activeListId).toBe("list_2");
  });
});

describe("backup settings: theme", () => {
  const selection: ExportSelection = { settings: true, layouts: "none", layoutIds: [], colours: false };
  const prefs = { largerView: false, colorblind: false, moveChecked: false };
  const settingsFor = (theme: string): BackupSettings =>
    ({ lang: "en", theme, prefs }) as unknown as BackupSettings;

  test.each(["light", "dark", "oled", "garden", "harbor", "midnight", "espresso", "neon"])(
    "a settings-only backup keeps the %s theme",
    (theme) => {
      const file = buildSelectiveBackup(null, selection, settingsFor(theme));
      expect(file).not.toBeNull();
      const result = parseImportedText(JSON.stringify(file));
      expect(result.ok).toBe(true);
      if (!result.ok) return;
      expect(result.settings?.theme).toBe(theme);
    },
  );

  test("an unknown theme in a backup falls back to light", () => {
    const file = buildSelectiveBackup(null, selection, settingsFor("sepia"));
    const result = parseImportedText(JSON.stringify(file));
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.settings?.theme).toBe("light");
  });
});
