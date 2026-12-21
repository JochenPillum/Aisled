import { useId, useState } from "react";
import { FileDown, FileUp } from "lucide-react";
import { Dialog } from "./Dialogs";
import {
  collectColours,
  type ExportSelection,
  type ImportSelection,
  type ParsedBackup,
} from "../lib/backup";
import type { AppData } from "../lib/groceries";
import { useI18n } from "../lib/i18n";

interface ExportDialogProps {
  data: AppData | null;
  /** Saves the chosen parts; App writes the file and shows the toast. */
  onExport: (selection: ExportSelection) => void;
  onClose: () => void;
}

/**
 * "What should be exported?" — settings, all layouts, specific layouts and/or
 * custom colours. Nothing is written until Export is pressed.
 */
export function ExportDialog({ data, onExport, onClose }: ExportDialogProps) {
  const { tr } = useI18n();
  const layouts = data?.layouts ?? [];
  const colourCount = data ? collectColours(data).length : 0;
  const [wantSettings, setWantSettings] = useState(true);
  const [wantLayouts, setWantLayouts] = useState(layouts.length > 0);
  const [layoutChoice, setLayoutChoice] = useState<"all" | "specific">("all");
  const [pickedIds, setPickedIds] = useState<string[]>(() => layouts.map((layout) => layout.id));
  const [wantColours, setWantColours] = useState(colourCount > 0);
  const layoutsGroupId = useId();

  const chosenIds = pickedIds.filter((id) => layouts.some((layout) => layout.id === id));
  const specificEmpty = wantLayouts && layouts.length > 0 && layoutChoice === "specific" && chosenIds.length === 0;
  const nothingChosen =
    !wantSettings && !(wantLayouts && layouts.length > 0) && !(wantColours && colourCount > 0);
  const canExport = !nothingChosen && !specificEmpty;

  function toggleLayout(id: string) {
    setPickedIds((previous) =>
      previous.includes(id) ? previous.filter((candidate) => candidate !== id) : [...previous, id],
    );
  }

  function handleExport() {
    if (!canExport) return;
    onExport({
      settings: wantSettings,
      layouts: !wantLayouts || layouts.length === 0 ? "none" : layoutChoice === "all" ? "all" : "specific",
      layoutIds: chosenIds,
      colours: wantColours && colourCount > 0,
    });
  }

  return (
    <Dialog
      title={tr("What should be exported?", "Was soll exportiert werden?")}
      description={tr(
        "Pick the parts to save in the backup file. Everything stays on this device until you export.",
        "Wähle die Teile, die in der Backupdatei gespeichert werden. Nichts verlässt dieses Gerät, bis du exportierst.",
      )}
      size="md"
      onClose={onClose}
    >
      <div className="backup-options">
        <label className="backup-option">
          <input
            type="checkbox"
            checked={wantSettings}
            onChange={(event) => setWantSettings(event.target.checked)}
            data-autofocus
          />
          <span className="backup-option__copy">
            <strong>{tr("Settings", "Einstellungen")}</strong>
            <small>{tr("Language, theme and accessibility switches.", "Sprache, Design und Bedienhilfen.")}</small>
          </span>
        </label>

        <div className={`backup-option backup-option--group${layouts.length === 0 ? " is-disabled" : ""}`}>
          <label className="backup-option__head">
            <input
              type="checkbox"
              checked={wantLayouts && layouts.length > 0}
              disabled={layouts.length === 0}
              onChange={(event) => setWantLayouts(event.target.checked)}
            />
            <span className="backup-option__copy">
              <strong>
                {tr("Layouts", "Layouts")} ({layouts.length})
              </strong>
              <small>
                {layouts.length === 0
                  ? tr("No stores saved yet.", "Noch keine Läden gespeichert.")
                  : tr("Stores with their stops, lists and items.", "Läden mit Stationen, Listen und Artikeln.")}
              </small>
            </span>
          </label>
          {wantLayouts && layouts.length > 0 && (
            <div className="backup-option__body" role="radiogroup" aria-labelledby={layoutsGroupId}>
              <span id={layoutsGroupId} className="sr-only">
                {tr("Which layouts?", "Welche Layouts?")}
              </span>
              <label className="backup-radio">
                <input
                  type="radio"
                  name="export-layouts"
                  checked={layoutChoice === "all"}
                  onChange={() => setLayoutChoice("all")}
                />
                <span>
                  {tr(`All layouts (${layouts.length})`, `Alle Layouts (${layouts.length})`)}
                </span>
              </label>
              <label className="backup-radio">
                <input
                  type="radio"
                  name="export-layouts"
                  checked={layoutChoice === "specific"}
                  onChange={() => setLayoutChoice("specific")}
                />
                <span>{tr("Specific layouts", "Bestimmte Layouts")}</span>
              </label>
              {layoutChoice === "specific" && (
                <div className="backup-checklist">
                  {layouts.map((layout) => (
                    <label key={layout.id} className="backup-radio backup-radio--check">
                      <input
                        type="checkbox"
                        checked={chosenIds.includes(layout.id)}
                        onChange={() => toggleLayout(layout.id)}
                      />
                      <span>{layout.name}</span>
                    </label>
                  ))}
                  {specificEmpty && (
                    <p className="backup-options__hint" role="alert">
                      {tr("Pick at least one layout.", "Wähle mindestens ein Layout.")}
                    </p>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        <label className={`backup-option${colourCount === 0 ? " is-disabled" : ""}`}>
          <input
            type="checkbox"
            checked={wantColours && colourCount > 0}
            disabled={colourCount === 0}
            onChange={(event) => setWantColours(event.target.checked)}
          />
          <span className="backup-option__copy">
            <strong>
              {tr("Colours", "Farben")} ({colourCount})
            </strong>
            <small>
              {colourCount === 0
                ? tr("No custom stop colours yet.", "Noch keine eigenen Stationsfarben.")
                : tr("Custom stop colours from the layout editor.", "Eigene Stationsfarben aus dem Layout-Editor.")}
            </small>
          </span>
        </label>
      </div>

      <div className="dialog__actions dialog__actions--stack">
        <button
          type="button"
          className="button button--primary button--wide"
          onClick={handleExport}
          disabled={!canExport}
        >
          <FileDown size={18} aria-hidden="true" />
          {tr("Export file", "Datei exportieren")}
        </button>
        <button type="button" className="button button--ghost button--wide" onClick={onClose}>
          {tr("Cancel", "Abbrechen")}
        </button>
      </div>
    </Dialog>
  );
}

interface ImportDialogProps {
  parsed: ParsedBackup;
  /** True when there already is data that could be replaced. */
  hasCurrentData: boolean;
  onApply: (selection: ImportSelection, mode: "merge" | "replace") => void;
  onClose: () => void;
}

/**
 * "What should be imported?" — only the parts that are in the file are
 * offered. With layouts chosen and existing data, the shopper also decides
 * between adding the layouts and replacing everything with them.
 */
export function ImportDialog({ parsed, hasCurrentData, onApply, onClose }: ImportDialogProps) {
  const { tr } = useI18n();
  const layouts = parsed.data?.layouts ?? [];
  const hasSettings = parsed.settings !== null;
  const colourCount = parsed.colours.length;
  const [takeSettings, setTakeSettings] = useState(hasSettings);
  const [takeLayouts, setTakeLayouts] = useState(layouts.length > 0);
  const [layoutChoice, setLayoutChoice] = useState<"all" | "specific">("all");
  const [pickedIds, setPickedIds] = useState<string[]>(() => layouts.map((layout) => layout.id));
  const [takeColours, setTakeColours] = useState(colourCount > 0);
  const layoutsGroupId = useId();

  const chosenIds = pickedIds.filter((id) => layouts.some((layout) => layout.id === id));
  const specificEmpty =
    takeLayouts && layouts.length > 0 && layoutChoice === "specific" && chosenIds.length === 0;
  const selectedLayoutIds = takeLayouts
    ? layoutChoice === "all" && chosenIds.length === layouts.length
      ? layouts.map((layout) => layout.id)
      : chosenIds
    : [];
  const nothingChosen =
    !(takeSettings && hasSettings) && selectedLayoutIds.length === 0 && !(takeColours && colourCount > 0);
  const canImport = !nothingChosen && !specificEmpty;
  const askMode = selectedLayoutIds.length > 0 && hasCurrentData;

  function toggleLayout(id: string) {
    setPickedIds((previous) =>
      previous.includes(id) ? previous.filter((candidate) => candidate !== id) : [...previous, id],
    );
  }

  function selection(): ImportSelection {
    return {
      settings: takeSettings && hasSettings,
      layoutIds: selectedLayoutIds,
      colours: takeColours && colourCount > 0,
    };
  }

  function layoutNames() {
    return layouts
      .filter((layout) => chosenIds.includes(layout.id))
      .map((layout) => layout.name)
      .join(", ");
  }

  return (
    <Dialog
      title={tr("What should be imported?", "Was soll importiert werden?")}
      description={
        askMode
          ? tr(
              `Choose the layouts to import: ${layoutNames()}. Add them to your data, or replace your data with them. Nothing changes until you choose.`,
              `Wähle die Layouts zum Importieren: ${layoutNames()}. Füge sie zu deinen Daten hinzu oder ersetze deine Daten damit. Nichts ändert sich, bis du wählst.`,
            )
          : tr(
              "Pick the parts to take from this file. Nothing changes until you import.",
              "Wähle die Teile, die aus dieser Datei übernommen werden. Nichts ändert sich, bis du importierst.",
            )
      }
      size="md"
      onClose={onClose}
    >
      <div className="backup-options">
        {hasSettings && (
          <label className="backup-option">
            <input
              type="checkbox"
              checked={takeSettings}
              onChange={(event) => setTakeSettings(event.target.checked)}
            />
            <span className="backup-option__copy">
              <strong>{tr("Settings", "Einstellungen")}</strong>
              <small>
                {tr(
                  "Language, theme and accessibility switches replace your current ones.",
                  "Sprache, Design und Bedienhilfen ersetzen deine aktuellen Einstellungen.",
                )}
              </small>
            </span>
          </label>
        )}

        {layouts.length > 0 && (
          <div className="backup-option backup-option--group">
            <label className="backup-option__head">
              <input
                type="checkbox"
                checked={takeLayouts}
                onChange={(event) => setTakeLayouts(event.target.checked)}
              />
              <span className="backup-option__copy">
                <strong>
                  {tr("Layouts", "Layouts")} ({layouts.length})
                </strong>
                <small>{tr("Stores with their stops, lists and items.", "Läden mit Stationen, Listen und Artikeln.")}</small>
              </span>
            </label>
            {takeLayouts && (
              <div className="backup-option__body" role="radiogroup" aria-labelledby={layoutsGroupId}>
                <span id={layoutsGroupId} className="sr-only">
                  {tr("Which layouts?", "Welche Layouts?")}
                </span>
                <label className="backup-radio">
                  <input
                    type="radio"
                    name="import-layouts"
                    checked={layoutChoice === "all"}
                    onChange={() => setLayoutChoice("all")}
                  />
                  <span>{tr(`All layouts (${layouts.length})`, `Alle Layouts (${layouts.length})`)}</span>
                </label>
                <label className="backup-radio">
                  <input
                    type="radio"
                    name="import-layouts"
                    checked={layoutChoice === "specific"}
                    onChange={() => setLayoutChoice("specific")}
                  />
                  <span>{tr("Specific layouts", "Bestimmte Layouts")}</span>
                </label>
                {layoutChoice === "specific" && (
                  <div className="backup-checklist">
                    {layouts.map((layout) => (
                      <label key={layout.id} className="backup-radio backup-radio--check">
                        <input
                          type="checkbox"
                          checked={chosenIds.includes(layout.id)}
                          onChange={() => toggleLayout(layout.id)}
                        />
                        <span>{layout.name}</span>
                      </label>
                    ))}
                    {specificEmpty && (
                      <p className="backup-options__hint" role="alert">
                        {tr("Pick at least one layout.", "Wähle mindestens ein Layout.")}
                      </p>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {colourCount > 0 && (
          <label className="backup-option">
            <input
              type="checkbox"
              checked={takeColours}
              onChange={(event) => setTakeColours(event.target.checked)}
            />
            <span className="backup-option__copy">
              <strong>
                {tr("Colours", "Farben")} ({colourCount})
              </strong>
              <small>
                {tr(
                  "Custom stop colours are applied to matching stops in your layouts.",
                  "Eigene Stationsfarben werden auf passende Stationen deiner Layouts angewendet.",
                )}
              </small>
            </span>
          </label>
        )}
      </div>

      <div className="dialog__actions dialog__actions--stack">
        {askMode ? (
          <>
            <button
              type="button"
              className="button button--primary button--wide"
              disabled={!canImport}
              onClick={() => onApply(selection(), "merge")}
            >
              <FileUp size={18} aria-hidden="true" />
              {tr("Add layouts to my data", "Layouts zu meinen Daten hinzufügen")}
            </button>
            <button
              type="button"
              className="button button--danger button--wide"
              disabled={!canImport}
              onClick={() => onApply(selection(), "replace")}
            >
              {tr("Replace my data with these layouts", "Meine Daten durch diese Layouts ersetzen")}
            </button>
          </>
        ) : (
          <button
            type="button"
            className="button button--primary button--wide"
            disabled={!canImport}
            onClick={() => onApply(selection(), "merge")}
          >
            <FileUp size={18} aria-hidden="true" />
            {tr("Import selected", "Auswahl importieren")}
          </button>
        )}
        <button type="button" className="button button--ghost button--wide" onClick={onClose}>
          {tr("Cancel", "Abbrechen")}
        </button>
      </div>
    </Dialog>
  );
}
