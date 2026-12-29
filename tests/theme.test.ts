import { afterEach, describe, expect, test } from "vite-plus/test";
import {
  DARK_MEMORY_KEY,
  DARK_THEMES,
  LIGHT_MEMORY_KEY,
  THEMES,
  THEME_COLORS,
  THEME_KEY,
  detectTheme,
  isDarkTheme,
  isTheme,
  loadStoredTheme,
  loadStoredThemeMemory,
  rememberTheme,
  toggleTheme,
} from "../src/lib/theme";

const scope = globalThis as { window?: unknown };
const originalWindow = scope.window;

afterEach(() => {
  if (originalWindow === undefined) delete scope.window;
  else scope.window = originalWindow;
});

/** A bare stand-in for the browser globals loadStoredTheme touches. */
function fakeWindow(options: {
  saved?: Record<string, string>;
  storageThrows?: boolean;
  devicePrefersDark?: boolean;
}) {
  const saved = options.saved ?? {};
  scope.window = {
    localStorage: {
      getItem(key: string) {
        if (options.storageThrows) throw new Error("blocked");
        return Object.hasOwn(saved, key) ? saved[key] : null;
      },
      setItem(key: string, value: string) {
        if (options.storageThrows) throw new Error("blocked");
        saved[key] = value;
      },
      removeItem(key: string) {
        if (options.storageThrows) throw new Error("blocked");
        delete saved[key];
      },
    },
    // A dark device setting must never change the first-launch theme.
    matchMedia: () => ({ matches: options.devicePrefersDark ?? false }),
  };
}

describe("detectTheme", () => {
  test("a saved choice is kept", () => {
    expect(detectTheme("dark")).toBe("dark");
    expect(detectTheme("light")).toBe("light");
  });

  test("without a saved choice the standard is light", () => {
    expect(detectTheme(null)).toBe("light");
    expect(detectTheme(undefined)).toBe("light");
    expect(detectTheme("")).toBe("light");
  });

  test("anything unrecognised counts as no saved choice, so light", () => {
    expect(detectTheme("junk")).toBe("light");
    expect(detectTheme("DARK")).toBe("light");
    expect(detectTheme("system")).toBe("light");
  });
});

describe("loadStoredTheme", () => {
  test("reads the saved theme under its own key", () => {
    scope.window = {
      localStorage: { getItem: (key: string) => (key === THEME_KEY ? "dark" : null) },
    };
    expect(THEME_KEY).toBe("aisled:theme");
    expect(loadStoredTheme()).toBe("dark");
  });

  test("starts light on first launch, even on a dark device", () => {
    fakeWindow({ devicePrefersDark: true });
    expect(loadStoredTheme()).toBe("light");
    fakeWindow({});
    expect(loadStoredTheme()).toBe("light");
  });

  test("a saved light choice stays light on a dark device", () => {
    fakeWindow({ saved: { [THEME_KEY]: "light" }, devicePrefersDark: true });
    expect(loadStoredTheme()).toBe("light");
  });

  test("a saved dark choice is restored on a light device", () => {
    fakeWindow({ saved: { [THEME_KEY]: "dark" }, devicePrefersDark: false });
    expect(loadStoredTheme()).toBe("dark");
  });

  test("unrecognised saved values fall back to light", () => {
    fakeWindow({ saved: { [THEME_KEY]: "junk" }, devicePrefersDark: true });
    expect(loadStoredTheme()).toBe("light");
  });

  test("blocked storage starts light instead of throwing", () => {
    fakeWindow({ storageThrows: true, devicePrefersDark: true });
    expect(loadStoredTheme()).toBe("light");
  });
});

describe("the theme list", () => {
  test("ships the standard three plus five themed looks, each with a bar colour", () => {
    expect(THEMES).toEqual([
      "light",
      "dark",
      "oled",
      "garden",
      "neon",
      "harbor",
      "midnight",
      "espresso",
    ]);
    for (const theme of THEMES) {
      expect(isTheme(theme)).toBe(true);
      expect(THEME_COLORS[theme]).toMatch(/^#[0-9a-f]{6}$/);
    }
    expect(new Set(THEMES).size).toBe(8);
  });

  test("isTheme rejects anything that is not a known id", () => {
    expect(isTheme("sepia")).toBe(false);
    expect(isTheme("Light")).toBe(false);
    expect(isTheme(null)).toBe(false);
    expect(isTheme(3)).toBe(false);
  });

  test.each(THEMES)("detectTheme keeps a saved %s choice", (theme) => {
    expect(detectTheme(theme)).toBe(theme);
  });

  test("unrecognised saved values still fall back to light", () => {
    expect(detectTheme("sepia")).toBe("light");
    expect(detectTheme("Midnight")).toBe("light");
  });
});

describe("dark and light themes", () => {
  test("dark, OLED black, Midnight, Espresso and Neon wave are the dark looks", () => {
    expect(DARK_THEMES).toEqual(["dark", "oled", "midnight", "espresso", "neon"]);
    for (const theme of THEMES) {
      expect(isDarkTheme(theme)).toBe(DARK_THEMES.includes(theme));
    }
    expect(isDarkTheme("garden")).toBe(false);
    expect(isDarkTheme("neon")).toBe(true);
    expect(isDarkTheme("harbor")).toBe(false);
  });

  test("without a memory the header toggle goes light to dark and every dark look to light", () => {
    expect(toggleTheme("light")).toBe("dark");
    expect(toggleTheme("garden")).toBe("dark");
    expect(toggleTheme("harbor")).toBe("dark");
    for (const theme of DARK_THEMES) expect(toggleTheme(theme)).toBe("light");
  });

  test("the header toggle returns to the last chosen look of the other kind", () => {
    // Light -> Neon wave -> Light -> Neon wave (not the plain dark theme).
    expect(toggleTheme("light", "light", "neon")).toBe("neon");
    expect(toggleTheme("neon", "light", "neon")).toBe("light");
    // The last light look is remembered too: Garden survives the round trip.
    expect(toggleTheme("garden", "garden", "midnight")).toBe("midnight");
    expect(toggleTheme("midnight", "garden", "midnight")).toBe("garden");
    // Every dark look round-trips back to every light look.
    for (const light of THEMES.filter((theme) => !isDarkTheme(theme))) {
      for (const dark of DARK_THEMES) {
        expect(toggleTheme(light, light, dark)).toBe(dark);
        expect(toggleTheme(dark, light, dark)).toBe(light);
      }
    }
  });

  test("the header toggle ignores a remembered value of the wrong kind or an unknown id", () => {
    expect(toggleTheme("light", "light", "garden")).toBe("dark");
    expect(toggleTheme("light", "light", "sepia")).toBe("dark");
    expect(toggleTheme("light", "light", null)).toBe("dark");
    expect(toggleTheme("neon", "neon", "neon")).toBe("light");
    expect(toggleTheme("neon", "oled", "neon")).toBe("light");
    expect(toggleTheme("neon", undefined, undefined)).toBe("light");
  });

  test("the remembered light and dark looks are stored separately", () => {
    fakeWindow({});
    expect(loadStoredThemeMemory()).toEqual({ light: "light", dark: "dark" });
    rememberTheme("garden");
    rememberTheme("neon");
    fakeWindow({ saved: { [LIGHT_MEMORY_KEY]: "garden", [DARK_MEMORY_KEY]: "neon" } });
    expect(loadStoredThemeMemory()).toEqual({ light: "garden", dark: "neon" });
    // Picking another look of the same kind replaces only that kind.
    rememberTheme("harbor");
    expect(loadStoredThemeMemory()).toEqual({ light: "harbor", dark: "neon" });
    expect(loadStoredThemeMemory().dark).toBe("neon");
  });

  test("bad or blocked theme memory falls back to the plain light and dark looks", () => {
    fakeWindow({ saved: { [LIGHT_MEMORY_KEY]: "neon", [DARK_MEMORY_KEY]: "garden" } });
    expect(loadStoredThemeMemory()).toEqual({ light: "light", dark: "dark" });
    fakeWindow({ saved: { [LIGHT_MEMORY_KEY]: "sepia", [DARK_MEMORY_KEY]: "junk" } });
    expect(loadStoredThemeMemory()).toEqual({ light: "light", dark: "dark" });
    fakeWindow({ storageThrows: true });
    expect(loadStoredThemeMemory()).toEqual({ light: "light", dark: "dark" });
    expect(() => rememberTheme("neon")).not.toThrow();
  });

  test("a saved themed look is restored on first paint", () => {
    fakeWindow({ saved: { [THEME_KEY]: "midnight" } });
    expect(loadStoredTheme()).toBe("midnight");
    fakeWindow({ saved: { [THEME_KEY]: "garden" } });
    expect(loadStoredTheme()).toBe("garden");
    fakeWindow({ saved: { [THEME_KEY]: "neon" } });
    expect(loadStoredTheme()).toBe("neon");
  });
});
