import { afterEach, describe, expect, test } from "vite-plus/test";
import { writeStoredValue } from "../src/lib/useLocalStorage";

const scope = globalThis as { window?: unknown };
const originalWindow = scope.window;

afterEach(() => {
  if (originalWindow === undefined) delete scope.window;
  else scope.window = originalWindow;
});

/** A bare stand-in for window.localStorage that records what was stored. */
function fakeStorage(options: { storageThrows?: boolean } = {}) {
  const saved: Record<string, string> = {};
  scope.window = {
    localStorage: {
      getItem(key: string) {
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
  };
  return saved;
}

describe("writeStoredValue", () => {
  test("stores text under its key", () => {
    const saved = fakeStorage();
    writeStoredValue("aisled:theme", "dark");
    expect(saved["aisled:theme"]).toBe("dark");
  });

  test("null removes the key instead of storing anything", () => {
    const saved = fakeStorage();
    saved["aisled:items-draft"] = "{}";
    writeStoredValue("aisled:items-draft", null);
    expect(Object.hasOwn(saved, "aisled:items-draft")).toBe(false);
  });

  test("removing a missing key is harmless", () => {
    const saved = fakeStorage();
    writeStoredValue("aisled:missing", null);
    expect(Object.keys(saved)).toEqual([]);
  });

  test("blocked storage is ignored instead of throwing", () => {
    const saved = fakeStorage({ storageThrows: true });
    expect(() => writeStoredValue("aisled:theme", "light")).not.toThrow();
    expect(() => writeStoredValue("aisled:theme", null)).not.toThrow();
    expect(saved).toEqual({});
  });
});
