import { Capacitor } from "@capacitor/core";
import { isNativeApp } from "./share";

/** A customer-card (loyalty) app Aisled can open. */
export interface CardApp {
  /** Brand shown in the chooser and on the finished-list button. */
  name: string;
  /** Android package name; also what is saved on the store's layout. */
  packageName: string;
}

/**
 * Customer-card apps Aisled can open, in the order the chooser lists them.
 * Brand names stay the same in English and German.
 *
 * The same packages are declared in
 * mobile/android/app/src/main/AndroidManifest.xml (<queries>): without that,
 * Android 11+ hides installed apps that Aisled asks the package manager about.
 * Both lists must be kept in step — tests/cardApps.test.ts checks every
 * package here has a <package> entry there.
 */
export const CARD_APPS: readonly CardApp[] = [
  { name: "Payback", packageName: "de.payback.client.android" },
  { name: "Kaufland", packageName: "com.kaufland.Kaufland" },
  { name: "Lidl Plus", packageName: "com.lidl.eci.lidlplus" },
  { name: "REWE", packageName: "de.rewe.app.mobile" },
  { name: "Mein dm", packageName: "de.dm.meindm.android" },
  { name: "Rossmann", packageName: "de.rossmann.app.android" },
  { name: "ALDI SÜD", packageName: "de.apptiv.business.android.aldi_de" },
  { name: "EDEKA", packageName: "de.edeka.genuss" },
  { name: "Netto", packageName: "com.valuephone.vpnetto" },
  { name: "PENNY", packageName: "de.penny.app" },
  { name: "ALDI Nord", packageName: "de.aldiNord.android" },
  { name: "Müller", packageName: "at.helloagain.muellerde" },
  { name: "NORMA", packageName: "de.online.norma" },
  { name: "Globus", packageName: "de.globus.meinglobus" },
  { name: "famila", packageName: "de.bela.mobile.familago" },
];

/** The catalog entry for a saved package name, or null when it isn't one of ours. */
export function cardAppByPackage(packageName: string | null | undefined): CardApp | null {
  if (!packageName) return null;
  return CARD_APPS.find((app) => app.packageName === packageName) ?? null;
}

/**
 * Keeps only package names from the list above (saved data, sync records and
 * backups can carry anything); returns null for everything else.
 */
export function normalizeCardApp(value: unknown): string | null {
  return typeof value === "string" && CARD_APPS.some((app) => app.packageName === value)
    ? value
    : null;
}

/** Our own native plugin (mobile/android/.../CardAppPlugin.java), Android only. */
interface CardAppPlugin {
  installed(options: { packages: string[] }): Promise<{ packages: string[] }>;
  open(options: { packageName: string }): Promise<{ opened: boolean }>;
}

let cardAppPlugin: CardAppPlugin | null = null;

/** Registering twice logs a Capacitor warning, so keep the proxy around. */
function getCardAppPlugin(): CardAppPlugin {
  cardAppPlugin ??= Capacitor.registerPlugin<CardAppPlugin>("CardApp");
  return cardAppPlugin;
}

/**
 * Card apps offered in the chooser. In the Android app only apps that are
 * actually installed are listed (the CardApp plugin asks the package manager);
 * in a browser every app from the list is offered, because nothing can be
 * checked there. An unknown or failing plugin offers nothing rather than
 * apps that cannot be opened.
 */
export async function listAvailableCardApps(): Promise<CardApp[]> {
  if (!isNativeApp()) return [...CARD_APPS];
  try {
    const result = await getCardAppPlugin().installed({
      packages: CARD_APPS.map((app) => app.packageName),
    });
    const installed = new Set(result?.packages ?? []);
    return CARD_APPS.filter((app) => installed.has(app.packageName));
  } catch {
    return [];
  }
}

export type OpenCardAppOutcome = "opened" | "unavailable" | "not-installed" | "failed";

function errorCode(error: unknown): string {
  if (error && typeof error === "object" && "code" in error) {
    const code = (error as { code?: unknown }).code;
    if (typeof code === "string") return code;
  }
  return "";
}

/**
 * Opens a customer-card app. Only the Android app can do this (the CardApp
 * plugin starts the package's launch intent); a browser tab reports
 * "unavailable" so the app can explain where the button works.
 */
export async function openCardApp(packageName: string): Promise<OpenCardAppOutcome> {
  if (!isNativeApp()) return "unavailable";
  try {
    const result = await getCardAppPlugin().open({ packageName });
    return result?.opened ? "opened" : "failed";
  } catch (error) {
    return errorCode(error) === "NOT_INSTALLED" ? "not-installed" : "failed";
  }
}
