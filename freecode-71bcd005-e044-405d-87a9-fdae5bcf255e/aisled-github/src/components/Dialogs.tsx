import {
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import { CheckCircle2, Trash2, X } from "lucide-react";
import { displaySectionName, type Item, type Section } from "../lib/groceries";
import { useI18n } from "../lib/i18n";

interface DialogProps {
  title: string;
  description?: string;
  size?: "sm" | "md";
  onClose: () => void;
  children: ReactNode;
}

export function Dialog({ title, description, size = "md", onClose, children }: DialogProps) {
  const { tr } = useI18n();
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose);
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    closeRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    const previouslyFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusTimer = window.setTimeout(() => {
      const target =
        dialogRef.current?.querySelector<HTMLElement>("[data-autofocus]") ?? dialogRef.current;
      target?.focus();
    }, 30);

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        closeRef.current();
        return;
      }
      if (event.key !== "Tab") return;

      const nodes = dialogRef.current?.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );
      const focusable = nodes ? Array.from(nodes).filter((node) => node.offsetParent !== null) : [];
      if (focusable.length === 0) {
        event.preventDefault();
        dialogRef.current?.focus();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;

      if (event.shiftKey && (active === first || active === dialogRef.current)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
      previouslyFocused?.focus?.();
    };
  }, []);

  return (
    <div
      className="dialog-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        className={`dialog dialog--${size}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descriptionId : undefined}
        tabIndex={-1}
      >
        <header className="dialog__head">
          <div>
            <h2 id={titleId}>{title}</h2>
            {description && <p id={descriptionId}>{description}</p>}
          </div>
          <button type="button" className="icon-button dialog__close" onClick={onClose} aria-label={tr("Close dialog", "Dialog schließen")}>
            <X size={20} aria-hidden="true" />
          </button>
        </header>
        {children}
      </div>
    </div>
  );
}

interface ItemEditDialogProps {
  item: Item;
  sections: Section[];
  onSave: (itemId: string, changes: Pick<Item, "name" | "quantity" | "sectionId">) => void;
  onRemove: (itemId: string) => void;
  onClose: () => void;
}

export function ItemEditDialog({ item, sections, onSave, onRemove, onClose }: ItemEditDialogProps) {
  const { lang, tr } = useI18n();
  const [name, setName] = useState(item.name);
  const [quantity, setQuantity] = useState(item.quantity);
  const [sectionId, setSectionId] = useState(item.sectionId ?? "");
  const [showError, setShowError] = useState(false);
  const nameId = useId();
  const quantityId = useId();
  const sectionIdField = useId();

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const cleanName = name.trim().replace(/\s+/g, " ");
    if (!cleanName) {
      setShowError(true);
      return;
    }
    onSave(item.id, {
      name: cleanName.charAt(0).toUpperCase() + cleanName.slice(1),
      quantity: quantity.trim() || "1",
      sectionId: sectionId || null,
    });
  }

  return (
    <Dialog
      title={tr("Edit item", "Artikel bearbeiten")}
      description={tr(
        "Rename it, change the quantity, or file it under a different stop.",
        "Benenne ihn um, ändere die Menge oder ordne ihn einer anderen Station zu.",
      )}
      onClose={onClose}
    >
      <form className="dialog-form" onSubmit={handleSubmit} noValidate>
        <div className="form-row">
          <div className="form-field form-field--grow">
            <label htmlFor={nameId}>{tr("Item name", "Name des Artikels")}</label>
            <input
              id={nameId}
              data-autofocus
              type="text"
              value={name}
              onChange={(event) => {
                setName(event.target.value);
                if (showError) setShowError(false);
              }}
              maxLength={80}
              autoComplete="off"
              aria-invalid={showError ? true : undefined}
              aria-describedby={showError ? `${nameId}-error` : undefined}
            />
          </div>
          <div className="form-field form-field--qty">
            <label htmlFor={quantityId}>{tr("Quantity", "Menge")}</label>
            <input
              id={quantityId}
              type="text"
              value={quantity}
              onChange={(event) => setQuantity(event.target.value)}
              placeholder="1"
              maxLength={16}
              autoComplete="off"
            />
          </div>
        </div>
        {showError && (
          <p className="form-error" id={`${nameId}-error`} role="alert">
            {tr("Give this item a name before saving.", "Gib diesem Artikel einen Namen, bevor du speicherst.")}
          </p>
        )}

        <div className="form-field">
          <label htmlFor={sectionIdField}>{tr("Section", "Station")}</label>
          <select
            id={sectionIdField}
            value={sectionId}
            onChange={(event) => setSectionId(event.target.value)}
          >
            <option value="">{tr("Unsorted", "Nicht zugeordnet")}</option>
            {sections.map((section, index) => (
              <option key={section.id} value={section.id}>
                {index + 1}. {displaySectionName(section, lang)}
              </option>
            ))}
          </select>
          <p className="form-hint">
            {tr(
              "This moves only this item. New items still sort into sections automatically.",
              "Das verschiebt nur diesen Artikel. Neue Artikel werden weiterhin automatisch den Stationen zugeordnet.",
            )}
          </p>
        </div>

        <div className="dialog__actions">
          <button type="button" className="button button--danger-ghost" onClick={() => onRemove(item.id)}>
            <Trash2 size={17} aria-hidden="true" />
            {tr("Remove item", "Artikel entfernen")}
          </button>
          <div className="dialog__actions-right">
            <button type="button" className="button button--ghost" onClick={onClose}>
              {tr("Cancel", "Abbrechen")}
            </button>
            <button type="submit" className="button button--primary">
              {tr("Save changes", "Änderungen speichern")}
            </button>
          </div>
        </div>
      </form>
    </Dialog>
  );
}

interface ConfirmDialogProps {
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onClose: () => void;
}

export function ConfirmDialog({
  title,
  description,
  confirmLabel,
  cancelLabel,
  onConfirm,
  onClose,
}: ConfirmDialogProps) {
  const { tr } = useI18n();
  return (
    <Dialog title={title} description={description} size="sm" onClose={onClose}>
      <div className="dialog__actions dialog__actions--end">
        <button type="button" className="button button--ghost" onClick={onClose} data-autofocus>
          {cancelLabel ?? tr("Keep it", "Behalten")}
        </button>
        <button type="button" className="button button--danger" onClick={onConfirm}>
          {confirmLabel}
        </button>
      </div>
    </Dialog>
  );
}

export interface ToastData {
  id: number;
  message: string;
  undo?: () => void;
}

interface ToastProps {
  toast: ToastData;
  onDismiss: () => void;
}

export function Toast({ toast, onDismiss }: ToastProps) {
  const { tr } = useI18n();
  return (
    <div className="toast" role="status" aria-live="polite">
      <CheckCircle2 size={18} aria-hidden="true" />
      <span className="toast__message">{toast.message}</span>
      {toast.undo && (
        <button
          type="button"
          className="toast__undo"
          onClick={() => {
            toast.undo?.();
            onDismiss();
          }}
        >
          {tr("Undo", "Rückgängig")}
        </button>
      )}
    </div>
  );
}
