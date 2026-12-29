import { normalizeCardApp } from "./cardApps";
import {
  SECTION_TYPES,
  type AppData,
  type Item,
  type SavedLayout,
  type Section,
  type ShoppingList,
  type StoreType,
} from "./groceries";

/**
 * Cloud sync, built on the `selfstore` library (https://selfstore.dev, MIT).
 * It keeps a local working copy in IndexedDB and mirrors it as one file in
 * storage the user controls (WebDAV or an S3-compatible bucket). Each device
 * merges on its own, so there is no Aisled server in between.
 *
 * What is synced: the stores (layouts) with their stops, every list and every
 * item (ticked off or not). What stays on the device: language, theme,
 * accessibility switches, the chosen stores for the trip, the unfinished note
 * on the Items step and which layout/list is currently open.
 *
 * Everything in the first half of this file is plain data mapping with no
 * dependency on the library, so it can be tested in isolation. The engine in
 * the second half loads `selfstore` lazily (it is a sizeable chunk that people
 * who never turn on sync should not have to download).
 */

// ---------------------------------------------------------------------------
// Records: the synced shape of Aisled's data
// ---------------------------------------------------------------------------

export type LayoutRecord = {
  id: string;
  name: string;
  storeType: StoreType;
  sections: Section[];
  /** Package name of the store's customer-card app, or null. */
  cardApp: string | null;
  /** Position of the store in the layout switcher (0 = first). */
  order: number;
};

export type ListRecord = {
  id: string;
  layoutId: string;
  /** Own name of an extra list; empty on the store's main list. */
  name: string;
  /** Position inside its store (0 = the main list). */
  order: number;
};

export type ItemRecord = {
  id: string;
  layoutId: string;
  listId: string;
  name: string;
  quantity: string;
  sectionId: string | null;
  checked: boolean;
  createdAt: number;
};

export interface SyncRecords {
  layouts: LayoutRecord[];
  lists: ListRecord[];
  items: ItemRecord[];
}

export const SYNC_COLLECTIONS = ["layouts", "lists", "items"] as const;
export type SyncCollection = (typeof SYNC_COLLECTIONS)[number];

/** Deterministic id for a store's main list when only the store record exists. */
export function mainListId(layoutId: string): string {
  return `list_${layoutId}`;
}

function plainSection(section: Section): Section {
  return section.color
    ? { id: section.id, name: section.name, type: section.type, color: section.color }
    : { id: section.id, name: section.name, type: section.type };
}

/**
 * Splits Aisled's nested data into flat records, one per store, list and item.
 * Arrays keep the order of the data, so `order` is simply the index.
 */
export function dataToRecords(data: AppData | null | undefined): SyncRecords {
  const layouts: LayoutRecord[] = [];
  const lists: ListRecord[] = [];
  const items: ItemRecord[] = [];
  if (!data) return { layouts, lists, items };

  data.layouts.forEach((layout, layoutIndex) => {
    layouts.push({
      id: layout.id,
      name: layout.name,
      storeType: layout.storeType,
      sections: layout.sections.map(plainSection),
      cardApp: normalizeCardApp(layout.cardApp),
      order: layoutIndex,
    });
    layout.lists.forEach((list, listIndex) => {
      lists.push({ id: list.id, layoutId: layout.id, name: list.name, order: listIndex });
      for (const item of list.items) {
        items.push({
          id: item.id,
          layoutId: layout.id,
          listId: list.id,
          name: item.name,
          quantity: item.quantity,
          sectionId: item.sectionId,
          checked: item.checked,
          createdAt: item.createdAt,
        });
      }
    });
  });
  return { layouts, lists, items };
}

function asString(value: unknown): string | null {
  return typeof value === "string" && value !== "" ? value : null;
}

function asOrder(value: unknown): number {
  return typeof value === "number" && Number.isFinite(value) ? value : 0;
}

function parseSections(value: unknown): Section[] {
  if (!Array.isArray(value)) return [];
  const sections: Section[] = [];
  for (const entry of value) {
    if (!entry || typeof entry !== "object") continue;
    const raw = entry as Record<string, unknown>;
    const id = asString(raw.id);
    const type = asString(raw.type);
    if (!id || typeof raw.name !== "string" || !type) continue;
    if (!(SECTION_TYPES as readonly string[]).includes(type)) continue;
    const color = typeof raw.color === "string" && /^#[0-9a-fA-F]{6}$/.test(raw.color)
      ? raw.color.toUpperCase()
      : undefined;
    sections.push(
      color
        ? { id, name: raw.name, type: type as Section["type"], color }
        : { id, name: raw.name, type: type as Section["type"] },
    );
  }
  return sections;
}

function byOrderThenId(a: { id: string; order: number }, b: { id: string; order: number }): number {
  return a.order - b.order || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
}

function byCreatedThenId(a: { id: string; createdAt: number }, b: { id: string; createdAt: number }): number {
  return a.createdAt - b.createdAt || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
}

/** Raw records as they come out of the store (unknown shapes, from any device). */
export interface RawRecords {
  layouts: readonly Record<string, unknown>[];
  lists: readonly Record<string, unknown>[];
  items: readonly Record<string, unknown>[];
}

function cleanLayout(raw: Record<string, unknown> | null | undefined): LayoutRecord | null {
  if (!raw || typeof raw !== "object") return null;
  const id = asString(raw.id);
  if (!id) return null;
  return {
    id,
    name: typeof raw.name === "string" ? raw.name : "",
    storeType: raw.storeType === "drugstore" ? "drugstore" : "grocery",
    sections: parseSections(raw.sections),
    cardApp: normalizeCardApp(raw.cardApp),
    order: asOrder(raw.order),
  };
}

function cleanList(raw: Record<string, unknown> | null | undefined): ListRecord | null {
  if (!raw || typeof raw !== "object") return null;
  const id = asString(raw.id);
  const layoutId = asString(raw.layoutId);
  if (!id || !layoutId) return null;
  return { id, layoutId, name: typeof raw.name === "string" ? raw.name : "", order: asOrder(raw.order) };
}

function cleanItem(raw: Record<string, unknown> | null | undefined): ItemRecord | null {
  if (!raw || typeof raw !== "object") return null;
  const id = asString(raw.id);
  const layoutId = asString(raw.layoutId);
  const listId = asString(raw.listId);
  if (!id || !layoutId || !listId || typeof raw.name !== "string" || raw.name.trim() === "") return null;
  const quantity = typeof raw.quantity === "string" && raw.quantity.trim() !== "" ? raw.quantity : "1";
  const createdAt =
    typeof raw.createdAt === "number" && Number.isFinite(raw.createdAt) ? raw.createdAt : 0;
  return {
    id,
    layoutId,
    listId,
    name: raw.name,
    quantity,
    sectionId: asString(raw.sectionId),
    checked: raw.checked === true,
    createdAt,
  };
}

/**
 * Rebuilds Aisled's data from the store's records. Deterministic: the same
 * records always give the same result on every device (records are sorted by
 * `order`/`createdAt` with the id as tie-breaker). Device-local choices (the
 * open layout and open list) are kept from `previous` when they still exist.
 */
export function recordsToData(records: RawRecords, previous: AppData | null = null): AppData | null {
  const layoutRecords = records.layouts
    .map(cleanLayout)
    .filter((record): record is LayoutRecord => record !== null)
    .sort(byOrderThenId);
  if (layoutRecords.length === 0) return null;

  const listRecords = records.lists
    .map(cleanList)
    .filter((record): record is ListRecord => record !== null);
  const itemRecords = records.items
    .map(cleanItem)
    .filter((record): record is ItemRecord => record !== null);

  const listsByLayout = new Map<string, ListRecord[]>();
  for (const list of listRecords) {
    const bucket = listsByLayout.get(list.layoutId);
    if (bucket) bucket.push(list);
    else listsByLayout.set(list.layoutId, [list]);
  }
  const itemsByList = new Map<string, ItemRecord[]>();
  for (const item of itemRecords) {
    const bucket = itemsByList.get(item.listId);
    if (bucket) bucket.push(item);
    else itemsByList.set(item.listId, [item]);
  }

  const previousLayouts = new Map((previous?.layouts ?? []).map((layout) => [layout.id, layout]));
  const layouts: SavedLayout[] = layoutRecords.map((record) => {
    const ownLists = (listsByLayout.get(record.id) ?? []).slice().sort(byOrderThenId);
    let lists: ShoppingList[] = ownLists.map((list) => ({
      id: list.id,
      name: list.name,
      items: (itemsByList.get(list.id) ?? [])
        .filter((item) => item.layoutId === record.id)
        .slice()
        .sort(byCreatedThenId)
        .map(
          (item): Item => ({
            id: item.id,
            name: item.name,
            quantity: item.quantity,
            sectionId: item.sectionId,
            checked: item.checked,
            createdAt: item.createdAt,
          }),
        ),
    }));

    let activeListId: string;
    if (lists.length === 0) {
      // A store always has at least its main list. A fixed id keeps every
      // device on the same list when the record for it hasn't arrived yet;
      // items of this store whose list record is missing wait in that list
      // until the list shows up.
      activeListId = mainListId(record.id);
      const waiting = itemRecords
        .filter((item) => item.layoutId === record.id)
        .slice()
        .sort(byCreatedThenId)
        .map(
          (item): Item => ({
            id: item.id,
            name: item.name,
            quantity: item.quantity,
            sectionId: item.sectionId,
            checked: item.checked,
            createdAt: item.createdAt,
          }),
        );
      lists = [{ id: activeListId, name: "", items: waiting }];
    } else {
      const wanted = previousLayouts.get(record.id)?.activeListId;
      activeListId = wanted && lists.some((list) => list.id === wanted) ? wanted : lists[0].id;
    }

    return {
      id: record.id,
      name: record.name,
      storeType: record.storeType,
      sections: record.sections,
      lists,
      activeListId,
      cardApp: record.cardApp,
    };
  });

  const wantedLayout = previous?.activeLayoutId;
  const activeLayoutId =
    wantedLayout && layouts.some((layout) => layout.id === wantedLayout) ? wantedLayout : layouts[0].id;

  return { version: 1, layouts, activeLayoutId };
}

/** Reads the three collections from a store as plain records. */
export function readRecords(store: { all(collection: string): readonly unknown[] }): RawRecords {
  const rows = (collection: SyncCollection) =>
    store.all(collection).filter((row): row is Record<string, unknown> => Boolean(row) && typeof row === "object");
  return { layouts: rows("layouts"), lists: rows("lists"), items: rows("items") };
}

// ---------------------------------------------------------------------------
// Fingerprint + diff
// ---------------------------------------------------------------------------

/** JSON with object keys in sorted order, so equal content gives equal text. */
export function stableStringify(value: unknown): string {
  if (value === null || typeof value !== "object") return JSON.stringify(value) ?? "null";
  if (Array.isArray(value)) return `[${value.map(stableStringify).join(",")}]`;
  const record = value as Record<string, unknown>;
  const keys = Object.keys(record)
    .filter((key) => record[key] !== undefined)
    .sort();
  return `{${keys.map((key) => `${JSON.stringify(key)}:${stableStringify(record[key])}`).join(",")}}`;
}

/**
 * Text that stands for everything that syncs plus the device-local open
 * layout/list. Two data values with the same fingerprint look the same to the
 * user, so the app skips the state update (and the re-render).
 */
export function dataFingerprint(data: AppData | null): string {
  if (!data) return "null";
  return stableStringify({
    activeLayoutId: data.activeLayoutId,
    open: data.layouts.map((layout) => [layout.id, layout.activeListId]),
    records: dataToRecords(data),
  });
}

export interface RecordsDiff {
  puts: Partial<Record<SyncCollection, Record<string, unknown>[]>>;
  removes: Record<SyncCollection, string[]>;
  empty: boolean;
}

/**
 * What has to change in the store to go from `current` to `desired`: records
 * whose content differs are written again, records that vanished are removed
 * (selfstore turns a removal into a tombstone that reaches the other devices).
 */
export function diffRecords(current: RawRecords, desired: SyncRecords): RecordsDiff {
  const puts: Partial<Record<SyncCollection, Record<string, unknown>[]>> = {};
  const removes: Record<SyncCollection, string[]> = { layouts: [], lists: [], items: [] };
  let empty = true;

  for (const collection of SYNC_COLLECTIONS) {
    const before = new Map<string, string>();
    for (const row of current[collection]) {
      const id = asString(row.id);
      if (id) before.set(id, stableStringify(row));
    }
    const wanted = new Set<string>();
    const changed: Record<string, unknown>[] = [];
    for (const record of desired[collection]) {
      wanted.add(record.id);
      if (before.get(record.id) !== stableStringify(record)) changed.push(record);
    }
    for (const id of before.keys()) {
      if (!wanted.has(id)) removes[collection].push(id);
    }
    if (changed.length > 0) puts[collection] = changed;
    if (changed.length > 0 || removes[collection].length > 0) empty = false;
  }

  return { puts, removes, empty };
}

// ---------------------------------------------------------------------------
// Engine: a thin wrapper around selfstore's simple store
// ---------------------------------------------------------------------------

/** The slice of selfstore's SimpleStore that Aisled uses (kept structural). */
export interface SyncStatusDescriptor {
  state: string;
  severity: "ok" | "info" | "warn" | "danger";
  actionable: boolean;
  action?: "choose-destination" | "download" | "reconnect" | "unlock";
  labelKey: string;
}

export interface SyncStoreError {
  code: string;
  labelKey?: string;
  message?: string;
}

export interface SyncStoreLike {
  all(collection: string): readonly unknown[];
  putAll(collection: string, records: Record<string, unknown>[]): Promise<void>;
  remove(collection: string, id: string): Promise<void>;
  onChange(fn: () => void): () => void;
  subscribe(fn: () => void): () => void;
  readonly status: SyncStatusDescriptor;
  readonly error: SyncStoreError | null;
  readonly state: {
    ready?: boolean;
    targetKind?: string | null;
    label?: string | null;
    lastError?: SyncStoreError | null;
  };
  connectWebdav(
    config: { url: string; username: string; password: string },
    opts?: { password?: string },
  ): Promise<ConnectOutcome>;
  connectS3(
    config: {
      endpoint: string;
      region: string;
      bucket: string;
      key: string;
      accessKeyId: string;
      secretAccessKey: string;
      forcePathStyle?: boolean;
    },
    opts?: { password?: string },
  ): Promise<ConnectOutcome>;
  connectTarget?(target: unknown, opts?: { password?: string }): Promise<ConnectOutcome>;
  disconnect(): Promise<void>;
  reconnect?(): Promise<boolean>;
  sync?(): Promise<void>;
  flush?(): Promise<void>;
  dispose?(): void;
}

export type ConnectOutcome = "merged" | "started" | "manual" | "cancelled";

export interface SyncView {
  /** False when the store could not be opened at all (old browser, storage blocked). */
  available: boolean;
  ready: boolean;
  /** A durable destination (WebDAV / S3) is set up. */
  connected: boolean;
  /** Connected, but the storage refused access — reconnect with fresh credentials. */
  needsReconnect: boolean;
  status: SyncStatusDescriptor;
  /** Last error code from selfstore (e.g. AUTH_EXPIRED), if any. */
  errorCode: string | null;
  /** Human label of the destination (host / bucket), when connected. */
  label: string | null;
  targetKind: string | null;
}

export const SYNC_UNAVAILABLE_VIEW: SyncView = {
  available: false,
  ready: false,
  connected: false,
  needsReconnect: false,
  status: {
    state: "unavailable",
    severity: "warn",
    actionable: false,
    labelKey: "status.cacheOnly",
  },
  errorCode: null,
  label: null,
  targetKind: null,
};

/** Builds the UI-facing view from a store's current status and state. */
export function readSyncView(store: SyncStoreLike): SyncView {
  const state = store.state ?? {};
  const status: SyncStatusDescriptor = store.status ?? SYNC_UNAVAILABLE_VIEW.status;
  const targetKind = typeof state.targetKind === "string" ? state.targetKind : null;
  const connected = Boolean(targetKind && targetKind !== "device" && targetKind !== "file-manual");
  const needsReconnect = connected && status.action === "reconnect";
  const errorCode = store.error?.code ?? state.lastError?.code ?? null;
  return {
    available: true,
    ready: true,
    connected,
    needsReconnect,
    status,
    errorCode,
    label: typeof state.label === "string" && state.label !== "" ? state.label : null,
    targetKind,
  };
}

export interface SyncEngineCallbacks {
  /** Called after any change to the store's records: local writes and merges from other devices. */
  onStoreChange: () => void;
  /** Called whenever the store's status (syncing, synced, error) changes. */
  onView: (view: SyncView) => void;
}

export interface SyncEngine {
  /** Opens the local working copy. Rejects when selfstore cannot start here. */
  init(): Promise<void>;
  /**
   * Aisled data built from the store's records right now (null when the store
   * has no stores at all). `previous` only supplies the open layout/list.
   */
  load(previous?: AppData | null): AppData | null;
  /** Writes the difference between the store and `data` (serialized). */
  push(data: AppData | null): Promise<void>;
  view(): SyncView;
  connectWebdav(
    config: { url: string; username: string; password: string },
    passphrase?: string,
  ): Promise<ConnectOutcome>;
  connectS3(
    config: {
      endpoint: string;
      region: string;
      bucket: string;
      key: string;
      accessKeyId: string;
      secretAccessKey: string;
    },
    passphrase?: string,
  ): Promise<ConnectOutcome>;
  /** Pull from and push to the destination now. */
  syncNow(): Promise<void>;
  reconnect(): Promise<boolean>;
  disconnect(): Promise<void>;
  dispose(): void;
}

/** Store name in IndexedDB and in the backup header; the same on every device. */
export const SYNC_APP_NAME = "aisled";

/** Puts run in this order and removals in the reverse, so a half-applied batch never looks like a different list. */
const PUT_ORDER: SyncCollection[] = ["lists", "items", "layouts"];
const REMOVE_ORDER: SyncCollection[] = ["layouts", "items", "lists"];

/** Injects the store factory; tests pass a fake, the app uses selfstore's `selfstore`. */
export type StoreOpener = () => Promise<SyncStoreLike>;

async function openSelfstore(): Promise<SyncStoreLike> {
  const { selfstore } = await import("selfstore");
  const store = await selfstore(SYNC_APP_NAME, {
    schema: 1,
    sync: {
      // Field-level merge per record: two devices changing different fields
      // (e.g. ticking an item while the other renames it) keep both edits.
      strategies: { layouts: "lww-map", lists: "lww-map", items: "lww-map" },
    },
  });
  return store as unknown as SyncStoreLike;
}

/** Creates the sync engine. Nothing is loaded until `init()` is called. */
export function createSyncEngine(
  callbacks: SyncEngineCallbacks,
  openStore: StoreOpener = openSelfstore,
): SyncEngine {
  let store: SyncStoreLike | null = null;
  let opening: Promise<SyncStoreLike> | null = null;
  let disposed = false;
  let unsubscribers: Array<() => void> = [];
  let queue: Promise<void> = Promise.resolve();
  // A push writes in several batches (lists, items, layouts). The store
  // notifies after each one, which would let the app see half-written data
  // (e.g. a list without its layout). Hold those notices back and send one
  // after the whole push has finished.
  let pushing = 0;
  let pushChanged = false;

  async function ensureStore(): Promise<SyncStoreLike> {
    if (store) return store;
    if (!opening) {
      opening = openStore()
        .then((opened) => {
          if (disposed) {
            opened.dispose?.();
            throw new Error("Sync engine was disposed");
          }
          store = opened;
          unsubscribers.push(
            opened.onChange(() => {
              if (disposed) return;
              if (pushing > 0) {
                pushChanged = true;
                return;
              }
              callbacks.onStoreChange();
            }),
          );
          unsubscribers.push(
            opened.subscribe(() => {
              if (!disposed) callbacks.onView(readSyncView(opened));
            }),
          );
          callbacks.onView(readSyncView(opened));
          return opened;
        })
        .catch((error: unknown) => {
          opening = null;
          throw error;
        });
    }
    return opening;
  }

  async function run(task: () => Promise<void>): Promise<void> {
    const next = queue.then(task);
    // Keep the queue alive after a failed task; the caller still sees the error.
    queue = next.catch(() => {});
    return next;
  }

  return {
    async init() {
      const opened = await ensureStore();
      callbacks.onView(readSyncView(opened));
    },

    load(previous = null) {
      if (!store) return null;
      return recordsToData(readRecords(store), previous);
    },

    async push(data) {
      if (disposed) return;
      await run(async () => {
        const opened = await ensureStore();
        if (disposed) return;
        const diff = diffRecords(readRecords(opened), dataToRecords(data));
        if (diff.empty) return;
        pushing++;
        pushChanged = false;
        try {
          for (const collection of PUT_ORDER) {
            const rows = diff.puts[collection];
            if (rows && rows.length > 0) await opened.putAll(collection, rows);
          }
          for (const collection of REMOVE_ORDER) {
            for (const id of diff.removes[collection]) await opened.remove(collection, id);
          }
        } finally {
          pushing--;
          if (pushing === 0 && pushChanged && !disposed) {
            pushChanged = false;
            callbacks.onStoreChange();
          }
        }
      });
    },

    view() {
      return store ? readSyncView(store) : SYNC_UNAVAILABLE_VIEW;
    },

    async connectWebdav(config, passphrase) {
      const opened = await ensureStore();
      return opened.connectWebdav(config, passphrase ? { password: passphrase } : undefined);
    },

    async connectS3(config, passphrase) {
      const opened = await ensureStore();
      return opened.connectS3(config, passphrase ? { password: passphrase } : undefined);
    },

    async reconnect() {
      const opened = await ensureStore();
      if (typeof opened.reconnect !== "function") return false;
      return opened.reconnect();
    },

    async syncNow() {
      const opened = await ensureStore();
      await run(async () => {
        if (opened.status.action === "reconnect" && typeof opened.reconnect === "function") {
          await opened.reconnect();
        }
        await opened.sync?.();
      });
    },

    async disconnect() {
      const opened = await ensureStore();
      await run(async () => {
        await opened.disconnect();
      });
    },

    dispose() {
      disposed = true;
      for (const unsubscribe of unsubscribers) {
        try {
          unsubscribe();
        } catch {
          // Listener already gone.
        }
      }
      unsubscribers = [];
      const current = store;
      store = null;
      opening = null;
      try {
        current?.dispose?.();
      } catch {
        // Disposing twice is harmless.
      }
    },
  };
}

// ---------------------------------------------------------------------------
// Wording (both languages, mapped from selfstore's stable label keys)
// ---------------------------------------------------------------------------

export interface BilingualText {
  en: string;
  de: string;
}

const STATUS_TEXT: Record<string, BilingualText> = {
  "status.saved": { en: "Synced", de: "Synchronisiert" },
  "status.saving": { en: "Syncing…", de: "Synchronisiert…" },
  "status.unsent": { en: "Waiting to sync", de: "Wartet auf Sync" },
  "status.needsAttention": { en: "Needs attention", de: "Braucht Aufmerksamkeit" },
  "status.cacheOnly": { en: "Not connected", de: "Nicht verbunden" },
};

/** One-line status text for the Settings row and the sync dialog. */
export function syncStatusText(view: SyncView): BilingualText {
  if (!view.available) {
    return { en: "Not available in this browser", de: "In diesem Browser nicht verfügbar" };
  }
  if (!view.ready) {
    return { en: "Starting…", de: "Wird gestartet…" };
  }
  if (!view.connected) return STATUS_TEXT["status.cacheOnly"];
  const known = STATUS_TEXT[view.status.labelKey];
  if (known) return known;
  return view.status.severity === "danger"
    ? STATUS_TEXT["status.needsAttention"]
    : STATUS_TEXT["status.saved"];
}

const ERROR_TEXT: Record<string, BilingualText> = {
  AUTH_EXPIRED: {
    en: "Your storage rejected the login. Disconnect and connect again with fresh login details.",
    de: "Dein Speicher hat die Anmeldung abgelehnt. Trenne die Verbindung und verbinde erneut mit neuen Zugangsdaten.",
  },
  TARGET_UNAVAILABLE: {
    en: "Couldn't reach your storage. Check your internet connection and the address. A self-hosted server must allow access from the browser (CORS).",
    de: "Dein Speicher war nicht erreichbar. Prüfe Internetverbindung und Adresse. Ein selbst gehosteter Server muss den Zugriff aus dem Browser erlauben (CORS).",
  },
  TARGET_WRITE_FAILED: {
    en: "Couldn't write to your storage. Check that the folder or bucket can be written to and still has free space.",
    de: "In deinen Speicher konnte nicht geschrieben werden. Prüfe, ob der Ordner oder Bucket beschreibbar ist und noch Platz hat.",
  },
  TARGET_GONE: {
    en: "The sync file is no longer in your storage. It will be written again with the next sync.",
    de: "Die Sync-Datei ist nicht mehr in deinem Speicher. Sie wird beim nächsten Abgleich neu geschrieben.",
  },
  PASSWORD_REQUIRED: {
    en: "That address already holds encrypted Aisled data from an earlier setup. Choose a different file name or address for sync.",
    de: "Unter dieser Adresse liegen bereits verschlüsselte Aisled-Daten aus einer früheren Einrichtung. Wähle für den Sync einen anderen Dateinamen oder eine andere Adresse.",
  },
  DECRYPT_FAILED: {
    en: "That address holds encrypted Aisled data from an earlier setup. Choose a different file name or address for sync.",
    de: "Unter dieser Adresse liegen bereits verschlüsselte Aisled-Daten aus einer früheren Einrichtung. Wähle für den Sync einen anderen Dateinamen oder eine andere Adresse.",
  },
  FOREIGN_BACKUP: {
    en: "The file at that address was written by a different app. Choose a new file name at that address.",
    de: "Die Datei unter dieser Adresse stammt von einer anderen App. Wähle unter dieser Adresse einen neuen Dateinamen.",
  },
  SCHEMA_TOO_NEW: {
    en: "The synced data was written by a newer version of Aisled. Update Aisled first.",
    de: "Die synchronisierten Daten stammen aus einer neueren Aisled-Version. Aktualisiere zuerst Aisled.",
  },
  GENERIC: {
    en: "Sync hit a problem. Check your storage settings and try again.",
    de: "Beim Sync ist ein Problem aufgetreten. Prüfe deine Speicher-Einstellungen und versuche es erneut.",
  },
};

/** Reads the error code off anything thrown by selfstore (or a fetch failure). */
export function syncErrorCode(error: unknown): string {
  if (error && typeof error === "object" && "code" in error) {
    const code = (error as { code?: unknown }).code;
    if (typeof code === "string" && code !== "") return code;
  }
  // A bare network/CORS failure comes through as a TypeError from fetch.
  return "TARGET_UNAVAILABLE";
}

/** Bilingual message for a selfstore error code. */
export function syncErrorText(code: string | null | undefined): BilingualText {
  if (!code) return ERROR_TEXT.GENERIC;
  return ERROR_TEXT[code] ?? ERROR_TEXT.GENERIC;
}
