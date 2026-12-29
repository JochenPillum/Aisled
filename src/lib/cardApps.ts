import { Capacitor } from "@capacitor/core";
import { isNativeApp } from "./share";

/** A customer-card (loyalty) app Aisled can open. */
export interface CardApp {
  /** Brand shown in the chooser and on the finished-list button. */
  name: string;
  /** Android package name; also what is saved on the store's layout. */
  packageName: string;
<<<<<<< HEAD
  /**
   * Custom URL scheme that opens the app on a phone (e.g. `pbmobil://feed`),
   * used by the browser version on Android (wrapped in an `intent:` link) and
   * on iOS (opened directly). Only set when the scheme was verified on the
   * brand's own site or app links: an unknown scheme makes Safari show an
   * error and sends Chrome to nothing. Apps without one still launch by
   * package name on Android, but cannot be tried on iOS.
   */
  deeplinkUrl?: string;
=======
>>>>>>> 9a1d9eaf888fb1214b41f4b11b8f58f5818efa96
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
<<<<<<< HEAD
  // Deep link taken from payback.de (appDeeplink field) — opens the app's home tab.
  { name: "Payback", packageName: "de.payback.client.android", deeplinkUrl: "pbmobil://feed" },
=======
  { name: "Payback", packageName: "de.payback.client.android" },
>>>>>>> 9a1d9eaf888fb1214b41f4b11b8f58f5818efa96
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
<<<<<<< HEAD
  { name: "HIT", packageName: "de.hit.android.hitapp" },
  { name: "Marktkauf", packageName: "edeka.it.mobileb2c.app.marktkauf" },
  { name: "BUDNI", packageName: "de.budnikowsky.meinbudni" },
  { name: "denn's", packageName: "de.biomarkt.loyalty.android" },
  { name: "Wasgau", packageName: "de.wasgau.app" },
  { name: "Feneberg", packageName: "de.feneberg.feneberg" },
=======
>>>>>>> 9a1d9eaf888fb1214b41f4b11b8f58f5818efa96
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

<<<<<<< HEAD
/** The phone platform a browser tab runs on, judged by its user agent. */
export type BrowserPlatform = "android" | "ios" | "other";

export function browserPlatform(userAgent: string): BrowserPlatform {
  if (/Android/i.test(userAgent)) return "android";
  // iPadOS 13+ reports a desktop Mac user agent; touch support gives it away,
  // but at launch time only the user agent is available here.
  if (/iPhone|iPad|iPod/i.test(userAgent)) return "ios";
  return "other";
}

/** Everything after the `scheme:` of a custom URL, e.g. `feed` for `pbmobil://feed`. */
function deeplinkRest(url: string): { scheme: string; rest: string } | null {
  const match = /^([a-zA-Z][a-zA-Z0-9+.-]*):(.*)$/.exec(url);
  if (!match) return null;
  return { scheme: match[1], rest: match[2].replace(/^\/+/, "") };
}

/**
 * The URL a browser tab should navigate to in order to try opening the app,
 * or null when there is nothing safe to try.
 *
 * Android: an `intent:` URL. With a verified deep link the scheme is passed
 * to the app (`intent://feed#Intent;scheme=pbmobil;package=…;end`); without
 * one the package's launcher activity is requested directly. Chrome only
 * starts activities that are exported as browsable, so package-only launch
 * is best effort — some apps are simply not reachable from a web page.
 *
 * iOS: Safari can only try a verified custom scheme; there is no way to open
 * an app by its App Store id or bundle id from a web page.
 */
export function browserLaunchUrl(app: CardApp, platform: BrowserPlatform): string | null {
  if (platform === "android") {
    if (app.deeplinkUrl) {
      const link = deeplinkRest(app.deeplinkUrl);
      if (link) {
        return `intent://${link.rest}#Intent;scheme=${link.scheme};package=${app.packageName};end`;
      }
    }
    return `intent:#Intent;package=${app.packageName};action=android.intent.action.MAIN;category=android.intent.category.LAUNCHER;end`;
  }
  if (platform === "ios") {
    return app.deeplinkUrl ?? null;
  }
  return null;
}

/**
 * Tries to open the app from a browser tab. Navigating away is the only way
 * a web page can ask a phone to start an app: if the app opens, the page is
 * hidden or blurred right away ("opened"); if nothing happens within about a
 * second and a half the attempt counts as "failed" and the page stays put.
 */
function tryOpenInBrowser(app: CardApp): Promise<OpenCardAppOutcome> {
  const platform = browserPlatform(navigator.userAgent);
  const url = browserLaunchUrl(app, platform);
  if (!url) return Promise.resolve("unavailable");
  return new Promise((resolve) => {
    let settled = false;
    const finish = (outcome: OpenCardAppOutcome) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", onHidden);
      window.removeEventListener("blur", onHidden);
      resolve(outcome);
    };
    const onVisibility = () => {
      if (document.visibilityState === "hidden") finish("opened");
    };
    const onHidden = () => finish("opened");
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", onHidden);
    window.addEventListener("blur", onHidden);
    const timer = window.setTimeout(() => finish("failed"), 1600);
    try {
      window.location.href = url;
    } catch {
      finish("failed");
    }
  });
}

=======
>>>>>>> 9a1d9eaf888fb1214b41f4b11b8f58f5818efa96
function errorCode(error: unknown): string {
  if (error && typeof error === "object" && "code" in error) {
    const code = (error as { code?: unknown }).code;
    if (typeof code === "string") return code;
  }
  return "";
}

/**
<<<<<<< HEAD
 * Opens a customer-card app. Inside the Android app the CardApp plugin starts
 * the package's launch intent. In a browser tab it tries the platform's
 * deep link / `intent:` URL (see `browserLaunchUrl`), which only phones can
 * follow; on a desktop or for an app with no usable link it reports
 * "unavailable" so the app can explain where the button works.
 */
export async function openCardApp(packageName: string): Promise<OpenCardAppOutcome> {
  if (isNativeApp()) {
    try {
      const result = await getCardAppPlugin().open({ packageName });
      return result?.opened ? "opened" : "failed";
    } catch (error) {
      return errorCode(error) === "NOT_INSTALLED" ? "not-installed" : "failed";
    }
  }
  if (typeof navigator === "undefined" || typeof window === "undefined" || typeof document === "undefined") {
    return "unavailable";
  }
  const app = cardAppByPackage(packageName);
  if (!app) return "unavailable";
  return tryOpenInBrowser(app);
=======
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
>>>>>>> 9a1d9eaf888fb1214b41f4b11b8f58f5818efa96
}
