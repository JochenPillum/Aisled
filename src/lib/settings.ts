import { createContext, useContext } from "react";
import type { Theme } from "./theme";

/** The switches in the Settings dialog (besides the theme, which has its own key). */
export interface Preferences {
  /** Accessibility: bigger text and bigger controls everywhere. */
  largerView: boolean;
  /** Accessibility: a colour-blind-friendly palette + border pattern per stop. */
  colorblind: boolean;
  /** List: ticked-off items sink to the bottom so the next item stays on top. */
  moveChecked: boolean;
}

/** localStorage key holding the JSON preferences object. */
export const SETTINGS_KEY = "aisled:settings";

export const DEFAULT_PREFERENCES: Preferences = {
  largerView: false,
  colorblind: false,
  moveChecked: false,
};

/** Reads stored preferences; anything missing, unreadable or junk is simply off. */
export function parsePreferences(raw: string | null | undefined): Preferences {
  if (!raw) return DEFAULT_PREFERENCES;
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    return DEFAULT_PREFERENCES;
  }
  if (!value || typeof value !== "object") return DEFAULT_PREFERENCES;
  const record = value as Record<string, unknown>;
  return {
    largerView: record.largerView === true,
    colorblind: record.colorblind === true,
    moveChecked: record.moveChecked === true,
  };
}

export function loadStoredPreferences(): Preferences {
  try {
    return parsePreferences(window.localStorage.getItem(SETTINGS_KEY));
  } catch {
    // Storage unavailable: the standard (everything off) applies.
    return DEFAULT_PREFERENCES;
  }
}

export function serializePreferences(prefs: Preferences): string {
  return JSON.stringify({ version: 1, ...prefs });
}

export interface SettingsValue {
  prefs: Preferences;
  theme: Theme;
  setPref: <K extends keyof Preferences>(key: K, value: boolean) => void;
}

export const SettingsContext = createContext<SettingsValue>({
  prefs: DEFAULT_PREFERENCES,
  theme: "light",
  setPref: () => {},
});

export function useSettings(): SettingsValue {
  return useContext(SettingsContext);
}
