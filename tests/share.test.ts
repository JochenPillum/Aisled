import { describe, expect, test, vi } from "vitest";
import { Capacitor } from "@capacitor/core";
import { isNativeApp, isShareCancel, saveTextFile, shareFilename, shareList } from "../src/lib/share";

describe("sharing the list", () => {
  test("builds a safe txt file name from the store name", () => {
    expect(shareFilename("REWE", "shopping")).toBe("rewe-list.txt");
    expect(shareFilename("Müller & Söhne", "shopping")).toBe("mueller-soehne-list.txt");
    expect(shareFilename("Straße 12", "shopping")).toBe("strasse-12-list.txt");
    expect(shareFilename("  !!  ", "einkauf")).toBe("einkauf-list.txt");
  });

  test("treats dismissing the share sheet as a cancel, not a failure", () => {
    expect(isShareCancel(new DOMException("Share canceled", "AbortError"))).toBe(true);
    expect(isShareCancel(new Error("Share canceled"))).toBe(true);
    expect(isShareCancel(new Error("Not implemented"))).toBe(false);
  });

  test("reports sharing as unsupported outside the app and without the Web Share API", async () => {
    expect(isNativeApp()).toBe(false);
    expect(await shareList("title", "text", "dialog")).toBe("unsupported");
  });

  test("saves through a browser download when not in the app", async () => {
    const clicked: string[] = [];
    const anchor = {
      href: "",
      download: "",
      click() {
        clicked.push(`${this.download}|${this.href}`);
      },
    };
    const originalCreate = URL.createObjectURL.bind(URL);
    URL.createObjectURL = () => "blob:test";
    URL.revokeObjectURL = () => {};
    vi.stubGlobal("document", { createElement: () => anchor, body: { appendChild() {}, removeChild() {} } });
    vi.stubGlobal("window", { setTimeout: () => 0 });
    try {
      expect(await saveTextFile("rewe-list.txt", "Einkaufsliste")).toBe("saved");
      expect(clicked).toEqual(["rewe-list.txt|blob:test"]);
    } finally {
      URL.createObjectURL = originalCreate;
      vi.unstubAllGlobals();
    }
  });

  test("inside the app, saving opens the system file picker and reports cancel", async () => {
    const calls: Array<{ filename: string; data: string }> = [];
    let answer = { saved: true };
    vi.spyOn(Capacitor, "isNativePlatform").mockReturnValue(true);
    const holder = Capacitor as unknown as { PluginHeaders?: Array<{ name: string }> };
    holder.PluginHeaders = [{ name: "SaveFile" }, { name: "Share" }];
    vi.spyOn(Capacitor, "registerPlugin").mockReturnValue({
      save: async (options: { filename: string; data: string }) => {
        calls.push(options);
        return answer;
      },
    } as never);
    try {
      expect(await saveTextFile("rewe-list.txt", "Einkaufsliste")).toBe("saved");
      expect(calls).toEqual([{ filename: "rewe-list.txt", data: "Einkaufsliste" }]);

      // Back pressed in the file browser: not an error, nothing saved.
      answer = { saved: false };
      expect(await saveTextFile("rewe-list.txt", "Einkaufsliste")).toBe("cancelled");
    } finally {
      vi.restoreAllMocks();
      delete holder.PluginHeaders;
    }
  });

  test("without the picker plugin the app falls back to the Documents folder", async () => {
    vi.spyOn(Capacitor, "isNativePlatform").mockReturnValue(true);
    const holder = Capacitor as unknown as { PluginHeaders?: Array<{ name: string }> };
    holder.PluginHeaders = [];
    const register = vi.spyOn(Capacitor, "registerPlugin");
    try {
      // Capacitor's Filesystem plugin can't run outside a device, so the
      // documents-folder fallback reports a failure here — the point is that it
      // skips the picker plugin and never takes the browser download path.
      expect(await saveTextFile("rewe-list.txt", "Einkaufsliste")).toBe("failed");
      expect(register).not.toHaveBeenCalled();
    } finally {
      vi.restoreAllMocks();
      delete holder.PluginHeaders;
    }
  });
});
