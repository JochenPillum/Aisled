import { useId, useRef, type ChangeEvent } from "react";
import { Cloud, FileDown, FileUp, RotateCcw } from "lucide-react";
import { Dialog } from "./Dialogs";
import type { Theme } from "../lib/theme";
import type { Preferences } from "../lib/settings";
import { useI18n } from "../lib/i18n";
import { syncStatusText, type SyncView } from "../lib/sync";

interface SettingsDialogProps {
  theme: Theme;
  prefs: Preferences;
  onThemeChange: (theme: Theme) => void;
  onPrefChange: <K extends keyof Preferences>(key: K, value: boolean) => void;
  /** Opens the export dialog ("What should be exported?"). */
  onExport: () => void;
  /** Gets the text of a chosen backup file; App checks it and asks before replacing. */
  onImportText: (text: string) => void;
  /** A file that never reached the reader: too big, or unreadable. */
  onImportFileError: (code: "tooLarge" | "unreadable") => void;
  /** Closes Settings and asks for confirmation before deleting anything. */
  onReset: () => void;
  /** Cloud sync state, shown as a status pill. */
  sync: SyncView;
  /** Closes Settings and opens the Cloud sync dialog. */
  onOpenSync: () => void;
  onClose: () => void;
}

interface SwitchRowProps {
  label: string;
  description: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

/** One labelled on/off switch (role="switch") for a preference. */
function SwitchRow({ label, description, checked, onChange }: SwitchRowProps) {
  const labelId = useId();
  const descriptionId = useId();
  return (
    <div className="setting-row">
      <div className="setting-row__text">
        <span id={labelId} className="setting-row__label">
          {label}
        </span>
        <span id={descriptionId} className="setting-row__desc">
          {description}
        </span>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-labelledby={labelId}
        aria-describedby={descriptionId}
        className="switch"
        onClick={() => onChange(!checked)}
      >
        <span className="switch__thumb" aria-hidden="true" />
      </button>
    </div>
  );
}

const THEME_OPTIONS: { id: Theme; en: string; de: string }[] = [
  { id: "light", en: "Light", de: "Hell" },
  { id: "dark", en: "Dark", de: "Dunkel" },
  { id: "oled", en: "OLED black", de: "OLED-Schwarz" },
  { id: "garden", en: "Garden", de: "Garten" },
  { id: "neon", en: "Neon wave", de: "Neonwelle" },
  { id: "harbor", en: "Harbor", de: "Hafen" },
  { id: "midnight", en: "Midnight", de: "Mitternacht" },
  { id: "espresso", en: "Espresso", de: "Espresso" },
];

export function SettingsDialog({
  theme,
  prefs,
  onThemeChange,
  onPrefChange,
  onExport,
  onImportText,
  onImportFileError,
  onReset,
  sync,
  onOpenSync,
  onClose,
}: SettingsDialogProps) {
  const { tr } = useI18n();
  const themeLabelId = useId();
  const themeHintId = useId();
  const fileInputRef = useRef<HTMLInputElement>(null);

  async function handleFileChosen(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    // Reset so choosing the same file twice still triggers the import.
    event.target.value = "";
    if (!file) return;
    if (file.size > 2_000_000) {
      onImportFileError("tooLarge");
      return;
    }
    try {
      onImportText(await file.text());
    } catch {
      onImportFileError("unreadable");
    }
  }

  const statusInfo = syncStatusText(sync);
  const statusSeverity = !sync.available ? "warn" : sync.connected ? sync.status.severity : "info";

  return (
    <Dialog
      title={tr("Settings", "Einstellungen")}
      description={tr(
        "Make Aisled easier to read and to use. Your choices are kept on this device.",
        "Mach Aisled leichter lesbar und einfacher zu bedienen. Deine Auswahl bleibt auf diesem Gerät gespeichert.",
      )}
      onClose={onClose}
    >
      <div className="settings">
        <section className="settings__section" aria-labelledby="settings-accessibility">
          <h3 id="settings-accessibility" className="settings__heading">
            {tr("Accessibility", "Barrierefreiheit")}
          </h3>
          <SwitchRow
            label={tr("Larger view", "Größere Ansicht")}
            description={tr(
              "Bigger text and bigger buttons everywhere in the app.",
              "Größere Schrift und größere Schaltflächen in der ganzen App.",
            )}
            checked={prefs.largerView}
            onChange={(value) => onPrefChange("largerView", value)}
          />
          <SwitchRow
            label={tr("Colorblind mode", "Farbenblind-Modus")}
            description={tr(
              "Colours for your stops that are easier to tell apart.",
              "Besser unterscheidbare Farben für deine Stationen.",
            )}
            checked={prefs.colorblind}
            onChange={(value) => onPrefChange("colorblind", value)}
          />
        </section>

        <section className="settings__section" aria-labelledby="settings-appearance">
          <h3 id="settings-appearance" className="settings__heading">
            {tr("Appearance", "Darstellung")}
          </h3>
          <div className="setting-row setting-row--stacked">
            <div className="setting-row__text">
              <span id={themeLabelId} className="setting-row__label">
                {tr("Theme", "Design")}
              </span>
              <span id={themeHintId} className="setting-row__desc">
                {tr(
                  "Garden and Harbor are light looks; Midnight, Espresso and Neon wave are dark. OLED black uses pure black to save energy on OLED screens.",
                  "Garten und Hafen sind helle Designs, Mitternacht, Espresso und Neonwelle dunkle. OLED-Schwarz nutzt reines Schwarz, um auf OLED-Bildschirmen Energie zu sparen.",
                )}
              </span>
            </div>
            <div
              className="theme-choices"
              role="radiogroup"
              aria-labelledby={themeLabelId}
              aria-describedby={themeHintId}
            >
              {THEME_OPTIONS.map((option) => {
                const active = theme === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    className={`theme-choice theme-choice--${option.id}${active ? " is-active" : ""}`}
                    onClick={() => onThemeChange(option.id)}
                  >
                    <span className="theme-choice__swatch" aria-hidden="true" />
                    {tr(option.en, option.de)}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        <section className="settings__section" aria-labelledby="settings-list">
          <h3 id="settings-list" className="settings__heading">
            {tr("List", "Liste")}
          </h3>
          <SwitchRow
            label={tr("Picked-up items at the bottom", "Abgehakte Artikel nach unten")}
            description={tr(
              "Ticked-off items move to the end of the list, so the next item you still need stays on top.",
              "Abgehakte Artikel wandern ans Listenende, damit der nächste offene Artikel oben bleibt.",
            )}
            checked={prefs.moveChecked}
            onChange={(value) => onPrefChange("moveChecked", value)}
          />
        </section>

        <section className="settings__section" aria-labelledby="settings-sync">
          <h3 id="settings-sync" className="settings__heading">
            {tr("Cloud sync", "Cloud-Sync")}
          </h3>
          <div className="setting-row setting-row--stacked">
            <div className="setting-row__text">
              <span className="setting-row__label">
                {tr("Sync across devices", "Auf mehreren Geräten abgleichen")}
              </span>
              <span className="setting-row__desc">
                {tr(
                  "Keep your stores, lists and items in step on all your devices through storage you choose, encrypted end to end. Optional — Aisled works fully without it.",
                  "Halte deine Läden, Listen und Artikel über einen Speicher deiner Wahl auf allen Geräten auf demselben Stand, Ende-zu-Ende verschlüsselt. Optional – Aisled funktioniert auch vollständig ohne.",
                )}
              </span>
            </div>
            <div className="sync-row">
              <span className={`sync-pill sync-pill--${statusSeverity}`}>
                <Cloud size={15} aria-hidden="true" />
                {tr(statusInfo.en, statusInfo.de)}
              </span>
              <button type="button" className="button button--soft button--wide" onClick={onOpenSync}>
                {sync.connected
                  ? tr("Manage cloud sync", "Cloud-Sync verwalten")
                  : tr("Set up cloud sync", "Cloud-Sync einrichten")}
              </button>
            </div>
          </div>
        </section>

        <section className="settings__section" aria-labelledby="settings-backup">
          <h3 id="settings-backup" className="settings__heading">
            {tr("Backup file", "Backupdatei")}
          </h3>
          <div className="setting-row setting-row--stacked">
            <div className="setting-row__text">
              <span className="setting-row__label">
                {tr("Export and import", "Exportieren und importieren")}
              </span>
              <span className="setting-row__desc">
                {tr(
                  "Choose what to save in a file — settings, layouts and colours — and what to take from a backup on this device.",
                  "Wähle, was in einer Datei gespeichert wird – Einstellungen, Layouts und Farben – und was aus einem Backup auf diesem Gerät übernommen wird.",
                )}
              </span>
            </div>
            <div className="setting-actions">
              <button type="button" className="button button--ghost" onClick={onExport}>
                <FileDown size={18} aria-hidden="true" />
                {tr("Export file", "Datei exportieren")}
              </button>
              <button
                type="button"
                className="button button--ghost"
                onClick={() => fileInputRef.current?.click()}
              >
                <FileUp size={18} aria-hidden="true" />
                {tr("Import file", "Datei importieren")}
              </button>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              className="sr-only"
              tabIndex={-1}
              aria-hidden="true"
              onChange={handleFileChosen}
            />
          </div>
        </section>

        <section className="settings__section settings__section--danger" aria-labelledby="settings-reset">
          <h3 id="settings-reset" className="settings__heading settings__heading--danger">
            {tr("Reset", "Zurücksetzen")}
          </h3>
          <div className="setting-row setting-row--stacked">
            <div className="setting-row__text">
              <span className="setting-row__label">
                {tr("Delete everything", "Alles löschen")}
              </span>
              <span className="setting-row__desc">
                {tr(
                  "Removes all stores, lists and colours from this device. You’ll be asked to confirm first.",
                  "Entfernt alle Läden, Listen und Farben von diesem Gerät. Du wirst vorher gefragt.",
                )}
              </span>
            </div>
            <button type="button" className="button button--danger button--wide" onClick={onReset}>
              <RotateCcw size={18} aria-hidden="true" />
              {tr("Reset everything", "Alles zurücksetzen")}
            </button>
          </div>
        </section>
      </div>
    </Dialog>
  );
}
