import { describe, expect, test } from "vite-plus/test";
import { selfstore } from "selfstore";
import type { AppData, Item, SavedLayout } from "../src/lib/groceries";
import {
  SYNC_APP_NAME,
  SYNC_UNAVAILABLE_VIEW,
  createSyncEngine,
  dataFingerprint,
  dataToRecords,
  diffRecords,
  mainListId,
  readRecords,
  readSyncView,
  recordsToData,
  stableStringify,
  syncErrorCode,
  syncErrorText,
  syncStatusText,
  type RawRecords,
  type SyncRecords,
  type SyncStoreLike,
  type SyncView,
} from "../src/lib/sync";

function makeItem(id: string, name: string, sectionId: string | null, extra: Partial<Item> = {}): Item {
  return { id, name, quantity: "1", sectionId, checked: false, createdAt: 100, ...extra };
}

function makeLayout(id: string, name: string): SavedLayout {
  const sections = [
    { id: `${id}-fruit`, name: "Fruit & Veg", type: "produce" as const },
    { id: `${id}-dairy`, name: "Dairy", type: "dairy" as const, color: "#12AB34" },
  ];
  return {
    id,
    name,
    storeType: "grocery",
    sections,
    lists: [
      {
        id: `${id}-main`,
        name: "",
        items: [
          makeItem(`${id}-i1`, "Apples", `${id}-fruit`, { quantity: "500 g", createdAt: 3 }),
          makeItem(`${id}-i2`, "Milk", `${id}-dairy`, { checked: true, createdAt: 1 }),
        ],
      },
      { id: `${id}-party`, name: "Party", items: [makeItem(`${id}-i3`, "Crisps", null, { createdAt: 2 })] },
    ],
    activeListId: `${id}-party`,
    cardApp: null,
  };
}

function makeData(): AppData {
  return {
    version: 1,
    layouts: [makeLayout("l1", "Rewe"), { ...makeLayout("l2", "dm"), storeType: "drugstore" }],
    activeLayoutId: "l2",
  };
}

/** Records as the store hands them out (unknown JSON shapes). */
function rawOf(records: SyncRecords): RawRecords {
  return {
    layouts: records.layouts as unknown as Record<string, unknown>[],
    lists: records.lists as unknown as Record<string, unknown>[],
    items: records.items as unknown as Record<string, unknown>[],
  };
}

/** Shuffles the order of each collection, the way another device may deliver it. */
function scrambled(records: SyncRecords): RawRecords {
  const rng = (() => {
    let seed = 7;
    return () => {
      seed = (seed * 1103515245 + 12345) % 2147483648;
      return seed / 2147483648;
    };
  })();
  const shuffle = <T,>(rows: T[]): T[] => {
    const copy = rows.map((row) => ({ ...(row as Record<string, unknown>) }));
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(rng() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy as T[];
  };
  return {
    layouts: shuffle(records.layouts as unknown as Record<string, unknown>[]) as unknown as Record<string, unknown>[],
    lists: shuffle(records.lists as unknown as Record<string, unknown>[]),
    items: shuffle(records.items as unknown as Record<string, unknown>[]),
  };
}

// ---------------------------------------------------------------------------
// Mapping
// ---------------------------------------------------------------------------

describe("dataToRecords", () => {
  test("splits stores, lists and items with deterministic positions", () => {
    const records = dataToRecords(makeData());
    expect(records.layouts.map((layout) => [layout.id, layout.order])).toEqual([
      ["l1", 0],
      ["l2", 1],
    ]);
    expect(records.layouts[1].storeType).toBe("drugstore");
    expect(records.layouts[0].sections[1].color).toBe("#12AB34");
    expect(records.lists.map((list) => [list.id, list.layoutId, list.order, list.name])).toEqual([
      ["l1-main", "l1", 0, ""],
      ["l1-party", "l1", 1, "Party"],
      ["l2-main", "l2", 0, ""],
      ["l2-party", "l2", 1, "Party"],
    ]);
    expect(records.items).toHaveLength(6);
    expect(records.items[0]).toEqual({
      id: "l1-i1",
      layoutId: "l1",
      listId: "l1-main",
      name: "Apples",
      quantity: "500 g",
      sectionId: "l1-fruit",
      checked: false,
      createdAt: 3,
    });
    // The open layout/list is device-local and never leaves the device.
    expect(JSON.stringify(records)).not.toContain("activeListId");
    expect(JSON.stringify(records)).not.toContain("activeLayoutId");
  });

  test("empty and missing data give empty collections", () => {
    expect(dataToRecords(null)).toEqual({ layouts: [], lists: [], items: [] });
    expect(dataToRecords({ version: 1, layouts: [], activeLayoutId: "" }).layouts).toEqual([]);
  });
});

describe("recordsToData", () => {
  test("round-trips the synced content without device-local state", () => {
    const original = makeData();
    const rebuilt = recordsToData(rawOf(dataToRecords(original)));
    expect(rebuilt).not.toBeNull();
    // Records survive the round trip unchanged (items come back sorted by createdAt).
    const byList = (records: SyncRecords) => ({
      layouts: records.layouts,
      lists: records.lists,
      items: records.items.slice().sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0)),
    });
    expect(byList(dataToRecords(rebuilt!))).toEqual(byList(dataToRecords(original)));
    // Device-local choices are not part of the records: the rebuild opens the first store/list.
    expect(rebuilt!.activeLayoutId).toBe("l1");
    expect(rebuilt!.layouts[0].activeListId).toBe("l1-main");
    expect(rebuilt!.layouts[0].lists[0].items.map((item) => item.id)).toEqual(["l1-i2", "l1-i1"]);
  });

  test("gives the same result whatever order the records arrive in", () => {
    const records = dataToRecords(makeData());
    const first = recordsToData(rawOf(records));
    const second = recordsToData(scrambled(records));
    expect(second).toEqual(first);
    // Items are sorted by createdAt inside their list (Milk was created first).
    expect(first!.layouts[0].lists[0].items.map((item) => item.id)).toEqual(["l1-i2", "l1-i1"]);
  });

  test("keeps the open layout and list from the previous data when they still exist", () => {
    const previous = makeData();
    const rebuilt = recordsToData(rawOf(dataToRecords(previous)), previous);
    expect(rebuilt!.activeLayoutId).toBe("l2");
    expect(rebuilt!.layouts[0].activeListId).toBe("l1-party");

    // Something that no longer exists falls back to the first entry.
    const stale: AppData = {
      ...previous,
      activeLayoutId: "gone",
      layouts: previous.layouts.map((layout) => ({ ...layout, activeListId: "gone" })),
    };
    const fallback = recordsToData(rawOf(dataToRecords(previous)), stale);
    expect(fallback!.activeLayoutId).toBe("l1");
    expect(fallback!.layouts[1].activeListId).toBe("l2-main");
  });

  test("a store without lists gets its deterministic main list", () => {
    const rebuilt = recordsToData({
      layouts: [{ id: "solo", name: "Solo", storeType: "grocery", sections: [], order: 0 }],
      lists: [],
      items: [],
    });
    expect(rebuilt!.layouts[0].lists).toEqual([{ id: mainListId("solo"), name: "", items: [] }]);
    expect(rebuilt!.layouts[0].activeListId).toBe(mainListId("solo"));
    expect(rebuilt!.layouts[0].sections).toEqual([]);
  });

  test("null and junk records give null or are skipped", () => {
    expect(recordsToData({ layouts: [], lists: [], items: [] })).toBeNull();
    expect(recordsToData({ layouts: [{ name: "no id" }], lists: [], items: [] })).toBeNull();

    const rebuilt = recordsToData({
      layouts: [
        { id: "ok", name: 5, storeType: "spaceship", sections: [{ id: "s", name: "Bad", type: "nope" }], order: "x" },
        null as unknown as Record<string, unknown>,
      ],
      lists: [{ id: "loose", layoutId: "missing", name: "Orphan", order: 0 }],
      items: [
        { id: "bad-name", layoutId: "ok", listId: "ok-main", name: "   " },
        { id: "neg", layoutId: "ok", listId: "ok-main", name: "Bread", quantity: "  ", createdAt: "soon", checked: "yes" },
        { id: "stray", layoutId: "gone", listId: "x", name: "Stray" },
      ],
    });
    expect(rebuilt!.layouts).toHaveLength(1);
    expect(rebuilt!.layouts[0].name).toBe("");
    expect(rebuilt!.layouts[0].storeType).toBe("grocery");
    expect(rebuilt!.layouts[0].sections).toEqual([]);
    expect(rebuilt!.layouts[0].lists).toHaveLength(1);
    // The list record hasn't arrived, so the store's item waits in its main list.
    expect(rebuilt!.layouts[0].lists[0].id).toBe(mainListId("ok"));
    expect(rebuilt!.layouts[0].lists[0].items).toEqual([
      { id: "neg", name: "Bread", quantity: "1", sectionId: null, checked: false, createdAt: 0 },
    ]);

    // Once the list record is there, the item sits in it and the orphan is dropped.
    const withList = recordsToData({
      layouts: [{ id: "ok", name: "OK", storeType: "grocery", sections: [], order: 0 }],
      lists: [{ id: "ok-main", layoutId: "ok", name: "", order: 0 }],
      items: [
        { id: "neg", layoutId: "ok", listId: "ok-main", name: "Bread" },
        { id: "stray", layoutId: "other", listId: "ok-main", name: "Stray" },
      ],
    });
    expect(withList!.layouts[0].lists[0].items.map((item) => item.id)).toEqual(["neg"]);
  });
});

// ---------------------------------------------------------------------------
// Fingerprint + diff
// ---------------------------------------------------------------------------

describe("stableStringify / dataFingerprint", () => {
  test("does not depend on object key order", () => {
    expect(stableStringify({ b: 1, a: { d: 2, c: [3, { f: 4, e: 5 }] } })).toBe(
      stableStringify({ a: { c: [3, { e: 5, f: 4 }], d: 2 }, b: 1 }),
    );
  });

  test("equal content gives an equal fingerprint, a ticked item changes it", () => {
    const data = makeData();
    const clone: AppData = JSON.parse(JSON.stringify(data)) as AppData;
    expect(dataFingerprint(clone)).toBe(dataFingerprint(data));
    expect(dataFingerprint(null)).toBe("null");

    clone.layouts[0].lists[0].items[0].checked = true;
    expect(dataFingerprint(clone)).not.toBe(dataFingerprint(data));

    // Switching the open list is device-local but still changes the fingerprint,
    // so a remote rebuild can move this device back to the list it had open.
    const other: AppData = JSON.parse(JSON.stringify(data)) as AppData;
    other.layouts[0].activeListId = "l1-main";
    expect(dataFingerprint(other)).not.toBe(dataFingerprint(data));
  });
});

describe("diffRecords", () => {
  test("identical content needs no writes", () => {
    const desired = dataToRecords(makeData());
    const diff = diffRecords(rawOf(desired), desired);
    expect(diff.empty).toBe(true);
    expect(diff.puts).toEqual({});
    expect(diff.removes).toEqual({ layouts: [], lists: [], items: [] });
  });

  test("scrambled or extra fields on the store side still count as identical", () => {
    const desired = dataToRecords(makeData());
    expect(diffRecords(scrambled(desired), desired).empty).toBe(true);
  });

  test("reports changed and new records as puts and vanished ones as removes", () => {
    const before = dataToRecords(makeData());
    const data = makeData();
    const changed = data.layouts[0].lists[0].items[0];
    changed.checked = true; // tick an item
    changed.name = "Green apples"; // and rename it
    data.layouts[0].lists[0].items = [
      ...data.layouts[0].lists[0].items,
      makeItem("l1-new", "Eggs", "l1-dairy", { createdAt: 4 }),
    ];
    data.layouts[0].lists = data.layouts[0].lists.filter((list) => list.id !== "l1-party"); // drop a list
    data.layouts = data.layouts.filter((layout) => layout.id !== "l2"); // drop a store

    const diff = diffRecords(rawOf(before), dataToRecords(data));
    expect(diff.empty).toBe(false);

    // The store and list records themselves didn't change, so only items are written.
    expect(diff.puts.layouts).toBeUndefined();
    expect(diff.puts.lists).toBeUndefined();
    expect(diff.puts.items?.map((item) => item.id).sort()).toEqual(["l1-i1", "l1-new"]);
    expect(diff.puts.items?.find((item) => item.id === "l1-i1")).toMatchObject({
      checked: true,
      name: "Green apples",
    });

    expect(diff.removes).toEqual({
      layouts: ["l2"],
      lists: ["l1-party", "l2-main", "l2-party"],
      items: ["l1-i3", "l2-i1", "l2-i2", "l2-i3"],
    });
  });
});

// ---------------------------------------------------------------------------
// Engine with a fake store
// ---------------------------------------------------------------------------

/** Minimal in-memory stand-in for selfstore's simple store. */
function makeFakeStore(initial: Partial<SyncRecords> = {}) {
  const collections: Record<string, Record<string, unknown>[]> = {
    layouts: [...(initial.layouts ?? [])] as unknown as Record<string, unknown>[],
    lists: [...(initial.lists ?? [])] as unknown as Record<string, unknown>[],
    items: [...(initial.items ?? [])] as unknown as Record<string, unknown>[],
  };
  const dataListeners = new Set<() => void>();
  const viewListeners = new Set<() => void>();
  const calls: string[] = [];
  let view: SyncView = { ...SYNC_UNAVAILABLE_VIEW, available: true };
  let disposed = false;
  let failPut: string | null = null;

  const store: SyncStoreLike = {
    all: (collection) => collections[collection] ?? [],
    async putAll(collection, records) {
      if (failPut) throw new Error(failPut);
      calls.push(`put:${collection}`);
      for (const record of records) {
        const rows = collections[collection];
        const at = rows.findIndex((row) => row.id === record.id);
        if (at === -1) rows.push(record);
        else rows[at] = record;
      }
      dataListeners.forEach((fn) => fn());
      viewListeners.forEach((fn) => fn());
    },
    async remove(collection, id) {
      calls.push(`remove:${collection}:${id}`);
      collections[collection] = collections[collection].filter((row) => row.id !== id);
      dataListeners.forEach((fn) => fn());
    },
    onChange: (fn) => {
      dataListeners.add(fn);
      return () => dataListeners.delete(fn);
    },
    subscribe: (fn) => {
      viewListeners.add(fn);
      return () => viewListeners.delete(fn);
    },
    get status() {
      return view.status;
    },
    error: null,
    get state() {
      return { ready: true, targetKind: view.targetKind ?? "device", label: view.label ?? null };
    },
    connectWebdav: async () => "started",
    connectS3: async () => "started",
    async disconnect() {
      view = { ...view, connected: false, label: null, targetKind: "device" };
      viewListeners.forEach((fn) => fn());
    },
    sync: async () => {},
    dispose: () => {
      disposed = true;
    },
  };

  return {
    store,
    collections,
    calls,
    isDisposed: () => disposed,
    /** Makes the next putAll calls throw until cleared again. */
    failPuts(message: string | null) {
      failPut = message;
    },
    /** Simulates a merge from another device landing in the store. */
    remoteWrite(collection: keyof SyncRecords, record: Record<string, unknown>) {
      const rows = collections[collection];
      const at = rows.findIndex((row) => row.id === record.id);
      if (at === -1) rows.push(record);
      else rows[at] = record;
      dataListeners.forEach((fn) => fn());
    },
    setView(next: Partial<SyncView>) {
      view = { ...view, ...next };
      viewListeners.forEach((fn) => fn());
    },
  };
}

describe("createSyncEngine", () => {
  test("init loads records, pushes only the difference and applies remote changes", async () => {
    const fake = makeFakeStore();
    const views: SyncView[] = [];
    let changes = 0;
    const engine = createSyncEngine(
      { onStoreChange: () => (changes += 1), onView: (next) => views.push(next) },
      async () => fake.store,
    );

    expect(engine.load()).toBeNull();
    await engine.init();
    expect(views.length).toBeGreaterThan(0);
    expect(views.at(-1)?.available).toBe(true);

    const data = makeData();
    await engine.push(data);
    expect(fake.calls).toEqual(["put:lists", "put:items", "put:layouts"]);
    expect(fake.collections.layouts).toHaveLength(2);
    expect(engine.load()).toEqual(recordsToData(rawOf(dataToRecords(data))));

    // Pushing the same data again writes nothing.
    fake.calls.length = 0;
    await engine.push(data);
    expect(fake.calls).toEqual([]);

    // A remote edit arrives → onChange fires → load() rebuilds with it.
    const before = changes;
    fake.remoteWrite("items", {
      id: "remote-1",
      layoutId: "l1",
      listId: "l1-main",
      name: "Remote pears",
      quantity: "2",
      sectionId: "l1-fruit",
      checked: false,
      createdAt: 50,
    });
    expect(changes).toBe(before + 1);
    const rebuilt = engine.load(data)!;
    expect(rebuilt.layouts[0].lists[0].items.map((item) => item.name)).toContain("Remote pears");
    expect(rebuilt.activeLayoutId).toBe("l2");

    // Removing a list and a store pushes removals after the puts.
    fake.calls.length = 0;
    const trimmed = makeData();
    trimmed.layouts = [trimmed.layouts[0]];
    trimmed.layouts[0].lists = [trimmed.layouts[0].lists[0]];
    trimmed.activeLayoutId = "l1";
    await engine.push(trimmed);
    // Nothing changed in the remaining store, so only removals are sent:
    // stores first, then items, then lists.
    expect(fake.calls).toEqual([
      "remove:layouts:l2",
      "remove:items:l1-i3",
      "remove:items:l2-i1",
      "remove:items:l2-i2",
      "remove:items:l2-i3",
      "remove:items:remote-1",
      "remove:lists:l1-party",
      "remove:lists:l2-main",
      "remove:lists:l2-party",
    ]);
    expect(fake.collections.items.map((item) => item.id).sort((a, b) => String(a).localeCompare(String(b)))).toEqual(["l1-i1", "l1-i2"]);

    // Reset to an empty app: every record is removed.
    fake.calls.length = 0;
    await engine.push(null);
    expect(fake.collections.layouts).toEqual([]);
    expect(fake.collections.lists).toEqual([]);
    expect(fake.collections.items).toEqual([]);

    engine.dispose();
    expect(fake.isDisposed()).toBe(true);
  });

  test("status changes from the store reach onView", async () => {
    const fake = makeFakeStore();
    const views: SyncView[] = [];
    const engine = createSyncEngine(
      { onStoreChange: () => {}, onView: (next) => views.push(next) },
      async () => fake.store,
    );
    await engine.init();
    fake.setView({
      connected: true,
      label: "cloud.example.com",
      targetKind: "webdav",
      status: { state: "saved", severity: "ok", actionable: false, labelKey: "status.saved" },
    });
    expect(views.at(-1)).toMatchObject({ connected: true, label: "cloud.example.com" });
    expect(syncStatusText(views.at(-1)!).en).toBe("Synced");

    // syncNow on a store that needs a reconnect retries the reconnect.
    fake.setView({
      needsReconnect: true,
      status: { state: "needs-attention", severity: "danger", actionable: true, action: "reconnect", labelKey: "status.needsAttention" },
    });
    let reconnects = 0;
    fake.store.reconnect = async () => {
      reconnects += 1;
      return true;
    };
    await engine.syncNow();
    expect(reconnects).toBe(1);
    engine.dispose();
  });

  test("a failed push does not block later pushes", async () => {
    const fake = makeFakeStore();
    fake.failPuts("disk full");
    const engine = createSyncEngine(
      { onStoreChange: () => {}, onView: () => {} },
      async () => fake.store,
    );
    await engine.init();
    await expect(engine.push(makeData())).rejects.toThrow("disk full");
    fake.failPuts(null);
    await engine.push(makeData());
    expect(fake.collections.layouts).toHaveLength(2);
    engine.dispose();
  });

  test("a push notifies once, after the whole batch is written", async () => {
    const fake = makeFakeStore();
    // The fake notifies after each write, like selfstore does. Snapshot what
    // the app would see at every notification: it must only ever see a
    // complete data set, never the half-written "lists first" state.
    const seen: Array<AppData | null> = [];
    const engine = createSyncEngine(
      { onStoreChange: () => seen.push(engine.load()), onView: () => {} },
      async () => fake.store,
    );
    await engine.init();
    seen.length = 0;

    await engine.push(makeData());
    expect(fake.calls).toEqual(["put:lists", "put:items", "put:layouts"]);
    expect(seen).toHaveLength(1);
    expect(seen[0]?.layouts).toHaveLength(2);

    // A remote merge still reaches the app right away.
    fake.remoteWrite("layouts", {
      id: "remote-store",
      name: "Remote",
      storeType: "supermarket",
      order: 9,
      sections: [],
      createdAt: 60,
    });
    expect(seen).toHaveLength(2);
    expect(seen[1]?.layouts.map((layout) => layout.id)).toContain("remote-store");

    // A push that fails before writing anything sends no notice (the store
    // did not change); the failure still reaches the caller.
    const before = seen.length;
    fake.failPuts("disk full");
    const changed = makeData();
    changed.layouts[0].lists[0].items[0].name = "Changed";
    await expect(engine.push(changed)).rejects.toThrow("disk full");
    expect(seen.length).toBe(before);
    engine.dispose();
  });
});

// ---------------------------------------------------------------------------
// Real selfstore: two devices behind one shared destination
// ---------------------------------------------------------------------------

/** A BackupTarget kept in memory; `shared` stands in for the WebDAV/S3 file. */
function makeSharedTarget() {
  const shared: { blob: Blob | null; version: number } = { blob: null, version: 0 };
  return {
    shared,
    target: {
      kind: "shared-memory",
      label: "Shared memory",
      async save(blob: Blob) {
        shared.blob = blob;
        shared.version += 1;
        return String(shared.version);
      },
      async load() {
        return shared.blob;
      },
      async stat() {
        return shared.blob ? String(shared.version) : null;
      },
      async isReady() {
        return true;
      },
      async reconnect() {
        return true;
      },
      async disconnect() {},
    },
  };
}

type RealStore = Awaited<ReturnType<typeof selfstore>> & {
  connectTarget(target: unknown, opts?: { password?: string }): Promise<string>;
};

function makeDevice() {
  let opened: RealStore | null = null;
  const engine = createSyncEngine(
    { onStoreChange: () => {}, onView: () => {} },
    async () => {
      opened = (await selfstore(SYNC_APP_NAME, {
        schema: 1,
        sync: { strategies: { layouts: "lww-map", lists: "lww-map", items: "lww-map" } },
      })) as RealStore;
      return opened as unknown as SyncStoreLike;
    },
  );
  return { engine, raw: () => opened };
}

describe("selfstore integration (in-memory, no network)", () => {
  test("two devices sharing one unencrypted destination end up with the same lists", async () => {
    const { shared, target } = makeSharedTarget();

    // Device A already has a store with items; it connects first.
    const a = makeDevice();
    await a.engine.init();
    const dataA = makeData();
    await a.engine.push(dataA);
    const outcomeA = await a.raw()!.connectTarget(target);
    expect(outcomeA).toBe("started");
    expect(a.engine.view()).toMatchObject({ connected: true, needsReconnect: false });
    expect(a.engine.view().label).toBe("Shared memory");
    // No passphrase was asked for or needed: the file is a plain zip.
    expect(shared.blob?.type).toBe("application/zip");
    expect(await shared.blob!.slice(0, 2).text()).toBe("PK");

    // Device B starts with its own list, then connects to the same file.
    const b = makeDevice();
    await b.engine.init();
    const dataB = makeData();
    dataB.layouts[0].lists[0].items = [
      ...dataB.layouts[0].lists[0].items,
      makeItem("b-new", "Bread", "l1-fruit", { createdAt: 9 }),
    ];
    dataB.layouts[0].lists[0].items[0] = { ...dataB.layouts[0].lists[0].items[0], checked: true };
    await b.engine.push(dataB);
    const outcomeB = await b.raw()!.connectTarget(target);
    expect(outcomeB).toBe("merged");

    const onB = b.engine.load(dataB)!;
    const listB = onB.layouts[0].lists[0];
    expect(listB.items.map((item) => item.id).sort()).toEqual(["b-new", "l1-i1", "l1-i2"]);
    // B's tick on "Apples" and A's item survive; the merge is field-level.
    expect(listB.items.find((item) => item.id === "l1-i1")?.checked).toBe(true);
    expect(listB.items.find((item) => item.id === "l1-i2")?.checked).toBe(true);

    // B ticks another item and syncs; A pulls the change.
    const nextB = { ...onB, layouts: onB.layouts.map((layout) => ({ ...layout })) };
    nextB.layouts[0].lists = nextB.layouts[0].lists.map((list) =>
      list.id === "l1-main"
        ? {
            ...list,
            items: list.items.map((item) => (item.id === "l1-i2" ? { ...item, checked: false } : item)),
          }
        : list,
    );
    await b.engine.push(nextB);
    await b.engine.syncNow();
    await a.engine.syncNow();
    const onA = a.engine.load(dataA)!;
    expect(onA.layouts[0].lists[0].items.find((item) => item.id === "b-new")?.name).toBe("Bread");
    expect(onA.layouts[0].lists[0].items.find((item) => item.id === "l1-i2")?.checked).toBe(false);

    // A removes its second store; after syncing, B no longer has it.
    const withoutStore2: AppData = { ...dataA, layouts: [dataA.layouts[0]], activeLayoutId: "l1" };
    await a.engine.push(withoutStore2);
    await a.engine.syncNow();
    await b.engine.syncNow();
    expect(b.engine.load(nextB)!.layouts.map((layout) => layout.id)).toEqual(["l1"]);

    // Disconnecting keeps the local data and stops writing to the destination.
    await a.engine.disconnect();
    expect(a.engine.view().connected).toBe(false);
    expect(a.engine.load(dataA)!.layouts.map((layout) => layout.id)).toEqual(["l1"]);

    a.engine.dispose();
    b.engine.dispose();
  }, 30000);
});

// ---------------------------------------------------------------------------
// Status/error wording
// ---------------------------------------------------------------------------

describe("sync wording", () => {
  const view = (extra: Partial<SyncView>): SyncView => ({ ...SYNC_UNAVAILABLE_VIEW, ...extra });

  test("status text maps selfstore label keys to both languages", () => {
    expect(syncStatusText(view({}))).toEqual({ en: "Not available in this browser", de: "In diesem Browser nicht verfügbar" });
    expect(syncStatusText(view({ available: true })).en).toBe("Starting…");
    expect(syncStatusText(view({ available: true, ready: true })).en).toBe("Not connected");
    expect(
      syncStatusText(
        view({
          available: true,
          ready: true,
          connected: true,
          status: { state: "saved", severity: "ok", actionable: false, labelKey: "status.saved" },
        }),
      ),
    ).toEqual({ en: "Synced", de: "Synchronisiert" });
    expect(
      syncStatusText(
        view({
          available: true,
          ready: true,
          connected: true,
          status: { state: "saving", severity: "info", actionable: false, labelKey: "status.saving" },
        }),
      ).de,
    ).toBe("Synchronisiert…");
    // Unknown danger states fall back to "needs attention".
    expect(
      syncStatusText(
        view({
          available: true,
          ready: true,
          connected: true,
          status: { state: "x", severity: "danger", actionable: true, labelKey: "status.unknown" },
        }),
      ).en,
    ).toBe("Needs attention");
  });

  test("error codes get bilingual text and unknown ones a generic message", () => {
    expect(syncErrorText("AUTH_EXPIRED").de).toContain("Anmeldung");
    expect(syncErrorText("TARGET_UNAVAILABLE").en).toContain("CORS");
    expect(syncErrorText("PASSWORD_REQUIRED").en).toContain("encrypted");
    expect(syncErrorText("SOMETHING_NEW").en).toBe(syncErrorText("GENERIC").en);
    expect(syncErrorText(null)).toEqual(syncErrorText("GENERIC"));
    for (const code of ["AUTH_EXPIRED", "TARGET_UNAVAILABLE", "TARGET_WRITE_FAILED", "FOREIGN_BACKUP", "SCHEMA_TOO_NEW"]) {
      expect(syncErrorText(code).en.length).toBeGreaterThan(10);
      expect(syncErrorText(code).de.length).toBeGreaterThan(10);
    }
  });

  test("syncErrorCode reads selfstore errors and treats network failures as unreachable", () => {
    expect(syncErrorCode({ code: "AUTH_EXPIRED" })).toBe("AUTH_EXPIRED");
    expect(syncErrorCode(new TypeError("Failed to fetch"))).toBe("TARGET_UNAVAILABLE");
    expect(syncErrorCode(new Error("boom"))).toBe("TARGET_UNAVAILABLE");
    expect(syncErrorCode(null)).toBe("TARGET_UNAVAILABLE");
  });

  test("readSyncView derives connected/needsReconnect from the store state", () => {
    const base = {
      all: () => [],
      putAll: async () => {},
      remove: async () => {},
      onChange: () => () => {},
      subscribe: () => () => {},
      error: null,
      connectWebdav: async () => "started" as const,
      connectS3: async () => "started" as const,
      disconnect: async () => {},
    };
    const device = readSyncView({
      ...base,
      status: { state: "cache-only", severity: "warn", actionable: true, action: "choose-destination", labelKey: "status.cacheOnly" },
      state: { targetKind: "device", label: null },
    } as SyncStoreLike);
    expect(device.connected).toBe(false);
    expect(device.available).toBe(true);

    const webdav = readSyncView({
      ...base,
      status: { state: "saved", severity: "ok", actionable: false, labelKey: "status.saved" },
      state: { targetKind: "webdav", label: "cloud.example.com" },
    } as SyncStoreLike);
    expect(webdav).toMatchObject({ connected: true, needsReconnect: false, label: "cloud.example.com" });

    const expired = readSyncView({
      ...base,
      status: { state: "needs-attention", severity: "danger", actionable: true, action: "reconnect", labelKey: "status.needsAttention" },
      error: { code: "AUTH_EXPIRED" },
      state: { targetKind: "s3", label: "bucket" },
    } as SyncStoreLike);
    expect(expired).toMatchObject({ connected: true, needsReconnect: true, errorCode: "AUTH_EXPIRED" });
  });

  test("readRecords drops non-object rows", () => {
    const rows = readRecords({
      all: () => [{ id: "a" }, null, "x", 3],
    });
    expect(rows.layouts).toEqual([{ id: "a" }]);
    expect(rows.items).toEqual([{ id: "a" }]);
  });
});
