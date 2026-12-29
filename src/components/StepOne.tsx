import { useEffect, useState } from "react";
import {
  ArrowRight,
  Check,
  CreditCard,
  HeartPulse,
  MapPin,
  Pencil,
  Plus,
  ShoppingBasket,
  Trash2,
} from "lucide-react";
import {
  DEFAULT_LAYOUT_NAME,
  STORE_TYPES,
  displaySectionName,
  sectionColors,
  storeTypeLabel,
  type AppData,
  type Item,
  type Lang,
  type SavedLayout,
  type Section,
  type SectionType,
  type StoreType,
} from "../lib/groceries";
import { useI18n, type I18n } from "../lib/i18n";
import { useSettings } from "../lib/settings";
import { CardAppLauncherDialog } from "./CardAppDialog";
import { Dialog } from "./Dialogs";
import { LayoutEditor } from "./LayoutEditor";

interface StepOneProps {
  data: AppData | null;
  /** Layout ids picked for this trip (multiple choice); always at least one. */
  selectedIds: string[];
  /** Toggles a store on or off; turning the last one off is ignored. */
  onToggleStore: (layoutId: string) => void;
  /** Makes a layout the active/edited store and returns it (new layout id on create). */
  onCreateLayout: (storeType: StoreType) => string;
  onSelectLayout: (layoutId: string) => void;
  onLayoutNameChange: (name: string) => void;
  onChangeCardApp: (packageName: string | null) => void;
  /** Opens a customer-card app from the launcher on the start page (Android). */
  onOpenCardApp: (packageName: string) => void;
  onRenameSection: (sectionId: string, name: string) => void;
  onChangeSectionType: (sectionId: string, type: SectionType) => void;
  onChangeSectionColor: (sectionId: string, color: string | null) => void;
  onReorderSection: (from: number, to: number) => void;
  onAddSection: (name: string, type: SectionType) => void;
  onRequestDelete: (section: Section) => void;
  onReset: () => void;
  onContinue: () => void;
}

function stopsLabel(count: number, tr: I18n["tr"]): string {
  return count === 1 ? tr("1 stop", "1 Station") : tr(`${count} stops`, `${count} Stationen`);
}

function listLabel(count: number, tr: I18n["tr"]): string {
  if (count === 0) return tr("no items on the list", "keine Artikel auf der Liste");
  if (count === 1) return tr("1 item on the list", "1 Artikel auf der Liste");
  return tr(`${count} items on the list`, `${count} Artikel auf der Liste`);
}

/** "Drogeriemarkt · 21 Stationen · 3 Artikel auf der Liste" */
function layoutMeta(layout: SavedLayout, lang: Lang, tr: I18n["tr"]): string {
  const items = layout.lists.reduce((total, list) => total + list.items.length, 0);
  const filled = layout.lists.filter((list) => list.items.length > 0).length;
  return [
    storeTypeLabel(layout.storeType, lang),
    stopsLabel(layout.sections.length, tr),
    filled > 1
      ? tr(`${filled} lists · ${items} items`, `${filled} Listen · ${items} Artikel`)
      : listLabel(items, tr),
  ].join(" · ");
}

function storeChoiceCopy(storeType: StoreType, tr: I18n["tr"]): string {
  return storeType === "drugstore"
    ? tr(
        "Stops from make-up to travel accessories. Toys and multimedia can be added in the editor.",
        "Stationen von Make-up bis Reisebedarf. Spielwaren und Multimedia kannst du im Editor ergänzen.",
      )
    : tr(
        "Stops from produce to pet food. Toys, multimedia and promotions can be added in the editor.",
        "Stationen von Obst & Gemüse bis Tierbedarf. Spielwaren, Multimedia und Aktionsware kannst du im Editor ergänzen.",
      );
}

function LayoutPreview({ sections }: { sections: Section[] }) {
  const { lang, tr } = useI18n();
  const { prefs, theme } = useSettings();
  const colorblind = prefs.colorblind;

  if (sections.length === 0) {
    return (
      <div className="route-preview route-preview--empty">
        {tr(
          "No stops yet. Add some below and they’ll appear on your walk.",
          "Noch keine Stationen. Füge unten welche hinzu – dann erscheinen sie auf deinem Weg.",
        )}
      </div>
    );
  }

  return (
    <div className="route-preview" aria-label={tr("Route preview", "Routenvorschau")}>
      <p className="route-preview__label">{tr("Your walk, in order", "Dein Weg, in der richtigen Reihenfolge")}</p>
      <ol className="route-preview__track">
        {sections.map((section, index) => {
          const colors = sectionColors(section.type, colorblind, theme, section.color);
          return (
            <li
              key={section.id}
              className="route-preview__chip"
              style={{ backgroundColor: colors.color, color: colors.ink }}
            >
              <span className="route-preview__num">{index + 1}</span>
              {displaySectionName(section, lang)}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

interface EditorViewProps {
  layout: SavedLayout;
  items: Item[];
  autoFocusName: boolean;
  onNameChange: (name: string) => void;
  onChangeCardApp: (packageName: string | null) => void;
  onRenameSection: (sectionId: string, name: string) => void;
  onChangeSectionType: (sectionId: string, type: SectionType) => void;
  onChangeSectionColor: (sectionId: string, color: string | null) => void;
  onReorderSection: (from: number, to: number) => void;
  onAddSection: (name: string, type: SectionType) => void;
  onRequestDelete: (section: Section) => void;
  onReset: () => void;
  onDone: () => void;
}

function EditorView({
  layout,
  items,
  autoFocusName,
  onNameChange,
  onChangeCardApp,
  onRenameSection,
  onChangeSectionType,
  onChangeSectionColor,
  onReorderSection,
  onAddSection,
  onRequestDelete,
  onReset,
  onDone,
}: EditorViewProps) {
  const { lang, tr } = useI18n();

  return (
    <div className="step-body step-body--with-bar">
      <header className="step-intro">
        <h1>{tr("Edit layout & name", "Layout und Namen bearbeiten")}</h1>
        <p>
          {tr(
            "Give the layout a name, then hold a grip on the left of a stop and drag it into place. Tap the paint button to pick a colour for a stop. Tap Done when it looks right.",
            "Gib dem Layout einen Namen und ziehe dann eine Station am Griff links an ihren Platz. Tippe auf die Farb-Schaltfläche, um eine Farbe für eine Station zu wählen. Wenn alles stimmt, tippe auf „Layout fertig bearbeiten“.",
          )}
        </p>
      </header>

      <p className="store-kind">
        {storeTypeLabel(layout.storeType, lang)} · {stopsLabel(layout.sections.length, tr)}
      </p>

      <label className="form-field store-name-field">
        <span className="form-field__label">{tr("Store or layout name", "Name des Ladens oder Layouts")}</span>
        <span className="store-field">
          <input
            type="text"
            value={layout.name}
            onChange={(event) => onNameChange(event.target.value)}
            onBlur={(event) =>
              onNameChange(
                event.target.value.trim() || tr(DEFAULT_LAYOUT_NAME, "Neues Layout"),
              )
            }
            placeholder={tr("e.g. Market Street Co-op", "z. B. Edeka am Markt")}
            maxLength={40}
            autoComplete="organization"
            autoFocus={autoFocusName}
          />
        </span>
      </label>

      <LayoutPreview sections={layout.sections} />

      <LayoutEditor
        storeType={layout.storeType}
        sections={layout.sections}
        items={items}
        cardApp={layout.cardApp}
        onChangeCardApp={onChangeCardApp}
        onRenameSection={onRenameSection}
        onChangeSectionType={onChangeSectionType}
        onChangeSectionColor={onChangeSectionColor}
        onReorderSection={onReorderSection}
        onAddSection={onAddSection}
        onRequestDelete={onRequestDelete}
      />

      <div className="step-footnote">
        <p>
          <MapPin size={15} aria-hidden="true" />
          {tr(
            "The order above is the order your shopping list follows. Changes save as you go.",
            "Die Reihenfolge oben ist die Reihenfolge deiner Einkaufsliste. Änderungen werden sofort gespeichert.",
          )}
        </p>
        <button type="button" className="text-button text-button--danger" onClick={onReset}>
          <Trash2 size={15} aria-hidden="true" />
          {tr("Start over", "Neu beginnen")}
        </button>
      </div>

      <div className="sticky-bar">
        <button
          type="button"
          className="button button--primary sticky-bar__next"
          onClick={onDone}
        >
          {tr("Done editing layout", "Layout fertig bearbeiten")}
          <ArrowRight size={19} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

/**
 * Button on the start page that opens a chooser listing every installed
 * customer-card app, so a card app can be launched without starting a list.
 */
function CardAppLauncher({ onOpenCardApp }: { onOpenCardApp: (packageName: string) => void }) {
  const { tr } = useI18n();
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        className="button button--ghost button--wide card-app-launcher"
        onClick={() => setOpen(true)}
      >
        <CreditCard size={18} aria-hidden="true" />
        {tr("Open a customer-card app", "Kundenkarten-App öffnen")}
      </button>
      {open && (
        <CardAppLauncherDialog
          onOpen={(packageName) => {
            setOpen(false);
            onOpenCardApp(packageName);
          }}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  );
}

export function StepOne({
  data,
  selectedIds,
  onToggleStore,
  onCreateLayout,
  onSelectLayout,
  onLayoutNameChange,
  onChangeCardApp,
  onOpenCardApp,
  onRenameSection,
  onChangeSectionType,
  onChangeSectionColor,
  onReorderSection,
  onAddSection,
  onRequestDelete,
  onReset,
  onContinue,
}: StepOneProps) {
  const { lang, tr } = useI18n();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [justCreated, setJustCreated] = useState(false);
  const [choosingStore, setChoosingStore] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [editingId]);

  // The editor always works on the active layout. Creating one makes it active
  // first and returns its id; editing makes the tapped layout active first.
  function handleCreate(storeType: StoreType) {
    const id = onCreateLayout(storeType);
    setChoosingStore(false);
    setJustCreated(true);
    setEditingId(id);
  }

  function handleEdit(layoutId: string) {
    onSelectLayout(layoutId);
    setJustCreated(false);
    setEditingId(layoutId);
  }

  function handleDone() {
    setEditingId(null);
    setJustCreated(false);
  }

  // First run: nothing to choose yet, so pick the kind of store for the first layout.
  if (!data || data.layouts.length === 0) {
    return (
      <div className="step-body">
        <header className="step-intro">
          <h1>{tr("Your Store", "Dein Laden")}</h1>
          <p>
            {tr(
              "Choose the kind of store you shop at. The layout starts with its usual stops — rename it and drag them to match your shop, and add more layouts for other stores whenever you like.",
              "Wähle die Art deines Ladens. Das Layout startet mit den üblichen Stationen – benenne sie um und ziehe sie passend zu deinem Laden an ihren Platz. Weitere Layouts für andere Läden kannst du jederzeit hinzufügen.",
            )}
          </p>
        </header>

        <div className="store-choices">
          {STORE_TYPES.map((storeType) => (
            <button
              key={storeType}
              type="button"
              className="layout-add store-choice"
              onClick={() => handleCreate(storeType)}
            >
              <span className="layout-add__icon" aria-hidden="true">
                {storeType === "drugstore" ? <HeartPulse size={24} /> : <ShoppingBasket size={24} />}
              </span>
              <span className="layout-add__copy">
                <strong>{storeTypeLabel(storeType, lang)}</strong>
                <small>{storeChoiceCopy(storeType, tr)}</small>
              </span>
            </button>
          ))}
        </div>

        <CardAppLauncher onOpenCardApp={onOpenCardApp} />

        <p className="privacy-note">
          {tr(
            "Saved privately in this browser. No account needed.",
            "Privat in diesem Browser gespeichert. Kein Konto nötig.",
          )}
        </p>
      </div>
    );
  }

  const editingLayout = editingId
    ? data.layouts.find((layout) => layout.id === editingId) ?? null
    : null;

  if (editingLayout) {
    return (
      <EditorView
        key={editingLayout.id}
        layout={editingLayout}
        items={editingLayout.lists.flatMap((list) => list.items)}
        autoFocusName={justCreated}
        onNameChange={onLayoutNameChange}
        onChangeCardApp={onChangeCardApp}
        onRenameSection={onRenameSection}
        onChangeSectionType={onChangeSectionType}
        onChangeSectionColor={onChangeSectionColor}
        onReorderSection={onReorderSection}
        onAddSection={onAddSection}
        onRequestDelete={onRequestDelete}
        onReset={onReset}
        onDone={handleDone}
      />
    );
  }

  return (
    <div className="step-body step-body--with-bar">
      <header className="step-intro">
        <h1>{tr("Your Store", "Dein Laden")}</h1>
        <p>
          {tr(
            "Pick the stores you’re shopping at today — one or more. Your lists follow each store’s walking order, and every picked store gets its own list on the List step.",
            "Wähle die Läden, in denen du heute einkaufst – einen oder mehrere. Deine Listen folgen der Laufrichtung jedes Ladens, und jeder gewählte Laden bekommt in Schritt 3 seine eigene Liste.",
          )}
        </p>
      </header>

      <section className="store-pick-list" aria-label={tr("Stores for this trip", "Läden für diesen Einkauf")}>
        <p className="store-pick-list__label" id="store-pick-label">
          {tr("Tick every store you’ll visit", "Hake jeden Laden ab, den du besuchst")}
        </p>
        {selectedIds.length === 0 && (
          <p className="store-pick-list__hint" role="status">
            {tr(
              "Nothing is ticked, so Items and List are blocked. Tick a store to continue.",
              "Nichts ist abgehakt, deshalb sind Artikel und Liste gesperrt. Hake einen Laden ab, um weiterzumachen.",
            )}
          </p>
        )}
        <ul className="store-picks" aria-labelledby="store-pick-label">
          {data.layouts.map((layout) => {
            const selected = selectedIds.includes(layout.id);
            const meta = layoutMeta(layout, lang, tr);
            return (
              <li key={layout.id} className={`store-pick${selected ? " is-selected" : ""}`}>
                <button
                  type="button"
                  className="store-pick__toggle"
                  aria-pressed={selected}
                  onClick={() => onToggleStore(layout.id)}
                  aria-label={tr(
                    `${selected ? "Remove" : "Pick"} ${layout.name}, ${meta}`,
                    `${layout.name} ${selected ? "abwählen" : "auswählen"}, ${meta}`,
                  )}
                >
                  <span className="store-pick__check" aria-hidden="true">
                    {selected && <Check size={16} strokeWidth={3.2} />}
                  </span>
                  <span className="store-pick__copy">
                    <strong>{layout.name}</strong>
                    <small>{meta}</small>
                  </span>
                </button>
                <button
                  type="button"
                  className="icon-button store-pick__edit"
                  onClick={() => handleEdit(layout.id)}
                  aria-label={tr(
                    `Edit layout and name: ${layout.name}`,
                    `Layout und Namen bearbeiten: ${layout.name}`,
                  )}
                  title={tr("Edit layout and name", "Layout und Namen bearbeiten")}
                >
                  <Pencil size={18} aria-hidden="true" />
                </button>
              </li>
            );
          })}
        </ul>
        <button
          type="button"
          className="button button--ghost button--wide store-pick-add"
          onClick={() => setChoosingStore(true)}
        >
          <Plus size={18} aria-hidden="true" />
          {tr("Add a store", "Laden hinzufügen")}
        </button>
      </section>

      <CardAppLauncher onOpenCardApp={onOpenCardApp} />

      {choosingStore && (
        <Dialog
          title={tr("Add a store", "Laden hinzufügen")}
          description={tr(
            "Which kind of store is the new layout for? Every layout keeps its own shopping list.",
            "Für welche Art von Laden ist das neue Layout? Jedes Layout hat seine eigene Einkaufsliste.",
          )}
          size="sm"
          onClose={() => setChoosingStore(false)}
        >
          <div className="dialog__actions dialog__actions--stack">
            {STORE_TYPES.map((storeType, index) => (
              <button
                key={storeType}
                type="button"
                className="button button--primary button--wide"
                onClick={() => handleCreate(storeType)}
                data-autofocus={index === 0 ? "" : undefined}
              >
                {storeTypeLabel(storeType, lang)}
              </button>
            ))}
            <button
              type="button"
              className="button button--ghost button--wide"
              onClick={() => setChoosingStore(false)}
            >
              {tr("Cancel", "Abbrechen")}
            </button>
          </div>
        </Dialog>
      )}

      <div className="sticky-bar">
        <button
          type="button"
          className="button button--primary sticky-bar__next"
          onClick={onContinue}
          disabled={selectedIds.length === 0}
        >
          {tr("Next step", "Nächster Schritt")}
          <ArrowRight size={19} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
