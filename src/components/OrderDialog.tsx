import { useState } from "react";
import { Dialog } from "./Dialogs";
import { useI18n } from "../lib/i18n";

interface OrderDialogProps {
  /** Picked stores that have items, in the current order. */
  stores: { id: string; name: string }[];
  /** Stores that already have a saved visiting order (shown numbered first). */
  initialOrder: string[];
  /** Called with every store id in the order tapped. */
  onSave: (order: string[]) => void;
  /** Dismisses the question and keeps the current order. */
  onKeep: () => void;
}

/**
 * "In what order will you visit your stores?" — tap the stores in visiting
 * order; each tap adds the next number. Saving remembers the order so the
 * question isn't asked again until another store gets items.
 */
export function OrderDialog({ stores, initialOrder, onSave, onKeep }: OrderDialogProps) {
  const { tr } = useI18n();
  const [picked, setPicked] = useState<string[]>(() => {
    const valid = initialOrder.filter((id) => stores.some((store) => store.id === id));
    return valid.filter((id, index) => valid.indexOf(id) === index);
  });
  const allPicked = stores.every((store) => picked.includes(store.id));

  function toggle(id: string) {
    setPicked((previous) =>
      previous.includes(id) ? previous.filter((candidate) => candidate !== id) : [...previous, id],
    );
  }

  return (
    <Dialog
      title={tr("In what order will you visit your stores?", "In welcher Reihenfolge besuchst du deine Läden?")}
      description={tr(
        "Tap each store in the order you’ll shop. The List step stacks the lists in this order, so the next stop is always on top.",
        "Tippe jeden Laden in der Reihenfolge an, in der du einkaufst. Schritt 3 stapelt die Listen in dieser Reihenfolge – die nächste Station ist also immer oben.",
      )}
      size="sm"
      onClose={onKeep}
    >
      <ol className="visit-order">
        {stores.map((store) => {
          const index = picked.indexOf(store.id);
          const active = index >= 0;
          return (
            <li key={store.id}>
              <button
                type="button"
                className={`visit-order__store${active ? " is-picked" : ""}`}
                aria-pressed={active}
                onClick={() => toggle(store.id)}
              >
                <span className="visit-order__num" aria-hidden="true">
                  {active ? index + 1 : ""}
                </span>
                <span className="visit-order__name">{store.name}</span>
                <span className="visit-order__hint">
                  {active ? tr("Tap to remove", "Zum Entfernen tippen") : tr("Tap to add", "Zum Hinzufügen tippen")}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
      <div className="dialog__actions dialog__actions--stack">
        <button
          type="button"
          className="button button--primary button--wide"
          disabled={!allPicked}
          onClick={() => onSave(picked)}
        >
          {tr("Save order", "Reihenfolge speichern")}
        </button>
        <button type="button" className="button button--ghost button--wide" onClick={onKeep}>
          {tr("Keep current order", "Aktuelle Reihenfolge behalten")}
        </button>
      </div>
    </Dialog>
  );
}
