/** Light, dark, or pure-black OLED interface. */
export type Theme = "light" | "dark" | "oled";

/** localStorage key holding the chosen theme ("light", "dark" or "oled"). */
export const THEME_KEY = "aisled:theme";

/** Browser bar colour that matches each theme. */
export const THEME_COLORS: Record<Theme, string> = {
  light: "#18463b",
  dark: "#0e1a17",
  oled: "#000000",
};

/**
 * Picks the theme: a saved choice first, light otherwise. Light is the standard
 * — also on first launch and whatever the device's dark-mode setting is; dark
 * or OLED black only come from the toggle or the Settings dialog.
 */
export function detectTheme(saved: string | null | undefined): Theme {
  if (saved === "dark" || saved === "oled") return saved;
  return "light";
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

/** True for both dark looks (everyday dark and OLED black). */
export function isDarkTheme(theme: Theme): boolean {
  return theme !== "light";
}

/** What the header moon/sun button switches to: light, or back to dark when light. */
export function toggleTheme(theme: Theme): Theme {
  return theme === "light" ? "dark" : "light";
}
