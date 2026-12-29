import { Fragment, useMemo, useState } from "react";
import {
  Check,
  ChevronDown,
  ChevronUp,
  CreditCard,
  ListPlus,
  Pencil,
  Share2,
  ShoppingBasket,
  Trash2,
} from "lucide-react";
import { cardAppByPackage } from "../lib/cardApps";
import { CardAppPromptDialog } from "./CardAppDialog";
<<<<<<< HEAD
import { QuickAdd, type QuickAddItem } from "./QuickAdd";
=======
>>>>>>> 9a1d9eaf888fb1214b41f4b11b8f58f5818efa96
import {
  displaySectionName,
  formatQuantity,
  moveCheckedToBottom,
  orderedItems,
  sectionColors,
  type Item,
  type Section,
} from "../lib/groceries";
import { useI18n } from "../lib/i18n";
import { useSettings } from "../lib/settings";

/** One filled list shown as its own panel on the List step. */
export interface StepThreePanel {
  layoutId: string;
  listId: string;
  /** Store name, or "Store · List 2" for an extra list. */
  name: string;
  sections: Section[];
  items: Item[];
  /** Package name of the store's customer-card app, or null when none is chosen. */
  cardApp: string | null;
}

interface StepThreeProps {
  /** Name and stops of the active list, used only for the empty state. */
  emptyName: string;
  emptySections: Section[];
  /** Every filled list of the picked stores, stacked in visiting order. */
  panels: StepThreePanel[];
  /** Numbered position of each panel (1-based); shown when there are several. */
  stepNumbers: Record<string, number>;
  activeListKey: string;
  onActivate: (layoutId: string, listId: string) => void;
  onToggle: (layoutId: string, listId: string, itemId: string) => void;
  onEdit: (layoutId: string, listId: string, item: Item) => void;
  onClearChecked: (layoutId: string, listId: string) => void;
  onClearAll: (layoutId: string, listId: string) => void;
<<<<<<< HEAD
  /** Adds the items from the inline quick-add box to this list. */
  onQuickAdd: (layoutId: string, listId: string, items: QuickAddItem[]) => void;
  /** Finished list: opens the store's customer-card app. */
=======
  onAddMore: (layoutId: string, listId: string) => void;
  /** Finished list: opens the store's customer-card app (Android app only). */
>>>>>>> 9a1d9eaf888fb1214b41f4b11b8f58f5818efa96
  onOpenCardApp: (packageName: string) => void;
  /** Empty state: "Write my list" opens the Items step for the active store. */
  onWrite: () => void;
  onEditRoute: () => void;
  onShare: () => void;
}

const panelKey = (panel: { layoutId: string; listId: string }) => `${panel.layoutId}:${panel.listId}`;

interface WalkPanelProps {
  panel: StepThreePanel;
  stepNumber: number | null;
  multi: boolean;
  isActive: boolean;
  onActivate: (layoutId: string, listId: string) => void;
  onToggle: (layoutId: string, listId: string, itemId: string) => void;
  onEdit: (layoutId: string, listId: string, item: Item) => void;
  onClearChecked: (layoutId: string, listId: string) => void;
  onClearAll: (layoutId: string, listId: string) => void;
<<<<<<< HEAD
  onQuickAdd: (layoutId: string, listId: string, items: QuickAddItem[]) => void;
=======
  onAddMore: (layoutId: string, listId: string) => void;
>>>>>>> 9a1d9eaf888fb1214b41f4b11b8f58f5818efa96
  onOpenCardApp: (packageName: string) => void;
}

function WalkPanel({
  panel,
  stepNumber,
  multi,
  isActive,
  onActivate,
  onToggle,
  onEdit,
  onClearChecked,
  onClearAll,
<<<<<<< HEAD
  onQuickAdd,
=======
  onAddMore,
>>>>>>> 9a1d9eaf888fb1214b41f4b11b8f58f5818efa96
  onOpenCardApp,
}: WalkPanelProps) {
  const { lang, tr } = useI18n();
  const { prefs, theme } = useSettings();
  const { layoutId, listId, name, sections, items } = panel;
  const cardApp = cardAppByPackage(panel.cardApp);

  // `route` is the walking order (used for the colour key); `ordered` is what
  // the list shows — with the preference on, ticked-off items sink to the bottom.
  const route = useMemo(() => orderedItems(items, sections), [items, sections]);
  const ordered = useMemo(
    () => (prefs.moveChecked ? moveCheckedToBottom(route) : route),
    [route, prefs.moveChecked],
  );
  const pickedUp = route.filter((entry) => entry.item.checked).length;
  const total = route.length;
  const remaining = total - pickedUp;
  const allDone = total > 0 && remaining === 0;
  // With "Picked-up items at the bottom", a thin line separates the open items
  // from the ticked-off ones below.
  const firstChecked = ordered.findIndex((entry) => entry.item.checked);
  const showCheckedDivider = prefs.moveChecked && pickedUp > 0 && pickedUp < total && firstChecked > 0;

  // A finished list folds down to its progress line. Tapping that line (or
  // "Show list") opens it again; "Minimize" folds it back, and un-ticking an
  // item resets it so the list folds again the next time it is finished.
  const [showDone, setShowDone] = useState(false);
  const minimized = allDone && !showDone;
  // The inline "Add an item" box under the list. It stays on this step so the
  // keyboard opens right here instead of jumping back to the note pad.
  const [adding, setAdding] = useState(false);
  function handleToggleItem(itemId: string) {
    const target = items.find((candidate) => candidate.id === itemId);
    if (target?.checked) setShowDone(false);
    onToggle(layoutId, listId, itemId);
  }

  const countLabel = tr(
    `${pickedUp} of ${total} ${total === 1 ? "item" : "items"}`,
    `${pickedUp} von ${total} ${total === 1 ? "Artikel" : "Artikeln"}`,
  );

  // Shown only once the list is finished and the store has a card app chosen.
  const cardButton = cardApp ? (
    <button
      type="button"
      className="button button--primary walk-card-button"
      onClick={() => onOpenCardApp(cardApp.packageName)}
    >
      <CreditCard size={19} aria-hidden="true" />
      {tr(`Open ${cardApp.name}`, `${cardApp.name} öffnen`)}
    </button>
  ) : null;

  const colorKey = useMemo(() => {
    const seen = new Set<string>();
    const key: { key: string; label: string; color: string; ink: string }[] = [];
    for (const entry of route) {
      const id = entry.section?.id ?? "__unsorted__";
      if (seen.has(id)) continue;
      seen.add(id);
      const colors = sectionColors(entry.section?.type ?? null, prefs.colorblind, theme, entry.section?.color);
      key.push({
        key: id,
        label: entry.section ? displaySectionName(entry.section, lang) : tr("Unsorted", "Nicht zugeordnet"),
        color: colors.color,
        ink: colors.ink,
      });
    }
    return key;
  }, [route, lang, tr, prefs.colorblind, theme]);

  return (
    <section
      className={`walk-panel${isActive ? " is-active" : ""}${minimized ? " is-minimized" : ""}`}
      aria-label={name}
      onClickCapture={() => {
        if (!isActive) onActivate(layoutId, listId);
      }}
    >
      {minimized ? (
        <>
          <button
            type="button"
            className="walk-progress is-done is-minimized"
            aria-expanded={false}
            onClick={() => setShowDone(true)}
            title={tr("Show the finished list", "Fertige Liste anzeigen")}
          >
            <span className="walk-progress__top">
              <span className="walk-progress__title">
                <span className="walk-progress__name-row">
                  {multi && (
                    <span className="walk-progress__step" aria-hidden="true">
                      {stepNumber}
                    </span>
                  )}
                  <strong>{name}</strong>
                </span>
                <small>{countLabel}</small>
              </span>
              <span className="walk-progress__done">
                {tr("Finished", "Fertig")}
                <ChevronDown size={18} aria-hidden="true" />
              </span>
            </span>
            <span className="walk-progress__hint">
              {tr("All picked up · tap to show list", "Alles abgehakt · zum Anzeigen tippen")}
            </span>
          </button>
          {cardButton}
        </>
      ) : (
        <>
          <div
            className={`walk-progress${allDone ? " is-done" : ""}`}
            role="group"
            aria-label={tr("Shopping progress", "Einkaufsfortschritt")}
          >
            <div className="walk-progress__top">
              <span className="walk-progress__title">
                <span className="walk-progress__name-row">
                  {multi && (
                    <span className="walk-progress__step" aria-hidden="true">
                      {stepNumber}
                    </span>
                  )}
                  <strong>{name}</strong>
                </span>
                <small>{countLabel}</small>
                <small>
                  {allDone
                    ? tr("Clear it whenever you’re ready.", "Du kannst die Liste leeren, wenn du fertig bist.")
                    : remaining === 1
                      ? tr("1 to go", "Noch 1 Artikel")
                      : tr(`${remaining} to go`, `Noch ${remaining} Artikel`)}
                </small>
              </span>
              <span className="walk-progress__actions">
                {pickedUp > 0 && (
                  <button
                    type="button"
                    className="text-button"
                    onClick={() => onClearChecked(layoutId, listId)}
                  >
                    {tr("Clear picked up", "Abgehakte entfernen")}
                  </button>
                )}
                {allDone && (
                  <button
                    type="button"
                    className="text-button walk-progress__minimize"
                    onClick={() => setShowDone(false)}
                  >
                    <ChevronUp size={15} aria-hidden="true" />
                    {tr("Minimize", "Minimieren")}
                  </button>
                )}
              </span>
            </div>
            <div
              className="walk-progress__bar"
              role="progressbar"
              aria-label={tr("Items picked up", "Abgehakte Artikel")}
              aria-valuemin={0}
              aria-valuemax={total}
              aria-valuenow={pickedUp}
            >
              <span style={{ width: `${Math.round((pickedUp / total) * 100)}%` }} />
            </div>
          </div>

          {cardButton}

          <div
            className="color-key"
            aria-label={tr("Item colours match your stops", "Farben der Artikel entsprechen deinen Stationen")}
          >
            {colorKey.map((entry) => (
              <span key={entry.key} className="color-key__chip" style={{ background: entry.color, color: entry.ink }}>
                <i aria-hidden="true" />
                {entry.label}
              </span>
            ))}
          </div>

          <ol className="walk-list">
            {ordered.map((entry, index) => {
              const { item, section } = entry;
              const { color: background, ink } = sectionColors(
                section?.type ?? null,
                prefs.colorblind,
                theme,
                section?.color,
              );
              const stopName = section ? displaySectionName(section, lang) : tr("Unsorted", "Nicht zugeordnet");
              return (
                <Fragment key={item.id}>
                  {showCheckedDivider && index === firstChecked && (
                    <li className="walk-divider" aria-hidden="true" />
                  )}
                  <li
                    className={`walk-item${item.checked ? " is-checked" : ""}`}
                    style={{ backgroundColor: background, color: ink }}
                    // The whole row ticks the item off; the check button and the
                    // edit button keep their own click behaviour.
                    onClick={(event) => {
                      if ((event.target as HTMLElement).closest("button")) return;
                      handleToggleItem(item.id);
                    }}
                  >
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={item.checked}
                      className="walk-item__check"
                      onClick={() => handleToggleItem(item.id)}
                      aria-label={
                        item.checked
                          ? tr(`Mark ${item.name} as not picked up`, `${item.name} als nicht abgehakt markieren`)
                          : tr(`Mark ${item.name} as picked up`, `${item.name} als abgehakt markieren`)
                      }
                    >
                      <Check size={17} strokeWidth={3} aria-hidden="true" />
                    </button>
                    <span className="walk-item__text">
                      <span className="walk-item__name">
                        <span className="walk-item__qty">{formatQuantity(item.quantity)}</span>{" "}
                        {item.name}
                      </span>
                      <span className="walk-item__sub">{stopName}</span>
                    </span>
                    <button
                      type="button"
                      className="walk-item__edit"
                      onClick={() => onEdit(layoutId, listId, item)}
                      aria-label={
                        section
                          ? tr(`Edit ${item.name}`, `${item.name} bearbeiten`)
                          : tr(`Edit ${item.name} and choose a section`, `${item.name} bearbeiten und eine Station wählen`)
                      }
                    >
                      {section ? (
                        <Pencil size={17} aria-hidden="true" />
                      ) : (
                        <span>{tr("Pick stop", "Station wählen")}</span>
                      )}
                    </button>
                  </li>
                </Fragment>
              );
            })}
          </ol>

          {adding && (
            <QuickAdd
              sections={sections}
              onAdd={(parsed) => onQuickAdd(layoutId, listId, parsed)}
              onClose={() => setAdding(false)}
            />
          )}

          <div className="walk-links">
            {!adding && (
              <button
                type="button"
                className="button button--ghost"
                onClick={() => setAdding(true)}
              >
                <ListPlus size={18} aria-hidden="true" />
                {tr("Add more items", "Weitere Artikel hinzufügen")}
              </button>
            )}
            <button
              type="button"
              className="button button--ghost"
              onClick={() => onClearAll(layoutId, listId)}
            >
              <Trash2 size={17} aria-hidden="true" />
              {tr("Clear list", "Liste leeren")}
            </button>
          </div>
        </>
      )}
    </section>
  );
}

export function StepThree({
  emptyName,
  emptySections,
  panels,
  stepNumbers,
  activeListKey,
  onActivate,
  onToggle,
  onEdit,
  onClearChecked,
  onClearAll,
<<<<<<< HEAD
  onQuickAdd,
=======
  onAddMore,
>>>>>>> 9a1d9eaf888fb1214b41f4b11b8f58f5818efa96
  onOpenCardApp,
  onWrite,
  onEditRoute,
  onShare,
}: StepThreeProps) {
  const { tr } = useI18n();
  // Package name of the store's card app offered when the last open item of
  // its list is ticked off (null = no dialog open).
  const [cardPrompt, setCardPrompt] = useState<string | null>(null);

  function handleToggle(layoutId: string, listId: string, itemId: string) {
    const panel = panels.find((entry) => entry.layoutId === layoutId && entry.listId === listId);
    onToggle(layoutId, listId, itemId);
    if (!panel) return;
    const item = panel.items.find((entry) => entry.id === itemId);
    // Only ticking an open item can finish a list; unticking never does.
    if (!item || item.checked) return;
    if (panel.items.some((entry) => entry.id !== itemId && !entry.checked)) return;
    if (cardAppByPackage(panel.cardApp)) setCardPrompt(panel.cardApp);
  }

  if (panels.length === 0) {
    return (
      <div className="step-body step-body--with-bar">
        <header className="step-intro">
          <h1>{tr("Your list will land here", "Deine Liste erscheint hier")}</h1>
          <p>
            {tr(
              `${emptyName} · write down what you need and Aisled will sort it into one route-ready list.`,
              `${emptyName} · schreib auf, was du brauchst – Aisled sortiert es in eine fertige Route.`,
            )}
          </p>
        </header>

        <div className="walk-empty">
          <span className="walk-empty__art" aria-hidden="true">
            <ShoppingBasket size={38} strokeWidth={1.8} />
          </span>
          <h2>{tr("Nothing to sort yet", "Noch nichts zu sortieren")}</h2>
          <p>
            {emptySections.length === 0
              ? tr(
                  "Your store has no stops yet, so items will wait in Unsorted. You can still start writing your list.",
                  "Dein Laden hat noch keine Stationen, deshalb warten Artikel unter „Nicht zugeordnet“. Du kannst trotzdem schon deine Liste schreiben.",
                )
              : tr(
                  "Step 2 is where you jot things down naturally. They’ll come back here sorted by your route.",
                  "In Schritt 2 schreibst du alles ganz normal auf. Hier kommen die Artikel nach deiner Route sortiert zurück.",
                )}
          </p>
          <button type="button" className="button button--primary button--wide" onClick={onWrite}>
            <ListPlus size={18} aria-hidden="true" />
            {tr("Write my list", "Liste schreiben")}
          </button>
          {emptySections.length === 0 && (
            <button type="button" className="text-button" onClick={onEditRoute}>
              {tr("Set up layout", "Layout einrichten")}
            </button>
          )}
        </div>
      </div>
    );
  }

  const promptApp = cardAppByPackage(cardPrompt);

  return (
    <div className="step-body step-body--with-bar">
      <div className="walk-stack">
        {panels.map((panel) => (
          <WalkPanel
            key={panelKey(panel)}
            panel={panel}
            stepNumber={stepNumbers[panelKey(panel)] ?? null}
            multi={panels.length > 1}
            isActive={panelKey(panel) === activeListKey}
            onActivate={onActivate}
            onToggle={handleToggle}
            onEdit={onEdit}
            onClearChecked={onClearChecked}
            onClearAll={onClearAll}
<<<<<<< HEAD
            onQuickAdd={onQuickAdd}
=======
            onAddMore={onAddMore}
>>>>>>> 9a1d9eaf888fb1214b41f4b11b8f58f5818efa96
            onOpenCardApp={onOpenCardApp}
          />
        ))}
      </div>

      <div className="sticky-bar">
        <button type="button" className="button button--primary sticky-bar__next" onClick={onShare}>
          <Share2 size={18} aria-hidden="true" />
          {tr("Share list", "Liste teilen")}
        </button>
      </div>

      {promptApp && (
        <CardAppPromptDialog
          app={promptApp}
          onOpen={() => {
            setCardPrompt(null);
            onOpenCardApp(promptApp.packageName);
          }}
          onClose={() => setCardPrompt(null)}
        />
      )}
    </div>
  );
}
