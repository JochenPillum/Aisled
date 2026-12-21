import { describe, expect, test } from "vite-plus/test";
import { summarizeData } from "../src/lib/backup";
import {
  SECTION_LABELS_DE,
  SECTION_META,
  SECTION_TYPES,
  buildShareText,
  createAppData,
  createLayout,
  detectLang,
  displaySectionName,
  isDefaultSectionName,
  makeSection,
  sectionTypeLabel,
  uniqueSectionName,
  type Item,
} from "../src/lib/groceries";

function makeItem(
  id: string,
  name: string,
  sectionId: string | null,
  quantity = "1",
  checked = false,
): Item {
  return { id, name, quantity, sectionId, checked, createdAt: 1 };
}

describe("detectLang", () => {
  test("keeps a saved choice", () => {
    expect(detectLang("de")).toBe("de");
    expect(detectLang("en")).toBe("en");
  });

  test("the standard is German when nothing is saved, whatever the browser asks for", () => {
    expect(detectLang(null)).toBe("de");
    expect(detectLang(undefined)).toBe("de");
    expect(detectLang("")).toBe("de");
    expect(detectLang("fr")).toBe("de");
    expect(detectLang("EN")).toBe("de");
  });
});

describe("German stop names", () => {
  test("every built-in stop has a German label and a matching category", () => {
    for (const type of SECTION_TYPES) {
      expect(SECTION_LABELS_DE[type]).toBeTruthy();
      expect(sectionTypeLabel(type, "de")).toBe(SECTION_LABELS_DE[type]);
      expect(sectionTypeLabel(type)).toBe(SECTION_META[type].label);
      expect(sectionTypeLabel(type, "en")).toBe(SECTION_META[type].label);
    }
    expect(sectionTypeLabel("produce", "de")).toBe("Obst & Gemüse");
    expect(sectionTypeLabel("cheese", "de")).toBe("Käse");
    expect(sectionTypeLabel("pet", "de")).toBe("Tierbedarf");
    expect(sectionTypeLabel("other", "de")).toBe("Sonstiges");
  });

  test("built-in stops follow the language without changing stored data", () => {
    const storedEnglish = makeSection("dairy", "Dairy & eggs");
    const storedGerman = makeSection("dairy", "Molkerei & Eier");
    const empty = makeSection("dairy", "  ");
    const custom = makeSection("dairy", "Kühlregal hinten");

    expect(displaySectionName(storedEnglish, "de")).toBe("Molkerei & Eier");
    expect(displaySectionName(storedEnglish, "en")).toBe("Dairy & eggs");
    expect(displaySectionName(storedGerman, "en")).toBe("Dairy & eggs");
    expect(displaySectionName(storedGerman, "de")).toBe("Molkerei & Eier");
    expect(displaySectionName(empty, "de")).toBe("Molkerei & Eier");
    // A name the user typed is theirs and never translated.
    expect(displaySectionName(custom, "de")).toBe("Kühlregal hinten");
    expect(displaySectionName(custom, "en")).toBe("Kühlregal hinten");
    expect(storedEnglish.name).toBe("Dairy & eggs");
  });

  test("recognises built-in names in both languages as defaults", () => {
    expect(isDefaultSectionName(makeSection("produce", "Produce"))).toBe(true);
    expect(isDefaultSectionName(makeSection("produce", "Obst & Gemüse"))).toBe(true);
    expect(isDefaultSectionName(makeSection("produce", ""))).toBe(true);
    expect(isDefaultSectionName(makeSection("produce", "Obsttheke"))).toBe(false);
    // A built-in name that belongs to a different category counts as custom.
    expect(isDefaultSectionName(makeSection("produce", "Käse"))).toBe(false);
  });

  test("new stop names do not clash with built-in names in either language", () => {
    const sections = [makeSection("cheese", "Cheese")];
    expect(uniqueSectionName("Käse", sections, "de")).toBe("Käse 2");
    expect(uniqueSectionName("Cheese", sections, "de")).toBe("Cheese 2");
    const germanStored = [makeSection("cheese", "Käse")];
    expect(uniqueSectionName("Cheese", germanStored, "en")).toBe("Cheese 2");
    expect(uniqueSectionName("Käse", germanStored, "en")).toBe("Käse 2");
  });
});

describe("German share text and summaries", () => {
  const layout = createLayout("Edeka am Markt");
  const [produce, cheese] = layout.sections;
  const items = [
    makeItem("a", "Gouda", cheese.id, "200 g"),
    makeItem("b", "Äpfel", produce.id, "6"),
  ];

  test("builds the shared list in German on request", () => {
    const text = buildShareText(layout.name, items, layout.sections, "de");
    expect(text).toBe(
      "Einkaufsliste · Edeka am Markt\n2 Artikel, in Laufrichtung\n\n1. 6× Äpfel\n2. 200 g Gouda",
    );
  });

  test("defaults to English and keeps the English wording", () => {
    const text = buildShareText("Market Street", items, layout.sections);
    expect(text).toContain("Shopping list · Market Street");
    expect(text).toContain("2 items, in walking order");
    expect(buildShareText("", items, layout.sections, "de")).toContain("Einkaufsliste · Mein Supermarkt");
    expect(buildShareText("", items, layout.sections, "en")).toContain("Shopping list · My supermarket");
  });

  test("one item reads naturally in both languages", () => {
    const single = [makeItem("a", "Gouda", cheese.id, "200 g")];
    expect(buildShareText("Markt", single, layout.sections, "de")).toContain("1 Artikel, in Laufrichtung");
    expect(buildShareText("Market", single, layout.sections, "en")).toContain("1 item, in walking order");
  });

  test("summarizes data for the import dialogs in German", () => {
    const data = createAppData(layout);
    const withList = (items: typeof data.layouts[number]["lists"][number]["items"]) => ({
      ...data,
      layouts: [{ ...data.layouts[0], lists: [{ ...data.layouts[0].lists[0], items }] }],
    });
    expect(summarizeData(data, "de")).toBe("1 Layout und 0 Artikel");
    expect(summarizeData(withList(items), "de")).toBe("1 Layout und 2 Artikel");
    expect(summarizeData(withList([makeItem("a", "Gouda", null)]), "de")).toBe(
      "1 Layout und 1 Artikel",
    );
    expect(summarizeData(withList(items), "en")).toBe("1 layout and 2 items");
  });
});
