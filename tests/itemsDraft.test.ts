import { afterEach, describe, expect, test } from "vite-plus/test";
import {
  EMPTY_ITEMS_DRAFT,
  ITEMS_DRAFT_KEY,
  isEmptyItemsDraft,
  loadStoredItemsDraft,
  parseItemsDraft,
  sanitizeItemsDraft,
} from "../src/lib/itemsDraft";

const scope = globalThis as { window?: unknown };
const originalWindow = scope.window;

afterEach(() => {
  if (originalWindow === undefined) delete scope.window;
  else scope.window = originalWindow;
});

describe("items draft", () => {
  test("a blank or missing draft is empty", () => {
    expect(parseItemsDraft(null)).toEqual(EMPTY_ITEMS_DRAFT);
    expect(parseItemsDraft("")).toEqual(EMPTY_ITEMS_DRAFT);
    expect(isEmptyItemsDraft(EMPTY_ITEMS_DRAFT)).toBe(true);
  });

  test("round-trips the note text and its picked stops", () => {
    const draft = { text: "2 Bratwurst\ncheese", assigned: { "1-cheese": "sec_cheese_2" } };
    expect(parseItemsDraft(JSON.stringify(draft))).toEqual(draft);
    expect(isEmptyItemsDraft(draft)).toBe(false);
  });

  test("junk in storage falls back to a blank note", () => {
    expect(parseItemsDraft("not json")).toEqual(EMPTY_ITEMS_DRAFT);
    expect(parseItemsDraft("42")).toEqual(EMPTY_ITEMS_DRAFT);
    expect(parseItemsDraft(JSON.stringify({ text: 7, assigned: ["x"] }))).toEqual(EMPTY_ITEMS_DRAFT);
  });

  test("drops picks whose value is not a stop id, keeps the text", () => {
    const parsed = sanitizeItemsDraft({
      text: "milk",
      assigned: { "0-milk": "sec_1", "1-x": "", "2-y": 5, "3-z": null },
    });
    expect(parsed).toEqual({ text: "milk", assigned: { "0-milk": "sec_1" } });
  });

  test("text is capped to the note pad's limit", () => {
    const long = "a".repeat(2500);
    expect(sanitizeItemsDraft({ text: long }).text).toHaveLength(2000);
  });

  test("only picks without text still count as unfinished", () => {
    const draft = { text: "", assigned: { "0-cheese": "sec_1" } };
    expect(isEmptyItemsDraft(draft)).toBe(false);
    expect(parseItemsDraft(JSON.stringify(draft))).toEqual(draft);
  });
});

describe("loadStoredItemsDraft", () => {
  test("reads the unfinished note saved under its own key", () => {
    const draft = { text: "Quark", assigned: {} };
    scope.window = {
      localStorage: {
        getItem: (key: string) =>
          key === ITEMS_DRAFT_KEY ? JSON.stringify(draft) : null,
      },
    };
    expect(ITEMS_DRAFT_KEY).toBe("aisled:items-draft");
    expect(loadStoredItemsDraft()).toEqual(draft);
  });

  test("starts blank when storage is unavailable", () => {
    scope.window = {
      localStorage: {
        getItem() {
          throw new Error("blocked");
        },
      },
    };
    expect(loadStoredItemsDraft()).toEqual(EMPTY_ITEMS_DRAFT);
  });
});
