import { useState } from "react";
import { Check, Copy, Download, Send } from "lucide-react";
import { useI18n } from "../lib/i18n";
import { isNativeApp, saveTextFile, shareList, shareListFilename } from "../lib/share";
import { Dialog } from "./Dialogs";

export interface ShareListOption {
  id: string;
  name: string;
  /** The list already formatted as plain text (see buildShareText). */
  text: string;
  itemCount: number;
}

interface ShareSheetProps {
  /** Every list that currently has items on it, in layout order. */
  lists: ShareListOption[];
  /** The list shown on Step 3; it starts ticked. */
  activeListId: string;
  onClose: () => void;
  onMessage: (message: string) => void;
}

async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to the legacy approach below.
  }

  try {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.top = "-1000px";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    const copied = document.execCommand("copy");
    document.body.removeChild(area);
    return copied;
  } catch {
    return false;
  }
}

export function ShareSheet({ lists, activeListId, onClose, onMessage }: ShareSheetProps) {
  const { tr } = useI18n();
  const [copied, setCopied] = useState(false);
  // Which lists to include. Ticked boxes only appear when more than one list
  // has items; with a single list it is always the one shared.
  const [selected, setSelected] = useState<Set<string>>(() => new Set([activeListId]));
  const native = isNativeApp();

  const multiple = lists.length > 1;
  const chosen = multiple ? lists.filter((list) => selected.has(list.id)) : lists;
  const combinedText = chosen.map((list) => list.text).join("\n\n");
  const title =
    chosen.length > 1
      ? `${tr("Shopping lists", "Einkaufslisten")} · ${chosen.map((list) => list.name).join(" + ")}`
      : `${tr("Shopping list", "Einkaufsliste")} · ${chosen[0]?.name ?? ""}`;
  const filename = shareListFilename(
    chosen.map((list) => list.name),
    tr("shopping", "einkauf"),
  );
  const nothingChosen = chosen.length === 0;

  function toggleList(listId: string, ticked: boolean) {
    setCopied(false);
    setSelected((previous) => {
      const next = new Set(previous);
      if (ticked) next.add(listId);
      else next.delete(listId);
      return next;
    });
  }

  async function handleShare() {
    if (nothingChosen) return;
    const outcome = await shareList(title, combinedText, title);

    if (outcome === "shared") {
      onMessage(
        chosen.length > 1
          ? tr("Lists shared.", "Listen geteilt.")
          : tr("List shared.", "Liste geteilt."),
      );
      onClose();
      return;
    }
    if (outcome === "cancelled") return;

    if (outcome === "unsupported") {
      // No Web Share API in this browser (e.g. desktop Firefox): the best we
      // can do is put the text on the clipboard so it can be pasted.
      await handleCopy(
        tr(
          "This browser can’t open a share sheet, so the list was copied — paste it into your chat.",
          "Dieser Browser kann kein Teilen-Menü öffnen, deshalb wurde die Liste kopiert – füge sie in deinen Chat ein.",
        ),
      );
      return;
    }

    onMessage(
      tr(
        "Couldn’t open the share sheet. Try again, or copy the list.",
        "Das Teilen-Menü konnte nicht geöffnet werden. Versuch es noch einmal oder kopiere die Liste.",
      ),
    );
  }

  async function handleCopy(
    message = tr("List copied. Paste it into any chat.", "Liste kopiert. Du kannst sie in jeden Chat einfügen."),
  ) {
    if (nothingChosen) return;
    const ok = await copyToClipboard(combinedText);
    if (!ok) {
      onMessage(
        tr(
          "Copying isn’t available in this browser. Try saving the list as a file instead.",
          "Kopieren ist in diesem Browser nicht möglich. Speichere die Liste stattdessen als Datei.",
        ),
      );
      return;
    }
    setCopied(true);
    onMessage(message);
    window.setTimeout(() => setCopied(false), 2200);
  }

  async function handleSave() {
    if (nothingChosen) return;
    const outcome = await saveTextFile(filename, combinedText);

    if (outcome === "cancelled") return;
    if (outcome === "failed") {
      onMessage(
        tr(
          "Couldn’t save the list as a file. Try again, or copy the list.",
          "Die Liste konnte nicht als Datei gespeichert werden. Versuch es noch einmal oder kopiere die Liste.",
        ),
      );
      return;
    }

    // In the app the file picker has already closed with a chosen folder, so
    // the file is on disk by now; the browser has downloaded it.
    onMessage(
      native
        ? tr(`Saved as ${filename}.`, `Als ${filename} gespeichert.`)
        : tr(`List downloaded as ${filename}.`, `Liste als ${filename} heruntergeladen.`),
    );
  }

  return (
    <Dialog
      title={tr("Share your list", "Liste teilen")}
      description={
        multiple
          ? tr(
              "Tick the lists to share. Items are numbered in walking order, ready to send to a chat or save as a file.",
              "Hake die Listen an, die geteilt werden sollen. Die Artikel sind in Laufrichtung nummeriert und bereit, an einen Chat gesendet oder als Datei gespeichert zu werden.",
            )
          : tr(
              "Items are numbered in walking order, ready to send to a chat or save as a file.",
              "Die Artikel sind in Laufrichtung nummeriert und bereit, an einen Chat gesendet oder als Datei gespeichert zu werden.",
            )
      }
      onClose={onClose}
    >
      <div className="share-sheet">
        {multiple && (
          <fieldset className="share-lists">
            <legend>{tr("Lists to share", "Zu teilende Listen")}</legend>
            {lists.map((list) => (
              <label key={list.id} className="share-list-option">
                <input
                  type="checkbox"
                  checked={selected.has(list.id)}
                  onChange={(event) => toggleList(list.id, event.target.checked)}
                />
                <span className="share-list-option__name">{list.name}</span>
                <span className="share-list-option__count">
                  {list.itemCount === 1
                    ? tr("1 item", "1 Artikel")
                    : tr(`${list.itemCount} items`, `${list.itemCount} Artikel`)}
                </span>
              </label>
            ))}
          </fieldset>
        )}

        <pre className="share-preview" tabIndex={0}>
          {nothingChosen
            ? tr("Tick at least one list to share.", "Hake mindestens eine Liste an, um sie zu teilen.")
            : combinedText}
        </pre>

        <div className="share-actions">
          <button
            type="button"
            className="button button--primary button--wide"
            onClick={handleShare}
            disabled={nothingChosen}
          >
            <Send size={18} aria-hidden="true" />
            {tr("Share to a chat app", "An Chat-App senden")}
          </button>
          <div className="share-actions__row">
            <button
              type="button"
              className="button button--ghost"
              onClick={() => handleCopy()}
              disabled={nothingChosen}
            >
              {copied ? <Check size={18} aria-hidden="true" /> : <Copy size={18} aria-hidden="true" />}
              {copied ? tr("Copied", "Kopiert") : tr("Copy text", "Text kopieren")}
            </button>
            <button
              type="button"
              className="button button--ghost"
              onClick={handleSave}
              disabled={nothingChosen}
            >
              <Download size={18} aria-hidden="true" />
              {native ? tr("Save .txt", ".txt speichern") : tr("Download .txt", ".txt herunterladen")}
            </button>
          </div>
          <button type="button" className="text-button share-close" onClick={onClose}>
            {tr("Back to list", "Zurück zur Liste")}
          </button>
        </div>
      </div>
    </Dialog>
  );
}
