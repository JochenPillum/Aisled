/// <reference types="vite/client" />
import { describe, expect, test } from "vite-plus/test";
import manifestXml from "../mobile/android/app/src/main/AndroidManifest.xml?raw";
import {
  CARD_APPS,
<<<<<<< HEAD
  browserLaunchUrl,
  browserPlatform,
=======
>>>>>>> 9a1d9eaf888fb1214b41f4b11b8f58f5818efa96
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
<<<<<<< HEAD
    expect(CARD_APPS.length).toBe(21);
=======
    expect(CARD_APPS.length).toBe(15);
>>>>>>> 9a1d9eaf888fb1214b41f4b11b8f58f5818efa96
    const packages = CARD_APPS.map((app) => app.packageName);
    expect(new Set(packages).size).toBe(packages.length);
    expect(packages).toContain("de.payback.client.android");
    expect(packages).toContain("com.kaufland.Kaufland");
    expect(packages).toContain("de.aldiNord.android");
    expect(packages).toContain("at.helloagain.muellerde");
<<<<<<< HEAD
    // Added after a store check: only apps with a verified package name.
    expect(packages).toContain("de.hit.android.hitapp");
    expect(packages).toContain("edeka.it.mobileb2c.app.marktkauf");
    expect(packages).toContain("de.budnikowsky.meinbudni");
    expect(packages).toContain("de.biomarkt.loyalty.android");
    expect(packages).toContain("de.wasgau.app");
    expect(packages).toContain("de.feneberg.feneberg");
=======
>>>>>>> 9a1d9eaf888fb1214b41f4b11b8f58f5818efa96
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

<<<<<<< HEAD
describe("opening a card app from a browser tab", () => {
  const androidAgent =
    "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Mobile Safari/537.36";
  const iosAgent =
    "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1";
  const desktopAgent =
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36";

  test("recognises Android and iOS phones from the user agent", () => {
    expect(browserPlatform(androidAgent)).toBe("android");
    expect(browserPlatform(iosAgent)).toBe("ios");
    expect(browserPlatform(desktopAgent)).toBe("other");
  });

  test("only Payback carries a verified deep link", () => {
    const withLink = CARD_APPS.filter((app) => app.deeplinkUrl);
    expect(withLink.map((app) => app.packageName)).toEqual(["de.payback.client.android"]);
    expect(withLink[0].deeplinkUrl).toBe("pbmobil://feed");
  });

  test("Android gets an intent URL, with the scheme when the deep link is known", () => {
    const payback = cardAppByPackage("de.payback.client.android")!;
    expect(browserLaunchUrl(payback, "android")).toBe(
      "intent://feed#Intent;scheme=pbmobil;package=de.payback.client.android;end",
    );
    const rewe = cardAppByPackage("de.rewe.app.mobile")!;
    expect(browserLaunchUrl(rewe, "android")).toBe(
      "intent:#Intent;package=de.rewe.app.mobile;action=android.intent.action.MAIN;category=android.intent.category.LAUNCHER;end",
    );
  });

  test("iOS only tries a known deep link, other platforms try nothing", () => {
    const payback = cardAppByPackage("de.payback.client.android")!;
    const rewe = cardAppByPackage("de.rewe.app.mobile")!;
    expect(browserLaunchUrl(payback, "ios")).toBe("pbmobil://feed");
    expect(browserLaunchUrl(rewe, "ios")).toBeNull();
    expect(browserLaunchUrl(payback, "other")).toBeNull();
    expect(browserLaunchUrl(rewe, "other")).toBeNull();
  });

  test("without a browser window opening stays unavailable", async () => {
    expect(await openCardApp("de.payback.client.android")).toBe("unavailable");
    expect(await openCardApp("com.example.other")).toBe("unavailable");
  });
});

=======
>>>>>>> 9a1d9eaf888fb1214b41f4b11b8f58f5818efa96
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
