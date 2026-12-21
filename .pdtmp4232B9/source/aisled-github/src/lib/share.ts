import { Capacitor } from "@capacitor/core";

/** True inside the Android app shell, false in an ordinary browser tab. */
export function isNativeApp(): boolean {
  try {
    return Capacitor.isNativePlatform();
  } catch {
    return false;
  }
}

function slugifyName(name: string, fallback: string): string {
  return (
    name
      .toLowerCase()
      .replace(/ä/g, "ae")
      .replace(/ö/g, "oe")
      .replace(/ü/g, "ue")
      .replace(/ß/g, "ss")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || fallback
  );
}

/**
 * File name for the shared/saved list, e.g. "rewe-list.txt". Umlauts are
 * spelled out first so they survive the ASCII cleanup.
 */
export function shareFilename(storeName: string, fallback: string): string {
  return `${slugifyName(storeName, fallback)}-list.txt`;
}

/**
 * File name for one or several lists: "rewe-list.txt" for a single list,
 * "rewe-dm-lists.txt" when several lists are shared together.
 */
export function shareListFilename(storeNames: string[], fallback: string): string {
  if (storeNames.length <= 1) return shareFilename(storeNames[0] ?? "", fallback);
  const joined = storeNames
    .map((name) => slugifyName(name, ""))
    .filter(Boolean)
    .join("-")
    .slice(0, 60)
    .replace(/-+$/g, "");
  return `${joined || fallback}-lists.txt`;
}

/** Dismissing a share sheet is reported as an error — it is not a failure. */
export function isShareCancel(error: unknown): boolean {
  if (typeof DOMException !== "undefined" && error instanceof DOMException && error.name === "AbortError") {
    return true;
  }
  const message = error instanceof Error ? error.message : typeof error === "string" ? error : "";
  return /cancel|abort|dismiss/i.test(message);
}

export type ShareOutcome = "shared" | "cancelled" | "failed" | "unsupported";

/** Opens the system share sheet (app: Capacitor Share plugin, web: Web Share API). */
export async function shareList(title: string, text: string, dialogTitle: string): Promise<ShareOutcome> {
  if (isNativeApp()) {
    try {
      const { Share } = await import("@capacitor/share");
      await Share.share({ title, text, dialogTitle });
      return "shared";
    } catch (error) {
      return isShareCancel(error) ? "cancelled" : "failed";
    }
  }

  if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
    try {
      await navigator.share({ title, text });
      return "shared";
    } catch (error) {
      return isShareCancel(error) ? "cancelled" : "failed";
    }
  }

  return "unsupported";
}

/** Our own native plugin (mobile/android/.../SaveFilePlugin.java), Android only. */
interface SaveFilePlugin {
  save(options: { filename: string; data: string }): Promise<{ saved: boolean }>;
}

let pickerPlugin: SaveFilePlugin | null = null;

/** Registering twice logs a Capacitor warning, so keep the proxy around. */
function getSaveFilePicker(): SaveFilePlugin {
  pickerPlugin ??= Capacitor.registerPlugin<SaveFilePlugin>("SaveFile");
  return pickerPlugin;
}

function hasSaveFilePicker(): boolean {
  try {
    const headers = (Capacitor as unknown as { PluginHeaders?: Array<{ name: string }> }).PluginHeaders;
    return Array.isArray(headers) && headers.some((header) => header.name === "SaveFile");
  } catch {
    return false;
  }
}

export type SaveOutcome = "saved" | "cancelled" | "failed";

/**
 * Saves the list as a plain-text file.
 *
 * - App (Android): the SaveFile plugin opens the system file browser
 *   ("save as" picker, ACTION_CREATE_DOCUMENT); the user picks a folder and
 *   confirms the file name, and the text is written there.
 * - App without the SaveFile plugin (fallback): the text is written into the
 *   app's Documents folder using the Filesystem plugin.
 * - Browser: an ordinary `.txt` download.
 *
 * A blob download (`<a download>`) does nothing inside the Capacitor WebView,
 * which is why the app never takes the browser path.
 */
export async function saveTextFile(filename: string, text: string): Promise<SaveOutcome> {
  if (isNativeApp()) {
    if (hasSaveFilePicker()) {
      try {
        const result = await getSaveFilePicker().save({ filename, data: text });
        return result?.saved ? "saved" : "cancelled";
      } catch {
        return "failed";
      }
    }

    try {
      const { Filesystem, Directory, Encoding } = await import("@capacitor/filesystem");
      await Filesystem.writeFile({
        path: filename,
        data: text,
        directory: Directory.Documents,
        encoding: Encoding.UTF8,
      });
      return "saved";
    } catch {
      return "failed";
    }
  }

  try {
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    return "saved";
  } catch {
    return "failed";
  }
}
