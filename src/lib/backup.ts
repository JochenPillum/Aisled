import {
  SECTION_TYPES,
  isHexColor,
  makeId,
  parseStoredData,
  remapItemsToSections,
  type AppData,
  type Item,
  type Lang,
  type SavedLayout,
  type Section,
  type SectionType,
  type ShoppingList,
} from "./groceries";
import type { Preferences } from "./settings";
import type { Theme } from "./theme";

export const BACKUP_APP = "aisled";
export const BACKUP_VERSION = 1;

/** Interface settings that can travel in a backup. */
export interface BackupSettings {
  lang: Lang;
  theme: Theme;
  prefs: Preferences;
}

/** One custom stop colour, matched back to its stop by layout and stop name. */
export interface BackupColour {
  layout: string;
  stop: string;
  type: SectionType;
  color: string;
}

/**
 * The JSON file Aisled downloads. A full backup has every layout (`data`); a
 * selective export keeps only the chosen parts. Older files only carry `data`.
 */
export interface BackupFile {
  app: typeof BACKUP_APP;
  kind: "backup";
  version: typeof BACKUP_VERSION;
  exportedAt: string;
  data?: AppData;
  settings?: BackupSettings;
  colours?: BackupColour[];
}

/** What the export dialog asked to save. */
export interface ExportSelection {
  settings: boolean;
  layouts: "none" | "all" | "specific";
  layoutIds: string[];
  colours: boolean;
}

/** What the import dialog asked to take from a file. `layoutIds: []` = no layouts. */
export interface ImportSelection {
  settings: boolean;
  layoutIds: string[];
  colours: boolean;
}

/** The parts a readable backup file holds (each part may be missing). */
export interface ParsedBackup {
  data: AppData | null;
  settings: BackupSettings | null;
  colours: BackupColour[];
}

/** "aisled-backup-2026-12-17.json" */
export function backupFilename(now = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `aisled-backup-${year}-${month}-${day}.json`;
}

export function buildBackup(data: AppData, now = new Date()): BackupFile {
  return {
    app: BACKUP_APP,
    kind: "backup",
    version: BACKUP_VERSION,
    exportedAt: now.toISOString(),
    data,
  };
}

export function serializeBackup(data: AppData, now = new Date()): string {
  return `${JSON.stringify(buildBackup(data, now), null, 2)}\n`;
}

/**
 * A selective backup: only the chosen parts. `data` holds the chosen layouts
 * (all or the specific ones), `settings` the interface settings, `colours` the
 * custom stop colours. Returns null when there is nothing to save.
 */
export function buildSelectiveBackup(
  data: AppData | null,
  selection: ExportSelection,
  settings: BackupSettings,
  now = new Date(),
): BackupFile | null {
  const file: BackupFile = {
    app: BACKUP_APP,
    kind: "backup",
    version: BACKUP_VERSION,
    exportedAt: now.toISOString(),
  };
  if (data && selection.layouts === "all") {
    file.data = data;
  } else if (data && selection.layouts === "specific") {
    const chosen = data.layouts.filter((layout) => selection.layoutIds.includes(layout.id));
    if (chosen.length > 0) file.data = selectLayouts(data, selection.layoutIds);
  }
  if (selection.settings) file.settings = settings;
  if (selection.colours) {
    const only = selection.layouts === "specific" ? selection.layoutIds : undefined;
    if (data) {
      const colours = collectColours(
        data,
        file.data ? undefined : only,
      );
      if (colours.length > 0) file.colours = colours;
    }
  }
  if (!file.data && !file.settings && !file.colours) return null;
  return file;
}

export function serializeBackupFile(file: BackupFile): string {
  return `${JSON.stringify(file, null, 2)}\n`;
}

/** Why an import was refused; the interface turns this into a localized message. */
export type ImportErrorCode = "empty" | "notJson" | "version" | "invalid";

export type ImportResult =
  | ({ ok: true } & ParsedBackup)
  | { ok: false; code: ImportErrorCode; error: string };

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

/**
 * Checks that every imported item points at a stop of its own layout. Each
 * layout keeps its lists; an item whose stop isn't in its layout waits in
 * Unsorted instead of being dropped.
 */
export function prepareImportedData(data: AppData): AppData {
  return {
    ...data,
    layouts: data.layouts.map((layout) => ({
      ...layout,
      lists: layout.lists.map((list) => ({
        ...list,
        items: remapItemsToSections(list.items, layout.sections, layout.sections),
      })),
    })),
  };
}

function parseBackupSettings(value: unknown): BackupSettings | null {
  if (!isRecord(value)) return null;
  const prefsRaw = isRecord(value.prefs) ? value.prefs : {};
  return {
    lang: value.lang === "de" ? "de" : "en",
    theme: value.theme === "dark" || value.theme === "oled" ? value.theme : "light",
    prefs: {
      largerView: prefsRaw.largerView === true,
      colorblind: prefsRaw.colorblind === true,
      moveChecked: prefsRaw.moveChecked === true,
    },
  };
}

function parseBackupColours(value: unknown): BackupColour[] {
  if (!Array.isArray(value)) return [];
  const out: BackupColour[] = [];
  for (const entry of value) {
    if (!isRecord(entry)) continue;
    const { layout, stop, type, color } = entry;
    if (typeof layout !== "string" || typeof stop !== "string") continue;
    if (typeof type !== "string" || !(SECTION_TYPES as readonly string[]).includes(type)) continue;
    if (!isHexColor(color)) continue;
    out.push({ layout, stop, type: type as SectionType, color: color.toUpperCase() });
  }
  return out;
}

/** Every custom stop colour in the data (optionally only for some layouts). */
export function collectColours(data: AppData, layoutIds?: string[]): BackupColour[] {
  const out: BackupColour[] = [];
  for (const layout of data.layouts) {
    if (layoutIds && !layoutIds.includes(layout.id)) continue;
    for (const section of layout.sections) {
      if (isHexColor(section.color)) {
        out.push({
          layout: layout.name,
          stop: section.name,
          type: section.type,
          color: section.color.toUpperCase(),
        });
      }
    }
  }
  return out;
}

const norm = (text: string) => text.trim().toLowerCase();

/**
 * Applies imported custom colours to the stops they came from: the layout is
 * matched by name, and inside it the stop by name + category, or — when names
 * changed — the first stop of that category if it is unambiguous. Returns a new
 * data object; stops without a matching colour keep theirs.
 */
export function applyColours(data: AppData, colours: BackupColour[]): AppData {
  if (colours.length === 0) return data;
  return {
    ...data,
    layouts: data.layouts.map((layout) => {
      const forLayout = colours.filter((entry) => norm(entry.layout) === norm(layout.name));
      if (forLayout.length === 0) return layout;
      const sections = layout.sections.map((section) => {
        const byName = forLayout.find(
          (entry) =>
            entry.type === section.type &&
            norm(entry.stop) === norm(section.name),
        );
        let entry = byName;
        if (!entry) {
          const sameType = forLayout.filter((candidate) => candidate.type === section.type);
          const stopsOfType = layout.sections.filter(
            (candidate) => candidate.type === section.type,
          );
          if (sameType.length === 1 && stopsOfType.length === 1) entry = sameType[0];
        }
        if (!entry) return section;
        return { ...section, color: entry.color };
      });
      return { ...layout, sections };
    }),
  };
}

/** A copy of the data with only the chosen layouts; the active one falls back to the first kept. */
export function selectLayouts(data: AppData, layoutIds: string[]): AppData {
  const layouts = data.layouts.filter((layout) => layoutIds.includes(layout.id));
  const activeLayoutId = layouts.some((layout) => layout.id === data.activeLayoutId)
    ? data.activeLayoutId
    : layouts[0]?.id ?? data.activeLayoutId;
  return { ...data, layouts, activeLayoutId };
}

/**
 * Reads a backup file (or a plain saved-data JSON). Never throws: a bad file
 * comes back as a message the interface can show. A file may hold layouts,
 * settings, custom colours or any mix of them.
 */
export function parseImportedText(text: string): ImportResult {
  const trimmed = text.trim();
  if (!trimmed) {
    return {
      ok: false,
      code: "empty",
      error: "That file is empty. Choose an Aisled backup .json file.",
    };
  }

  let raw: unknown;
  try {
    raw = JSON.parse(trimmed) as unknown;
  } catch {
    return {
      ok: false,
      code: "notJson",
      error: "That file isn’t valid JSON. Choose the .json backup file Aisled exported.",
    };
  }

  const invalid: ImportResult = {
    ok: false,
    code: "invalid",
    error: "That file doesn’t contain any Aisled layouts. Choose an Aisled backup .json file.",
  };

  let candidate: unknown = raw;
  let settings: BackupSettings | null = null;
  let colours: BackupColour[] = [];
  if (isRecord(raw) && raw.app === BACKUP_APP) {
    if (raw.version !== BACKUP_VERSION) {
      return {
        ok: false,
        code: "version",
        error: "That backup was made with a different version of Aisled, so it can’t be opened here.",
      };
    }
    settings = parseBackupSettings(raw.settings);
    colours = parseBackupColours(raw.colours);
    candidate = raw.data;
  }

  let data: AppData | null = null;
  if (candidate !== undefined) {
    const parsed = parseStoredData(candidate);
    if (!parsed) return invalid;
    data = prepareImportedData(parsed);
    // Older files only carry layouts: custom colours live on their stops.
    if (colours.length === 0) colours = collectColours(data);
  }

  if (!data && !settings && colours.length === 0) return invalid;
  return { ok: true, data, settings, colours };
}

/** "2 layouts and 5 items" (or German: "2 Layouts und 5 Artikel") */
export function summarizeData(data: AppData, lang: Lang = "en"): string {
  const layouts = data.layouts.length;
  const items = data.layouts.reduce(
    (total, layout) => total + layout.lists.reduce((sum, list) => sum + list.items.length, 0),
    0,
  );
  if (lang === "de") {
    return `${layouts} ${layouts === 1 ? "Layout" : "Layouts"} und ${items} Artikel`;
  }
  return `${layouts} ${layouts === 1 ? "layout" : "layouts"} and ${items} ${
    items === 1 ? "item" : "items"
  }`;
}

function uniqueLayoutName(base: string, taken: Set<string>): string {
  const clean = base.trim() || "New layout";
  if (!taken.has(clean.toLowerCase())) {
    taken.add(clean.toLowerCase());
    return clean;
  }
  let counter = 2;
  while (taken.has(`${clean} ${counter}`.toLowerCase())) counter += 1;
  const name = `${clean} ${counter}`;
  taken.add(name.toLowerCase());
  return name;
}

export interface MergeResult {
  data: AppData;
  addedLayouts: number;
  addedItems: number;
}

/**
 * Adds the imported layouts to the current data without replacing anything —
 * every layout keeps all of its lists. Imported layouts, stops, lists and
 * items get fresh ids; an item follows its stop category into the copy of its
 * own layout (so the copies still sort correctly), and anything without a
 * matching stop there is kept as Unsorted.
 */
export function mergeImportedData(current: AppData, imported: AppData): MergeResult {
  const takenNames = new Set(current.layouts.map((layout) => layout.name.trim().toLowerCase()));

  let newest = 0;
  for (const layout of current.layouts) {
    for (const list of layout.lists) {
      for (const item of list.items) newest = Math.max(newest, item.createdAt);
    }
  }
  const base = Math.max(Date.now(), newest + 1);
  let addedItems = 0;

  const addedLayouts: SavedLayout[] = imported.layouts.map((layout) => {
    const oldTypeBySection = new Map(layout.sections.map((section) => [section.id, section.type]));
    const sections: Section[] = layout.sections.map((section) => ({
      ...section,
      id: makeId("sec"),
    }));
    const newIdByType = new Map<SectionType, string>();
    for (const section of sections) {
      if (!newIdByType.has(section.type)) newIdByType.set(section.type, section.id);
    }

    const copyItem = (item: Item): Item => {
      const type = item.sectionId ? oldTypeBySection.get(item.sectionId) : undefined;
      return {
        ...item,
        id: makeId("item"),
        sectionId: type ? newIdByType.get(type) ?? null : null,
        createdAt: base + addedItems++,
      };
    };

    const newListIdByOld = new Map<string, string>();
    const lists: ShoppingList[] = layout.lists.map((list) => {
      const id = makeId("list");
      newListIdByOld.set(list.id, id);
      return { id, name: list.name, items: list.items.map(copyItem) };
    });

    return {
      id: makeId("layout"),
      name: uniqueLayoutName(layout.name, takenNames),
      storeType: layout.storeType,
      sections,
      lists,
      activeListId: newListIdByOld.get(layout.activeListId) ?? lists[0].id,
      cardApp: layout.cardApp ?? null,
    };
  });

  return {
    data: {
      ...current,
      layouts: [...current.layouts, ...addedLayouts],
    },
    addedLayouts: addedLayouts.length,
    addedItems,
  };
}

/**
 * Saves the backup as a download in the browser and returns the file name.
 * Only call this in the browser (it needs document and URL).
 */
export function downloadBackupFile(file: BackupFile, now = new Date()): string {
  const text = serializeBackupFile(file);
  const filename = backupFilename(now);
  const blob = new Blob([text], { type: "application/json;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  return filename;
}

export function downloadBackup(data: AppData, now = new Date()): string {
  return downloadBackupFile(buildBackup(data, now), now);
}
