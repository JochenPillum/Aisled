import { describe, expect, test } from "vite-plus/test";
import { buildItemPreview } from "../src/lib/itemsPreview";
import { makeSection, typicalSections } from "../src/lib/groceries";

// Shared by the Items step and the quick-add box on the List step, so the
// "needs a stop" behaviour is the same in both places.
describe("item preview rows", () => {
  const sections = typicalSections();

  test("matches a known item to its stop automatically", () => {
    const [line] = buildItemPreview([{ name: "Milk", quantity: "1" }], sections, {});
    expect(line.section?.type).toBe("dairy");
    expect(line.ambiguous).toBe(false);
    expect(line.candidates).toEqual([]);
  });

  test("flags an unknown item as needing a stop, with the line key", () => {
    const [line] = buildItemPreview([{ name: "Glitter", quantity: "1" }], sections, {});
    expect(line.section).toBeNull();
    expect(line.ambiguous).toBe(false);
    expect(line.key).toBe("0-Glitter");
  });

  test("a stop picked by hand wins over the automatic match", () => {
    const chosen = sections[0];
    const [line] = buildItemPreview([{ name: "Milk", quantity: "1" }], sections, { "0-Milk": chosen.id });
    expect(line.section?.id).toBe(chosen.id);
  });

  test("with two stops of the same category the item waits for a choice", () => {
    const two = [...sections, makeSection("dairy")];
    const dairyIds = two.filter((section) => section.type === "dairy").map((section) => section.id);
    const [line] = buildItemPreview([{ name: "Milk", quantity: "1" }], two, {});
    expect(line.section).toBeNull();
    expect(line.ambiguous).toBe(true);
    expect(line.candidates.map((entry) => entry.section.id)).toEqual(dairyIds);

    const pickedId = dairyIds[dairyIds.length - 1];
    const [picked] = buildItemPreview([{ name: "Milk", quantity: "1" }], two, { "0-Milk": pickedId });
    expect(picked.section?.id).toBe(pickedId);
    expect(picked.ambiguous).toBe(false);
  });

  test("keeps one key per line so two lines with the same name resolve separately", () => {
    const chosen = sections[0];
    const preview = buildItemPreview(
      [
        { name: "Milk", quantity: "1" },
        { name: "Milk", quantity: "2" },
      ],
      sections,
      { "1-Milk": chosen.id },
    );
    expect(preview.map((line) => line.key)).toEqual(["0-Milk", "1-Milk"]);
    expect(preview[0].section?.type).toBe("dairy");
    expect(preview[1].section?.id).toBe(chosen.id);
  });
});
