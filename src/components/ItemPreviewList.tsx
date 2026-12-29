import {
  displaySectionName,
  formatQuantity,
  sectionColors,
} from "../lib/groceries";
import { useI18n } from "../lib/i18n";
import { useSettings } from "../lib/settings";
import type { PreviewLine } from "../lib/itemsPreview";
import type { Section } from "../lib/groceries";

interface ItemPreviewListProps {
  preview: PreviewLine[];
  sections: Section[];
  /** Called with the preview key and the stop picked for it. */
  onAssign: (key: string, sectionId: string) => void;
}

/**
 * The "Here's how Aisled reads it" rows: matched lines show their stop's
 * colour, open lines show the stop chooser (or "fits more than one"). Used on
 * the Items step and in the quick-add box on the List step.
 */
export function ItemPreviewList({ preview, sections, onAssign }: ItemPreviewListProps) {
  const { lang, tr } = useI18n();
  const { prefs, theme } = useSettings();
  const colorblind = prefs.colorblind;

  return (
    <ul className="parse-list">
      {preview.map((entry) => {
        const colors = entry.section
          ? sectionColors(entry.section.type, colorblind, theme, entry.section.color)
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
                onChange={(event) => onAssign(entry.key, event.target.value)}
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
                onChange={(event) => onAssign(entry.key, event.target.value)}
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
  );
}
