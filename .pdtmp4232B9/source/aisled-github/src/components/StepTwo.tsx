import { useMemo, useState, type FormEvent } from "react";
import { AlertCircle, ArrowRight, ListPlus, Sparkles } from "lucide-react";
import {
  sectionColors,
  displaySectionName,
  formatQuantity,
  matchItemToSection,
  parseListInput,
  type Section,
} from "../lib/groceries";
import { useI18n } from "../lib/i18n";
import { useSettings } from "../lib/settings";

export interface ParsedItem {
  name: string;
  quantity: string;
  sectionId: string | null;
}

interface StepTwoProps {
  sections: Section[];
  existingCount: number;
  /** The list these items will be added to, e.g. "Edeka" or "Edeka · List 2". */
  targetName: string;
  /** Picked stores in visiting order; a switcher shows when there is more than one. */
  stores: { id: string; name: string }[];
  activeLayoutId: string;
  onSelectStore: (layoutId: string) => void;
  /** Note text, owned by App so it survives leaving the step. */
  draft: string;
  /** Stops picked per preview line (`${lineIndex}-${itemName}` → section id). */
  assigned: Record<string, string>;
  onDraftChange: (text: string) => void;
  onAssignedChange: (assigned: Record<string, string>) => void;
  onOpenLayout: () => void;
  /** "Create list": the typed items become the shown list and open the List step. */
  onSubmit: (parsed: ParsedItem[]) => void;
  /** "Add list": the typed items become an extra list of this store; stays on this step. */
  onAddList: (parsed: ParsedItem[]) => void;
}

/** Why the note can’t become a list yet; shown in the current language. */
type NoteError =
  | { kind: "empty" }
  | { kind: "noStops" }
  | { kind: "choose"; unknown: number; ambiguous: number };

/** A stop the shopper can pick for an item, with its 1-based place on the walk. */
interface Candidate {
  section: Section;
  position: number;
}

export function StepTwo({
  sections,
  existingCount,
  targetName,
  stores,
  activeLayoutId,
  onSelectStore,
  draft,
  assigned,
  onDraftChange: setDraft,
  onAssignedChange: setAssigned,
  onOpenLayout,
  onSubmit,
  onAddList,
}: StepTwoProps) {
  const { lang, tr } = useI18n();
  const { prefs } = useSettings();
  const colorblind = prefs.colorblind;
  const [error, setError] = useState<NoteError | null>(null);

  const parsed = useMemo(() => parseListInput(draft), [draft]);

  const preview = useMemo(
    () =>
      parsed.map((entry, index) => {
        const key = `${index}-${entry.name}`;
        const chosenId = assigned[key];
        const chosen = chosenId ? sections.find((section) => section.id === chosenId) ?? null : null;
        const match = matchItemToSection(entry.name, sections);
        const automatic =
          match.status === "unique" && match.sectionId
            ? sections.find((candidate) => candidate.id === match.sectionId) ?? null
            : null;
        // When the category has several stops, list them all so the shopper can
        // say which one the item is meant for; the item waits until they do.
        const candidates: Candidate[] =
          match.status === "ambiguous"
            ? sections.flatMap((section, position) =>
                match.candidateIds.includes(section.id) ? [{ section, position }] : [],
              )
            : [];
        return {
          key,
          ...entry,
          section: chosen ?? automatic,
          /** No match yet and several stops of the category exist. */
          ambiguous: !chosen && match.status === "ambiguous",
          candidates,
        };
      }),
    [parsed, sections, assigned],
  );

  const unresolved = preview.filter((entry) => !entry.section);
  const unknownCount = unresolved.filter((entry) => !entry.ambiguous).length;
  const ambiguousCount = unresolved.length - unknownCount;

  function chooseMessage(unknown: number, ambiguous: number): string {
    if (unknown > 0 && ambiguous > 0) {
      const total = unknown + ambiguous;
      return tr(
        `Choose a stop for all ${total} open items before creating your list.`,
        `Wähle für alle ${total} offenen Artikel eine Station, bevor du deine Liste erstellst.`,
      );
    }
    if (ambiguous > 0) {
      return tr(
        ambiguous === 1
          ? "Pick the right stop for the item that fits more than one before creating your list."
          : `Pick the right stop for the ${ambiguous} items that fit more than one before creating your list.`,
        ambiguous === 1
          ? "Wähle die passende Station für den Artikel, der zu mehreren passt, bevor du deine Liste erstellst."
          : `Wähle die passende Station für die ${ambiguous} Artikel, die zu mehreren passen, bevor du deine Liste erstellst.`,
      );
    }
    return tr(
      `Choose a stop for ${unknown === 1 ? "the unknown item" : `the ${unknown} unknown items`} before creating your list.`,
      `Wähle eine Station für ${unknown === 1 ? "den unbekannten Artikel" : `die ${unknown} unbekannten Artikel`}, bevor du deine Liste erstellst.`,
    );
  }

  const errorMessage = error
    ? error.kind === "empty"
      ? tr(
          "Add at least one item, one per line, before creating your list.",
          "Füge mindestens einen Artikel hinzu – einen pro Zeile –, bevor du deine Liste erstellst.",
        )
      : error.kind === "noStops"
        ? tr(
            "Your store has no stops yet. Edit the layout to add stops, then choose one for each unknown item.",
            "Dein Laden hat noch keine Stationen. Bearbeite das Layout und füge Stationen hinzu; wähle dann für jeden unbekannten Artikel eine aus.",
          )
        : chooseMessage(error.unknown, error.ambiguous)
    : "";

  // Headline of the highlighted card: what still needs an answer.
  const bannerHeading = [
    unknownCount > 0
      ? unknownCount === 1
        ? tr("1 item needs a stop", "1 Artikel braucht eine Station")
        : tr(`${unknownCount} items need a stop`, `${unknownCount} Artikel brauchen eine Station`)
      : null,
    ambiguousCount > 0
      ? ambiguousCount === 1
        ? tr("1 item fits more than one stop", "1 Artikel passt zu mehreren Stationen")
        : tr(
            `${ambiguousCount} items fit more than one stop`,
            `${ambiguousCount} Artikel passen zu mehreren Stationen`,
          )
      : null,
  ]
    .filter(Boolean)
    .join(" · ");

  const bannerBody =
    unknownCount > 0
      ? sections.length === 0
        ? tr(
            "Your store has no stops yet. Edit the layout to add stops first.",
            "Dein Laden hat noch keine Stationen. Bearbeite das Layout und füge zuerst Stationen hinzu.",
          )
        : tr(
            "Pick where each one belongs and it will slot into your walking order.",
            "Wähle, wohin jeder gehört – dann reiht er sich in deine Laufrichtung ein.",
          )
      : tr(
          "Your layout has more than one stop of the same category. Pick the one you mean for each item.",
          "Dein Layout hat mehrere Stationen derselben Kategorie. Wähle für jeden Artikel die passende aus.",
        );

  function handleAssign(key: string, sectionId: string) {
    setAssigned({ ...assigned, [key]: sectionId });
    setError(null);
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (parsed.length === 0) {
      setError({ kind: "empty" });
      return;
    }
    if (unresolved.length > 0) {
      setError(
        sections.length === 0 && unknownCount > 0
          ? { kind: "noStops" }
          : { kind: "choose", unknown: unknownCount, ambiguous: ambiguousCount },
      );
      return;
    }
    onSubmit(
      preview.map((entry) => ({
        name: entry.name,
        quantity: entry.quantity,
        sectionId: entry.section?.id ?? null,
      })),
    );
  }

  return (
    <div className="step-body step-body--with-bar">
      <section className="items-target" aria-label={tr("List being added to", "Liste, zu der hinzugefügt wird")}>
        <span className="items-target__label">{tr("You’re adding to", "Du fügst hinzu zu")}</span>
        <strong className="items-target__name">{targetName}</strong>
        {stores.length > 1 && (
          <div
            className="items-target__stores"
            role="group"
            aria-label={tr("Switch store", "Laden wechseln")}
          >
            {stores.map((store) => {
              const active = store.id === activeLayoutId;
              return (
                <button
                  key={store.id}
                  type="button"
                  className={`items-target__store${active ? " is-active" : ""}`}
                  aria-pressed={active}
                  onClick={() => {
                    if (!active) onSelectStore(store.id);
                  }}
                >
                  {store.name}
                </button>
              );
            })}
          </div>
        )}
      </section>

      <header className="step-intro">
        <h1>{tr("What do you need?", "Was brauchst du?")}</h1>
        <p>
          {tr(
            "Write it just like you’d text it. Put one item on each line, with a quantity first if you want one.",
            "Schreib es einfach so hin, wie du es tippen würdest. Ein Artikel pro Zeile, die Menge darf davorstehen.",
          )}
        </p>
      </header>

      {existingCount > 0 && (
        <p className="existing-note">
          <ListPlus size={16} aria-hidden="true" />
          {tr(
            `${existingCount} ${existingCount === 1 ? "item is" : "items are"} already on your list. Anything you add here joins them.`,
            existingCount === 1
              ? "Auf deiner Liste steht schon 1 Artikel. Was du hier hinzufügst, kommt dazu."
              : `Auf deiner Liste stehen schon ${existingCount} Artikel. Was du hier hinzufügst, kommt dazu.`,
          )}
        </p>
      )}

      <form className="note-form" onSubmit={handleSubmit}>
        <div className="note-pad">
          <label className="sr-only" htmlFor="items-note">
            {tr("Write your items, one per line", "Schreibe deine Artikel auf, einen pro Zeile")}
          </label>
          <textarea
            id="items-note"
            className="note-pad__input"
            value={draft}
            onChange={(event) => {
              setDraft(event.target.value);
              if (error) setError(null);
            }}
            placeholder={"500 g Quark\n6 bananas\n2 Bratwurst\nKatzenfutter"}
            rows={7}
            maxLength={2000}
            autoComplete="off"
            autoCapitalize="sentences"
            spellCheck
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? "items-note-error" : "items-note-hint"}
          />
          <div className="note-pad__foot">
            <span id="items-note-hint">
              {parsed.length > 0
                ? parsed.length === 1
                  ? tr("1 item read", "1 Artikel erkannt")
                  : tr(`${parsed.length} items read`, `${parsed.length} Artikel erkannt`)
                : tr("One item per line", "Ein Artikel pro Zeile")}
            </span>
            {draft.length > 0 && (
              <button
                type="button"
                className="text-button"
                onClick={() => {
                  setDraft("");
                  setAssigned({});
                  setError(null);
                }}
              >
                {tr("Clear text", "Text leeren")}
              </button>
            )}
          </div>
        </div>

        {error && (
          <p className="form-error" id="items-note-error" role="alert">
            {errorMessage}
          </p>
        )}

        {preview.length > 0 && (
          <section className="parse-preview" aria-labelledby="preview-title" aria-live="polite">
            <div className="parse-preview__head">
              <h2 id="preview-title">
                <Sparkles size={16} aria-hidden="true" />
                {tr("Here’s how Aisled reads it", "So liest Aisled das")}
              </h2>
              <span>
                {preview.length === 1
                  ? tr("1 item", "1 Artikel")
                  : tr(`${preview.length} items`, `${preview.length} Artikel`)}
              </span>
            </div>

            {unresolved.length > 0 && (
              <div className="conflict-banner" role="status">
                <AlertCircle size={18} aria-hidden="true" />
                <span>
                  <strong>{bannerHeading}</strong>
                  {bannerBody}
                </span>
              </div>
            )}

            <ul className="parse-list">
              {preview.map((entry) => {
                const colors = entry.section
                  ? sectionColors(entry.section.type, colorblind, false, entry.section.color)
                  : null;
                if (!entry.section) {
                  // Two reasons to ask: the item fits several stops of the same
                  // category, or it is unknown and needs any stop picked.
                  const picker = entry.ambiguous ? (
                    <label className="conflict-picker">
                      <span className="sr-only">
                        {tr(`Which stop for ${entry.name}`, `Welche Station für ${entry.name}`)}
                      </span>
                      <select
                        className="parse-row__select"
                        value=""
                        onChange={(event) => handleAssign(entry.key, event.target.value)}
                      >
                        <option value="">{tr("Which one?…", "Welche davon?…")}</option>
                        {entry.candidates.map(({ section, position }) => (
                          <option key={section.id} value={section.id}>
                            {position + 1}. {displaySectionName(section, lang)}
                          </option>
                        ))}
                      </select>
                    </label>
                  ) : sections.length > 0 ? (
                    <label className="conflict-picker">
                      <span className="sr-only">
                        {tr(`Stop for ${entry.name}`, `Station für ${entry.name}`)}
                      </span>
                      <select
                        className="parse-row__select"
                        value=""
                        onChange={(event) => handleAssign(entry.key, event.target.value)}
                      >
                        <option value="">{tr("Choose a stop…", "Station wählen…")}</option>
                        {sections.map((section, position) => (
                          <option key={section.id} value={section.id}>
                            {position + 1}. {displaySectionName(section, lang)}
                          </option>
                        ))}
                      </select>
                    </label>
                  ) : (
                    <span className="parse-row__section conflict-badge">
                      {tr("No stops yet", "Noch keine Stationen")}
                    </span>
                  );
                  return (
                    <li key={entry.key} className="parse-row parse-row--conflict">
                      <span className="parse-row__qty">{formatQuantity(entry.quantity)}</span>
                      <span className="parse-row__name">{entry.name}</span>
                      {picker}
                    </li>
                  );
                }
                return (
                  <li key={entry.key} className="parse-row">
                    <span className="parse-row__qty">{formatQuantity(entry.quantity)}</span>
                    <span className="parse-row__name">{entry.name}</span>
                    <span
                      className="parse-row__section"
                      style={{ backgroundColor: colors!.color, color: colors!.ink }}
                    >
                      {displaySectionName(entry.section, lang)}
                    </span>
                  </li>
                );
              })}
            </ul>
            {sections.length === 0 && (
              <button type="button" className="text-button conflict-layout-link" onClick={onOpenLayout}>
                {tr("Open layout step", "Zum Layout-Schritt")}
              </button>
            )}
            <p className="parse-preview__note">
              {tr(
                "Quantities like “2” or “500 g” stay attached. Every item without a clear stop needs one picked before the list is created, so nothing lands in the wrong place on your walk.",
                "Mengen wie „2“ oder „500 g“ bleiben beim Artikel. Jeder Artikel ohne eindeutige Station braucht eine gewählte Station, bevor die Liste erstellt wird – so landet nichts am falschen Ort auf deinem Weg.",
              )}
            </p>
          </section>
        )}
      </form>

      <div className="sticky-bar sticky-bar--stack">
        <button
          type="button"
          className="button button--primary sticky-bar__next"
          onClick={handleSubmit}
          disabled={parsed.length === 0 || unresolved.length > 0}
        >
          {unresolved.length > 0
            ? unresolved.length === 1
              ? tr("Assign 1 to continue", "1 Artikel zuordnen")
              : tr(`Assign ${unresolved.length} to continue`, `${unresolved.length} Artikel zuordnen`)
            : tr("Create list", "Liste erstellen")}
          <ArrowRight size={19} aria-hidden="true" />
        </button>
        <button
          type="button"
          className="button button--soft button--wide sticky-bar__add-list"
          onClick={() =>
            onAddList(
              preview.map((entry) => ({
                name: entry.name,
                quantity: entry.quantity,
                sectionId: entry.section?.id ?? null,
              })),
            )
          }
          disabled={parsed.length === 0 || unresolved.length > 0}
          title={tr(
            "Keep this store's current list and start another one with these items.",
            "Die aktuelle Liste dieses Ladens bleibt – diese Artikel starten eine weitere Liste.",
          )}
        >
          <ListPlus size={18} aria-hidden="true" />
          {tr("Add list", "Liste hinzufügen")}
        </button>
      </div>
    </div>
  );
}
