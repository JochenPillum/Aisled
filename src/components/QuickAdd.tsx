import { useId, useMemo, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { AlertCircle, Plus } from "lucide-react";
import { parseListInput, type Section } from "../lib/groceries";
import { buildItemPreview } from "../lib/itemsPreview";
import { useI18n } from "../lib/i18n";
import { ItemPreviewList } from "./ItemPreviewList";

/** One item passed from the quick-add box to the list (stop already chosen). */
export interface QuickAddItem {
  name: string;
  quantity: string;
  sectionId: string | null;
}

interface QuickAddProps {
  sections: Section[];
  /** Items to append to this list; called once per submit with every line placed. */
  onAdd: (items: QuickAddItem[]) => void;
  onClose: () => void;
}

/**
 * The small "Add more items" box on the List step: a text box that takes the
 * keyboard straight away (autoFocus), reads the line the same way the Items
 * step does, and — for an item without a clear stop — shows the same "needs a
 * stop" banner with a chooser. After adding, it stays open and empty with the
 * cursor back in the box, so several items can be added one after another.
 */
export function QuickAdd({ sections, onAdd, onClose }: QuickAddProps) {
  const { tr } = useI18n();
  const [draft, setDraft] = useState("");
  const [assigned, setAssigned] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const inputId = useId();
  const hintId = useId();

  const parsed = useMemo(() => parseListInput(draft), [draft]);
  const preview = useMemo(
    () => buildItemPreview(parsed, sections, assigned),
    [parsed, sections, assigned],
  );
  const unresolved = preview.filter((entry) => !entry.section);
  const unknownCount = unresolved.filter((entry) => !entry.ambiguous).length;
  const ambiguousCount = unresolved.length - unknownCount;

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

  function pendingMessage(): string {
    const total = unresolved.length;
    if (unknownCount > 0 && ambiguousCount > 0) {
      return tr(
        `Choose a stop for all ${total} open items before adding them to the list.`,
        `Wähle für alle ${total} offenen Artikel eine Station, bevor du sie zur Liste hinzufügst.`,
      );
    }
    if (ambiguousCount > 0) {
      return tr(
        ambiguousCount === 1
          ? "Pick the right stop for the item that fits more than one before adding it to the list."
          : `Pick the right stop for the ${ambiguousCount} items that fit more than one before adding them to the list.`,
        ambiguousCount === 1
          ? "Wähle die passende Station für den Artikel, der zu mehreren passt, bevor du ihn zur Liste hinzufügst."
          : `Wähle die passende Station für die ${ambiguousCount} Artikel, die zu mehreren passen, bevor du sie zur Liste hinzufügst.`,
      );
    }
    return tr(
      unknownCount === 1
        ? "Choose a stop for the unknown item before adding it to the list."
        : `Choose a stop for the ${unknownCount} unknown items before adding them to the list.`,
      unknownCount === 1
        ? "Wähle eine Station für den unbekannten Artikel, bevor du ihn zur Liste hinzufügst."
        : `Wähle eine Station für die ${unknownCount} unbekannten Artikel, bevor du sie zur Liste hinzufügst.`,
    );
  }

  function handleAssign(key: string, sectionId: string) {
    setAssigned((previous) => ({ ...previous, [key]: sectionId }));
    setError(null);
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (parsed.length === 0) {
      setError(tr("Type an item first.", "Tippe zuerst einen Artikel ein."));
      inputRef.current?.focus();
      return;
    }
    if (unresolved.length > 0) {
      setError(pendingMessage());
      return;
    }
    onAdd(
      preview.map((entry) => ({
        name: entry.name,
        quantity: entry.quantity,
        sectionId: entry.section?.id ?? null,
      })),
    );
    setDraft("");
    setAssigned({});
    setError(null);
    // Keep the keyboard up for the next item.
    inputRef.current?.focus();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    // Enter adds the item; Shift+Enter starts a new line for several at once.
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      event.currentTarget.form?.requestSubmit();
    }
  }

  return (
    <form className="quick-add" onSubmit={handleSubmit} noValidate>
      <label className="quick-add__label" htmlFor={inputId}>
        <Plus size={16} aria-hidden="true" />
        {tr("Add an item", "Artikel hinzufügen")}
      </label>
      <div className="note-pad quick-add__pad">
        <textarea
          ref={inputRef}
          id={inputId}
          className="note-pad__input quick-add__input"
          value={draft}
          onChange={(event) => {
            setDraft(event.target.value);
            if (error) setError(null);
          }}
          onKeyDown={handleKeyDown}
          placeholder={tr("e.g. 500 g Quark", "z. B. 500 g Quark")}
          rows={2}
          maxLength={2000}
          autoComplete="off"
          autoCapitalize="sentences"
          autoFocus
          enterKeyHint="done"
          spellCheck
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${hintId}-error` : hintId}
        />
      </div>
      <p className="quick-add__hint" id={hintId}>
        {tr(
          "Enter adds it to the list · Shift+Enter for another line",
          "Eingabe fügt sie zur Liste hinzu · Umschalt+Eingabe für eine weitere Zeile",
        )}
      </p>

      {preview.length > 0 && (
        <div className="quick-add__preview" aria-live="polite">
          {unresolved.length > 0 && (
            <div className="conflict-banner" role="status">
              <AlertCircle size={18} aria-hidden="true" />
              <span>
                <strong>{bannerHeading}</strong>
                {bannerBody}
              </span>
            </div>
          )}
          <ItemPreviewList preview={preview} sections={sections} onAssign={handleAssign} />
        </div>
      )}

      {error && (
        <p className="form-error" id={`${hintId}-error`} role="alert">
          {error}
        </p>
      )}

      <div className="dialog__actions quick-add__actions">
        <button type="button" className="button button--ghost" onClick={onClose}>
          {tr("Done", "Fertig")}
        </button>
        <button
          type="submit"
          className="button button--primary"
          disabled={parsed.length === 0 || unresolved.length > 0}
        >
          <Plus size={17} aria-hidden="true" />
          {tr("Add to list", "Zur Liste hinzufügen")}
        </button>
      </div>
    </form>
  );
}
