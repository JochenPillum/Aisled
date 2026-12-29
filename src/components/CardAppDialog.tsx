import { useEffect, useState } from "react";
import { Check, CreditCard, ExternalLink } from "lucide-react";
import { CARD_APPS, listAvailableCardApps, type CardApp } from "../lib/cardApps";
import { isNativeApp } from "../lib/share";
import { useI18n } from "../lib/i18n";
import { Dialog } from "./Dialogs";

interface CardAppDialogProps {
  /** Package name saved before, ticked in the list. */
  selected: string | null;
  onSelect: (packageName: string) => void;
  onClose: () => void;
}

/**
 * Chooser behind the customer-card tickbox in the layout editor. The Android
 * app lists only the supported apps installed on the device; in a browser all
 * of them are shown (nothing can be checked there), with a note saying so.
 */
/** Installed card apps (Android) or the full catalog (browser); null while loading. */
function useAvailableCardApps(): CardApp[] | null {
  const [apps, setApps] = useState<CardApp[] | null>(null);

  useEffect(() => {
    let cancelled = false;
    void listAvailableCardApps().then((list) => {
      if (!cancelled) setApps(list);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return apps;
}

export function CardAppDialog({ selected, onSelect, onClose }: CardAppDialogProps) {
  const { tr } = useI18n();
  const native = isNativeApp();
  const apps = useAvailableCardApps();

  const empty = apps !== null && apps.length === 0;

  return (
    <Dialog
      title={tr("Choose a customer-card app", "Kundenkarten-App wählen")}
      description={tr(
        "This app opens from a button on the List step as soon as every item of this store’s list is ticked off.",
        "Diese App öffnet sich über einen Button in Schritt 3, sobald alle Artikel der Liste dieses Ladens abgehakt sind.",
      )}
      size="sm"
      onClose={onClose}
    >
      {apps === null ? (
        <p className="card-app-dialog__note" role="status">
          {tr("Looking for apps on this device…", "Suche nach Apps auf diesem Gerät…")}
        </p>
      ) : empty ? (
        <p className="card-app-dialog__note" role="status">
          {tr(
            "None of the supported customer-card apps was found on this device. Install your store’s app, then tick the box again.",
            "Auf diesem Gerät wurde keine der unterstützten Kundenkarten-Apps gefunden. Installiere die App deines Ladens und hake das Kästchen dann erneut ab.",
          )}
        </p>
      ) : (
        <div
          className="card-app-list"
          role="radiogroup"
          aria-label={tr("Customer-card apps", "Kundenkarten-Apps")}
        >
          {apps.map((app, index) => {
            const active = app.packageName === selected;
            return (
              <button
                key={app.packageName}
                type="button"
                role="radio"
                aria-checked={active}
                className={`card-app-option${active ? " is-active" : ""}`}
                onClick={() => onSelect(app.packageName)}
                data-autofocus={index === 0 ? "" : undefined}
              >
                <CreditCard size={19} aria-hidden="true" />
                <span className="card-app-option__name">{app.name}</span>
                {active && <Check size={18} strokeWidth={3} aria-hidden="true" />}
              </button>
            );
          })}
        </div>
      )}

      {!native && apps !== null && apps.length > 0 && (
        <p className="form-hint">
          {tr(
<<<<<<< HEAD
            "In a browser the button tries the app’s link on Android and iPhone, where one is known; the Aisled Android app can open any installed card app. The choice is saved with this store either way.",
            "Im Browser versucht der Button den Link der App auf Android und iPhone, sofern einer bekannt ist; die Aisled-Android-App kann jede installierte Kundenkarten-App öffnen. Die Auswahl wird trotzdem beim Laden gespeichert.",
=======
            "In the browser the app can’t be opened from Aisled; the button works in the Android app. The choice is saved with this store either way.",
            "Im Browser lässt sich die App nicht aus Aisled heraus öffnen; der Button funktioniert in der Android-App. Die Auswahl wird trotzdem beim Laden gespeichert.",
>>>>>>> 9a1d9eaf888fb1214b41f4b11b8f58f5818efa96
          )}
        </p>
      )}

      <div className="dialog__actions dialog__actions--end">
        <button type="button" className="button button--ghost" onClick={onClose}>
          {empty ? tr("Close", "Schließen") : tr("Cancel", "Abbrechen")}
        </button>
      </div>
    </Dialog>
  );
}

interface CardAppPromptDialogProps {
  /** The store's chosen customer-card app. */
  app: CardApp;
  /** Opens the app (or explains in the browser why it can't). */
  onOpen: () => void;
  onClose: () => void;
}

/**
 * Asks about the customer card the moment the last item of a list is ticked
 * off. "Not now" simply closes it; the button on the finished list stays, so
 * the card app can still be opened later.
 */
export function CardAppPromptDialog({ app, onOpen, onClose }: CardAppPromptDialogProps) {
  const { tr } = useI18n();
  return (
    <Dialog
      title={tr("Customer Card", "Kundenkarte")}
      description={tr(
        "Everything on the list is ticked off. Do you want to open your customer card?",
        "Alles auf der Liste ist abgehakt. Möchtest du deine Kundenkarte öffnen?",
      )}
      size="sm"
      onClose={onClose}
    >
      <div className="card-app-prompt">
        <span className="card-app-prompt__icon" aria-hidden="true">
          <CreditCard size={20} />
        </span>
        <strong>{app.name}</strong>
      </div>
      <div className="dialog__actions dialog__actions--end">
        <button type="button" className="button button--ghost" onClick={onClose} data-autofocus>
          {tr("Not now", "Nicht jetzt")}
        </button>
        <button type="button" className="button button--primary" onClick={onOpen}>
          {tr(`Open ${app.name}`, `${app.name} öffnen`)}
        </button>
      </div>
    </Dialog>
  );
}

interface CardAppLauncherDialogProps {
  /** Opens the tapped app (or explains in the browser why it can't). */
  onOpen: (packageName: string) => void;
  onClose: () => void;
}

/**
 * Launcher behind the button on the start page: lists every supported
 * customer-card app installed on the device (Android) and opens the one that
<<<<<<< HEAD
 * is tapped. In a browser all apps are listed with a note that opening there
 * tries each app's link on Android and iPhone.
=======
 * is tapped. In a browser all apps are listed with a note that opening only
 * works in the Android app.
>>>>>>> 9a1d9eaf888fb1214b41f4b11b8f58f5818efa96
 */
export function CardAppLauncherDialog({ onOpen, onClose }: CardAppLauncherDialogProps) {
  const { tr } = useI18n();
  const native = isNativeApp();
  const apps = useAvailableCardApps();

  const empty = apps !== null && apps.length === 0;

  return (
    <Dialog
      title={tr("Customer-card apps", "Kundenkarten-Apps")}
      description={tr(
        "Apps installed on this device that Aisled can open. Tap one to switch to it.",
        "Apps auf diesem Gerät, die Aisled öffnen kann. Tippe auf eine, um zu ihr zu wechseln.",
      )}
      size="sm"
      onClose={onClose}
    >
      {apps === null ? (
        <p className="card-app-dialog__note" role="status">
          {tr("Looking for apps on this device…", "Suche nach Apps auf diesem Gerät…")}
        </p>
      ) : empty ? (
        <p className="card-app-dialog__note" role="status">
          {tr(
            "None of the supported customer-card apps was found on this device. Install your store’s app and try again.",
            "Auf diesem Gerät wurde keine der unterstützten Kundenkarten-Apps gefunden. Installiere die App deines Ladens und versuche es erneut.",
          )}
        </p>
      ) : (
        <div className="card-app-list" role="list" aria-label={tr("Customer-card apps", "Kundenkarten-Apps")}>
          {apps.map((app, index) => (
            <button
              key={app.packageName}
              type="button"
              role="listitem"
              className="card-app-option card-app-option--launch"
              onClick={() => onOpen(app.packageName)}
              data-autofocus={index === 0 ? "" : undefined}
            >
              <CreditCard size={19} aria-hidden="true" />
              <span className="card-app-option__name">{app.name}</span>
              <ExternalLink size={17} aria-hidden="true" />
            </button>
          ))}
        </div>
      )}

      {empty && (
        <p className="card-app-dialog__note">
          {tr(
            "Supported apps: ",
            "Unterstützte Apps: ",
          )}
          {CARD_APPS.map((app) => app.name).join(", ")}
        </p>
      )}

      {!native && apps !== null && apps.length > 0 && (
        <p className="form-hint">
          {tr(
<<<<<<< HEAD
            "In a browser the launcher tries each app’s link on Android and iPhone, where one is known; the Aisled Android app opens every installed card app.",
            "Im Browser versucht der Launcher den Link der jeweiligen App auf Android und iPhone, sofern einer bekannt ist; die Aisled-Android-App öffnet jede installierte Kundenkarten-App.",
=======
            "In the browser the app can’t be opened from Aisled; the launcher works in the Android app.",
            "Im Browser lässt sich die App nicht aus Aisled heraus öffnen; der Launcher funktioniert in der Android-App.",
>>>>>>> 9a1d9eaf888fb1214b41f4b11b8f58f5818efa96
          )}
        </p>
      )}

      <div className="dialog__actions dialog__actions--end">
        <button type="button" className="button button--ghost" onClick={onClose}>
          {tr("Close", "Schließen")}
        </button>
      </div>
    </Dialog>
  );
}
