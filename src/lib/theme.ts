/**
 * The eight looks Aisled ships with: the standard light paper theme, everyday
 * dark, pure-black OLED, and five themed palettes (two light, three dark).
 */
export type Theme =
  | "light"
  | "dark"
  | "oled"
  | "garden"
  | "neon"
  | "harbor"
  | "midnight"
  | "espresso";

/** Every theme id, in the order the Settings dialog shows them. */
export const THEMES: readonly Theme[] = [
  "light",
  "dark",
  "oled",
  "garden",
  "neon",
  "harbor",
  "midnight",
  "espresso",
];

/** The themes that use a dark colour scheme (light text on dark surfaces). */
export const DARK_THEMES: readonly Theme[] = ["dark", "oled", "midnight", "espresso", "neon"];

/** localStorage key holding the chosen theme (one of THEMES). */
export const THEME_KEY = "aisled:theme";

/**
 * Keys remembering the last chosen look of each kind. The header's sun/moon
 * button uses them so switching light -> dark returns to the dark look you
 * picked last (e.g. Neon wave), and dark -> light to the light look you picked
 * last (e.g. Garden), instead of always the plain dark or light theme.
 */
export const LIGHT_MEMORY_KEY = "aisled:theme-light";
export const DARK_MEMORY_KEY = "aisled:theme-dark";

/** The last chosen light look and the last chosen dark look. */
export interface ThemeMemory {
  light: Theme;
  dark: Theme;
}

/** Reads the remembered light/dark looks; unknown or missing values use the defaults. */
export function loadStoredThemeMemory(): ThemeMemory {
  let light: Theme = "light";
  let dark: Theme = "dark";
  try {
    const savedLight = window.localStorage.getItem(LIGHT_MEMORY_KEY);
    if (isTheme(savedLight) && !isDarkTheme(savedLight)) light = savedLight;
    const savedDark = window.localStorage.getItem(DARK_MEMORY_KEY);
    if (isTheme(savedDark) && isDarkTheme(savedDark)) dark = savedDark;
  } catch {
    // Storage unavailable: fall back to the plain light and dark themes.
  }
  return { light, dark };
}

/** Remembers `theme` as the last chosen look of its kind (light or dark). */
export function rememberTheme(theme: Theme): void {
  try {
    window.localStorage.setItem(isDarkTheme(theme) ? DARK_MEMORY_KEY : LIGHT_MEMORY_KEY, theme);
  } catch {
    // Storage unavailable: the toggle simply uses the defaults next time.
  }
}

/** Browser bar colour that matches each theme. */
export const THEME_COLORS: Record<Theme, string> = {
  light: "#18463b",
  dark: "#0e1a17",
  oled: "#000000",
  garden: "#1f5133",
  neon: "#0b0618",
  harbor: "#1b5273",
  midnight: "#0d1524",
  espresso: "#17110e",
};

/** True for one of the eight known theme ids. */
export function isTheme(value: unknown): value is Theme {
  return typeof value === "string" && (THEMES as readonly string[]).includes(value);
}

/**
 * Picks the theme: a saved choice first, light otherwise. Light is the standard
 * — also on first launch and whatever the device's dark-mode setting is; any
 * other theme only comes from the Settings dialog (or the quick day/night
 * toggle, which switches between light and dark).
 */
export function detectTheme(saved: string | null | undefined): Theme {
  return isTheme(saved) ? saved : "light";
}

/** The theme to start with: the saved choice if there is one, else light. */
export function loadStoredTheme(): Theme {
  try {
    return detectTheme(window.localStorage.getItem(THEME_KEY));
  } catch {
    // Storage unavailable: start light.
    return "light";
  }
}

/** True for the dark looks (everyday dark, OLED black, Midnight, Espresso, Neon wave). */
export function isDarkTheme(theme: Theme): boolean {
  return DARK_THEMES.includes(theme);
}

/**
 * What the header moon/sun button switches to: the last chosen look of the
 * other kind. Pass the remembered looks (`loadStoredThemeMemory()`); without
 * them, or when a remembered value is missing or of the wrong kind, it falls
 * back to the plain dark or light theme.
 */
export function toggleTheme(theme: Theme, lastLight?: string | null, lastDark?: string | null): Theme {
  if (isDarkTheme(theme)) {
    return isTheme(lastLight) && !isDarkTheme(lastLight) ? lastLight : "light";
  }
  return isTheme(lastDark) && isDarkTheme(lastDark) ? lastDark : "dark";
}
