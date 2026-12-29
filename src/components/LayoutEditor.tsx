import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import {
  Check,
  CreditCard,
  GripVertical,
  MapPin,
  Palette,
  Plus,
  Trash2,
} from "lucide-react";
import {
  CUSTOM_COLOR_PALETTE,
  SECTION_META,
  SECTION_TYPES,
  computeDropIndex,
  displaySectionName,
  dragShiftForRow,
  isHexColor,
  optionalSectionTypes,
  readableInk,
  sectionColors,
  mostRecentlyUsedSection,
  sectionTypeLabel,
  type Item,
  type Section,
  type SectionType,
  type RowBand,
  type StoreType,
} from "../lib/groceries";
import { cardAppByPackage } from "../lib/cardApps";
import { useI18n } from "../lib/i18n";
import { useSettings } from "../lib/settings";
import { CardAppDialog } from "./CardAppDialog";
import { Dialog } from "./Dialogs";

interface LayoutEditorProps {
  storeType: StoreType;
  sections: Section[];
  items: Item[];
  /** Package name of the customer-card app opened when the list is finished, or null. */
  cardApp: string | null;
  onChangeCardApp: (packageName: string | null) => void;
  onRenameSection: (sectionId: string, name: string) => void;
  onChangeSectionType: (sectionId: string, type: SectionType) => void;
  /** Sets a custom chip colour (#RRGGBB), or null to go back to the category colour. */
  onChangeSectionColor: (sectionId: string, color: string | null) => void;
  onReorderSection: (from: number, to: number) => void;
  onAddSection: (name: string, type: SectionType) => void;
  onRequestDelete: (section: Section) => void;
}

interface DragState {
  from: number;
  startY: number;
  pointerY: number;
  target: number;
  /** Dragged row height + list gap: how far the other rows slide to open the gap. */
  travel: number;
}

export function LayoutEditor({
  storeType,
  sections,
  items,
  cardApp,
  onChangeCardApp,
  onRenameSection,
  onChangeSectionType,
  onChangeSectionColor,
  onReorderSection,
  onAddSection,
  onRequestDelete,
}: LayoutEditorProps) {
  const { lang, tr } = useI18n();
  const { prefs, theme } = useSettings();
  const colorblind = prefs.colorblind;
  // The stop whose colour palette is open (null = closed).
  const [colouringId, setColouringId] = useState<string | null>(null);
  const colourSection = colouringId
    ? sections.find((section) => section.id === colouringId) ?? null
    : null;
  // The customer-card app chooser, opened by ticking the box below the editor.
  const [choosingCardApp, setChoosingCardApp] = useState(false);
  const chosenCardApp = cardAppByPackage(cardApp);
  const [newName, setNewName] = useState("");
  const [newType, setNewType] = useState<SectionType>(() => mostRecentlyUsedSection(sections));
  const [drag, setDrag] = useState<DragState | null>(null);
  // True for the frames right after a drop, so the rows that slid aside jump
  // straight to their new places instead of animating back first.
  const [settling, setSettling] = useState(false);
  const newNameRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLOListElement>(null);
  const rowsRef = useRef<Array<HTMLLIElement | null>>([]);
  // Row positions measured once when the drag starts. Measuring live would
  // include the rows' own slide transforms (and the gap) and make the target
  // flicker; the list does not scroll while a grip is held.
  const bandsRef = useRef<Array<RowBand | null>>([]);
  const reorderRef = useRef(onReorderSection);

  useEffect(() => {
    reorderRef.current = onReorderSection;
  }, [onReorderSection]);

  useEffect(() => {
    if (!settling) return;
    let second = 0;
    const first = window.requestAnimationFrame(() => {
      second = window.requestAnimationFrame(() => setSettling(false));
    });
    return () => {
      window.cancelAnimationFrame(first);
      window.cancelAnimationFrame(second);
    };
  }, [settling]);

  // Extra stops this kind of store offers that aren't on the route yet
  // (toys, multimedia and promotions — never added by default).
  const optionalTypes = useMemo(
    () => optionalSectionTypes(storeType, sections),
    [storeType, sections],
  );

  const counts = useMemo(() => {
    const map = new Map<string, number>();
    for (const item of items) {
      if (item.sectionId) map.set(item.sectionId, (map.get(item.sectionId) ?? 0) + 1);
    }
    return map;
  }, [items]);

  // Touch and mouse reordering through the grip handle. Touch-friendly because
  // it uses pointer events instead of HTML5 drag-and-drop (which phones ignore).
  useEffect(() => {
    const from = drag?.from;
    if (from === undefined) return;
    const fromIndex: number = from;
    const rowCount = sections.length;

    function targetFor(clientY: number): number {
      const bands = bandsRef.current;
      if (bands.length !== rowCount) {
        return computeDropIndex(
          rowsRef.current.slice(0, rowCount).map((row) => (row ? row.getBoundingClientRect() : null)),
          fromIndex,
          clientY,
        );
      }
      return computeDropIndex(bands, fromIndex, clientY);
    }

    function handleMove(event: PointerEvent) {
      event.preventDefault();
      const target = targetFor(event.clientY);
      setDrag((previous) =>
        previous
          ? { ...previous, pointerY: event.clientY, target }
          : previous,
      );
    }

    function handleUp(event: PointerEvent) {
      const target = targetFor(event.clientY);
      // Skip the CSS transition on this commit: the DOM order changes to the
      // final order at the same moment the slide offsets are removed, so
      // animating them would make the rows jump first and slide back.
      if (target !== fromIndex) setSettling(true);
      setDrag(null);
      if (target !== fromIndex) reorderRef.current(fromIndex, target);
    }

    function handleCancel() {
      setDrag(null);
    }

    window.addEventListener("pointermove", handleMove, { passive: false });
    window.addEventListener("pointerup", handleUp);
    window.addEventListener("pointercancel", handleCancel);
    return () => {
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerup", handleUp);
      window.removeEventListener("pointercancel", handleCancel);
    };
  }, [drag?.from, sections.length]);

  function handleDragPointerDown(event: ReactPointerEvent<HTMLButtonElement>, index: number) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    event.preventDefault();
    const rect = rowsRef.current[index]?.getBoundingClientRect();
    if (!rect) return;
    const rowCount = sections.length;
    const list = listRef.current;
    const gap = list ? Number.parseFloat(window.getComputedStyle(list).rowGap) || 0 : 0;
    bandsRef.current = rowsRef.current
      .slice(0, rowCount)
      .map((row) => (row ? row.getBoundingClientRect() : null));
    setDrag({
      from: index,
      startY: event.clientY,
      pointerY: event.clientY,
      target: index,
      travel: rect.height + gap,
    });
  }

  function handleAdd(event: FormEvent) {
    event.preventDefault();
    onAddSection(newName, newType);
    setNewName("");
    setNewType(
      mostRecentlyUsedSection([
        ...sections,
        { id: `${newType}-just-added`, name: "", type: newType },
      ]),
    );
    newNameRef.current?.focus();
  }

  return (
    <section className="editor" aria-labelledby="editor-title">
      <div className="editor__head">
        <h2 id="editor-title">{tr("Your stops, in walking order", "Deine Stationen in Laufrichtung")}</h2>
        <p>
          {tr(
            "Hold the grip and drag a category up or down. Tap the name to rename it.",
            "Halte den Griff gedrückt und ziehe eine Station nach oben oder unten. Tippe auf den Namen, um ihn zu ändern.",
          )}
        </p>
      </div>

      {sections.length === 0 ? (
        <div className="editor-empty">
          <span className="editor-empty__icon" aria-hidden="true">
            <MapPin size={24} />
          </span>
          <h3>{tr("No stops yet", "Noch keine Stationen")}</h3>
          <p>{tr("Add the first section you walk past below.", "Füge unten die erste Station hinzu, an der du vorbeikommst.")}</p>
        </div>
      ) : (
        <ol
          ref={listRef}
          className={`layout-list${drag ? " is-dragging" : ""}${settling ? " is-settling" : ""}`}
        >
          {sections.map((section, index) => {
            const meta = SECTION_META[section.type];
            const Icon = meta.icon;
            const colors = sectionColors(section.type, colorblind, theme, section.color);
            const count = counts.get(section.id) ?? 0;
            // An empty name stays empty while typing; otherwise built-in stops
            // show their category name in the current language.
            const shownName = section.name === "" ? "" : displaySectionName(section, lang);
            const nameOrNumber = shownName || tr(`stop ${index + 1}`, `Station ${index + 1}`);
            const isDragging = drag?.from === index;
            const isTarget = drag !== null && drag.from !== index && drag.target === index;
            const dropClass = isDragging
              ? " layout-row--dragging"
              : isTarget
                ? " layout-row--target"
                : "";
            // Rows between the old place and the drop slot slide aside by one
            // slot, which opens the gap the dragged row will land in.
            const shift = drag && !isDragging
              ? dragShiftForRow(index, drag.from, drag.target, drag.travel)
              : 0;
            const rowStyle = isDragging
              ? { transform: `translateY(${drag.pointerY - drag.startY}px)` }
              : shift !== 0
                ? { transform: `translateY(${shift}px)` }
                : undefined;

            return (
              <li
                key={section.id}
                ref={(node) => {
                  rowsRef.current[index] = node;
                }}
                className={`layout-row${dropClass}`}
                style={rowStyle}
              >
                <button
                  type="button"
                  className="drag-grip"
                  onPointerDown={(event) => handleDragPointerDown(event, index)}
                  aria-label={tr(
                    `Drag ${nameOrNumber} to reorder`,
                    `${nameOrNumber} ziehen, um die Reihenfolge zu ändern`,
                  )}
                  title={tr("Hold and drag to reorder", "Gedrückt halten und ziehen, um die Reihenfolge zu ändern")}
                >
                  <GripVertical size={20} aria-hidden="true" />
                </button>

                <span className="layout-row__number" aria-hidden="true">
                  {index + 1}
                </span>
                <span
                  className="layout-row__badge"
                  style={{ backgroundColor: colors.color, color: colors.ink }}
                  aria-hidden="true"
                >
                  <Icon size={19} strokeWidth={2.2} />
                </span>

                <div className="layout-row__fields">
                  <label className="sr-only" htmlFor={`section-name-${section.id}`}>
                    {tr(`Name for stop ${index + 1}`, `Name für Station ${index + 1}`)}
                  </label>
                  <input
                    id={`section-name-${section.id}`}
                    className="layout-row__name"
                    type="text"
                    value={shownName}
                    onChange={(event) => onRenameSection(section.id, event.target.value)}
                    onBlur={(event) =>
                      onRenameSection(
                        section.id,
                        event.target.value.trim() || sectionTypeLabel(section.type, lang),
                      )
                    }
                    maxLength={40}
                    autoComplete="off"
                    draggable={false}
                  />
                  <div className="layout-row__meta">
                    <label className="sr-only" htmlFor={`section-type-${section.id}`}>
                      {tr(`Category for ${nameOrNumber}`, `Kategorie für ${nameOrNumber}`)}
                    </label>
                    <select
                      id={`section-type-${section.id}`}
                      className="layout-row__type"
                      value={section.type}
                      onChange={(event) =>
                        onChangeSectionType(section.id, event.target.value as SectionType)
                      }
                    >
                      {SECTION_TYPES.map((type) => (
                        <option key={type} value={type}>
                          {sectionTypeLabel(type, lang)}
                        </option>
                      ))}
                    </select>
                    <span className="layout-row__count">
                      {count === 0
                        ? tr("No items", "Keine Artikel")
                        : count === 1
                          ? tr("1 item", "1 Artikel")
                          : tr(`${count} items`, `${count} Artikel`)}
                    </span>
                  </div>
                </div>

                <div className="layout-row__actions">
                  <button
                    type="button"
                    className="icon-button layout-row__colour"
                    onClick={() => setColouringId(section.id)}
                    aria-label={tr(`Change colour for ${nameOrNumber}`, `Farbe für ${nameOrNumber} ändern`)}
                    title={tr("Change colour", "Farbe ändern")}
                  >
                    <span
                      className="layout-row__swatch"
                      style={{ backgroundColor: colors.color, color: colors.ink }}
                      aria-hidden="true"
                    >
                      <Palette size={13} strokeWidth={2.4} />
                    </span>
                  </button>
                  <button
                    type="button"
                    className="icon-button icon-button--danger"
                    onClick={() => onRequestDelete(section)}
                    aria-label={tr(`Remove ${nameOrNumber}`, `${nameOrNumber} entfernen`)}
                    title={tr("Remove section", "Station entfernen")}
                  >
                    <Trash2 size={17} aria-hidden="true" />
                  </button>
                </div>
              </li>
            );
          })}
        </ol>
      )}

      {optionalTypes.length > 0 && (
        <div className="optional-stops">
          <h3>{tr("Optional stops for this store type", "Optionale Stationen für diese Ladenart")}</h3>
          <p>
            {tr(
              "These are not part of the default layout. Tap one to add it to the end of your route.",
              "Diese gehören nicht zum Standardlayout. Tippe auf eine, um sie ans Ende deines Wegs zu setzen.",
            )}
          </p>
          <div className="optional-stops__chips">
            {optionalTypes.map((type) => {
              const Icon = SECTION_META[type].icon;
              const label = sectionTypeLabel(type, lang);
              return (
                <button
                  key={type}
                  type="button"
                  className="optional-stop"
                  onClick={() => onAddSection("", type)}
                  aria-label={tr(`Add ${label}`, `${label} hinzufügen`)}
                >
                  <Icon size={16} aria-hidden="true" />
                  <span>{label}</span>
                  <Plus size={15} aria-hidden="true" />
                </button>
              );
            })}
          </div>
        </div>
      )}

      <form className="add-stop" onSubmit={handleAdd}>
        <h3>{tr("Add a stop", "Station hinzufügen")}</h3>
        <div className="add-stop__fields">
          <div className="form-field add-stop__name">
            <label htmlFor="new-section-name">{tr("Section name", "Name der Station")}</label>
            <input
              ref={newNameRef}
              id="new-section-name"
              type="text"
              value={newName}
              onChange={(event) => setNewName(event.target.value)}
              placeholder={tr("e.g. Aisle 6, Freezer", "z. B. Gang 6, Tiefkühltruhe")}
              maxLength={40}
              autoComplete="off"
            />
          </div>
          <div className="form-field add-stop__type">
            <label htmlFor="new-section-type">{tr("Sorts what?", "Sortiert was?")}</label>
            <select
              id="new-section-type"
              value={newType}
              onChange={(event) => setNewType(event.target.value as SectionType)}
            >
              {SECTION_TYPES.map((type) => (
                <option key={type} value={type}>
                  {sectionTypeLabel(type, lang)}
                </option>
              ))}
            </select>
          </div>
          <button type="submit" className="button button--primary add-stop__submit">
            <Plus size={18} aria-hidden="true" />
            {tr("Add stop", "Station hinzufügen")}
          </button>
        </div>
        <p className="form-hint">
          {tr(
            "Leave the name blank to use the category name. Add the same category twice if your store has two of them.",
            "Lass den Namen leer, um den Kategorienamen zu verwenden. Füge dieselbe Kategorie zweimal hinzu, wenn dein Laden zwei davon hat.",
          )}
        </p>
      </form>

      <section className="card-app" aria-labelledby="card-app-title">
        <label className="card-app__toggle">
          <input
            type="checkbox"
            checked={cardApp !== null}
            onChange={(event) => {
              if (event.target.checked) {
                setChoosingCardApp(true);
              } else {
                setChoosingCardApp(false);
                onChangeCardApp(null);
              }
            }}
          />
          <span className="card-app__copy">
            <strong id="card-app-title">
              {tr(
                "Open a customer-card app when the list is finished",
                "Kundenkarten-App öffnen, wenn die Liste fertig ist",
              )}
            </strong>
            <small>
              {tr(
                "Once every item is ticked off, a button on the List step opens the app you choose — so your loyalty card is one tap away at the till.",
                "Sobald alle Artikel abgehakt sind, öffnet ein Button in Schritt 3 die App, die du wählst – deine Kundenkarte ist an der Kasse dann nur einen Tipp entfernt.",
              )}
            </small>
          </span>
        </label>
        {chosenCardApp && (
          <p className="card-app__chosen">
            <CreditCard size={17} aria-hidden="true" />
            <span className="card-app__chosen-name">
              {tr("Chosen app:", "Gewählte App:")} <strong>{chosenCardApp.name}</strong>
            </span>
            <button
              type="button"
              className="text-button"
              onClick={() => setChoosingCardApp(true)}
            >
              {tr("Change", "Ändern")}
            </button>
          </p>
        )}
      </section>

      {colourSection && (
        <Dialog
          title={tr(
            `Colour for ${displaySectionName(colourSection, lang) || tr("this stop", "diese Station")}`,
            `Farbe für ${displaySectionName(colourSection, lang) || "diese Station"}`,
          )}
          description={tr(
            "Pick a colour for this stop. Its items and chips use it straight away; the default goes back to the category colour.",
            "Wähle eine Farbe für diese Station. Ihre Artikel und Chips nutzen sie sofort; „Standard“ stellt die Kategoriefarbe wieder her.",
          )}
          size="sm"
          onClose={() => setColouringId(null)}
        >
          <div className="palette">
            <div
              className="palette__grid"
              role="radiogroup"
              aria-label={tr("Stop colour", "Stationsfarbe")}
            >
              {CUSTOM_COLOR_PALETTE.map((entry, index) => {
                const active = colourSection.color?.toUpperCase() === entry.hex;
                return (
                  <button
                    key={entry.hex}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    aria-label={lang === "de" ? entry.de : entry.en}
                    title={lang === "de" ? entry.de : entry.en}
                    className={`palette__swatch${active ? " is-active" : ""}`}
                    style={{ backgroundColor: entry.hex, color: readableInk(entry.hex) }}
                    onClick={() => onChangeSectionColor(colourSection.id, entry.hex)}
                    data-autofocus={index === 0 ? "" : undefined}
                  >
                    {active && <Check size={20} strokeWidth={3} aria-hidden="true" />}
                  </button>
                );
              })}
            </div>

            <div className="palette__custom">
              <label className="palette__custom-label" htmlFor="custom-stop-colour">
                {tr("Own colour", "Eigene Farbe")}
              </label>
              <input
                id="custom-stop-colour"
                type="color"
                className="palette__picker"
                value={
                  colourSection.color && isHexColor(colourSection.color)
                    ? colourSection.color.toLowerCase()
                    : "#2f7d5b"
                }
                onChange={(event) => onChangeSectionColor(colourSection.id, event.target.value.toUpperCase())}
              />
            </div>

            <div className="palette__preview" aria-hidden="true">
              <span
                className="palette__preview-chip"
                style={{
                  backgroundColor: sectionColors(
                    colourSection.type,
                    colorblind,
                    theme,
                    colourSection.color,
                  ).color,
                  color: sectionColors(colourSection.type, colorblind, theme, colourSection.color).ink,
                }}
              >
                {displaySectionName(colourSection, lang) || tr("This stop", "Diese Station")}
              </span>
            </div>

            <button
              type="button"
              className="button button--ghost button--wide"
              onClick={() => onChangeSectionColor(colourSection.id, null)}
              disabled={!colourSection.color}
            >
              {tr("Use default colour", "Standardfarbe verwenden")}
            </button>
            <button
              type="button"
              className="button button--soft button--wide"
              onClick={() => setColouringId(null)}
            >
              {tr("Done", "Fertig")}
            </button>
          </div>
        </Dialog>
      )}

      {choosingCardApp && (
        <CardAppDialog
          selected={cardApp}
          onSelect={(packageName) => {
            onChangeCardApp(packageName);
            setChoosingCardApp(false);
          }}
          onClose={() => setChoosingCardApp(false)}
        />
      )}
    </section>
  );
}
