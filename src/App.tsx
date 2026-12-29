import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Check, Moon, Settings, Sun } from "lucide-react";
import { ExportDialog, ImportDialog } from "./components/BackupDialogs";
import { ConfirmDialog, Dialog, ItemEditDialog, Toast, type ToastData } from "./components/Dialogs";
import { OrderDialog } from "./components/OrderDialog";
import { Wordmark } from "./components/Logo";
import { SettingsDialog } from "./components/SettingsDialog";
import { SyncDialog, type ConnectRequest, type ConnectResult } from "./components/SyncDialog";
import { ShareSheet } from "./components/ShareSheet";
import { StepOne } from "./components/StepOne";
import { StepThree, type StepThreePanel } from "./components/StepThree";
import type { QuickAddItem } from "./components/QuickAdd";
import { StepTwo, type ParsedItem } from "./components/StepTwo";
import {
  applyColours,
  buildSelectiveBackup,
  downloadBackupFile,
  mergeImportedData,
  parseImportedText,
  prepareImportedData,
  selectLayouts,
  summarizeData,
  type ExportSelection,
  type ImportErrorCode,
  type ImportSelection,
  type ParsedBackup,
} from "./lib/backup";
import {
  DEFAULT_DRUGSTORE_NAME,
  DEFAULT_LAYOUT_NAME,
  activeItems,
  activeLayout,
  activeListOf,
  buildShareText,
  clearFinishedList,
  createAppData,
  createLayout,
  detectLang,
  displaySectionName,
  hasUncheckedItems,
  isDefaultSectionName,
  listLabel,
  loadStoredData,
  makeId,
  makeList,
  makeSection,
  nextListName,
  reorderAt,
  sectionTypeLabel,
  uniqueSectionName,
  type AppData,
  type Item,
  type Lang,
  type SavedLayout,
  type Section,
  type SectionType,
  type ShoppingList,
  type StoreType,
} from "./lib/groceries";
import { cardAppByPackage, openCardApp } from "./lib/cardApps";
import { I18nContext, LANG_KEY } from "./lib/i18n";
import {
  defaultVisitOrder,
  filledTripLayouts,
  loadStoredTrip,
  toggleSelectedStore,
  needsVisitOrder,
  selectedLayoutIds,
  serializeTrip,
  tripLayouts,
  EMPTY_TRIP,
  TRIP_KEY,
  type TripState,
} from "./lib/trip";
import {
  EMPTY_ITEMS_DRAFT,
  ITEMS_DRAFT_KEY,
  isEmptyItemsDraft,
  loadStoredItemsDraft,
  type ItemsDraft,
} from "./lib/itemsDraft";
import {
  SETTINGS_KEY,
  SettingsContext,
  loadStoredPreferences,
  serializePreferences,
  type Preferences,
} from "./lib/settings";
import {
  SYNC_UNAVAILABLE_VIEW,
  createSyncEngine,
  dataFingerprint,
  syncErrorCode,
  type SyncEngine,
  type SyncView,
} from "./lib/sync";
import {
  THEME_COLORS,
  THEME_KEY,
  isDarkTheme,
  loadStoredTheme,
  loadStoredThemeMemory,
  rememberTheme,
  toggleTheme,
  type Theme,
} from "./lib/theme";
import { useLocalStorage } from "./lib/useLocalStorage";

/**
 * 1 = layout step (choose a layout by name; the editor opens from Edit layout),
 * 2 = write items, 3 = the walking-order list. Creating a list lands on Items,
 * never inside the editor.
 */
type Step = 1 | 2 | 3;

const STORAGE_KEY = "aisled:v1";
const STEP_KEY = "aisled:step";

/** Stable empty list, so a missing layout doesn't create a new array each render. */
const NO_ITEMS: Item[] = [];

/** True when at least one list still has something on it. */
function hasAnyItems(data: AppData): boolean {
  return data.layouts.some((layout) => layout.lists.some((list) => list.items.length > 0));
}

/** Everything that can go wrong while importing, with both languages' wording. */
type ImportProblem = ImportErrorCode | "tooLarge" | "unreadable";

const IMPORT_PROBLEMS: Record<ImportProblem, { en: string; de: string }> = {
  empty: {
    en: "That file is empty. Choose an Aisled backup .json file.",
    de: "Diese Datei ist leer. Wähle eine Aisled-Backupdatei (.json).",
  },
  notJson: {
    en: "That file isn’t valid JSON. Choose the .json backup file Aisled exported.",
    de: "Diese Datei ist keine gültige JSON-Datei. Wähle die .json-Backupdatei, die Aisled exportiert hat.",
  },
  version: {
    en: "That backup was made with a different version of Aisled, so it can’t be opened here.",
    de: "Dieses Backup stammt aus einer anderen Aisled-Version und kann hier nicht geöffnet werden.",
  },
  invalid: {
    en: "That file doesn’t contain any Aisled layouts. Choose an Aisled backup .json file.",
    de: "Diese Datei enthält keine Aisled-Layouts. Wähle eine Aisled-Backupdatei (.json).",
  },
  tooLarge: {
    en: "That file is too large to be an Aisled backup.",
    de: "Diese Datei ist zu groß für ein Aisled-Backup.",
  },
  unreadable: {
    en: "That file couldn’t be read. Try choosing it again.",
    de: "Diese Datei konnte nicht gelesen werden. Versuche es noch einmal.",
  },
};

const STEPS: { number: Step; en: string; de: string }[] = [
  { number: 1, en: "Your Store", de: "Dein Laden" },
  { number: 2, en: "Items", de: "Artikel" },
  { number: 3, en: "List", de: "Liste" },
];

function loadStoredLang(): Lang {
  try {
    return detectLang(window.localStorage.getItem(LANG_KEY));
  } catch {
    return detectLang(null);
  }
}

function loadStoredStep(): Step {
  try {
    // A saved list is reopened straight away. Anything else starts at the
    // layout step, so writing a list always begins with choosing the layout
    // (and the editor never appears on its own).
    const raw = window.localStorage.getItem(STEP_KEY);
    if (raw === "3") return 3;
  } catch {
    // Ignore unavailable storage and start at the layout step.
  }
  return 1;
}

/** The starting step: reopen a saved list, otherwise start at the layout step. */
function loadInitialStep(): Step {
  return loadStoredData() ? loadStoredStep() : 1;
}

/** localStorage writers for useLocalStorage (module-level, so the hook's effect is stable). */
function writeStoredData(data: AppData | null): string | null {
  return data ? JSON.stringify(data) : null;
}

function writeStoredStep(step: Step): string {
  return String(step);
}

function writeStoredLang(lang: Lang): string {
  return lang;
}

function writeStoredTheme(theme: Theme): string {
  return theme;
}

function writeStoredItemsDraft(draft: ItemsDraft): string | null {
  return isEmptyItemsDraft(draft) ? null : JSON.stringify(draft);
}

/** Looks up a list by its store and list id in the given app data. */
function findList(
  data: AppData,
  layoutId: string,
  listId: string,
): { layout: SavedLayout; list: ShoppingList } | null {
  const layout = data.layouts.find((candidate) => candidate.id === layoutId);
  const list = layout?.lists.find((candidate) => candidate.id === listId);
  return layout && list ? { layout, list } : null;
}

/** True when there is at least one parsed line and every line has a stop of this store. */
function allPlaced(parsed: ParsedItem[], layout: SavedLayout): boolean {
  if (parsed.length === 0) return false;
  const known = new Set(layout.sections.map((section) => section.id));
  return parsed.every(
    (entry) => entry.sectionId !== null && entry.sectionId !== "" && known.has(entry.sectionId),
  );
}

export default function App() {
  const [data, setData] = useLocalStorage<AppData | null>(STORAGE_KEY, loadStoredData, writeStoredData);
  const [step, setStep] = useLocalStorage<Step>(STEP_KEY, loadInitialStep, writeStoredStep);
  // Which list's item is open in the edit dialog (items live in any store's list now).
  const [editingRef, setEditingRef] = useState<{ layoutId: string; listId: string; itemId: string } | null>(null);
  const [pendingDelete, setPendingDelete] = useState<{ section: Section; count: number } | null>(null);
  const [resetOpen, setResetOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [clearAllOpen, setClearAllOpen] = useState<{ layoutId: string; listId: string } | null>(null);
  // Picked stores (multiple choice) and their visiting order.
  const [trip, setTrip] = useLocalStorage<TripState>(TRIP_KEY, loadStoredTrip, serializeTrip);
  const [pendingNewItems, setPendingNewItems] = useState<ParsedItem[] | null>(null);
  // A readable backup waiting in the "What should be imported?" dialog.
  const [pendingImport, setPendingImport] = useState<ParsedBackup | null>(null);
  const [exportOpen, setExportOpen] = useState(false);
  const [importError, setImportError] = useState<ImportProblem | null>(null);
  const [toast, setToast] = useState<ToastData | null>(null);
  const [lang, setLang] = useLocalStorage<Lang>(LANG_KEY, loadStoredLang, writeStoredLang);
  const [theme, setTheme] = useLocalStorage<Theme>(THEME_KEY, loadStoredTheme, writeStoredTheme);
  const [prefs, setPrefs] = useLocalStorage<Preferences>(
    SETTINGS_KEY,
    loadStoredPreferences,
    serializePreferences,
  );
  const [settingsOpen, setSettingsOpen] = useState(false);
  // Cloud sync (selfstore): status shown as a pill, hydration and push.
  const [syncView, setSyncView] = useState<SyncView>(SYNC_UNAVAILABLE_VIEW);
  const [syncReady, setSyncReady] = useState(false);
  const [syncOpen, setSyncOpen] = useState(false);
  const syncRef = useRef<SyncEngine | null>(null);
  // The unfinished note on the Items step. Kept here (and in localStorage) so
  // it survives switching steps and reloading until a list is created from it.
  const [itemsDraft, setItemsDraft] = useLocalStorage<ItemsDraft>(
    ITEMS_DRAFT_KEY,
    loadStoredItemsDraft,
    writeStoredItemsDraft,
  );

  const tr = useCallback((en: string, de: string) => (lang === "de" ? de : en), [lang]);
  const i18n = useMemo(() => ({ lang, tr }), [lang, tr]);

  // The stored values above write themselves to localStorage; these effects
  // only mirror the display choices onto the document.
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", THEME_COLORS[theme]);
  }, [theme]);

  useEffect(() => {
    const root = document.documentElement;
    if (prefs.largerView) root.dataset.large = "true";
    else delete root.dataset.large;
    if (prefs.colorblind) root.dataset.colorblind = "true";
    else delete root.dataset.colorblind;
  }, [prefs]);

  const settingsValue = useMemo(
    () => ({
      prefs,
      theme,
      setPref: <K extends keyof Preferences>(key: K, value: boolean) =>
        setPrefs((previous) => (previous[key] === value ? previous : { ...previous, [key]: value })),
    }),
    [prefs, theme, setPrefs],
  );

  // Remember the last chosen light look and dark look, so the header toggle
  // returns to them (e.g. Light -> Neon wave -> Light -> Neon wave).
  useEffect(() => {
    rememberTheme(theme);
  }, [theme]);

  /** Light <-> dark: switches to the last chosen look of the other kind. */
  function handleToggleTheme() {
    const memory = loadStoredThemeMemory();
    setTheme(toggleTheme(theme, memory.light, memory.dark));
  }

  useEffect(() => {
    document.title = data
      ? `${activeLayout(data).name} · Aisled`
      : lang === "de"
        ? "Aisled – einkaufen, wie du gehst"
        : "Aisled — shop the way you walk";
  }, [data, lang]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [step]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(
      () => setToast((current) => (current?.id === toast.id ? null : current)),
      toast.undo ? 6000 : 4000,
    );
    return () => window.clearTimeout(timer);
  }, [toast]);

  // Cloud sync: open the local working copy once, take its lists when it has
  // any (they win over localStorage), then push every later change.
  useEffect(() => {
    let cancelled = false;
    const engine = createSyncEngine({
      onStoreChange: () => {
        if (cancelled) return;
        setData((previous) => {
          const next = engine.load(previous);
          return dataFingerprint(previous) === dataFingerprint(next) ? previous : next;
        });
      },
      onView: (view) => {
        if (!cancelled) setSyncView(view);
      },
    });
    syncRef.current = engine;
    engine
      .init()
      .then(() => {
        if (cancelled) return;
        setData((previous) => {
          const stored = engine.load(previous);
          if (!stored) return previous;
          // Same rule as loading from localStorage: a finished shop is cleared.
          const hydrated: AppData = {
            ...stored,
            layouts: stored.layouts.map((layout) => ({
              ...layout,
              lists: layout.lists.map((list) => ({ ...list, items: clearFinishedList(list.items) })),
            })),
          };
          return dataFingerprint(previous) === dataFingerprint(hydrated) ? previous : hydrated;
        });
        setSyncView(engine.view());
        setSyncReady(true);
      })
      .catch(() => {
        if (cancelled) return;
        syncRef.current = null;
        setSyncView(SYNC_UNAVAILABLE_VIEW);
        setSyncReady(false);
      });
    return () => {
      cancelled = true;
      syncRef.current = null;
      engine.dispose();
    };
  }, [setData]);

  useEffect(() => {
    if (!syncReady) return;
    void syncRef.current?.push(data).catch(() => {
      // The edit stays saved on this device; selfstore reports sync trouble via its status.
    });
  }, [data, syncReady]);

  function showToast(message: string, undo?: () => void) {
    setToast({ id: Date.now() + Math.random(), message, undo });
  }

  function goToStep(next: Step) {
    // Every step except the first-run setup needs a store, and Items and List
    // also need at least one store ticked on Step 1.
    if (next !== 1 && (!data || selectedLayoutIds(data, trip).length === 0)) return;
    setStep(next);
  }

  // -------------------------------------------------------------------------
  // Layouts: saved stores on Step 1 — choose, edit or add
  // -------------------------------------------------------------------------

  /** Applies a change to whichever layout is currently chosen. */
  function updateActiveLayout(updater: (layout: SavedLayout) => SavedLayout) {
    setData((previous) => {
      if (!previous) return previous;
      const active = activeLayout(previous);
      const next = updater(active);
      if (next === active) return previous;
      return {
        ...previous,
        layouts: previous.layouts.map((layout) => (layout.id === active.id ? next : layout)),
      };
    });
  }

  function handleOpenLayout() {
    if (!data) return;
    setStep(1);
  }

  /**
   * "Add a store" on Step 1: adds a new layout for the chosen store type
   * (supermarket or drugstore stops) with an empty list of its own, makes it
   * active and picked for this trip, and returns its id so the editor opens.
   */
  function handleCreateLayout(storeType: StoreType): string {
    const defaultName =
      storeType === "drugstore"
        ? tr(DEFAULT_DRUGSTORE_NAME, "Neue Drogerie")
        : tr(DEFAULT_LAYOUT_NAME, "Neues Layout");
    const layout = createLayout(defaultName, storeType);
    setData((previous) =>
      previous
        ? { ...previous, layouts: [...previous.layouts, layout], activeLayoutId: layout.id }
        : createAppData(layout),
    );
    setTrip((previous) => {
      const base = data ? selectedLayoutIds(data, previous) : [];
      return { ...previous, selected: [...base, layout.id] };
    });
    setStep(1);
    return layout.id;
  }

  /**
   * Makes a saved store the active one (pen button, store switcher on the
   * Items step). Picking it this way also ticks it for the trip.
   */
  function handleSelectLayout(layoutId: string) {
    if (!data) return;
    const next = data.layouts.find((layout) => layout.id === layoutId);
    if (!next) return;
    if (data.activeLayoutId !== layoutId) setData({ ...data, activeLayoutId: next.id });
    setTrip((previous) => {
      const selected = selectedLayoutIds(data, previous);
      return selected.includes(layoutId) ? previous : { ...previous, selected: [...selected, layoutId] };
    });
  }

  /** Multi-choice on Step 1: ticks a store on or off. The last picked store stays picked. */
  function handleToggleStore(layoutId: string) {
    if (!data) return;
    const nextTrip = toggleSelectedStore(data, trip, layoutId);
    setTrip(nextTrip);
    // Keep a ticked store active so Items keeps a target; with none ticked the
    // active store stays as it was and the later steps are blocked instead.
    const nextSelected = selectedLayoutIds(data, nextTrip);
    if (nextSelected.length > 0 && !nextSelected.includes(data.activeLayoutId)) {
      setData({ ...data, activeLayoutId: nextSelected[0] });
    }
  }

  /** Saves the tapped visiting order (every filled store numbered). */
  function handleSaveOrder(order: string[]) {
    setTrip((previous) => ({
      ...previous,
      order: [...order, ...previous.order.filter((id) => !order.includes(id))],
    }));
    showToast(tr("Store order saved.", "Reihenfolge der Läden gespeichert."));
  }

  /** Dismisses the order question without changing anything: keeps the current order. */
  function handleKeepOrder() {
    if (!data) return;
    setTrip((previous) => ({ ...previous, order: defaultVisitOrder(data, previous) }));
  }

  /**
   * Makes a store and one of its lists the active pair (used when a panel on
   * the List step is touched, or its "Add more items"/"Share" is pressed).
   */
  function handleActivateList(layoutId: string, listId: string) {
    setData((previous) => {
      if (!previous) return previous;
      const target = findList(previous, layoutId, listId);
      if (!target) return previous;
      if (previous.activeLayoutId === layoutId && target.layout.activeListId === listId) return previous;
      return {
        ...previous,
        activeLayoutId: layoutId,
        layouts: previous.layouts.map((candidate) =>
          candidate.id === layoutId ? { ...candidate, activeListId: listId } : candidate,
        ),
      };
    });
  }

  /**
   * Applies a change to any list of any store and makes that list the active
   * one, so checking an item off in a stacked panel also selects that list.
   */
  function updateList(layoutId: string, listId: string, updater: (list: ShoppingList) => ShoppingList) {
    setData((previous) => {
      if (!previous) return previous;
      const list = findList(previous, layoutId, listId)?.list;
      if (!list) return previous;
      const next = updater(list);
      if (next === list) return previous;
      return {
        ...previous,
        activeLayoutId: layoutId,
        layouts: previous.layouts.map((candidate) =>
          candidate.id === layoutId
            ? {
                ...candidate,
                activeListId: listId,
                lists: candidate.lists.map((entry) => (entry.id === listId ? next : entry)),
              }
            : candidate,
        ),
      };
    });
  }

  /** Applies a change to the list currently shown for shopping. */
  function updateActiveList(updater: (list: ShoppingList) => ShoppingList) {
    updateActiveLayout((layout) => {
      const list = activeListOf(layout);
      const next = updater(list);
      if (next === list) return layout;
      const exists = layout.lists.some((candidate) => candidate.id === list.id);
      return {
        ...layout,
        lists: exists
          ? layout.lists.map((candidate) => (candidate.id === list.id ? next : candidate))
          : [...layout.lists, next],
      };
    });
  }

  /** Layout name is only editable inside the edit view (pen button). */
  function handleLayoutNameChange(name: string) {
    updateActiveLayout((layout) => ({ ...layout, name }));
  }

  /**
   * Layout editor: saves (or clears) the customer-card app of the active
   * store. The app opens from the button on the List step once a list of this
   * store is finished.
   */
  function handleCardAppChange(packageName: string | null) {
    const clean = cardAppByPackage(packageName)?.packageName ?? null;
    updateActiveLayout((layout) =>
      layout.cardApp === clean ? layout : { ...layout, cardApp: clean },
    );
    const app = cardAppByPackage(clean);
    if (app) {
      showToast(
        tr(
          `${app.name} opens from the List step once this store’s list is finished.`,
          `${app.name} öffnet sich in Schritt 3, sobald die Liste dieses Ladens fertig ist.`,
        ),
      );
    }
  }

<<<<<<< HEAD
  /**
   * Finished-list button: opens the store's customer-card app. The Android app
   * starts it through the CardApp plugin; a browser tab tries the app's deep
   * link (Android `intent:` URL or iOS custom scheme), which only works on a
   * phone and only for apps whose link is known.
   */
=======
  /** Finished-list button: opens the store's customer-card app (Android app only). */
>>>>>>> 9a1d9eaf888fb1214b41f4b11b8f58f5818efa96
  async function handleOpenCardApp(packageName: string) {
    const name = cardAppByPackage(packageName)?.name ?? tr("Customer-card app", "Kundenkarten-App");
    const outcome = await openCardApp(packageName);
    if (outcome === "opened") return;
    if (outcome === "unavailable") {
      showToast(
        tr(
<<<<<<< HEAD
          `${name} could not be opened from the browser here. Open the app from your home screen, or use the Aisled Android app.`,
          `${name} konnte hier im Browser nicht geöffnet werden. Öffne die App über deinen Startbildschirm oder nutze die Aisled-Android-App.`,
=======
          `${name} can only be opened in the Aisled Android app.`,
          `${name} lässt sich nur in der Aisled-Android-App öffnen.`,
>>>>>>> 9a1d9eaf888fb1214b41f4b11b8f58f5818efa96
        ),
      );
    } else if (outcome === "not-installed") {
      showToast(
        tr(
          `${name} is not installed on this device.`,
          `${name} ist auf diesem Gerät nicht installiert.`,
        ),
      );
    } else {
<<<<<<< HEAD
      showToast(
        tr(
          `${name} could not be opened. Make sure the app is installed, or open it from your home screen.`,
          `${name} konnte nicht geöffnet werden. Prüfe, ob die App installiert ist, oder öffne sie über deinen Startbildschirm.`,
        ),
      );
=======
      showToast(tr(`${name} could not be opened.`, `${name} konnte nicht geöffnet werden.`));
>>>>>>> 9a1d9eaf888fb1214b41f4b11b8f58f5818efa96
    }
  }

  function handleRenameSection(sectionId: string, name: string) {
    updateActiveLayout((layout) => ({
      ...layout,
      sections: layout.sections.map((section) =>
        section.id === sectionId ? { ...section, name } : section,
      ),
    }));
  }

  function handleChangeSectionType(sectionId: string, type: SectionType) {
    updateActiveLayout((layout) => ({
      ...layout,
      sections: layout.sections.map((section) => {
        if (section.id !== sectionId) return section;
        const hadDefaultName = isDefaultSectionName(section);
        return {
          ...section,
          type,
          // Stored default names stay English; the interface shows them in the chosen language.
          name: hadDefaultName ? sectionTypeLabel(type) : section.name,
        };
      }),
    }));
  }

  /** Editor palette: sets a custom colour for one stop, or null to use the category colour. */
  function handleChangeSectionColor(sectionId: string, color: string | null) {
    updateActiveLayout((layout) => ({
      ...layout,
      sections: layout.sections.map((section) => {
        if (section.id !== sectionId) return section;
        const next = { ...section };
        if (color === null) delete next.color;
        else next.color = color.toUpperCase();
        return next;
      }),
    }));
  }

  function handleReorderSection(from: number, to: number) {
    updateActiveLayout((layout) => {
      const sections = reorderAt(layout.sections, from, to);
      return sections === layout.sections ? layout : { ...layout, sections };
    });
  }

  function handleAddSection(name: string, type: SectionType) {
    if (!data) return;
    const layout = activeLayout(data);
    const baseName = name.trim() || sectionTypeLabel(type, lang);
    const section = makeSection(type, uniqueSectionName(baseName, layout.sections, lang));
    updateActiveLayout((current) => ({ ...current, sections: [...current.sections, section] }));
    const shownName = displaySectionName(section, lang);
    showToast(
      tr(
        `${shownName} added as stop ${layout.sections.length + 1}.`,
        `${shownName} als Station ${layout.sections.length + 1} hinzugefügt.`,
      ),
    );
  }

  function handleRequestDelete(section: Section) {
    if (!data) return;
    const count = activeLayout(data).lists.reduce(
      (total, list) => total + list.items.filter((item) => item.sectionId === section.id).length,
      0,
    );
    if (count > 0) {
      setPendingDelete({ section, count });
      return;
    }

    const layout = activeLayout(data);
    const index = layout.sections.findIndex((candidate) => candidate.id === section.id);
    updateActiveLayout((current) => ({
      ...current,
      sections: current.sections.filter((candidate) => candidate.id !== section.id),
    }));
    const removedName = displaySectionName(section, lang);
    showToast(tr(`${removedName} removed.`, `${removedName} entfernt.`), () => {
      updateActiveLayout((current) => {
        if (current.sections.some((candidate) => candidate.id === section.id)) return current;
        const sections = [...current.sections];
        sections.splice(Math.min(index, sections.length), 0, section);
        return { ...current, sections };
      });
    });
  }

  function handleConfirmDelete() {
    if (!pendingDelete) return;
    const { section, count } = pendingDelete;
    updateActiveLayout((layout) => ({
      ...layout,
      sections: layout.sections.filter((candidate) => candidate.id !== section.id),
      lists: layout.lists.map((list) => ({
        ...list,
        items: list.items.map((item) =>
          item.sectionId === section.id ? { ...item, sectionId: null } : item,
        ),
      })),
    }));
    setPendingDelete(null);
    const removedName = displaySectionName(section, lang);
    showToast(
      tr(
        `${removedName} removed. ${count} ${count === 1 ? "item" : "items"} moved to Unsorted.`,
        `${removedName} entfernt. ${count} ${count === 1 ? "Artikel" : "Artikel"} nach „Nicht zugeordnet“ verschoben.`,
      ),
    );
  }

  // -------------------------------------------------------------------------
  // Backup: Settings → Backup file; dialogs ask what to export or import
  // -------------------------------------------------------------------------

  /** Closes Settings first so the export question shows on its own. */
  function handleSettingsExport() {
    setSettingsOpen(false);
    setExportOpen(true);
  }

  function handleExportSelection(selection: ExportSelection) {
    setExportOpen(false);
    const file = buildSelectiveBackup(data, selection, { lang, theme, prefs });
    if (!file) {
      showToast(
        tr("Nothing to export with those choices.", "Mit dieser Auswahl gibt es nichts zu exportieren."),
      );
      return;
    }
    const filename = downloadBackupFile(file);
    showToast(tr(`Backup saved as ${filename}.`, `Backup als ${filename} gespeichert.`));
  }

  /** Checks a chosen file; the import dialog then asks what to take from it. */
  function handleSettingsImportText(text: string) {
    setSettingsOpen(false);
    const result = parseImportedText(text);
    if (!result.ok) {
      setImportError(result.code);
      return;
    }
    setPendingImport({ data: result.data, settings: result.settings, colours: result.colours });
  }

  function handleSettingsImportError(code: ImportProblem) {
    setSettingsOpen(false);
    setImportError(code);
  }

  /** Settings → Reset: close Settings first, then show the warning disclaimer. */
  function handleSettingsReset() {
    setSettingsOpen(false);
    setResetOpen(true);
  }

  /**
   * Applies the parts picked in the import dialog: settings replace the
   * current ones, colours are matched onto stops by layout and stop name, and
   * layouts are either added to the data (fresh ids) or replace it (undoable).
   */
  function handleApplyImport(selection: ImportSelection, mode: "merge" | "replace") {
    if (!pendingImport) return;
    const parsed = pendingImport;
    setPendingImport(null);

    const applySettings = selection.settings && parsed.settings !== null;
    if (applySettings && parsed.settings) {
      setLang(parsed.settings.lang);
      setTheme(parsed.settings.theme);
      setPrefs(parsed.settings.prefs);
    }

    const source = parsed.data;
    const chosenIds = selection.layoutIds.filter((id) =>
      source?.layouts.some((layout) => layout.id === id),
    );
    const hasLayouts = source !== null && chosenIds.length > 0;
    const wantsColours = selection.colours && parsed.colours.length > 0;

    /** The chosen layouts, with colours if asked for, ready to become app data. */
    function buildIncoming(): AppData {
      let incoming = selectLayouts(source!, chosenIds);
      if (wantsColours) incoming = applyColours(incoming, parsed.colours);
      return prepareImportedData(incoming);
    }

    if (!hasLayouts) {
      const coloursApplied = wantsColours && data !== null;
      if (coloursApplied && data) setData(applyColours(data, parsed.colours));
      const enParts = [
        ...(applySettings ? ["settings"] : []),
        ...(coloursApplied
          ? [parsed.colours.length === 1 ? "1 colour" : `${parsed.colours.length} colours`]
          : []),
      ];
      const deParts = [
        ...(applySettings ? ["Einstellungen"] : []),
        ...(coloursApplied
          ? [`${parsed.colours.length} ${parsed.colours.length === 1 ? "Farbe" : "Farben"}`]
          : []),
      ];
      if (enParts.length === 0) {
        showToast(
          tr("Nothing to import with those choices.", "Mit dieser Auswahl gibt es nichts zu importieren."),
        );
        return;
      }
      showToast(tr(`Imported ${enParts.join(" and ")}.`, `Importiert: ${deParts.join(" und ")}.`));
      return;
    }

    if (!data) {
      // Fresh start: the chosen layouts become the data.
      const incoming = buildIncoming();
      setData(incoming);
      setStep(hasAnyItems(incoming) ? 3 : 1);
      showToast(
        tr(`Imported ${summarizeData(incoming)}.`, `Importiert: ${summarizeData(incoming, "de")}.`),
      );
      return;
    }

    if (mode === "replace") {
      const incoming = buildIncoming();
      const previous = data;
      setData(incoming);
      setStep(hasAnyItems(incoming) ? 3 : 1);
      showToast(
        tr(
          `Imported ${summarizeData(incoming)}. Your old data was replaced.`,
          `Importiert: ${summarizeData(incoming, "de")}. Deine bisherigen Daten wurden ersetzt.`,
        ),
        () => {
          setData(previous);
        },
      );
      return;
    }

    const base = wantsColours ? applyColours(data, parsed.colours) : data;
    const subset = selectLayouts(source!, chosenIds);
    const { data: merged, addedLayouts, addedItems } = mergeImportedData(base, subset);
    setData(merged);
    showToast(
      tr(
        `Added ${addedLayouts} ${addedLayouts === 1 ? "layout" : "layouts"} and ${addedItems} ${
          addedItems === 1 ? "item" : "items"
        } from the file.`,
        `Aus der Datei übernommen: ${addedLayouts} ${addedLayouts === 1 ? "Layout" : "Layouts"} und ${addedItems} Artikel.`,
      ),
    );
  }

  // -------------------------------------------------------------------------
  // Items: adding from the free-form note (only once every stop is chosen)
  // -------------------------------------------------------------------------

  function itemsFromParsed(parsed: ParsedItem[]): Item[] {
    const now = Date.now();
    return parsed.map((entry, index) => ({
      id: makeId("item"),
      name: entry.name,
      quantity: entry.quantity,
      sectionId: entry.sectionId,
      checked: false,
      createdAt: now + index,
    }));
  }

  /**
   * Adds the new items and opens the list. `clearOld` replaces the old list
   * (used when nothing is left unchecked, or when the user said yes to
   * clearing); otherwise the new items join the old ones.
   */
  function applyNewItems(added: Item[], clearOld: boolean) {
    updateActiveList((list) => ({
      ...list,
      items: clearOld ? added : [...list.items, ...added],
    }));
    setPendingNewItems(null);
    // The note has become a list; the Items step starts blank next time.
    setItemsDraft(EMPTY_ITEMS_DRAFT);
    setStep(3);
    showToast(
      clearOld
        ? added.length === 1
          ? tr("New list started with 1 item.", "Neue Liste mit 1 Artikel gestartet.")
          : tr(
              `New list started with ${added.length} items in walking order.`,
              `Neue Liste mit ${added.length} Artikeln in Laufrichtung gestartet.`,
            )
        : added.length === 1
          ? tr("1 item added and sorted for your walk.", "1 Artikel hinzugefügt und für deinen Weg sortiert.")
          : tr(
              `${added.length} items added in walking order.`,
              `${added.length} Artikel in Laufrichtung hinzugefügt.`,
            ),
    );
  }

  function handleSubmitItems(parsed: ParsedItem[]) {
    if (!data) return;
    // The Items preview already makes the user pick a stop for every unknown
    // item; this guard keeps an incomplete list from being created otherwise.
    if (!allPlaced(parsed, activeLayout(data))) return;

    const added = itemsFromParsed(parsed);

    // Starting a new list while something is still not crossed off: ask first.
    // If the shown list is empty or fully crossed off, it is cleared silently.
    if (hasUncheckedItems(activeItems(data))) {
      setPendingNewItems(parsed);
      return;
    }
    applyNewItems(added, true);
  }

  /**
   * "Add list" on the Items step: the typed items become a new extra list of
   * the current store. The lists already there stay untouched, the new list is
   * shown from now on and can be picked on the List step, and the Items step
   * stays open with a blank note for the next list.
   */
  function handleAddList(parsed: ParsedItem[]) {
    if (!data) return;
    const layout = activeLayout(data);
    if (!allPlaced(parsed, layout)) return;

    const added = itemsFromParsed(parsed);
    const list = makeList(nextListName(layout, tr("List", "Liste")), added);
    updateActiveLayout((current) => ({
      ...current,
      lists: [...current.lists, list],
      activeListId: list.id,
    }));
    setItemsDraft(EMPTY_ITEMS_DRAFT);
    showToast(
      added.length === 1
        ? tr(`“${list.name}” added with 1 item.`, `„${list.name}“ mit 1 Artikel hinzugefügt.`)
        : tr(
            `“${list.name}” added with ${added.length} items.`,
            `„${list.name}“ mit ${added.length} Artikeln hinzugefügt.`,
          ),
    );
  }

  /**
   * Quick-add on the List step: appends the items typed in the box under a
   * list. They slot into the walk by their chosen stops like any other item.
   */
  function handleQuickAdd(layoutId: string, listId: string, parsed: QuickAddItem[]) {
    if (!data || parsed.length === 0) return;
    const found = findList(data, layoutId, listId);
    // Every item must have a stop of this store; the box already enforces it.
    if (!found || !allPlaced(parsed, found.layout)) return;
    const added = itemsFromParsed(parsed);
    updateList(layoutId, listId, (list) => ({ ...list, items: [...list.items, ...added] }));
    showToast(
      added.length === 1
        ? tr("1 item added and sorted for your walk.", "1 Artikel hinzugefügt und für deinen Weg sortiert.")
        : tr(
            `${added.length} items added in walking order.`,
            `${added.length} Artikel in Laufrichtung hinzugefügt.`,
          ),
    );
  }

  function handlePendingNewItems(clearOld: boolean) {
    if (!pendingNewItems) return;
    if (clearOld) {
      applyNewItems(itemsFromParsed(pendingNewItems), true);
      return;
    }
    applyNewItems(itemsFromParsed(pendingNewItems), false);
  }

  function handleRequestClearAll(layoutId: string, listId: string) {
    if (!data) return;
    const list = findList(data, layoutId, listId)?.list;
    if (!list || list.items.length === 0) return;
    setClearAllOpen({ layoutId, listId });
  }

  function handleConfirmClearAll() {
    if (!data || !clearAllOpen) return;
    const { layoutId, listId } = clearAllOpen;
    const list = findList(data, layoutId, listId)?.list;
    if (!list) {
      setClearAllOpen(null);
      return;
    }
    const removed = list.items;
    setClearAllOpen(null);
    updateList(layoutId, listId, (current) => ({ ...current, items: [] }));
    showToast(
      tr(
        `${removed.length} ${removed.length === 1 ? "item" : "items"} cleared.`,
        `${removed.length} ${removed.length === 1 ? "Artikel" : "Artikel"} entfernt.`,
      ),
      () => {
        updateList(layoutId, listId, (current) => ({ ...current, items: [...current.items, ...removed] }));
      },
    );
  }

  // -------------------------------------------------------------------------
  // List: shopping and sharing
  // -------------------------------------------------------------------------

  function handleToggle(layoutId: string, listId: string, itemId: string) {
    updateList(layoutId, listId, (list) => ({
      ...list,
      items: list.items.map((item) =>
        item.id === itemId ? { ...item, checked: !item.checked } : item,
      ),
    }));
  }

  function handleOpenEdit(layoutId: string, listId: string, item: Item) {
    setEditingRef({ layoutId, listId, itemId: item.id });
  }

  function handleSaveItem(itemId: string, changes: Pick<Item, "name" | "quantity" | "sectionId">) {
    if (!editingRef) return;
    const { layoutId, listId } = editingRef;
    updateList(layoutId, listId, (list) => ({
      ...list,
      items: list.items.map((item) => (item.id === itemId ? { ...item, ...changes } : item)),
    }));
    setEditingRef(null);
    showToast(tr("Item updated and re-sorted.", "Artikel aktualisiert und neu sortiert."));
  }

  function handleRemoveItem(itemId: string) {
    if (!data || !editingRef) return;
    const { layoutId, listId } = editingRef;
    const list = findList(data, layoutId, listId)?.list;
    const item = list?.items.find((candidate) => candidate.id === itemId);
    if (!item) return;

    updateList(layoutId, listId, (current) => ({
      ...current,
      items: current.items.filter((candidate) => candidate.id !== itemId),
    }));
    setEditingRef(null);
    showToast(tr(`${item.name} removed.`, `${item.name} entfernt.`), () => {
      updateList(layoutId, listId, (current) =>
        current.items.some((candidate) => candidate.id === item.id)
          ? current
          : { ...current, items: [...current.items, item] },
      );
    });
  }

  function handleClearChecked(layoutId: string, listId: string) {
    if (!data) return;
    const list = findList(data, layoutId, listId)?.list;
    const removed = list ? list.items.filter((item) => item.checked) : [];
    if (removed.length === 0) return;

    updateList(layoutId, listId, (current) => ({
      ...current,
      items: current.items.filter((item) => !item.checked),
    }));
    showToast(
      tr(
        `${removed.length} picked-up ${removed.length === 1 ? "item" : "items"} cleared.`,
        `${removed.length} ${removed.length === 1 ? "erledigter Artikel" : "erledigte Artikel"} entfernt.`,
      ),
      () => {
        updateList(layoutId, listId, (current) => ({
          ...current,
          items: [...current.items, ...removed],
        }));
      },
    );
  }

  // -------------------------------------------------------------------------
  // Cloud sync (Settings → Cloud sync)
  // -------------------------------------------------------------------------

  function handleOpenSync() {
    setSettingsOpen(false);
    setSyncOpen(true);
  }

  async function handleSyncConnect(request: ConnectRequest): Promise<ConnectResult> {
    const engine = syncRef.current;
    if (!engine) return { ok: false, code: "GENERIC" };
    try {
      const outcome =
        request.provider === "webdav"
          ? await engine.connectWebdav(request.config)
          : await engine.connectS3(request.config);
      return { ok: true, outcome };
    } catch (error) {
      return { ok: false, code: syncErrorCode(error) };
    }
  }

  async function handleSyncNow(): Promise<void> {
    await syncRef.current?.syncNow();
  }

  async function handleSyncReconnect(): Promise<boolean> {
    const engine = syncRef.current;
    if (!engine) return false;
    return engine.reconnect();
  }

  async function handleSyncDisconnect(): Promise<void> {
    await syncRef.current?.disconnect();
  }

  function handleConfirmReset() {
    setResetOpen(false);
    setPendingDelete(null);
    setEditingRef(null);
    setShareOpen(false);
    setClearAllOpen(null);
    setPendingNewItems(null);
    setPendingImport(null);
    setExportOpen(false);
    setImportError(null);
    setSettingsOpen(false);
    setTrip(EMPTY_TRIP);
    setItemsDraft(EMPTY_ITEMS_DRAFT);
    setData(null);
    setStep(1);
  }

  const currentLayout = data ? activeLayout(data) : null;
  const currentList = currentLayout ? activeListOf(currentLayout) : null;
  const currentItems = currentList ? currentList.items : NO_ITEMS;

  // The item open in the edit dialog, looked up in its own store and list.
  const editingTarget = editingRef && data
    ? (() => {
        const target = findList(data, editingRef.layoutId, editingRef.listId);
        const item = target?.list.items.find((candidate) => candidate.id === editingRef.itemId) ?? null;
        return target && item ? { item, layout: target.layout } : null;
      })()
    : null;
  const editingItem = editingTarget?.item ?? null;

  // Multiple choice on Step 1: every picked store. Empty = none ticked.
  const selectedIds = useMemo(
    () => (data ? selectedLayoutIds(data, trip) : []),
    [data, trip],
  );
  const hasPickedStore = selectedIds.length > 0;
  // With no store ticked (or no store at all) the app stays on Step 1: Next
  // step, Items and List are blocked even if a later step was stored earlier.
  const shownStep: Step = data && hasPickedStore ? step : 1;

  // Order question is open: ≥2 picked stores with items, not all ordered yet.
  const orderStores =
    data && needsVisitOrder(data, trip)
      ? filledTripLayouts(data, trip).map((layout) => ({ id: layout.id, name: layout.name }))
      : [];
  const orderOpen = shownStep === 3 && data !== null && orderStores.length >= 2;
  const orderInitial = orderOpen ? trip.order.filter((id) => orderStores.some((store) => store.id === id)) : [];

  // Multiple choice on Step 1: every picked store, in visiting order.
  const pickedLayouts = useMemo(
    () => (data ? tripLayouts(data, trip) : []),
    [data, trip],
  );

  // Every filled list of the picked stores, stacked in visiting order; within
  // a store the lists keep their saved order.
  const panels = useMemo<StepThreePanel[]>(() => {
    const out: StepThreePanel[] = [];
    for (const layout of pickedLayouts) {
      for (const list of layout.lists) {
        if (list.items.length === 0) continue;
        out.push({
          layoutId: layout.id,
          listId: list.id,
          name: listLabel(layout, list),
          sections: layout.sections,
          items: list.items,
          cardApp: layout.cardApp ?? null,
        });
      }
    }
    return out;
  }, [pickedLayouts]);
  const stepNumbers = useMemo(() => {
    const map: Record<string, number> = {};
    panels.forEach((panel, index) => {
      map[`${panel.layoutId}:${panel.listId}`] = index + 1;
    });
    return map;
  }, [panels]);
  const activeListKey = currentLayout && currentList ? `${currentLayout.id}:${currentList.id}` : "";
  const uncheckedCount = currentItems.filter((item) => !item.checked).length;

  // Share sheet: the same filled lists the List step stacks, tick boxes when
  // there is more than one.
  const shareLists = useMemo(
    () =>
      panels.map((panel) => ({
        id: panel.listId,
        name: panel.name,
        text: buildShareText(panel.name, panel.items, panel.sections, lang),
        itemCount: panel.items.length,
      })),
    [panels, lang],
  );

  // Items step target block: the active list and the picked stores to switch between.
  const stepTwoTarget = currentLayout && currentList ? listLabel(currentLayout, currentList) : "";
  const stepTwoStores = pickedLayouts.map((layout) => ({ id: layout.id, name: layout.name }));

  // The list whose whole-list clear is being confirmed.
  const clearAllTarget = clearAllOpen && data
    ? findList(data, clearAllOpen.layoutId, clearAllOpen.listId)
    : null;
  const clearAllInfo = clearAllTarget
    ? { name: listLabel(clearAllTarget.layout, clearAllTarget.list), count: clearAllTarget.list.items.length }
    : null;

  const deleteSectionName = pendingDelete ? displaySectionName(pendingDelete.section, lang) : "";

  const deleteDescription = pendingDelete
    ? tr(
        `“${deleteSectionName}” has ${pendingDelete.count} ${
          pendingDelete.count === 1 ? "item" : "items"
        } on your list. ${
          pendingDelete.count === 1 ? "It" : "They"
        } will move to Unsorted so nothing is lost, and you can assign ${
          pendingDelete.count === 1 ? "it" : "them"
        } to another stop afterwards.`,
        `„${deleteSectionName}“ hat ${pendingDelete.count} ${
          pendingDelete.count === 1 ? "Artikel" : "Artikel"
        } auf deiner Liste. ${
          pendingDelete.count === 1 ? "Er" : "Sie"
        } ${pendingDelete.count === 1 ? "wandert" : "wandern"} nach „Nicht zugeordnet“, damit nichts verloren geht – danach kannst du ${
          pendingDelete.count === 1 ? "ihn" : "sie"
        } einer anderen Station zuordnen.`,
      )
    : "";

  return (
    <I18nContext.Provider value={i18n}>
    <SettingsContext.Provider value={settingsValue}>
    <div className="app">
      <header className="app-header">
        <div className="app-header__inner">
          <button
            type="button"
            className="brand-button"
            onClick={() => goToStep(data ? 3 : 1)}
            aria-label="Aisled"
          >
            <Wordmark />
          </button>
          <div className="header-tools">
            <button
              type="button"
              className="theme-toggle"
              onClick={handleToggleTheme}
              aria-pressed={isDarkTheme(theme)}
              aria-label={tr("Dark mode", "Dunkelmodus")}
              title={
                isDarkTheme(theme)
                  ? tr("Switch to light mode", "Zum hellen Modus wechseln")
                  : tr("Switch to dark mode", "Zum dunklen Modus wechseln")
              }
            >
              {isDarkTheme(theme) ? (
                <Moon size={16} aria-hidden="true" />
              ) : (
                <Sun size={16} aria-hidden="true" />
              )}
            </button>
            <div className="lang-switch" role="group" aria-label={tr("Language", "Sprache")}>
              <button
                type="button"
                lang="en"
                className={`lang-switch__button${lang === "en" ? " is-active" : ""}`}
                aria-pressed={lang === "en"}
                onClick={() => setLang("en")}
                title="English"
              >
                EN
              </button>
              <button
                type="button"
                lang="de"
                className={`lang-switch__button${lang === "de" ? " is-active" : ""}`}
                aria-pressed={lang === "de"}
                onClick={() => setLang("de")}
                title="Deutsch"
              >
                DE
              </button>
            </div>
            <button
              type="button"
              className="settings-toggle"
              onClick={() => setSettingsOpen(true)}
              aria-label={tr("Settings", "Einstellungen")}
              title={tr("Settings", "Einstellungen")}
            >
              <Settings size={17} aria-hidden="true" />
            </button>
          </div>

          <ol className="stepper" aria-label={tr("Shopping steps", "Einkaufsschritte")}>
            {STEPS.map((entry) => {
              const done = data !== null && entry.number < shownStep;
              const active = entry.number === shownStep;
              const locked = entry.number !== 1 && (!data || !hasPickedStore);
              return (
                <li key={entry.number} className="stepper__item">
                  <button
                    type="button"
                    className={`stepper__button${active ? " is-active" : ""}${done ? " is-done" : ""}`}
                    onClick={() => goToStep(entry.number)}
                    disabled={locked}
                    aria-current={active ? "step" : undefined}
                  >
                    <span className="stepper__num" aria-hidden="true">
                      {done ? <Check size={13} strokeWidth={3.2} /> : entry.number}
                    </span>
                    <span className="stepper__label">{tr(entry.en, entry.de)}</span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
      </header>

      <main className="page">
        {!data || shownStep === 1 ? (
          <StepOne
            data={data}
            selectedIds={selectedIds}
            onToggleStore={handleToggleStore}
            onCreateLayout={handleCreateLayout}
            onSelectLayout={handleSelectLayout}
            onLayoutNameChange={handleLayoutNameChange}
            onChangeCardApp={handleCardAppChange}
            onOpenCardApp={(packageName) => {
              void handleOpenCardApp(packageName);
            }}
            onRenameSection={handleRenameSection}
            onChangeSectionType={handleChangeSectionType}
            onChangeSectionColor={handleChangeSectionColor}
            onReorderSection={handleReorderSection}
            onAddSection={handleAddSection}
            onRequestDelete={handleRequestDelete}
            onReset={() => setResetOpen(true)}
            onContinue={() => goToStep(2)}
          />
        ) : shownStep === 2 && currentLayout ? (
          <StepTwo
            sections={currentLayout.sections}
            existingCount={currentItems.length}
            targetName={stepTwoTarget}
            stores={stepTwoStores}
            activeLayoutId={currentLayout.id}
            onSelectStore={handleSelectLayout}
            draft={itemsDraft.text}
            assigned={itemsDraft.assigned}
            onDraftChange={(text) => setItemsDraft((previous) => ({ ...previous, text }))}
            onAssignedChange={(assigned) =>
              setItemsDraft((previous) => ({ ...previous, assigned }))
            }
            onOpenLayout={handleOpenLayout}
            onSubmit={handleSubmitItems}
            onAddList={handleAddList}
          />
        ) : currentLayout ? (
          <StepThree
            emptyName={stepTwoTarget}
            emptySections={currentLayout.sections}
            panels={panels}
            stepNumbers={stepNumbers}
            activeListKey={activeListKey}
            onActivate={handleActivateList}
            onToggle={handleToggle}
            onEdit={handleOpenEdit}
            onClearChecked={handleClearChecked}
            onClearAll={handleRequestClearAll}
            // "Add more items" opens the inline box under the tapped list, so
            // the keyboard comes up right on this step. "Write my list" (empty
            // state) still opens the Items step.
            onQuickAdd={handleQuickAdd}
            onOpenCardApp={(packageName) => {
              void handleOpenCardApp(packageName);
            }}
            onOpenCardApp={(packageName) => {
              void handleOpenCardApp(packageName);
            }}
            onWrite={() => setStep(2)}
            onEditRoute={handleOpenLayout}
            onShare={() => setShareOpen(true)}
          />
        ) : null}
      </main>

      {editingItem && editingTarget && data && (
        <ItemEditDialog
          key={editingItem.id}
          item={editingItem}
          sections={editingTarget.layout.sections}
          onSave={handleSaveItem}
          onRemove={handleRemoveItem}
          onClose={() => setEditingRef(null)}
        />
      )}

      {orderOpen && (
        <OrderDialog
          stores={orderStores}
          initialOrder={orderInitial}
          onSave={handleSaveOrder}
          onKeep={handleKeepOrder}
        />
      )}

      {pendingDelete && (
        <ConfirmDialog
          title={tr(`Remove “${deleteSectionName}”?`, `„${deleteSectionName}“ entfernen?`)}
          description={deleteDescription}
          confirmLabel={tr("Remove section", "Station entfernen")}
          cancelLabel={tr("Keep section", "Station behalten")}
          onConfirm={handleConfirmDelete}
          onClose={() => setPendingDelete(null)}
        />
      )}

      {pendingNewItems && data && (
        <Dialog
          title={tr("Start a new list?", "Neue Liste starten?")}
          description={tr(
            `You still have ${uncheckedCount} ${
              uncheckedCount === 1 ? "item" : "items"
            } not crossed off. Clear your old list before adding the new items, or keep both on one list.`,
            `Auf deiner Liste ${uncheckedCount === 1 ? "steht noch 1 Artikel" : `stehen noch ${uncheckedCount} Artikel`}, ${
              uncheckedCount === 1 ? "der nicht abgehakt ist" : "die nicht abgehakt sind"
            }. Leere deine alte Liste, bevor du die neuen Artikel hinzufügst, oder behalte beide auf einer Liste.`,
          )}
          size="sm"
          onClose={() => setPendingNewItems(null)}
        >
          <div className="dialog__actions dialog__actions--stack">
            <button
              type="button"
              className="button button--danger button--wide"
              onClick={() => handlePendingNewItems(true)}
            >
              {tr("Clear old list and start new", "Alte Liste leeren und neu starten")}
            </button>
            <button
              type="button"
              className="button button--ghost button--wide"
              onClick={() => handlePendingNewItems(false)}
            >
              {tr("Keep old items and add these", "Alte Artikel behalten und diese hinzufügen")}
            </button>
          </div>
        </Dialog>
      )}

      {pendingImport && (
        <ImportDialog
          parsed={pendingImport}
          hasCurrentData={data !== null}
          onApply={handleApplyImport}
          onClose={() => setPendingImport(null)}
        />
      )}

      {importError && (
        <Dialog
          title={tr("Couldn’t import that file", "Datei konnte nicht importiert werden")}
          description={IMPORT_PROBLEMS[importError][lang]}
          size="sm"
          onClose={() => setImportError(null)}
        >
          <div className="dialog__actions">
            <button
              type="button"
              className="button button--primary button--wide"
              onClick={() => setImportError(null)}
              data-autofocus
            >
              OK
            </button>
          </div>
        </Dialog>
      )}

      {clearAllInfo && clearAllOpen && (
        <ConfirmDialog
          title={tr("Clear the whole list?", "Die ganze Liste leeren?")}
          description={tr(
            `This removes all ${clearAllInfo.count} ${
              clearAllInfo.count === 1 ? "item" : "items"
            } from “${clearAllInfo.name}”, crossed off or not. You can undo straight after.`,
            `Damit werden alle ${clearAllInfo.count} ${
              clearAllInfo.count === 1 ? "Artikel" : "Artikel"
            } von „${clearAllInfo.name}“ entfernt – abgehakt oder nicht. Du kannst es direkt danach rückgängig machen.`,
          )}
          confirmLabel={tr("Clear list", "Liste leeren")}
          cancelLabel={tr("Keep list", "Liste behalten")}
          onConfirm={handleConfirmClearAll}
          onClose={() => setClearAllOpen(null)}
        />
      )}

      {resetOpen && (
        <ConfirmDialog
          title={tr("Reset everything?", "Alles zurücksetzen?")}
          description={tr(
            "Pressing reset deletes everything on this device: all your store layouts with their stops and custom colours, every shopping list with all its items (ticked off or not), the stores you picked for this trip and every saved visiting order, and the unfinished note on the Items step. Your settings — language, theme and accessibility switches — stay as they are. This can’t be undone.",
            "Beim Zurücksetzen wird alles auf diesem Gerät gelöscht: alle deine Laden-Layouts mit ihren Stationen und eigenen Farben, jede Einkaufsliste mit allen Artikeln (abgehakt oder nicht), die für diesen Einkauf gewählten Läden samt gespeicherter Reihenfolge und der angefangene Text im Artikel-Schritt. Deine Einstellungen – Sprache, Design und Bedienhilfen – bleiben erhalten. Das lässt sich nicht rückgängig machen.",
          )}
          confirmLabel={tr("Yes, delete everything", "Ja, alles löschen")}
          cancelLabel={tr("Keep my data", "Meine Daten behalten")}
          onConfirm={handleConfirmReset}
          onClose={() => setResetOpen(false)}
        />
      )}

      {shareOpen && data && (
        <ShareSheet
          lists={shareLists}
          activeListId={currentList?.id ?? ""}
          onClose={() => setShareOpen(false)}
          onMessage={(message) => showToast(message)}
        />
      )}

      {settingsOpen && (
        <SettingsDialog
          theme={theme}
          prefs={prefs}
          onThemeChange={setTheme}
          onPrefChange={settingsValue.setPref}
          onExport={handleSettingsExport}
          onImportText={handleSettingsImportText}
          onImportFileError={handleSettingsImportError}
          onReset={handleSettingsReset}
          sync={syncView}
          onOpenSync={handleOpenSync}
          onClose={() => setSettingsOpen(false)}
        />
      )}

      {syncOpen && (
        <SyncDialog
          view={syncView}
          onConnect={handleSyncConnect}
          onSyncNow={handleSyncNow}
          onReconnect={handleSyncReconnect}
          onDisconnect={handleSyncDisconnect}
          onClose={() => setSyncOpen(false)}
        />
      )}

      {exportOpen && (
        <ExportDialog
          data={data}
          onExport={handleExportSelection}
          onClose={() => setExportOpen(false)}
        />
      )}

      {toast && <Toast key={toast.id} toast={toast} onDismiss={() => setToast(null)} />}
    </div>
    </SettingsContext.Provider>
    </I18nContext.Provider>
  );
}
