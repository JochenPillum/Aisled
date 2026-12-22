import { afterEach, describe, expect, test } from "vite-plus/test";
import { THEME_KEY, detectTheme, loadStoredTheme } from "../src/lib/theme";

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
