/// <reference types="vite/client" />
import { describe, expect, test } from "vite-plus/test";
import manifestXml from "../mobile/android/app/src/main/AndroidManifest.xml?raw";
import {
  CARD_APPS,
  cardAppByPackage,
  listAvailableCardApps,
  normalizeCardApp,
  openCardApp,
} from "../src/lib/cardApps";
import { mergeImportedData } from "../src/lib/backup";
import {
  activeLayout,
  createAppData,
  createLayout,
  parseStoredData,
  typicalSections,
  type AppData,
} from "../src/lib/groceries";
import { dataToRecords, recordsToData, type RawRecords } from "../src/lib/sync";

/** Package names declared in <queries> of the Android manifest. */
function manifestPackages(): string[] {
  return [...manifestXml.matchAll(/<package\s+android:name="([^"]+)"/g)].map((match) => match[1]);
}

function rawOf(records: ReturnType<typeof dataToRecords>): RawRecords {
  return {
    layouts: records.layouts as unknown as Record<string, unknown>[],
    lists: records.lists as unknown as Record<string, unknown>[],
    items: records.items as unknown as Record<string, unknown>[],
  };
}

function dataWithCardApp(): AppData {
  const rewards = { ...createLayout("REWE"), cardApp: "de.rewe.app.mobile" };
  const plain = createLayout("dm", "drugstore");
  return { version: 1, layouts: [rewards, plain], activeLayoutId: rewards.id };
}

describe("customer-card app catalog", () => {
  test("lists the supported stores with unique package names", () => {
    expect(CARD_APPS.length).toBe(15);
    const packages = CARD_APPS.map((app) => app.packageName);
    expect(new Set(packages).size).toBe(packages.length);
    expect(packages).toContain("de.payback.client.android");
    expect(packages).toContain("com.kaufland.Kaufland");
    expect(packages).toContain("de.aldiNord.android");
    expect(packages).toContain("at.helloagain.muellerde");
  });

  test("the Android manifest declares exactly the same packages", () => {
    const declared = manifestPackages();
    expect(declared.slice().sort()).toEqual(CARD_APPS.map((app) => app.packageName).sort());
  });

  test("finds apps by package name and drops anything unknown", () => {
    expect(cardAppByPackage("de.rewe.app.mobile")?.name).toBe("REWE");
    expect(cardAppByPackage("com.example.other")).toBeNull();
    expect(cardAppByPackage(null)).toBeNull();
    expect(cardAppByPackage(undefined)).toBeNull();
    expect(normalizeCardApp("com.lidl.eci.lidlplus")).toBe("com.lidl.eci.lidlplus");
    expect(normalizeCardApp("com.example.other")).toBeNull();
    expect(normalizeCardApp(42)).toBeNull();
    expect(normalizeCardApp(undefined)).toBeNull();
  });

  test("outside the Android app every supported app is listed and opening is unavailable", async () => {
    expect((await listAvailableCardApps()).map((app) => app.packageName)).toEqual(
      CARD_APPS.map((app) => app.packageName),
    );
    expect(await openCardApp("de.rewe.app.mobile")).toBe("unavailable");
  });
});

describe("customer-card app on a layout", () => {
  test("a new layout starts without a card app", () => {
    expect(createLayout("REWE").cardApp).toBeNull();
    expect(createAppData(createLayout("REWE")).layouts[0].cardApp).toBeNull();
  });

  test("saved data keeps a known card app and drops unknown ones", () => {
    const saved = {
      version: 1,
      layouts: [
        { ...createLayout("REWE"), cardApp: "de.rewe.app.mobile" },
        { ...createLayout("dm", "drugstore"), cardApp: "com.example.other" },
        { ...createLayout("Old"), cardApp: 7 },
      ],
      activeLayoutId: "x",
      items: [],
    };
    const parsed = parseStoredData(saved);
    expect(parsed?.layouts.map((layout) => layout.cardApp)).toEqual([
      "de.rewe.app.mobile",
      null,
      null,
    ]);
  });

  test("an older single-store save has no card app", () => {
    const parsed = parseStoredData({
      version: 1,
      storeName: "Old Store",
      sections: typicalSections(),
      items: [],
    });
    expect(parsed && activeLayout(parsed).cardApp).toBeNull();
  });
});

describe("customer-card app in sync records and backups", () => {
  test("sync records carry the card app and rebuild it", () => {
    const records = dataToRecords(dataWithCardApp());
    expect(records.layouts.map((layout) => layout.cardApp)).toEqual(["de.rewe.app.mobile", null]);
    const rebuilt = recordsToData(rawOf(records));
    expect(rebuilt?.layouts.map((layout) => layout.cardApp)).toEqual(["de.rewe.app.mobile", null]);
  });

  test("unknown card apps from other devices are ignored", () => {
    const records = dataToRecords(dataWithCardApp());
    const raw: RawRecords = {
      layouts: records.layouts.map((layout, index) =>
        index === 0 ? { ...layout, cardApp: "com.example.other" } : { ...layout, cardApp: 12 },
      ) as unknown as Record<string, unknown>[],
      lists: rawOf(records).lists,
      items: rawOf(records).items,
    };
    const rebuilt = recordsToData(raw);
    expect(rebuilt?.layouts.map((layout) => layout.cardApp)).toEqual([null, null]);
  });

  test("an imported backup copy keeps the card app", () => {
    const current = createAppData(createLayout("Corner shop"));
    const { data } = mergeImportedData(current, dataWithCardApp());
    expect(data.layouts.map((layout) => layout.cardApp)).toEqual([
      null,
      "de.rewe.app.mobile",
      null,
    ]);
  });
});
