import { describe, expect, test } from "vite-plus/test";
import {
  activeLayout,
  activeListOf,
  buildShareText,
  classifyItem,
  clearFinishedList,
  computeDropIndex,
  createAppData,
  darkenHex,
  dragShiftForRow,
  isHexColor,
  isPaletteTheme,
  readableInk,
  sectionColors,
  SECTION_COLORS_BY_THEME,
  SECTION_COLORS_COLORBLIND,
  SECTION_META,
  SECTION_TYPES,
  UNSORTED_COLORS_BY_THEME,
  createLayout,
  hasUncheckedItems,
  listLabel,
  makeList,
  nextListName,
  optionalSectionTypes,
  findSectionForItem,
  matchItemToSection,
  formatQuantity,
  groupItems,
  orderedItems,
  parseItemInput,
  parseListInput,
  parseStoredData,
  remapItemsToSections,
  reorderAt,
  typicalSections,
  uniqueSectionName,
  type Item,
  type SectionType,
} from "../src/lib/groceries";

describe("parseItemInput", () => {
  test("reads a leading count and title-cases the name", () => {
    expect(parseItemInput("2 oat milk")).toEqual({ name: "Oat milk", quantity: "2" });
    expect(parseItemInput("  6   bananas ")).toEqual({ name: "Bananas", quantity: "6" });
  });

  test("keeps a unit with the quantity", () => {
    expect(parseItemInput("1 kg apples")).toEqual({ name: "Apples", quantity: "1 kg" });
    expect(parseItemInput("500g spinach")).toEqual({ name: "Spinach", quantity: "500 g" });
    expect(parseItemInput("2 x olive oil")).toEqual({ name: "Olive oil", quantity: "2" });
  });

  test("reads German quantities and keeps the unit's case", () => {
    expect(parseItemInput("500 g Quark")).toEqual({ name: "Quark", quantity: "500 g" });
    expect(parseItemInput("2 Stück Eier")).toEqual({ name: "Eier", quantity: "2 Stück" });
    expect(parseItemInput("1 Dose Mais")).toEqual({ name: "Mais", quantity: "1 Dose" });
    expect(parseItemInput("1 Bund Petersilie")).toEqual({ name: "Petersilie", quantity: "1 Bund" });
    expect(parseItemInput("2 Flaschen Bier")).toEqual({ name: "Bier", quantity: "2 Flaschen" });
    expect(parseItemInput("0,5 l Milch")).toEqual({ name: "Milch", quantity: "0,5 l" });
  });

  test("treats items without a count as a single item", () => {
    expect(parseItemInput("sourdough loaf")).toEqual({ name: "Sourdough loaf", quantity: "1" });
  });

  test("does not mistake '2% milk' for a quantity", () => {
    expect(parseItemInput("2% milk")).toEqual({ name: "2% milk", quantity: "1" });
  });

  test("returns an empty name for blank input", () => {
    expect(parseItemInput("   ").name).toBe("");
  });
});

describe("parseListInput", () => {
  test("reads one item per line and ignores blank lines", () => {
    expect(parseListInput("2 oat milk\n\n6 bananas\nsourdough loaf")).toEqual([
      { name: "Oat milk", quantity: "2" },
      { name: "Bananas", quantity: "6" },
      { name: "Sourdough loaf", quantity: "1" },
    ]);
  });

  test("accepts bullets, numbering and semicolons", () => {
    expect(parseListInput("- 2 oat milk; 1. 6 bananas\n2) plain flour\n• pasta")).toEqual([
      { name: "Oat milk", quantity: "2" },
      { name: "Bananas", quantity: "6" },
      { name: "Plain flour", quantity: "1" },
      { name: "Pasta", quantity: "1" },
    ]);
  });

  test("returns nothing for empty or punctuation-only notes", () => {
    expect(parseListInput("   \n\n")).toEqual([]);
    expect(parseListInput("-\n•")).toEqual([]);
  });
});

describe("formatQuantity", () => {
  test("adds a multiplication sign to plain numbers", () => {
    expect(formatQuantity("2")).toBe("2×");
    expect(formatQuantity("1 kg")).toBe("1 kg");
    expect(formatQuantity("")).toBe("1×");
  });
});

describe("classifyItem", () => {
  test.each([
    ["Bananas", "produce"],
    ["sourdough loaf", "bakery"],
    ["chicken thighs", "meat"],
    ["oat milk", "dairy"],
    ["porridge oats", "breakfast"],
    ["Greek yoghurt", "dairy"],
    ["frozen peas", "frozen"],
    ["plain flour", "baking"],
    ["baking powder", "baking"],
    ["dark chocolate chips", "baking"],
    ["spaghetti", "pasta"],
    ["basmati rice", "pasta"],
    ["2 pasta", "pasta"],
    ["chopped tomatoes", "canned"],
    ["tin of chickpeas", "canned"],
    ["baked beans", "canned"],
    ["tuna", "canned"],
    ["olive oil", "pantry"],
    ["peanut butter", "pantry"],
    ["dish soap", "household"],
    ["shampoo", "haircare"],
    ["sparkling water", "drinks"],
    ["cornflakes", "breakfast"],
    ["dark chocolate", "snacks"],
    ["croissants", "bakery"],
  ])("sorts %s into %s", (name, expected) => {
    expect(classifyItem(name)).toBe(expected);
  });

  test("prefers specific phrases over general words", () => {
    // "milk" is dairy, but "coconut milk" belongs in pantry.
    expect(classifyItem("coconut milk")).toBe("pantry");
    // "chicken" is meat, but frozen chicken belongs in the freezer.
    expect(classifyItem("frozen chicken")).toBe("frozen");
    // "cake" is bakery, but "cake mix" belongs with baking.
    expect(classifyItem("cake mix")).toBe("baking");
    // "tomato" is produce, but a tin of tomatoes belongs in canned food.
    expect(classifyItem("tinned tomatoes")).toBe("canned");
  });

  test.each([
    ["Quark", "dairy"],
    ["Magerquark", "dairy"],
    ["Schmand", "dairy"],
    ["Sauerrahm", "dairy"],
    ["Saure Sahne", "dairy"],
    ["Schlagsahne", "dairy"],
    ["Hafermilch", "dairy"],
    ["Mandelmilch", "dairy"],
    ["Buttermilch", "dairy"],
    ["Eier", "dairy"],
    ["Gouda", "cheese"],
    ["Frischkäse", "cheese"],
    ["Butterkäse", "cheese"],
    ["Kräuterkäse", "cheese"],
    ["Käse", "cheese"],
    ["Bratwurst", "sausage"],
    ["Currywurst", "sausage"],
    ["Weißwurst", "sausage"],
    ["Weisswurst", "sausage"],
    ["Leberwurst", "sausage"],
    ["Salami", "sausage"],
    ["Schinken", "sausage"],
    ["Leberkäse", "sausage"],
    ["Hackfleisch", "meat"],
    ["Hähnchenbrust", "meat"],
    ["Rinderhack", "meat"],
    ["Lachs", "meat"],
    ["Katzenfutter", "pet"],
    ["Hundefutter", "pet"],
    ["Katzenstreu", "pet"],
    ["Leckerlis", "pet"],
    ["Vogelfutter", "pet"],
    ["Brötchen", "bakery"],
    ["Brot", "bakery"],
    ["Käsekuchen", "bakery"],
    ["Brezel", "bakery"],
    ["Mehl", "baking"],
    ["Backpulver", "baking"],
    ["Trockenhefe", "baking"],
    ["Nudeln", "pasta"],
    ["Reis", "pasta"],
    ["Spätzle", "pasta"],
    ["Dosentomaten", "canned"],
    ["Mais", "canned"],
    ["Kichererbsen", "canned"],
    ["Sauerkraut", "canned"],
    ["Gemüsebrühe", "canned"],
    ["Erbsen und Möhren", "canned"],
    ["Erbsen", "frozen"],
    ["TK Gemüse", "frozen"],
    ["Tiefkühlpizza", "frozen"],
    ["Blätterteig", "frozen"],
    ["Fischstäbchen", "frozen"],
    ["Pommes", "frozen"],
    ["Olivenöl", "pantry"],
    ["Senf", "pantry"],
    ["Zimt", "pantry"],
    ["Apfelessig", "pantry"],
    ["Erdnussbutter", "pantry"],
    ["Kokosmilch", "pantry"],
    ["Kapern", "pantry"],
    ["Mandeln", "pantry"],
    ["Mineralwasser", "drinks"],
    ["Apfelschorle", "drinks"],
    ["Apfelsaft", "drinks"],
    ["Bier", "drinks"],
    ["Weizenbier", "drinks"],
    ["Rotwein", "drinks"],
    ["Sekt", "drinks"],
    ["Kaffee", "breakfast"],
    ["Kräutertee", "breakfast"],
    ["Müsli", "breakfast"],
    ["Haferflocken", "breakfast"],
    ["Marmelade", "breakfast"],
    ["Honig", "breakfast"],
    ["Gummibärchen", "snacks"],
    ["Kartoffelchips", "snacks"],
    ["Salzstangen", "snacks"],
    ["Kekse", "snacks"],
    ["Lakritz", "snacks"],
    ["Spülmittel", "household"],
    ["Küchenrolle", "household"],
    ["Toilettenpapier", "household"],
    ["Waschmittel", "household"],
    ["Duschgel", "bodycare"],
    ["Zahnpasta", "oralcare"],
    ["Deo", "bodycare"],
    ["Windeln", "baby"],
    ["Tomaten", "produce"],
    ["Gurke", "produce"],
    ["Kartoffeln", "produce"],
    ["Möhren", "produce"],
    ["Moehren", "produce"],
    ["Zwiebeln", "produce"],
    ["Champignons", "produce"],
    ["Rucola", "produce"],
    ["Erdbeeren", "produce"],
    ["Weintrauben", "produce"],
    ["Äpfel", "produce"],
  ])("sorts German item %s into %s", (name, expected) => {
    expect(classifyItem(name)).toBe(expected);
  });

  test("keeps German classics out of the aisle their wording suggests", () => {
    // Käse words belong to the cheese stop, but Käsekuchen is a bakery item.
    expect(classifyItem("Käsekuchen")).toBe("bakery");
    // "Sahne" is dairy, "Sahnehering" is fish.
    expect(classifyItem("Sahnehering")).toBe("meat");
    // Plant milk made from almonds/nuts stays out of the pantry.
    expect(classifyItem("Mandelmilch")).toBe("dairy");
    expect(classifyItem("Kokosmilch")).toBe("pantry");
    // Canned peas and carrots are a tin, not the freezer.
    expect(classifyItem("Erbsen und Möhren")).toBe("canned");
    // Thunfisch comes in a tin, a Thunfischsteak does not.
    expect(classifyItem("Thunfisch")).toBe("canned");
    expect(classifyItem("Thunfischsteak")).toBe("meat");
  });

  test("returns null for unknown items", () => {
    expect(classifyItem("flux capacitor")).toBeNull();
    expect(classifyItem("")).toBeNull();
  });
});

describe("store layout and ordering", () => {
  test("a new layout has the usual 17 sections including sausage, cheese and pet", () => {
    const layout = createLayout("Test Market");
    expect(layout.sections).toHaveLength(17);
    expect(layout.name).toBe("Test Market");
    expect(layout.sections.map((section) => section.type)).toEqual([
      "produce",
      "bakery",
      "meat",
      "sausage",
      "cheese",
      "dairy",
      "frozen",
      "baking",
      "pasta",
      "canned",
      "pantry",
      "breakfast",
      "snacks",
      "drinks",
      "household",
      "personal",
      "pet",
    ]);
  });

  test("leaves the choice open when a category appears twice", () => {
    const sections = typicalSections();
    const firstDairy = sections.find((section) => section.type === "dairy")!;
    const secondDairy = { ...firstDairy, id: "second_dairy", name: "Dairy aisle 9" };
    const layout = [...sections, secondDairy];

    // Two dairy stops: the item could be meant for either, so nothing is assumed.
    expect(findSectionForItem("milk", layout)).toBeNull();
    expect(matchItemToSection("milk", layout)).toEqual({
      status: "ambiguous",
      sectionId: null,
      candidateIds: [firstDairy.id, "second_dairy"],
    });
    // Other categories still have one stop and resolve on their own.
    expect(findSectionForItem("bananas", layout)).not.toBeNull();
    expect(findSectionForItem("birthday card", layout)).toBeNull();
    expect(findSectionForItem("milk", sections)).toBe(firstDairy.id);
  });

  test("lists the duplicate stops in walking order, whatever they are called", () => {
    const sections = typicalSections();
    // The same category sorted under two custom names, placed apart on the walk.
    const counter = { id: "cheese_counter", name: "Käsetheke", type: "cheese" as const };
    const cooler = { id: "cheese_cooler", name: "Kühlregal Käse", type: "cheese" as const };
    const layout = [
      counter,
      ...sections.filter((section) => section.type !== "cheese"),
      cooler,
    ];

    expect(matchItemToSection("200 g Gouda", layout)).toEqual({
      status: "ambiguous",
      sectionId: null,
      candidateIds: ["cheese_counter", "cheese_cooler"],
    });
    // German and English item names both classify to Cheese and ask the same question.
    expect(matchItemToSection("Frischkäse", layout).candidateIds).toEqual([
      "cheese_counter",
      "cheese_cooler",
    ]);
    expect(matchItemToSection("bananas", layout).status).toBe("unique");
  });

  test("reports none when the category has no stop in the layout", () => {
    const layout = typicalSections().filter((section) => section.type !== "pet");
    expect(matchItemToSection("Katzenfutter", layout)).toEqual({
      status: "none",
      sectionId: null,
      candidateIds: [],
    });
    expect(matchItemToSection("birthday card", typicalSections())).toEqual({
      status: "none",
      sectionId: null,
      candidateIds: [],
    });
    const single = typicalSections().filter((section) => section.type === "cheese");
    expect(matchItemToSection("Gouda", single)).toEqual({
      status: "unique",
      sectionId: single[0].id,
      candidateIds: [single[0].id],
    });
  });

  test("matches sections by category, so renamed sections still receive items", () => {
    const sections = typicalSections();
    const renamed = sections.map((section) =>
      section.type === "produce" ? { ...section, name: "Fruit & veg wall" } : section,
    );

    expect(findSectionForItem("avocado", renamed)).toBe(renamed[0].id);
  });

  test("orders items by walking route, not by when they were added", () => {
    const sections = typicalSections();
    const byType = (type: string) => sections.find((section) => section.type === type)!;
    const item = (id: string, sectionId: string, minutes: number): Item => ({
      id,
      name: id,
      quantity: "1",
      sectionId,
      checked: false,
      createdAt: minutes,
    });

    const groups = groupItems(
      [
        item("soap", byType("household").id, 1),
        item("milk", byType("dairy").id, 2),
        item("peas", byType("frozen").id, 3),
        item("pasta", byType("pasta").id, 4),
        item("water", byType("drinks").id, 5),
        item("bananas", byType("produce").id, 6),
        item("rolls", byType("bakery").id, 7),
      ],
      sections,
    );

    expect(groups.map((group) => group.section?.name)).toEqual([
      "Produce",
      "Bakery",
      "Dairy & eggs",
      "Frozen",
      "Pasta & rice",
      "Drinks",
      "Household",
    ]);
    // Steps follow the route: unused stops are skipped.
    expect(groups.map((group) => group.step)).toEqual([1, 2, 6, 7, 9, 14, 15]);
  });

  test("changing the route order changes the list order", () => {
    const sections = typicalSections();
    const produce = sections.find((section) => section.type === "produce")!;
    const dairy = sections.find((section) => section.type === "dairy")!;
    const items: Item[] = [
      { id: "a", name: "milk", quantity: "1", sectionId: dairy.id, checked: false, createdAt: 1 },
      { id: "b", name: "apples", quantity: "1", sectionId: produce.id, checked: false, createdAt: 2 },
    ];

    const reversed = [...sections].reverse();
    const groups = groupItems(items, reversed);

    expect(groups.map((group) => group.section?.name)).toEqual(["Dairy & eggs", "Produce"]);
    expect(groups.map((group) => group.step)).toEqual([12, 17]);
  });

  test("keeps unchecked items first within a section", () => {
    const sections = typicalSections();
    const produce = sections[0];
    const groups = groupItems(
      [
        { id: "done", name: "Apples", quantity: "1", sectionId: produce.id, checked: true, createdAt: 1 },
        { id: "open", name: "Bananas", quantity: "1", sectionId: produce.id, checked: false, createdAt: 2 },
      ],
      sections,
    );

    expect(groups[0].items.map((item) => item.id)).toEqual(["open", "done"]);
  });

  test("flattens the grouped list into one route-ordered sequence", () => {
    const sections = typicalSections();
    const produce = sections[0];
    const household = sections.find((section) => section.type === "household")!;
    const items: Item[] = [
      { id: "soap", name: "Dish soap", quantity: "1", sectionId: household.id, checked: false, createdAt: 1 },
      { id: "bananas", name: "Bananas", quantity: "6", sectionId: produce.id, checked: false, createdAt: 2 },
      { id: "card", name: "Birthday card", quantity: "1", sectionId: null, checked: false, createdAt: 3 },
    ];

    const ordered = orderedItems(items, sections);

    expect(ordered.map((entry) => entry.item.id)).toEqual(["bananas", "soap", "card"]);
    expect(ordered.map((entry) => entry.section?.name ?? null)).toEqual([
      "Produce",
      "Household",
      null,
    ]);
  });

  test("ticking an item does not move it in the flat shopping order", () => {
    const sections = typicalSections();
    const produce = sections[0];
    const items: Item[] = [
      { id: "bananas", name: "Bananas", quantity: "6", sectionId: produce.id, checked: true, createdAt: 1 },
      { id: "apples", name: "Apples", quantity: "4", sectionId: produce.id, checked: false, createdAt: 2 },
    ];

    expect(orderedItems(items, sections).map((entry) => entry.item.id)).toEqual([
      "bananas",
      "apples",
    ]);
  });

  test("puts unmatched or orphaned items in a trailing Unsorted group", () => {
    const sections = typicalSections();
    const groups = groupItems(
      [
        { id: "unknown", name: "Birthday card", quantity: "1", sectionId: null, checked: false, createdAt: 1 },
        { id: "orphan", name: "Mystery", quantity: "1", sectionId: "deleted", checked: false, createdAt: 2 },
      ],
      sections,
    );

    expect(groups).toHaveLength(1);
    expect(groups[0].section).toBeNull();
    expect(groups[0].step).toBeNull();
    expect(groups[0].items.map((item) => item.id)).toEqual(["unknown", "orphan"]);
  });

  test("builds shareable text in walking order with quantities", () => {
    const sections = typicalSections();
    const produce = sections[0];
    const household = sections.find((section) => section.type === "household")!;
    const items: Item[] = [
      { id: "soap", name: "Dish soap", quantity: "1", sectionId: household.id, checked: false, createdAt: 1 },
      { id: "bananas", name: "Bananas", quantity: "6", sectionId: produce.id, checked: true, createdAt: 2 },
    ];

    expect(buildShareText("Market Street", items, sections)).toBe(
      "Shopping list · Market Street\n2 items, in walking order\n\n1. 6× Bananas\n2. 1× Dish soap",
    );
  });

  test("suggests a unique name when a section is duplicated", () => {
    const sections = typicalSections();
    expect(uniqueSectionName("Dairy & eggs", sections)).toBe("Dairy & eggs 2");
    expect(uniqueSectionName("Dairy & eggs 2", sections)).toBe("Dairy & eggs 2");
    expect(uniqueSectionName("Aisle 6", sections)).toBe("Aisle 6");
  });
});

describe("drag reordering", () => {
  // Three stacked rows, 70px apart (centres at 30, 100, 170).
  const rows = [
    { top: 0, bottom: 60 },
    { top: 70, bottom: 130 },
    { top: 140, bottom: 200 },
  ];

  test("reorderAt moves a section to the requested index", () => {
    expect(reorderAt(["A", "B", "C", "D"], 0, 2)).toEqual(["B", "C", "A", "D"]);
    expect(reorderAt(["A", "B", "C", "D"], 3, 0)).toEqual(["D", "A", "B", "C"]);
    expect(reorderAt(["A", "B", "C"], 1, 1)).toEqual(["A", "B", "C"]);
    expect(reorderAt(["A", "B", "C"], 5, 0)).toEqual(["A", "B", "C"]);
  });

  test("reordering the sections changes the list order", () => {
    const sections = typicalSections();
    const last = sections.length - 1;
    const moved = reorderAt(sections, 0, last);
    expect(moved[last].type).toBe("produce");
    expect(moved[0].type).toBe("bakery");
    expect(sections[0].type).toBe("produce");
  });

  test("dragging the first row down lands it between the right neighbours", () => {
    // Hold row A above B's midpoint: no move yet.
    expect(computeDropIndex(rows, 0, 80)).toBe(0);
    // Between B and C.
    expect(computeDropIndex(rows, 0, 110)).toBe(1);
    // Below C.
    expect(computeDropIndex(rows, 0, 230)).toBe(2);
  });

  test("dragging a row up ignores its own floating position", () => {
    // C taken above A.
    expect(computeDropIndex(rows, 2, 5)).toBe(0);
    // C taken between A and B.
    expect(computeDropIndex(rows, 2, 70)).toBe(1);
    // C released in its original place.
    expect(computeDropIndex(rows, 2, 175)).toBe(2);
  });

  test("dragging the middle row works in both directions", () => {
    expect(computeDropIndex(rows, 1, 10)).toBe(0);
    expect(computeDropIndex(rows, 1, 105)).toBe(1);
    expect(computeDropIndex(rows, 1, 180)).toBe(2);
  });

  test("an empty list has nowhere to drop", () => {
    expect(computeDropIndex([], 0, 50)).toBe(0);
  });

  test("dragging down slides the rows in between up to open a gap after the target", () => {
    // Row 0 dragged to slot 2 of [A, B, C, D] with a 70px travelling slot:
    // B and C move up, leaving the empty space between C and D.
    expect([0, 1, 2, 3].map((i) => dragShiftForRow(i, 0, 2, 70))).toEqual([0, -70, -70, 0]);
    expect([0, 1, 2].map((i) => dragShiftForRow(i, 0, 1, 70))).toEqual([0, -70, 0]);
    // All the way to the end of the list.
    expect([0, 1, 2, 3].map((i) => dragShiftForRow(i, 1, 3, 70))).toEqual([0, 0, -70, -70]);
  });

  test("dragging up slides the rows in between down to open a gap at the target", () => {
    // Row 2 dragged to slot 0: A and B move down, the gap sits above A.
    expect([0, 1, 2, 3].map((i) => dragShiftForRow(i, 2, 0, 70))).toEqual([70, 70, 0, 0]);
    expect([0, 1, 2, 3].map((i) => dragShiftForRow(i, 3, 1, 70))).toEqual([0, 70, 70, 0]);
  });

  test("no gap opens while the row is still over its own slot", () => {
    expect([0, 1, 2].map((i) => dragShiftForRow(i, 1, 1, 70))).toEqual([0, 0, 0]);
  });

  test("the gap size follows the row height, not a fixed number", () => {
    expect([0, 1, 2].map((i) => dragShiftForRow(i, 0, 2, 96))).toEqual([0, -96, -96]);
  });
});

describe("clearing the list", () => {
  const item = (id: string, checked: boolean): Item => ({
    id,
    name: id,
    quantity: "1",
    sectionId: null,
    checked,
    createdAt: 1,
  });

  test("a fully crossed-off list is cleared when the app opens again", () => {
    const finished = [item("apples", true), item("milk", true)];
    expect(clearFinishedList(finished)).toEqual([]);
  });

  test("a list with anything still unchecked is kept as it is", () => {
    const open = [item("apples", true), item("milk", false)];
    expect(clearFinishedList(open)).toBe(open);
    const untouched = [item("apples", false)];
    expect(clearFinishedList(untouched)).toBe(untouched);
  });

  test("an empty list stays empty", () => {
    expect(clearFinishedList([])).toEqual([]);
  });

  test("knows whether any item is still waiting to be picked up", () => {
    expect(hasUncheckedItems([])).toBe(false);
    expect(hasUncheckedItems([item("apples", true), item("milk", true)])).toBe(false);
    expect(hasUncheckedItems([item("apples", true), item("milk", false)])).toBe(true);
  });
});

describe("saved layouts", () => {
  test("a new layout starts with the usual 17 stops and a placeholder name", () => {
    const layout = createLayout();
    expect(layout.name).toBe("New layout");
    expect(layout.sections.map((section) => section.type)).toEqual(
      typicalSections().map((section) => section.type),
    );
    expect(createLayout("  Corner shop  ").name).toBe("Corner shop");
    expect(createLayout("   ").name).toBe("New layout");
  });

  test("a new layout gets its own fresh stop ids", () => {
    const first = createLayout("First");
    const second = createLayout("Second");
    expect(first.id).not.toBe(second.id);
    expect(first.sections[0].id).not.toBe(second.sections[0].id);
  });

  test("app data starts with one chosen layout and an empty list", () => {
    const layout = createLayout("Market Street");
    const data = createAppData(layout);
    expect(data.layouts).toHaveLength(1);
    expect(data.activeLayoutId).toBe(layout.id);
    expect(activeListOf(data.layouts[0]).items).toEqual([]);
    expect(data.layouts[0].lists).toHaveLength(1);
    expect(data.layouts[0].activeListId).toBe(data.layouts[0].lists[0].id);
    expect(activeLayout(data).name).toBe("Market Street");
  });

  test("activeLayout returns the last chosen layout, not just the first", () => {
    const first = createLayout("First");
    const second = createLayout("Second");
    const data = { ...createAppData(first), layouts: [first, second], activeLayoutId: second.id };
    expect(activeLayout(data).name).toBe("Second");
  });

  test("keeps items when choosing another layout and moves unmatched categories to Unsorted", () => {
    const typical = typicalSections();
    const byType = (type: SectionType) => typical.find((section) => section.type === type)!;
    const items: Item[] = [
      { id: "dairy", name: "Milk", quantity: "1", sectionId: byType("dairy").id, checked: false, createdAt: 1 },
      { id: "meat", name: "Chicken", quantity: "1", sectionId: byType("meat").id, checked: false, createdAt: 2 },
      { id: "none", name: "Birthday card", quantity: "1", sectionId: null, checked: false, createdAt: 3 },
    ];

    const smaller = typical.filter((section) => section.type !== "meat");
    const remapped = remapItemsToSections(items, typical, smaller);

    expect(remapped[0].sectionId).toBe(byType("dairy").id);
    expect(remapped[0].name).toBe("Milk");
    expect(remapped[1].sectionId).toBeNull();
    expect(remapped[2].sectionId).toBeNull();
  });

  test("reads the current saved shape and restores the last chosen layout", () => {
    const first = createLayout("First");
    const second = createLayout("Second");
    const saved = {
      version: 1,
      layouts: [
        { id: first.id, name: first.name, sections: first.sections },
        { id: second.id, name: second.name, sections: second.sections },
      ],
      activeLayoutId: second.id,
      items: [],
    };
    const parsed = parseStoredData(saved);
    expect(parsed?.layouts.map((layout) => layout.name)).toEqual(["First", "Second"]);
    expect(parsed?.activeLayoutId).toBe(second.id);
  });

  test("falls back to the first layout when the saved chosen id is missing", () => {
    const first = createLayout("First");
    const parsed = parseStoredData({
      version: 1,
      layouts: [{ id: first.id, name: first.name, sections: first.sections }],
      activeLayoutId: "gone",
      items: [],
    });
    expect(parsed?.activeLayoutId).toBe(first.id);
  });

  test("upgrades an older single-store save into the first layout", () => {
    const sections = typicalSections();
    const parsed = parseStoredData({
      version: 1,
      storeName: "Old Store",
      sections,
      items: [{ id: "a", name: "Milk", quantity: "1", sectionId: sections[3].id, checked: false, createdAt: 1 }],
    });
    expect(parsed?.layouts).toHaveLength(1);
    expect(activeLayout(parsed!).name).toBe("Old Store");
    expect(activeLayout(parsed!).sections[0].id).toBe(sections[0].id);
    expect(activeLayout(parsed!).lists[0].items).toHaveLength(1);
  });

  test("rejects saved data with no layouts or broken stops", () => {
    expect(parseStoredData({ version: 1, layouts: [], activeLayoutId: "", items: [] })).toBeNull();
    expect(
      parseStoredData({
        version: 1,
        layouts: [{ id: "l", name: "Bad", sections: [{ id: "s", name: "X", type: "nope" }] }],
        activeLayoutId: "l",
        items: [],
      }),
    ).toBeNull();
    expect(parseStoredData({ version: 2, storeName: "x", sections: [], items: [] })).toBeNull();
  });
});

describe("section colours in dark themes", () => {
  test("darkenHex deepens a colour towards black and ignores junk", () => {
    expect(darkenHex("#285B38", 0.24)).toBe("#1e452b");
    expect(darkenHex("#FFFFFF", 0.5)).toBe("#808080");
    expect(darkenHex("nope", 0.24)).toBe("nope");
  });

  test("the dark themes keep the chip colour but use a darker ink", () => {
    const light = sectionColors("produce", false, false);
    const dark = sectionColors("produce", false, true);
    expect(dark.color).toBe(light.color);
    expect(dark.ink).toBe(darkenHex(light.ink, 0.24));
    expect(sectionColors(null, false, true).ink).toBe(darkenHex("#7A3B1C", 0.24));
  });
});

describe("themed stop palettes", () => {
  const PALETTE_THEMES = ["garden", "harbor", "midnight", "espresso", "neon"] as const;
  const PAPER: Record<(typeof PALETTE_THEMES)[number], string> = {
    garden: "#f2f6ea",
    neon: "#0b0618",
    harbor: "#eef4f7",
    midnight: "#0d1524",
    espresso: "#17110e",
  };

  function luminance(hex: string): number {
    const value = Number.parseInt(hex.slice(1), 16);
    const channel = (shift: number) => {
      const c = ((value >> shift) & 0xff) / 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    };
    return 0.2126 * channel(16) + 0.7152 * channel(8) + 0.0722 * channel(0);
  }

  function contrast(a: string, b: string): number {
    const la = luminance(a);
    const lb = luminance(b);
    return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
  }

  test("the five themed looks are the palette themes", () => {
    for (const theme of PALETTE_THEMES) expect(isPaletteTheme(theme)).toBe(true);
    for (const theme of ["light", "dark", "oled"] as const) expect(isPaletteTheme(theme)).toBe(false);
  });

  test.each(PALETTE_THEMES)("%s gives every stop a readable chip", (theme) => {
    const palette = SECTION_COLORS_BY_THEME[theme];
    const darkLook = theme === "midnight" || theme === "espresso" || theme === "neon";
    for (const type of SECTION_TYPES) {
      const { color, ink } = palette[type];
      expect(isHexColor(color), `${theme}/${type} colour`).toBe(true);
      expect(isHexColor(ink), `${theme}/${type} ink`).toBe(true);
      expect(contrast(color, ink), `${theme}/${type} contrast`).toBeGreaterThanOrEqual(4.5);
      // Light looks use dark ink on pastel chips; dark looks use light ink on deep chips.
      expect(luminance(ink) < luminance(color), `${theme}/${type} ink vs chip`).toBe(!darkLook);
      // Chips still pick up from the theme's paper colour.
      expect(contrast(color, PAPER[theme]), `${theme}/${type} vs paper`).toBeGreaterThan(1.05);
    }
    // No two stops share the same chip colour in a themed look.
    const chips = SECTION_TYPES.map((type) => palette[type].color);
    expect(new Set(chips).size).toBe(SECTION_TYPES.length);
  });

  test.each(PALETTE_THEMES)("%s has its own Unsorted chip and differs from the standard pastels", (theme) => {
    const unsorted = UNSORTED_COLORS_BY_THEME[theme];
    expect(isHexColor(unsorted.color)).toBe(true);
    expect(contrast(unsorted.color, unsorted.ink)).toBeGreaterThanOrEqual(4.5);
    const palette = SECTION_COLORS_BY_THEME[theme];
    const changed = SECTION_TYPES.filter((type) => palette[type].color !== SECTION_META[type].color);
    expect(changed.length).toBe(SECTION_TYPES.length);
  });

  test("sectionColors picks the palette for the chosen theme", () => {
    for (const theme of PALETTE_THEMES) {
      expect(sectionColors("produce", false, theme)).toEqual(SECTION_COLORS_BY_THEME[theme].produce);
      expect(sectionColors(null, false, theme)).toEqual(UNSORTED_COLORS_BY_THEME[theme]);
    }
    // Colour-blind mode keeps its own palette in every themed look.
    expect(sectionColors("produce", true, "midnight")).toEqual(SECTION_COLORS_COLORBLIND.produce);
    // The old boolean dark flag still means dark/OLED and light.
    expect(sectionColors("produce", false, false)).toEqual({
      color: SECTION_META.produce.color,
      ink: SECTION_META.produce.ink,
    });
    expect(sectionColors("produce", false, true).color).toBe(SECTION_META.produce.color);
    // A custom stop colour replaces the chip and stays readable in every theme.
    for (const theme of ["light", "dark", "oled", ...PALETTE_THEMES] as const) {
      const custom = sectionColors("produce", false, theme, "#2f7d5b");
      expect(custom.color).toBe("#2F7D5B");
      expect(custom.ink).toBe(readableInk("#2F7D5B"));
    }
  });
});

describe("more everyday items in the dictionary", () => {
  test.each([
    ["fish stick", "tiefkühlpommes", "frozen"],
    ["dishwasher tablet", "spülmaschinensalz", "household"],
    ["vanilla sugar", "sahnesteif", "baking"],
    ["applesauce", "dosenmais", "canned"],
    ["smoked paprika", "kokosöl", "pantry"],
    ["iced coffee", "mezzomix", "drinks"],
    ["instant coffee", "pfefferminztee", "breakfast"],
    ["trail mix", "gebrannte mandeln", "snacks"],
    ["rye bread", "zimtschnecke", "bakery"],
    ["goat cheese", "käsewürfel", "cheese"],
    ["bologna", "jagdwurst", "sausage"],
    ["chicken breast", "putenfilet", "meat"],
    ["greek yogurt", "haferdrink", "dairy"],
    ["sweet potato", "süßkartoffel", "produce"],
    ["brussels sprouts", "spaghettikürbis", "produce"],
    ["scalp scrub", "haarspange", "haircare"],
    ["shower cream", "fußpeeling", "bodycare"],
    ["sun oil", "kindersonnencreme", "suncare"],
    ["kids toothpaste", "zahnseidesticks", "oralcare"],
    ["multivitamin", "wunddesinfektion", "health"],
    ["size 1 nappies", "schnullerkette", "baby"],
    ["instant film", "fotobuch", "photo"],
    ["board games", "buntstifte", "toys"],
    ["gel pen", "kugelschreiber", "stationery"],
    ["whey protein", "eiweißpulver", "nutrition"],
    ["special offer", "schnäppchen", "promotions"],
  ])("reads %s and %s as %s", (english, german, want) => {
    expect(classifyItem(english)).toBe(want);
    expect(classifyItem(german)).toBe(want);
  });

  test.each([
    ["sweet potato", "produce"],
    ["sweet potatoes", "produce"],
    ["butternut squash", "produce"],
    ["acorn squash", "produce"],
    ["sugar snap peas", "produce"],
    ["baby corn", "canned"],
    ["baby spinach", "produce"],
    ["mustard greens", "produce"],
    ["lemon sole", "meat"],
    ["smoked salmon", "meat"],
    ["soda bread", "bakery"],
    ["hot dog bun", "bakery"],
    ["duck egg", "dairy"],
    ["quail egg", "dairy"],
    ["craft beer", "drinks"],
    ["beef jerky", "snacks"],
    ["chocolate buttons", "snacks"],
    ["cereal bar", "snacks"],
    ["nut bar", "snacks"],
    ["yoghurt coated raisins", "snacks"],
    ["yogurt coated peanuts", "snacks"],
    ["gebrannte mandeln", "snacks"],
    ["frischer rosmarin", "produce"],
    ["frischer thymian", "produce"],
  ])("the phrase override keeps %s in %s", (phrase, want) => {
    expect(classifyItem(phrase)).toBe(want);
  });
});

describe("store types", () => {
  test("a drugstore layout starts with its 21 usual stops and no toy or media stop", () => {
    const layout = createLayout("dm", "drugstore");
    expect(layout.storeType).toBe("drugstore");
    expect(layout.sections.map((section) => section.type)).toEqual([
      "makeup",
      "facecare",
      "bodycare",
      "haircare",
      "fragrance",
      "naturalcosmetics",
      "femininehygiene",
      "suncare",
      "oralcare",
      "health",
      "household",
      "nutrition",
      "drinks",
      "baby",
      "pet",
      "photo",
      "stationery",
      "socks",
      "crafts",
      "promotions",
      "travel",
    ]);
    expect(optionalSectionTypes("drugstore", layout.sections)).toEqual(["toys", "media"]);
  });

  test("a supermarket layout keeps its 17 stops; toys, media and promotions are optional", () => {
    const layout = createLayout("Markt");
    expect(layout.sections).toHaveLength(17);
    expect(optionalSectionTypes("grocery", layout.sections)).toEqual([
      "toys",
      "media",
      "promotions",
    ]);
    // Once added, an optional stop is no longer offered.
    const withToys = [
      ...layout.sections,
      { id: "sec_toys", name: "Toys", type: "toys" as SectionType },
    ];
    expect(optionalSectionTypes("grocery", withToys)).toEqual(["media", "promotions"]);
  });

  test.each([
    ["Shampoo", "haircare"],
    ["Zahnpasta", "oralcare"],
    ["Sonnencreme", "suncare"],
    ["Parfüm", "fragrance"],
    ["Windeln", "baby"],
    ["Vitamin C", "health"],
    ["Lego", "toys"],
    ["Krimi", "media"],
    ["Kugelschreiber", "stationery"],
    ["Socken", "socks"],
    ["Wolle", "crafts"],
    ["Sonderangebot", "promotions"],
    ["Reiseadapter", "travel"],
    ["Make-up", "makeup"],
    ["Gesichtscreme", "facecare"],
    ["Duschgel", "bodycare"],
    ["Naturkosmetik", "naturalcosmetics"],
  ])("sorts %s into %s", (name, expected) => {
    expect(classifyItem(name)).toBe(expected);
  });

  test("a drugstore layout receives milk at nutrition and shampoo at haircare", () => {
    const drugstore = createLayout("dm", "drugstore");
    const stopFor = (name: string) => {
      const match = matchItemToSection(name, drugstore.sections);
      return drugstore.sections.find((section) => section.id === match.sectionId)?.type;
    };
    expect(stopFor("Milch")).toBe("nutrition");
    expect(stopFor("Shampoo")).toBe("haircare");
    expect(stopFor("Toilettenpapier")).toBe("household");
    expect(stopFor("Duschgel")).toBe("bodycare");
  });

  test("a supermarket layout still receives shampoo at personal care and gouda at cheese", () => {
    const market = createLayout("Markt");
    const stopFor = (name: string) => {
      const match = matchItemToSection(name, market.sections);
      return market.sections.find((section) => section.id === match.sectionId)?.type;
    };
    expect(stopFor("Shampoo")).toBe("personal");
    expect(stopFor("Gouda")).toBe("cheese");
    expect(stopFor("Milch")).toBe("dairy");
  });
});

describe("lists of a store", () => {
  test("a new store starts with one main list that goes by the store's name", () => {
    const layout = createLayout("Edeka");
    expect(layout.lists).toHaveLength(1);
    expect(layout.activeListId).toBe(layout.lists[0].id);
    expect(listLabel(layout, layout.lists[0])).toBe("Edeka");
  });

  test("extra lists get a free default name and show the store next to it", () => {
    const layout = createLayout("Edeka");
    const second = makeList(nextListName(layout, "List"));
    expect(second.name).toBe("List 2");
    layout.lists.push(second);
    expect(nextListName(layout, "List")).toBe("List 3");
    layout.lists.push(makeList(nextListName(layout, "List")));
    expect(listLabel(layout, layout.lists[1])).toBe("Edeka · List 2");
    expect(listLabel(layout, layout.lists[2])).toBe("Edeka · List 3");
  });

  test("switching the shown list keeps every other list as it was", () => {
    const layout = createLayout("Edeka");
    const second = makeList("List 2");
    layout.lists.push(second);
    layout.activeListId = second.id;
    expect(activeListOf(layout).id).toBe(second.id);
    // A missing id falls back to the main list instead of losing the view.
    layout.activeListId = "gone";
    expect(activeListOf(layout).id).toBe(layout.lists[0].id);
  });

  test("an older save with one items array per layout becomes the store's main list", () => {
    const sections = typicalSections();
    const parsed = parseStoredData({
      version: 1,
      activeLayoutId: "l1",
      layouts: [
        {
          id: "l1",
          name: "Old Store",
          sections,
          items: [
            { id: "a", name: "Milk", quantity: "1", sectionId: sections[3].id, checked: false, createdAt: 1 },
          ],
        },
      ],
    });
    expect(parsed).not.toBeNull();
    const layout = activeLayout(parsed!);
    expect(layout.storeType).toBe("grocery");
    expect(layout.lists).toHaveLength(1);
    expect(layout.lists[0].items.map((item) => item.name)).toEqual(["Milk"]);
    expect(layout.activeListId).toBe(layout.lists[0].id);
  });

  test("several lists of one store survive saving and loading, with the shown one", () => {
    const layout = createLayout("dm", "drugstore");
    const second = makeList("List 2", [
      { id: "x", name: "Shampoo", quantity: "1", sectionId: layout.sections[3].id, checked: false, createdAt: 1 },
    ]);
    layout.lists.push(second);
    layout.activeListId = second.id;
    const data = createAppData(layout);

    const parsed = parseStoredData(JSON.parse(JSON.stringify(data)));
    const restored = activeLayout(parsed!);
    expect(restored.lists.map((list) => list.name)).toEqual(["", "List 2"]);
    expect(restored.lists[1].items.map((item) => item.name)).toEqual(["Shampoo"]);
    expect(restored.activeListId).toBe(second.id);
    expect(parsed!.activeLayoutId).toBe(layout.id);
  });

  test("an unknown shown list id falls back to the store's main list", () => {
    const layout = createLayout("dm");
    const saved = { ...createAppData(layout) };
    saved.layouts[0] = { ...layout, activeListId: "nope" };
    const parsed = parseStoredData(JSON.parse(JSON.stringify(saved)));
    expect(activeListOf(activeLayout(parsed!)).id).toBe(layout.lists[0].id);
  });
});
