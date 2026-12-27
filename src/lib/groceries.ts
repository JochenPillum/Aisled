import type { LucideIcon } from "lucide-react";
import {
  Apple,
  Baby,
  BadgePercent,
  Beef,
  Brush,
  CakeSlice,
  Camera,
  Cheese,
  Coffee,
  Cookie,
  Croissant,
  CupSoda,
  Droplets,
  Egg,
  Flower2,
  Footprints,
  Ham,
  Headphones,
  Heart,
  HeartPulse,
  Leaf,
  Package,
  Paintbrush,
  Palette,
  PawPrint,
  Pencil,
  Plane,
  Puzzle,
  Scissors,
  ShoppingBasket,
  Snowflake,
  Soup,
  Sparkles,
  SprayCan,
  Sprout,
  Stethoscope,
  Sun,
  Wheat,
} from "lucide-react";
import { normalizeCardApp } from "./cardApps";

export const SECTION_TYPES = [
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
  // Drugstore (Drogeriemarkt) and optional supermarket stops.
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
  "nutrition",
  "baby",
  "photo",
  "toys",
  "media",
  "stationery",
  "socks",
  "crafts",
  "promotions",
  "travel",
  "other",
] as const;

export type SectionType = (typeof SECTION_TYPES)[number];

export interface SectionMeta {
  label: string;
  color: string;
  ink: string;
  icon: LucideIcon;
}

export const SECTION_META: Record<SectionType, SectionMeta> = {
  produce: { label: "Produce", color: "#DDF0C4", ink: "#285B38", icon: Leaf },
  bakery: { label: "Bakery", color: "#FBE2BC", ink: "#86480E", icon: Croissant },
  meat: { label: "Meat & fish", color: "#F9D2CC", ink: "#8A2D28", icon: Beef },
  sausage: { label: "Sausage", color: "#F2C4B8", ink: "#7B2A1E", icon: Ham },
  cheese: { label: "Cheese", color: "#F9E39B", ink: "#6E500C", icon: Cheese },
  dairy: { label: "Dairy & eggs", color: "#D8EAF7", ink: "#225574", icon: Egg },
  frozen: { label: "Frozen", color: "#D3EDF1", ink: "#1C5F6A", icon: Snowflake },
  baking: { label: "Baking", color: "#F6DFC4", ink: "#7A4A12", icon: CakeSlice },
  pasta: { label: "Pasta & rice", color: "#F4E6A8", ink: "#6B560D", icon: Wheat },
  canned: { label: "Canned food", color: "#F0CFB4", ink: "#7C3F1A", icon: Soup },
  pantry: { label: "Pantry", color: "#E9DDB8", ink: "#5F4A1A", icon: Package },
  breakfast: { label: "Breakfast", color: "#EBD9C1", ink: "#704824", icon: Coffee },
  snacks: { label: "Snacks", color: "#FAD6BE", ink: "#843B19", icon: Cookie },
  drinks: { label: "Drinks", color: "#D6E2FA", ink: "#2A4A86", icon: CupSoda },
  household: { label: "Household", color: "#D9E6DD", ink: "#315443", icon: SprayCan },
  personal: { label: "Personal care", color: "#E9D9F4", ink: "#5E3B7A", icon: HeartPulse },
  pet: { label: "Pet", color: "#E0E7C9", ink: "#4A5A21", icon: PawPrint },
  makeup: { label: "Make-up", color: "#F9D3E3", ink: "#7D2350", icon: Paintbrush },
  facecare: { label: "Face care", color: "#D9EEF7", ink: "#1F5870", icon: Sparkles },
  bodycare: { label: "Body care", color: "#E3DBF6", ink: "#4B3A86", icon: Droplets },
  haircare: { label: "Hair care", color: "#F6E0C8", ink: "#7A4A16", icon: Scissors },
  fragrance: { label: "Fragrance", color: "#F1DDF2", ink: "#6B2E73", icon: Flower2 },
  naturalcosmetics: { label: "Natural cosmetics", color: "#DDEFD3", ink: "#2F5E2C", icon: Sprout },
  femininehygiene: { label: "Feminine hygiene", color: "#FAD9D9", ink: "#8A2B38", icon: Heart },
  suncare: { label: "Sun care", color: "#FBEAA8", ink: "#705508", icon: Sun },
  oralcare: { label: "Oral care", color: "#D4ECEB", ink: "#1E5A5A", icon: Brush },
  health: { label: "Health", color: "#DCE6F9", ink: "#2A4683", icon: Stethoscope },
  nutrition: { label: "Food", color: "#F3E3BE", ink: "#6B4A12", icon: Apple },
  baby: { label: "Baby", color: "#FAE6D2", ink: "#7E4A1D", icon: Baby },
  photo: { label: "Photo", color: "#D8DEE8", ink: "#333F5A", icon: Camera },
  toys: { label: "Toys", color: "#FBDDA8", ink: "#7A4A05", icon: Puzzle },
  media: { label: "Multimedia", color: "#D5D9F2", ink: "#333D80", icon: Headphones },
  stationery: { label: "Stationery", color: "#E6E1F5", ink: "#4E3F7A", icon: Pencil },
  socks: { label: "Socks & tights", color: "#F0DCCB", ink: "#6B3F22", icon: Footprints },
  crafts: { label: "Handicrafts", color: "#F5D9D0", ink: "#7D3521", icon: Palette },
  promotions: { label: "Promotions", color: "#FCE29A", ink: "#6B4A00", icon: BadgePercent },
  travel: { label: "Travel accessories", color: "#CDEBE3", ink: "#1E5A4C", icon: Plane },
  other: { label: "Other", color: "#E7E3D8", ink: "#4C483D", icon: ShoppingBasket },
};

/** A stop's chip colours: pastel background + readable ink. */
export interface SectionColors {
  color: string;
  ink: string;
}

/**
 * Colour-blind mode palette. The standard pastels lean on red/green and
 * yellow/orange differences that are hard to tell apart with colour-vision
 * deficiencies; these colours vary in lightness as well as hue and follow the
 * Okabe-Ito colour-blind-safe set where possible. Each stop also gets its own
 * border pattern (SECTION_PATTERNS) so no two stops rely on colour alone.
 */
export const SECTION_COLORS_COLORBLIND: Record<SectionType, SectionColors> = {
  produce: { color: "#0072B2", ink: "#FFFFFF" },
  bakery: { color: "#F0E442", ink: "#1D1D1D" },
  meat: { color: "#D55E00", ink: "#FFFFFF" },
  sausage: { color: "#F4B8C8", ink: "#4A0F24" },
  cheese: { color: "#E69F00", ink: "#231700" },
  dairy: { color: "#BFE6FA", ink: "#0B3550" },
  frozen: { color: "#56B4E9", ink: "#062033" },
  baking: { color: "#9C6B30", ink: "#FFFFFF" },
  pasta: { color: "#009E73", ink: "#FFFFFF" },
  canned: { color: "#B8E6D8", ink: "#00382A" },
  pantry: { color: "#5B4636", ink: "#FFFFFF" },
  breakfast: { color: "#F7D6B0", ink: "#40200A" },
  snacks: { color: "#E377C2", ink: "#2A0A20" },
  drinks: { color: "#004C99", ink: "#FFFFFF" },
  household: { color: "#7F8C8D", ink: "#FFFFFF" },
  personal: { color: "#8E44AD", ink: "#FFFFFF" },
  pet: { color: "#B5A642", ink: "#1F1C00" },
  makeup: { color: "#CC79A7", ink: "#FFFFFF" },
  facecare: { color: "#A6DCEF", ink: "#062033" },
  bodycare: { color: "#6A51A3", ink: "#FFFFFF" },
  haircare: { color: "#D9A066", ink: "#2B1600" },
  fragrance: { color: "#E6C6F2", ink: "#2A0F3A" },
  naturalcosmetics: { color: "#2E8B57", ink: "#FFFFFF" },
  femininehygiene: { color: "#F2B5C4", ink: "#4A0F24" },
  suncare: { color: "#FFD92F", ink: "#2B2200" },
  oralcare: { color: "#66C2C2", ink: "#04262A" },
  health: { color: "#4C72B0", ink: "#FFFFFF" },
  nutrition: { color: "#E0B84C", ink: "#221800" },
  baby: { color: "#F7C59F", ink: "#3A1A00" },
  photo: { color: "#8C8C8C", ink: "#FFFFFF" },
  toys: { color: "#FF9F1C", ink: "#2B1600" },
  media: { color: "#5E60CE", ink: "#FFFFFF" },
  stationery: { color: "#B8A1E3", ink: "#1E123A" },
  socks: { color: "#C08552", ink: "#2B1500" },
  crafts: { color: "#E07A5F", ink: "#2B0A00" },
  promotions: { color: "#F2C14E", ink: "#2A1E00" },
  travel: { color: "#3CA6A6", ink: "#FFFFFF" },
  other: { color: "#E8E4DA", ink: "#333333" },
};

/** Mixes a #RRGGBB colour towards black by `amount` (0–1) — used to deepen text ink. */
export function darkenHex(hex: string, amount: number): string {
  const match = /^#([0-9a-fA-F]{6})$/.exec(hex);
  if (!match) return hex;
  const value = Number.parseInt(match[1], 16);
  const keep = 1 - Math.max(0, Math.min(1, amount));
  const channel = (shift: number) => Math.round(((value >> shift) & 0xff) * keep);
  const toHex = (n: number) => n.toString(16).padStart(2, "0");
  return `#${toHex(channel(16))}${toHex(channel(8))}${toHex(channel(0))}`;
}

/** True for a `#RRGGBB` hex colour. */
export function isHexColor(value: unknown): value is string {
  return typeof value === "string" && /^#[0-9a-fA-F]{6}$/.test(value);
}

function hexLuminance(hex: string): number {
  const value = Number.parseInt(hex.slice(1), 16);
  const channel = (shift: number) => {
    const c = ((value >> shift) & 0xff) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(16) + 0.7152 * channel(8) + 0.0722 * channel(0);
}

const INK_DARK = "#1F1B16";
const INK_LIGHT = "#FFFFFF";

/**
 * Text colour that stays readable on a custom stop colour: whichever of a
 * near-black and white has the higher contrast (WCAG relative luminance).
 */
export function readableInk(hex: string): string {
  if (!isHexColor(hex)) return INK_DARK;
  const lum = hexLuminance(hex);
  const dark = hexLuminance(INK_DARK);
  const light = hexLuminance(INK_LIGHT);
  const contrastDark = (Math.max(lum, dark) + 0.05) / (Math.min(lum, dark) + 0.05);
  const contrastLight = (Math.max(lum, light) + 0.05) / (Math.min(lum, light) + 0.05);
  return contrastDark >= contrastLight ? INK_DARK : INK_LIGHT;
}

/** Colours offered in the stop colour palette (editor → paint button). */
export const CUSTOM_COLOR_PALETTE: { hex: string; en: string; de: string }[] = [
  { hex: "#2F7D5B", en: "Forest green", de: "Waldgrün" },
  { hex: "#2E9E8F", en: "Teal", de: "Petrol" },
  { hex: "#56B4E9", en: "Sky blue", de: "Himmelblau" },
  { hex: "#3B6FD4", en: "Blue", de: "Blau" },
  { hex: "#5E60CE", en: "Indigo", de: "Indigo" },
  { hex: "#8E5BC7", en: "Violet", de: "Violett" },
  { hex: "#B85C9E", en: "Plum", de: "Pflaume" },
  { hex: "#E377C2", en: "Pink", de: "Rosa" },
  { hex: "#E0607E", en: "Rose", de: "Altrosa" },
  { hex: "#D64545", en: "Red", de: "Rot" },
  { hex: "#E07A2F", en: "Orange", de: "Orange" },
  { hex: "#E0A82E", en: "Amber", de: "Bernstein" },
  { hex: "#F0D94A", en: "Yellow", de: "Gelb" },
  { hex: "#B7D45A", en: "Lime", de: "Limette" },
  { hex: "#8B6B4A", en: "Brown", de: "Braun" },
  { hex: "#8A94A6", en: "Slate", de: "Schiefer" },
];

/**
 * Colours for a stop (or the Unsorted bucket when `type` is null). A custom
 * stop colour (`section.color`) replaces the category colour and gets a
 * readable ink. In the dark themes the pastel chips stay the same, so the text
 * ink is deepened a little for stronger contrast.
 */
export function sectionColors(
  type: SectionType | null,
  colorblind: boolean,
  darkTheme = false,
  customColor?: string | null,
): SectionColors {
  if (isHexColor(customColor)) {
    const color = customColor.toUpperCase();
    const ink = readableInk(color);
    return { color, ink: darkTheme && ink !== INK_LIGHT ? darkenHex(ink, 0.24) : ink };
  }
  const base: SectionColors = !type
    ? { color: "#F4E1D7", ink: "#7A3B1C" }
    : colorblind
      ? SECTION_COLORS_COLORBLIND[type]
      : { color: SECTION_META[type].color, ink: SECTION_META[type].ink };
  return darkTheme ? { color: base.color, ink: darkenHex(base.ink, 0.24) } : base;
}

/** Interface language. English is the default and the fallback for everything. */
export type Lang = "en" | "de";

/** German names for the built-in stops, shown when the interface is in German. */
export const SECTION_LABELS_DE: Record<SectionType, string> = {
  produce: "Obst & Gemüse",
  bakery: "Backwaren",
  meat: "Fleisch & Fisch",
  sausage: "Wurst",
  cheese: "Käse",
  dairy: "Molkerei & Eier",
  frozen: "TK & Tiefkühl",
  baking: "Backen",
  pasta: "Nudeln & Reis",
  canned: "Konserven",
  pantry: "Vorrat",
  breakfast: "Frühstück",
  snacks: "Snacks",
  drinks: "Getränke",
  household: "Haushalt",
  personal: "Körperpflege",
  pet: "Tierbedarf",
  makeup: "Make-up",
  facecare: "Gesichtspflege",
  bodycare: "Körperpflege",
  haircare: "Haarpflege",
  fragrance: "Parfüm",
  naturalcosmetics: "Naturkosmetik",
  femininehygiene: "Damenhygiene",
  suncare: "Sonnenpflege",
  oralcare: "Mundpflege",
  health: "Gesundheit",
  nutrition: "Ernährung",
  baby: "Baby",
  photo: "Foto",
  toys: "Spielwaren",
  media: "Multimedia",
  stationery: "Schreibwaren",
  socks: "Strümpfe",
  crafts: "Handarbeit",
  promotions: "Aktionsware",
  travel: "Reisebedarf",
  other: "Sonstiges",
};

/**
 * Some store types give a built-in category a more specific default name
 * (a drugstore stocks cleaning things next to household goods, and pets are
 * simply "Tier"). Each entry is another built-in name pair, so it keeps
 * switching with the interface language and never counts as a custom name.
 */
const SECTION_ALT_NAMES: Partial<Record<SectionType, Array<{ en: string; de: string }>>> = {
  household: [{ en: "Household / cleaning", de: "Haushalt/Reinigung" }],
  pet: [{ en: "Pets", de: "Tier" }],
};

function builtinNamePair(section: Pick<Section, "name" | "type">): { en: string; de: string } {
  const name = section.name.trim();
  for (const alt of SECTION_ALT_NAMES[section.type] ?? []) {
    if (name === alt.en || name === alt.de) return alt;
  }
  return { en: SECTION_META[section.type].label, de: SECTION_LABELS_DE[section.type] };
}

/** The built-in name of a stop category in the chosen language. */
export function sectionTypeLabel(type: SectionType, lang: Lang = "en"): string {
  return lang === "de" ? SECTION_LABELS_DE[type] : SECTION_META[type].label;
}

/** True when a stop still carries a built-in name (in either language), not a custom one. */
export function isDefaultSectionName(section: Pick<Section, "name" | "type">): boolean {
  const name = section.name.trim();
  if (name === "") return true;
  const pair = builtinNamePair(section);
  if (name === pair.en || name === pair.de) return true;
  return (
    name === SECTION_META[section.type].label ||
    name === SECTION_LABELS_DE[section.type] ||
    (SECTION_ALT_NAMES[section.type] ?? []).some((alt) => name === alt.en || name === alt.de)
  );
}

/**
 * The name to show for a stop: its own name if the user gave it one, otherwise
 * the built-in category name in the current language. Stored data is never
 * rewritten just because the language changed.
 */
export function displaySectionName(section: Pick<Section, "name" | "type">, lang: Lang = "en"): string {
  const name = section.name.trim();
  if (isDefaultSectionName(section)) return builtinNamePair(section)[lang];
  return name;
}

/**
 * Picks the interface language: a saved choice first, German otherwise. German
 * is the standard — also on first launch, whatever language the browser asks
 * for; English only comes from pressing EN in the header.
 */
export function detectLang(saved: string | null | undefined): Lang {
  return saved === "en" ? "en" : "de";
}

export interface Section {
  id: string;
  name: string;
  type: SectionType;
  /** Optional custom chip colour (#RRGGBB) chosen in the editor; unset = category colour. */
  color?: string;
}

export interface Item {
  id: string;
  name: string;
  quantity: string;
  sectionId: string | null;
  checked: boolean;
  createdAt: number;
}

/** The two kinds of store Aisled knows walking orders for. */
export type StoreType = "grocery" | "drugstore";

export const STORE_TYPES: StoreType[] = ["grocery", "drugstore"];

/** One shopping list of a store. Every store has at least its main list. */
export interface ShoppingList {
  id: string;
  /** Own name of an extra list; empty on the store's main list (it goes by the store's name). */
  name: string;
  items: Item[];
}

/**
 * A saved store layout: its name, its store type, its stops and the lists
 * kept for it. The first list is the store's main list; more lists can be
 * added for the same store (e.g. one per tour) and switched on the List step.
 */
export interface SavedLayout {
  id: string;
  name: string;
  storeType: StoreType;
  sections: Section[];
  /** Every list of this store, main list first. */
  lists: ShoppingList[];
  /** The list currently shown for this store on the Items and List steps. */
  activeListId: string;
  /**
   * Package name of the customer-card app opened by the button on the List
   * step once a list of this store is finished, or null when none is chosen.
   */
  cardApp: string | null;
}

export interface AppData {
  version: 1;
  layouts: SavedLayout[];
  activeLayoutId: string;
}

/** The layout currently chosen for shopping (falls back to the first saved one). */
export function activeLayout(data: AppData): SavedLayout {
  return (
    data.layouts.find((layout) => layout.id === data.activeLayoutId) ??
    data.layouts[0] ?? {
      id: "layout_missing",
      name: DEFAULT_LAYOUT_NAME,
      storeType: "grocery" as StoreType,
      sections: [],
      lists: [],
      activeListId: "",
      cardApp: null,
    }
  );
}

/** A new empty list. An empty name marks the store's main list. */
export function makeList(name = "", items: Item[] = []): ShoppingList {
  return { id: makeId("list"), name, items };
}

/** The list currently shown for a store (falls back to the store's main list). */
export function activeListOf(layout: SavedLayout): ShoppingList {
  return (
    layout.lists.find((list) => list.id === layout.activeListId) ??
    layout.lists[0] ?? { id: `list_${layout.id}`, name: "", items: [] }
  );
}

/** What a list is called: the store's name for its main list, else "Store · List name". */
export function listLabel(layout: SavedLayout, list: ShoppingList): string {
  if (list.id === layout.lists[0]?.id || !list.name.trim()) return layout.name;
  return `${layout.name} · ${list.name}`;
}

/** A free default name for a new extra list of this store ("List 2", "List 3", …). */
export function nextListName(layout: SavedLayout, base: string): string {
  const taken = new Set(layout.lists.map((list) => list.name.trim().toLowerCase()));
  let counter = layout.lists.length + 1;
  while (taken.has(`${base} ${counter}`.toLowerCase())) counter += 1;
  return `${base} ${counter}`;
}

/** The items of the list currently shown for shopping. */
export function activeItems(data: AppData): Item[] {
  return activeListOf(activeLayout(data)).items;
}

export interface ItemGroup {
  key: string;
  section: Section | null;
  items: Item[];
  step: number | null;
}

const TYPICAL_ORDER: SectionType[] = [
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
];

/**
 * The standard stops of a drugstore (Drogeriemarkt), in a typical walking
 * order. Toys and multimedia are offered as extras but start switched off.
 */
const DRUGSTORE_TYPICAL_ORDER: SectionType[] = [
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
];

/** Extra stops a store type offers in the editor, but never adds by default. */
const OPTIONAL_TYPES: Record<StoreType, SectionType[]> = {
  grocery: ["toys", "media", "promotions"],
  drugstore: ["toys", "media"],
};

/** Built-in store names that differ from the plain category label. */
const TEMPLATE_NAMES: Partial<Record<SectionType, string>> = {
  household: "Household / cleaning",
  pet: "Pets",
};

/** How a store type is called in the interface. */
export function storeTypeLabel(storeType: StoreType, lang: Lang = "en"): string {
  if (storeType === "drugstore") return lang === "de" ? "Drogeriemarkt" : "Drugstore";
  return lang === "de" ? "Supermarkt" : "Supermarket";
}

export const DEFAULT_LAYOUT_NAME = "New layout";
export const DEFAULT_DRUGSTORE_NAME = "New drugstore";

export function makeId(prefix: string): string {
  const random =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  return `${prefix}_${random}`;
}

export function makeSection(type: SectionType, name = SECTION_META[type].label): Section {
  return { id: makeId("sec"), name, type };
}

export function typicalSections(storeType: StoreType = "grocery"): Section[] {
  const order = storeType === "drugstore" ? DRUGSTORE_TYPICAL_ORDER : TYPICAL_ORDER;
  return order.map((type) =>
    makeSection(
      type,
      // The drugstore names its cleaning and pet stops a little more specifically.
      storeType === "drugstore"
        ? TEMPLATE_NAMES[type] ?? SECTION_META[type].label
        : SECTION_META[type].label,
    ),
  );
}

/** Extra stops this store type offers that the layout doesn't have yet. */
export function optionalSectionTypes(storeType: StoreType, sections: Section[]): SectionType[] {
  const used = new Set(sections.map((section) => section.type));
  return OPTIONAL_TYPES[storeType].filter((type) => !used.has(type));
}

/**
 * A new layout, starting from the usual route for its store type (17-stop
 * supermarket or 21-stop drugstore) so it only needs rearranging (or trimming)
 * rather than building from nothing. Every layout starts with an empty list.
 */
export function createLayout(
  name = DEFAULT_LAYOUT_NAME,
  storeType: StoreType = "grocery",
): SavedLayout {
  const list = makeList();
  return {
    id: makeId("layout"),
    name: name.trim() || DEFAULT_LAYOUT_NAME,
    storeType,
    sections: typicalSections(storeType),
    lists: [list],
    activeListId: list.id,
    cardApp: null,
  };
}

/** App data holding a single layout with its (empty) main list. */
export function createAppData(layout: SavedLayout): AppData {
  const lists = layout.lists && layout.lists.length > 0 ? layout.lists : [makeList()];
  const activeListId = lists.some((list) => list.id === layout.activeListId)
    ? layout.activeListId
    : lists[0].id;
  return {
    version: 1,
    layouts: [
      {
        ...layout,
        storeType: layout.storeType ?? "grocery",
        lists,
        activeListId,
        cardApp: normalizeCardApp(layout.cardApp),
      },
    ],
    activeLayoutId: layout.id,
  };
}

/**
 * Keeps list items pointing at the right stop after the layout is replaced:
 * each item follows its section category into the new layout, and items whose
 * category has no stop there move to Unsorted (null) so nothing is lost.
 */
export function remapItemsToSections(
  items: Item[],
  oldSections: Section[],
  newSections: Section[],
): Item[] {
  const oldTypeById = new Map(oldSections.map((section) => [section.id, section.type]));
  const newIdByType = new Map<SectionType, string>();
  for (const section of newSections) {
    if (!newIdByType.has(section.type)) newIdByType.set(section.type, section.id);
  }

  return items.map((item) => {
    if (!item.sectionId) return item;
    const type = oldTypeById.get(item.sectionId);
    const sectionId = type ? newIdByType.get(type) ?? null : null;
    return sectionId === item.sectionId ? item : { ...item, sectionId };
  });
}

// ---------------------------------------------------------------------------
// Reading what someone types
// ---------------------------------------------------------------------------

const UNIT_PATTERN =
  "(?:kg|kgs|g|grams?|gramm|mg|lb|lbs|oz|fl\\s?oz|ml|l|litres?|liters?|pints?|quarts?|packs?|packets?|packung(?:en)?|päckchen|packchen|punnets?|bunch(?:es)?|loaves|loaf|cans?|tins?|bottles?|boxes?|bags?|jars?|dozen|rolls?|cartons?|tubs?|bars?|sachets?|slices?|heads?|cloves?|pods?|ears?|sticks?|stück|stueck|stk|dose(?:n)?|glas|flasche(?:n)?|beutel|bündel|bundel|bund|kopf|köpfe|zehe(?:n)?|scheibe(?:n)?|becher|schale(?:n)?|kiste(?:n)?|netz|tafel(?:n)?|rolle(?:n)?|tüte(?:n)?|tute(?:n)?|stange(?:n)?|pfund|kilo(?:s)?)";

/**
 * Pulls an optional leading quantity out of free text.
 * "2 oat milk" -> { quantity: "2", name: "Oat milk" }
 * "1 kg apples" -> { quantity: "1 kg", name: "Apples" }
 * "2% milk" stays { quantity: "1", name: "2% milk" }
 */
export function parseItemInput(raw: string): { name: string; quantity: string } {
  const clean = raw.trim().replace(/\s+/g, " ");
  if (!clean) return { name: "", quantity: "1" };

  let match = clean.match(new RegExp(`^(\\d+(?:[.,]\\d+)?)\\s*(${UNIT_PATTERN})\\s+(.+)$`, "i"));
  if (match) {
    // Units keep the case they were typed in, so "2 Stück" stays "2 Stück".
    return { quantity: `${match[1]} ${match[2]}`, name: titleCase(match[3]) };
  }

  match = clean.match(/^(\d+(?:[.,]\d+)?)\s*[x×]\s+(.+)$/i);
  if (match) {
    return { quantity: match[1], name: titleCase(match[2]) };
  }

  match = clean.match(/^(\d+(?:[.,]\d+)?)\s+(.+)$/);
  if (match) {
    return { quantity: match[1], name: titleCase(match[2]) };
  }

  return { quantity: "1", name: titleCase(clean) };
}

function titleCase(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) return "";
  return trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
}

export function formatQuantity(quantity: string): string {
  const clean = quantity.trim();
  if (!clean) return "1×";
  return /^\d+(?:[.,]\d+)?$/.test(clean) ? `${clean}×` : clean;
}

/**
 * Reads a free-form note pad into items. One item per line (or semicolon),
 * with optional bullets or "1." style numbering ignored.
 */
export function parseListInput(raw: string): { name: string; quantity: string }[] {
  return raw
    .split(/\r?\n|;/)
    .map((line) =>
      line
        .trim()
        .replace(/^(?:[-*•]\s*|\d+[.)]\s+)/, "")
        .trim(),
    )
    .filter(Boolean)
    .map(parseItemInput)
    .filter((parsed) => parsed.name.length > 0);
}

// ---------------------------------------------------------------------------
// Sorting groceries into store sections
// ---------------------------------------------------------------------------

function singularize(word: string): string {
  if (word.length > 4 && word.endsWith("ies")) return `${word.slice(0, -3)}y`;
  if (word.length > 4 && /(?:oes|ches|shes|sses|xes|zes)$/.test(word)) return word.slice(0, -2);
  if (word.length > 3 && word.endsWith("s") && !word.endsWith("ss")) return word.slice(0, -1);
  return word;
}

function normalize(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .split(" ")
    .filter(Boolean)
    .map(singularize)
    .join(" ");
}

function hasTerm(normalizedText: string, term: string): boolean {
  const normalizedTerm = normalize(term);
  return normalizedTerm.length > 0 && ` ${normalizedText} `.includes(` ${normalizedTerm} `);
}

interface ClassificationRule {
  type: SectionType;
  terms: string[];
}

/**
 * Phrases that contain a word owned by an earlier rule but belong somewhere
 * else. These are checked before the keyword rules, e.g. "pasta sauce" is a
 * jarred sauce (Pantry), not pasta itself.
 */
const PHRASE_OVERRIDES: Array<{ phrase: string; type: SectionType }> = [
  // Plant milks and yoghurts: pantry words like "almond"/"coconut" come earlier.
  { phrase: "oat milk", type: "dairy" },
  { phrase: "almond milk", type: "dairy" },
  { phrase: "cashew milk", type: "dairy" },
  { phrase: "hazelnut milk", type: "dairy" },
  { phrase: "macadamia milk", type: "dairy" },
  { phrase: "soy milk", type: "dairy" },
  { phrase: "soya milk", type: "dairy" },
  { phrase: "rice milk", type: "dairy" },
  { phrase: "pea milk", type: "dairy" },
  { phrase: "hemp milk", type: "dairy" },
  { phrase: "coconut milk", type: "pantry" },
  { phrase: "oat yogurt", type: "dairy" },
  { phrase: "oat yoghurt", type: "dairy" },
  { phrase: "oat cream", type: "dairy" },
  { phrase: "almond yogurt", type: "dairy" },
  { phrase: "almond yoghurt", type: "dairy" },
  { phrase: "coconut yogurt", type: "dairy" },
  { phrase: "coconut yoghurt", type: "dairy" },
  // Drinks that contain dairy, grain or coconut words owned by earlier rules.
  { phrase: "coconut water", type: "drinks" },
  { phrase: "chocolate milk", type: "drinks" },
  { phrase: "strawberry milk", type: "drinks" },
  { phrase: "banana milk", type: "drinks" },
  { phrase: "rice wine", type: "drinks" },
  { phrase: "rice beer", type: "drinks" },
  // Grain-based snacks and store-cupboard staples.
  { phrase: "rice vinegar", type: "pantry" },
  { phrase: "pasta sauce", type: "pantry" },
  { phrase: "pizza sauce", type: "pantry" },
  { phrase: "black bean sauce", type: "pantry" },
  { phrase: "prawn cracker", type: "snacks" },
  { phrase: "rice cake", type: "snacks" },
  { phrase: "rice cracker", type: "snacks" },
  { phrase: "oat cake", type: "snacks" },
  { phrase: "lentil crisp", type: "snacks" },
  { phrase: "lentil chip", type: "snacks" },
  { phrase: "chickpea crisp", type: "snacks" },
  { phrase: "quinoa crisp", type: "snacks" },
  { phrase: "wine gum", type: "snacks" },
  { phrase: "rice krispie", type: "breakfast" },
  { phrase: "puffed rice", type: "breakfast" },
  // Bakery items with a word owned by breakfast, meat or the freezer.
  { phrase: "tea cake", type: "bakery" },
  { phrase: "coffee cake", type: "bakery" },
  { phrase: "mince pie", type: "bakery" },
  { phrase: "pizza base", type: "bakery" },
  { phrase: "pizza crust", type: "bakery" },
  { phrase: "pizza dough", type: "bakery" },
  { phrase: "jaffa cake", type: "snacks" },
  // Produce with a word owned by meat, dairy or pasta.
  { phrase: "beef tomato", type: "produce" },
  { phrase: "beefsteak tomato", type: "produce" },
  { phrase: "butter lettuce", type: "produce" },
  { phrase: "butterhead lettuce", type: "produce" },
  { phrase: "spaghetti squash", type: "produce" },
  { phrase: "oyster mushroom", type: "produce" },
  { phrase: "sweetcorn cob", type: "produce" },
  { phrase: "corn cob", type: "produce" },
  { phrase: "cauliflower rice", type: "produce" },
  { phrase: "cauliflower steak", type: "produce" },
  { phrase: "broccoli rice", type: "produce" },
  { phrase: "courgette noodle", type: "produce" },
  { phrase: "zucchini noodle", type: "produce" },
  { phrase: "cabbage steak", type: "produce" },
  { phrase: "lambs lettuce", type: "produce" },
  { phrase: "crab apple", type: "produce" },
  { phrase: "fresh oregano", type: "produce" },
  // Meat and breakfast items with a word owned by an earlier rule.
  { phrase: "honey roast ham", type: "meat" },
  { phrase: "honey glazed ham", type: "meat" },
  { phrase: "honey roast pork", type: "meat" },
  { phrase: "tuna steak", type: "meat" },
  { phrase: "scotch egg", type: "meat" },
  { phrase: "yeast extract", type: "breakfast" },
  // German classics whose words could belong to another aisle.
  { phrase: "erbsen und möhren", type: "canned" },
  { phrase: "hafermilch", type: "dairy" },
  { phrase: "mandelmilch", type: "dairy" },
  { phrase: "sojamilch", type: "dairy" },
  { phrase: "reismilch", type: "dairy" },
  { phrase: "kokosmilch", type: "pantry" },
  { phrase: "thunfischsteak", type: "meat" },
  { phrase: "sahnehering", type: "meat" },
  { phrase: "käsekuchen", type: "bakery" },
  { phrase: "laugenbrezel", type: "bakery" },
  // Pet toys are for pets even though they contain the word "toy".
  { phrase: "dog toy", type: "pet" },
  { phrase: "cat toy", type: "pet" },
  { phrase: "pet toy", type: "pet" },
  { phrase: "bird toy", type: "pet" },
  // Baby care stays with the baby even when it mentions shampoo or powder.
  { phrase: "baby shampoo", type: "baby" },
  { phrase: "baby bath", type: "baby" },
  { phrase: "baby oil", type: "baby" },
  { phrase: "baby cream", type: "baby" },
  { phrase: "babypflege", type: "baby" },
  { phrase: "babybad", type: "baby" },
  // Games that are toys, not electronics.
  { phrase: "board game", type: "toys" },
  { phrase: "card game", type: "toys" },
  { phrase: "brettspiel", type: "toys" },
  { phrase: "kartenspiel", type: "toys" },
  // Things a drugstore sells that a supermarket files elsewhere.
  { phrase: "toilet paper", type: "household" },
  { phrase: "kitchen roll", type: "household" },
  { phrase: "geschenkidee", type: "promotions" },
];

const DRUGSTORE_RULES: ClassificationRule[] = [
  {
    type: "naturalcosmetics",
    terms: [
      "natural cosmetics",
      "organic cosmetics",
      "natrue",
      "natural shampoo",
      "organic shampoo",
      "natural soap",
      "organic soap",
      "natural deodorant",
      "organic deodorant",
      "natural toothpaste",
      "organic toothpaste",
      "natural face cream",
      "organic face cream",
      "natural body lotion",
      "organic body lotion",
      "naturkosmetik",
      "biokosmetik",
      "bio kosmetik",
      "naturseife",
      "bioseife",
      "bio seife",
      "bioshampoo",
      "bio shampoo",
      "naturdeo",
      "bio deo",
      "naturzahnpasta",
      "bio zahnpasta",
    ],
  },
  {
    type: "travel",
    terms: [
      "travel",
      "travel size",
      "travel set",
      "travel kit",
      "travel adapter",
      "travel pillow",
      "neck pillow",
      "travel bottle",
      "travel toothbrush",
      "travel toothpaste",
      "travel shampoo",
      "luggage",
      "suitcase",
      "packing cube",
      "packing cubes",
      "eye mask",
      "sleep mask",
      "earplug",
      "earplugs",
      "reise",
      "reisegröße",
      "reisegrösse",
      "reiseadapter",
      "reisekissen",
      "nackenkissen",
      "reiseflasche",
      "reisezahnbürste",
      "reisezahnpasta",
      "reiseshampoo",
      "koffer",
      "kofferanhänger",
      "packwürfel",
      "schlafmaske",
      "augenmaske",
      "ohrenstöpsel",
      "ohrenstöpsel",
      "reisebedarf",
      "reiseapotheke",
      "reisetasche",
    ],
  },
  {
    type: "makeup",
    terms: [
      "makeup",
      "make up",
      "mascara",
      "lipstick",
      "lip gloss",
      "lipgloss",
      "lip liner",
      "lipliner",
      "lip stain",
      "foundation",
      "concealer",
      "eyeshadow",
      "eye shadow",
      "eyeliner",
      "eye liner",
      "kohl",
      "kajal",
      "blush",
      "blusher",
      "bronzer",
      "contouring",
      "primer",
      "setting spray",
      "setting powder",
      "compact powder",
      "face powder",
      "makeup brush",
      "makeup brushes",
      "makeup sponge",
      "beauty blender",
      "false lashes",
      "false eyelashes",
      "mascara wand",
      "brow pencil",
      "eyebrow pencil",
      "eyebrow gel",
      "nail polish",
      "nail varnish",
      "nail polish remover",
      "top coat",
      "base coat",
      "schminke",
      "wimperntusche",
      "mascara",
      "lippenstift",
      "lipgloss",
      "lipliner",
      "lippenkonturenstift",
      "foundation",
      "concealer",
      "abdeckstift",
      "lidschatten",
      "eyeliner",
      "kajal",
      "rouge",
      "bronzer",
      "konturenstift",
      "augenbrauenstift",
      "make up pinsel",
      "schminkpinsel",
      "pinselset",
      "schwämmchen",
      "wimpern",
      "falsche wimpern",
      "nagellack",
      "nagellackentferner",
      "überlack",
      "unterlack",
      "fixierspray",
      "puder",
    ],
  },
  {
    type: "facecare",
    terms: [
      "face wash",
      "facial wash",
      "face cleanser",
      "facial cleanser",
      "cleansing gel",
      "cleansing milk",
      "cleansing oil",
      "cleansing balm",
      "micellar water",
      "micellar",
      "makeup remover",
      "face cream",
      "facial cream",
      "day cream",
      "night cream",
      "eye cream",
      "face serum",
      "facial serum",
      "face mask",
      "facial mask",
      "sheet mask",
      "face scrub",
      "facial scrub",
      "face toner",
      "facial toner",
      "face oil",
      "moisturiser",
      "moisturizer",
      "lip balm",
      "lip care",
      "nose strips",
      "pore strips",
      "gesichtswasser",
      "gesichtscreme",
      "gesichtsreiniger",
      "gesichtsreinigung",
      "waschgel",
      "reinigungsmilch",
      "reinigungsgel",
      "reinigungsöl",
      "gesichtsmaske",
      "gesichtsserum",
      "gesichtspeeling",
      "abschminktücher",
      "abschminköl",
      "make-up-entferner",
      "make up entferner",
      "augencreme",
      "augenpflege",
      "tagescreme",
      "nachtcreme",
      "lippenpflege",
      "lippenbalsam",
      "lippenmaske",
      "feuchtigkeitscreme",
      "feuchtigkeitsgel",
      "nasenpflaster",
      "gesichtspflege",
    ],
  },
  {
    type: "haircare",
    terms: [
      "shampoo",
      "conditioner",
      "hairspray",
      "hair spray",
      "hair dye",
      "hair colour",
      "hair color",
      "hair colourant",
      "hair colorant",
      "hair treatment",
      "hair serum",
      "hair oil",
      "hair tonic",
      "hair mousse",
      "hair gel",
      "hair wax",
      "hair mask",
      "hair mask",
      "dry shampoo",
      "dandruff shampoo",
      "hairbrush",
      "hair brush",
      "hair comb",
      "comb",
      "hair tie",
      "hair ties",
      "hair clip",
      "hair clips",
      "bobby pin",
      "bobby pins",
      "hair removal",
      "wax strip",
      "wax strips",
      "hair removal cream",
      "hair thickening",
      "hair loss",
      "haarspray",
      "haarlack",
      "haarfarbe",
      "haartönung",
      "haarkur",
      "haarmaske",
      "haaröl",
      "haarserum",
      "haargel",
      "haarwachs",
      "haarschampoo",
      "trockenshampoo",
      "spülung",
      "haarspülung",
      "conditioner",
      "kamm",
      "haarbürste",
      "haargummi",
      "haarklammer",
      "haarklammern",
      "haarentfernung",
      "enthaarungscreme",
      "wachsstreifen",
      "haarpflege",
      "haarwuchs",
    ],
  },
  {
    type: "bodycare",
    terms: [
      "body wash",
      "shower gel",
      "shower oil",
      "soap",
      "bar soap",
      "liquid soap",
      "hand soap",
      "deodorant",
      "antiperspirant",
      "razor",
      "razors",
      "razor blade",
      "razor blades",
      "shaving",
      "shaving foam",
      "shaving gel",
      "shaving cream",
      "after shave balm",
      "body lotion",
      "body cream",
      "body butter",
      "body oil",
      "body scrub",
      "hand cream",
      "hand balm",
      "foot cream",
      "nail clipper",
      "nail clippers",
      "nail file",
      "tweezers",
      "cotton bud",
      "cotton buds",
      "cotton pad",
      "cotton pads",
      "cotton wool",
      "bath bomb",
      "bath salt",
      "bath foam",
      "bubble bath",
      "talc",
      "intimate wash",
      "intimate gel",
      "hand sanitizer",
      "hand sanitiser",
      "duschgel",
      "duschöl",
      "seife",
      "handseife",
      "stückseife",
      "flüssigseife",
      "deo",
      "deospray",
      "deoroller",
      "deostift",
      "antitranspirant",
      "rasierer",
      "rasierklinge",
      "rasierklingen",
      "rasierschaum",
      "rasiergel",
      "rasiermesser",
      "rasur",
      "körperlotion",
      "körpercreme",
      "körperbutter",
      "körperöl",
      "körperpeeling",
      "bodylotion",
      "bodycreme",
      "handcreme",
      "fußcreme",
      "fusscreme",
      "nagelfeile",
      "nagelknipser",
      "nagelzange",
      "pinzette",
      "wattestäbchen",
      "wattepads",
      "wattepads",
      "badesalz",
      "badezusatz",
      "schaumbad",
      "badekugel",
      "talkum",
      "intimwaschgel",
      "intimpflege",
      "handdesinfektion",
      "händedesinfektion",
      "körperpflege",
    ],
  },
  {
    type: "fragrance",
    terms: [
      "perfume",
      "parfum",
      "parfüm",
      "eau de toilette",
      "eau de parfum",
      "eau de cologne",
      "cologne",
      "aftershave",
      "after shave",
      "fragrance",
      "body spray",
      "deodorant spray",
      "duft",
      "duftwasser",
      "raumspray",
    ],
  },
  {
    type: "femininehygiene",
    terms: [
      "tampon",
      "tampons",
      "sanitary pad",
      "sanitary pads",
      "sanitary towel",
      "sanitary towels",
      "panty liner",
      "panty liners",
      "sanitary product",
      "sanitary products",
      "menstrual cup",
      "period pants",
      "period underwear",
      "feminine wash",
      "binde",
      "binden",
      "slipeinlage",
      "slipeinlagen",
      "menstasse",
      "menstruationstasse",
      "periodenunterwäsche",
      "damenhygiene",
      "intimschaum",
      "intimspray",
    ],
  },
  {
    type: "suncare",
    terms: [
      "sun cream",
      "suncream",
      "sunscreen",
      "sun lotion",
      "sun spray",
      "sunblock",
      "sun block",
      "sun gel",
      "aftersun",
      "after sun",
      "sun stick",
      "spf",
      "tanning oil",
      "self tanner",
      "self tanning",
      "sonnencreme",
      "sonnenmilch",
      "sonnenspray",
      "sonnenbalsam",
      "sonnenstick",
      "sonnenschutz",
      "lichtschutz",
      "aftersun",
      "bräunungsöl",
      "selbstbräuner",
      "sonnenpflege",
    ],
  },
  {
    type: "oralcare",
    terms: [
      "toothpaste",
      "toothbrush",
      "electric toothbrush",
      "toothbrush head",
      "toothbrush heads",
      "toothpick",
      "toothpicks",
      "dental floss",
      "floss",
      "mouthwash",
      "mouth wash",
      "fluoride",
      "dental care",
      "denture",
      "dentures",
      "denture adhesive",
      "whitening strips",
      "interdental brush",
      "tongue cleaner",
      "zahnpasta",
      "zahncreme",
      "zahnbürste",
      "zahnbürsten",
      "elektrische zahnbürste",
      "zahnbürstenkopf",
      "zahnseide",
      "mundwasser",
      "mundspülung",
      "zahnstocher",
      "zahnersatz",
      "zahnprothese",
      "haftcreme",
      "zahnweiss",
      "mundpflege",
    ],
  },
  {
    type: "health",
    terms: [
      "vitamin",
      "vitamins",
      "supplement",
      "supplements",
      "food supplement",
      "cod liver oil",
      "omega 3",
      "magnesium",
      "zinc",
      "folic acid",
      "iron tablets",
      "calcium",
      "probiotic",
      "probiotics",
      "paracetamol",
      "acetaminophen",
      "ibuprofen",
      "aspirin",
      "painkiller",
      "painkillers",
      "antihistamine",
      "hayfever",
      "hay fever",
      "rehydration sachet",
      "rehydration sachets",
      "plaster",
      "plasters",
      "bandage",
      "bandages",
      "first aid",
      "first aid kit",
      "thermometer",
      "cough syrup",
      "cough medicine",
      "cough drops",
      "throat lozenge",
      "throat lozenges",
      "cold medicine",
      "cold and flu",
      "nasal spray",
      "eye drops",
      "antiseptic",
      "wound",
      "medicine",
      "medication",
      "melatonin",
      "sleep aid",
      "allergy tablets",
      "laxative",
      "antacid",
      "electrolyte",
      "electrolytes",
      "glucose tablets",
      "vitamine",
      "nahrungsergänzung",
      "nahrungsergänzungsmittel",
      "nahrungsergänzungsmittel",
      "lebertran",
      "omega 3",
      "magnesium",
      "zink",
      "folsäure",
      "eisentabletten",
      "kalzium",
      "probiotika",
      "paracetamol",
      "ibuprofen",
      "aspirin",
      "schmerztabletten",
      "schmerzmittel",
      "tabletten",
      "kapseln",
      "antihistaminikum",
      "heuschnupfen",
      "pflaster",
      "verband",
      "verbandsmaterial",
      "erste hilfe",
      "erste hilfe set",
      "fieberthermometer",
      "hustensaft",
      "hustenbonbon",
      "hustenbonbons",
      "halstabletten",
      "erkältung",
      "erkältungsbad",
      "erkältungstee",
      "schnupfen",
      "nasenspray",
      "augentropfen",
      "wundsalbe",
      "heilsalbe",
      "desinfektionsmittel",
      "medikamente",
      "medizin",
      "melatonin",
      "schlafmittel",
      "allergietabletten",
      "abführmittel",
      "magentabletten",
      "elektrolyte",
      "traubenzucker",
      "gesundheit",
    ],
  },
  {
    type: "baby",
    terms: [
      "nappy",
      "nappies",
      "diaper",
      "diapers",
      "baby wipe",
      "baby wipes",
      "wet wipe",
      "wet wipes",
      "baby food",
      "baby formula",
      "infant formula",
      "follow on milk",
      "follow-on milk",
      "toddler milk",
      "baby cereal",
      "teething gel",
      "teething ring",
      "pacifier",
      "pacifiers",
      "soother",
      "baby bottle",
      "baby bottles",
      "bottle teat",
      "dummy clip",
      "baby powder",
      "baby lotion",
      "baby shampoo",
      "baby bath",
      "baby oil",
      "baby cream",
      "nappy cream",
      "nappy rash cream",
      "muslin",
      "muslins",
      "bib",
      "bibs",
      "baby grow",
      "babygrow",
      "windel",
      "windeln",
      "pampers",
      "feuchttücher",
      "babytücher",
      "babynahrung",
      "säuglingsnahrung",
      "anfangsmilch",
      "folgemilch",
      "kindermilch",
      "babybrei",
      "milchbrei",
      "zahnen",
      "beißring",
      "schnuller",
      "sauger",
      "fläschchen",
      "babyflasche",
      "babypuder",
      "babycreme",
      "babylotion",
      "babyshampoo",
      "wundschutzcreme",
      "pampern",
      "lätzchen",
      "spucktuch",
      "strampler",
      "baby",
    ],
  },
  {
    type: "photo",
    terms: [
      "photo paper",
      "photo album",
      "camera",
      "cameras",
      "instant camera",
      "disposable camera",
      "camera film",
      "film roll",
      "film rolls",
      "memory card",
      "memory cards",
      "sd card",
      "photo frame",
      "photo frames",
      "picture frame",
      "tripod",
      "selfie stick",
      "fotoapparat",
      "kamera",
      "filmpack",
      "filmpatrone",
      "filme",
      "fotopapier",
      "fotoalbum",
      "fotorahmen",
      "bilderrahmen",
      "speicherkarte",
      "fototasche",
      "stativ",
      "selfie stick",
      "sofortbildkamera",
      "foto",
      "fotos",
    ],
  },
  {
    type: "toys",
    terms: [
      "toy",
      "toys",
      "lego",
      "duplo",
      "playmobil",
      "puzzle",
      "puzzles",
      "jigsaw",
      "doll",
      "dolls",
      "teddy",
      "teddy bear",
      "plush",
      "plush toy",
      "action figure",
      "action figures",
      "building blocks",
      "building block",
      "marble run",
      "kite",
      "colouring book",
      "coloring book",
      "sticker book",
      "play dough",
      "playdough",
      "bubble wand",
      "water pistol",
      "toy car",
      "toy train",
      "toy figure",
      "spielwaren",
      "spielzeug",
      "puppe",
      "puppen",
      "stofftier",
      "stofftiere",
      "kuscheltier",
      "brettspiel",
      "brettspiele",
      "gesellschaftsspiel",
      "kartenspiel",
      "murmelbahn",
      "drachen",
      "malbuch",
      "malbücher",
      "stickerheft",
      "seifenblasen",
      "wasserpistole",
      "spielzeugauto",
      "spielzeugeisenbahn",
      "bauklötze",
      "bauklotze",
      "spielfigur",
      "spielfiguren",
    ],
  },
  {
    type: "media",
    terms: [
      "dvd",
      "dvds",
      "blu ray",
      "bluray",
      "cd",
      "cds",
      "vinyl",
      "vinyl record",
      "vinyl records",
      "record",
      "records",
      "book",
      "books",
      "paperback",
      "hardcover",
      "novel",
      "novels",
      "cookbook",
      "cookbooks",
      "magazine",
      "magazines",
      "comic",
      "comics",
      "manga",
      "mangas",
      "newspaper",
      "newspapers",
      "video game",
      "video games",
      "game console",
      "console",
      "controller",
      "headphones",
      "headphone",
      "earphones",
      "earbuds",
      "speaker",
      "bluetooth speaker",
      "charger",
      "charging cable",
      "usb cable",
      "power bank",
      "buch",
      "bücher",
      "taschenbuch",
      "roman",
      "romane",
      "krimi",
      "krimis",
      "kochbuch",
      "zeitschrift",
      "zeitschriften",
      "zeitung",
      "comic",
      "manga",
      "videospiel",
      "videospiele",
      "spielkonsole",
      "konsole",
      "controller",
      "kopfhörer",
      "kopfhorer",
      "ohrhörer",
      "lautsprecher",
      "bluetooth lautsprecher",
      "ladegerät",
      "ladekabel",
      "usb kabel",
      "powerbank",
      "multimedia",
    ],
  },
  {
    type: "stationery",
    terms: [
      "pen",
      "pens",
      "pencil",
      "pencils",
      "ballpoint pen",
      "ballpoint",
      "fountain pen",
      "ink",
      "ink cartridge",
      "notebook",
      "notebooks",
      "notepad",
      "note pad",
      "exercise book",
      "writing pad",
      "folder",
      "folders",
      "binder",
      "binders",
      "ring binder",
      "lever arch file",
      "document folder",
      "stapler",
      "staples",
      "paper clip",
      "paperclip",
      "paper clips",
      "paperclips",
      "glue",
      "glue stick",
      "glue sticks",
      "sellotape",
      "scotch tape",
      "adhesive tape",
      "highlighter",
      "highlighters",
      "marker",
      "markers",
      "felt pen",
      "felt tip",
      "ruler",
      "eraser",
      "pencil sharpener",
      "sharpener",
      "envelope",
      "envelopes",
      "stamp",
      "stamps",
      "postcard",
      "postcards",
      "greeting card",
      "greeting cards",
      "birthday card",
      "birthday cards",
      "paint brush",
      "paintbrush",
      "watercolour",
      "watercolors",
      "watercolours",
      "sketchbook",
      "calculator",
      "kugelschreiber",
      "kuli",
      "bleistift",
      "buntstifte",
      "buntstift",
      "filzstift",
      "filzstifte",
      "textmarker",
      "radiergummi",
      "lineal",
      "anspitzer",
      "schere",
      "scheren",
      "klebestift",
      "kleber",
      "klebeband",
      "tesafilm",
      "notizbuch",
      "notizblock",
      "schreibblock",
      "schulheft",
      "heft",
      "briefumschlag",
      "briefumschläge",
      "briefmarke",
      "briefmarken",
      "postkarte",
      "postkarten",
      "grußkarte",
      "glückwunschkarte",
      "locher",
      "tacker",
      "büroklammer",
      "büroklammern",
      "mappe",
      "schnellhefter",
      "ordner",
      "kalender",
      "terminplaner",
      "federmäppchen",
      "etui",
      "schreibwaren",
      "bürobedarf",
      "pinsel",
      "wasserfarben",
      "aquarell",
      "skizzenbuch",
      "taschenrechner",
      "füller",
      "tinte",
      "patrone",
      "schreibunterlage",
      "bastelpapier",
      "tonpapier",
    ],
  },
  {
    type: "socks",
    terms: [
      "sock",
      "socks",
      "tights",
      "stockings",
      "knee highs",
      "pantyhose",
      "slipper socks",
      "wool socks",
      "thermal socks",
      "socken",
      "strümpfe",
      "strumpf",
      "strumpfhose",
      "strumpfhosen",
      "kniestrümpfe",
      "kniestrumpf",
      "söckchen",
      "sockchen",
      "fusssocken",
      "fußsocken",
      "wollsocken",
      "thermosocken",
      "sportsocken",
      "strümpfe",
    ],
  },
  {
    type: "crafts",
    terms: [
      "wool",
      "yarn",
      "knitting",
      "knitting needle",
      "knitting needles",
      "crochet",
      "crochet hook",
      "crochet hooks",
      "sewing kit",
      "sewing thread",
      "sewing needle",
      "sewing needles",
      "thread",
      "embroidery",
      "embroidery kit",
      "embroidery thread",
      "craft kit",
      "craft kits",
      "crafts",
      "craft supplies",
      "handicraft",
      "handicrafts",
      "felt",
      "felt sheets",
      "fabric",
      "fabric paint",
      "button",
      "buttons",
      "zipper",
      "ribbon",
      "beads",
      "bead",
      "hot glue gun",
      "glue gun",
      "wolle",
      "wollknäuel",
      "strickgarn",
      "garn",
      "stricknadel",
      "stricknadeln",
      "häkelnadel",
      "häkelnadeln",
      "häkeln",
      "stricken",
      "nähset",
      "nähzeug",
      "nähgarn",
      "nähmaschine",
      "nadel",
      "nadeln",
      "stickerei",
      "stickgarn",
      "filz",
      "filzplatten",
      "stoff",
      "stoffe",
      "stoffreste",
      "knopf",
      "knöpfe",
      "reißverschluss",
      "reissverschluss",
      "perlen",
      "bastelset",
      "bastelbedarf",
      "handarbeit",
      "heißklebepistole",
      "heissklebepistole",
      "strickzeug",
      "stickrahmen",
      "kreuzstich",
    ],
  },
  {
    type: "nutrition",
    terms: [
      "protein powder",
      "protein shake",
      "protein bar",
      "protein bars",
      "meal replacement",
      "weight gainer",
      "creatine",
      "eiweißpulver",
      "eiweisspulver",
      "eiweißpulver",
      "proteinshake",
      "proteinriegel",
      "mahlzeitenersatz",
      "figurpulver",
      "kreatin",
    ],
  },
  {
    type: "promotions",
    terms: [
      "promotion",
      "promotions",
      "special offer",
      "sale item",
      "clearance",
      "clearance item",
      "reduced",
      "reduced to clear",
      "aktion",
      "aktionen",
      "aktionsware",
      "angebot",
      "angebote",
      "sonderangebot",
      "sonderangebote",
      "rabatt",
      "rabattware",
      "reduziert",
      "reduzierte ware",
      "abverkauf",
      "restposten",
      "schnäppchen",
      "schnappchen",
    ],
  },
];

// Order matters: specific phrases and "frozen" come before general words.
const CLASSIFICATION_RULES: ClassificationRule[] = [
  {
    type: "frozen",
    terms: [
      "frozen",
      "ice cream",
      "ice lolly",
      "ice pop",
      "popsicle",
      "pizza",
      "fish finger",
      "fish cake",
      "waffle",
      "oven chip",
      "frozen chip",
      "gelato",
      "sorbet",
      "french fry",
      "curly fry",
      "hash brown",
      "onion ring",
      "nugget",
      "scampi",
      "spring roll",
      "samosa",
      "dumpling",
      "gyoza",
      "pierogi",
      "ice cube",
      "corn dog",
      "yorkshire pudding",
      "tiefkühl",
      "tiefkühlpizza",
      "tiefkühlgemüse",
      "tiefkühlbeeren",
      "tk",
      "tk gemüse",
      "tk beeren",
      "tk pizza",
      "fischstäbchen",
      "pommes",
      "kroketten",
      "eis",
      "speiseeis",
      "vanilleeis",
      "schokoladeneis",
      "erdbeereis",
      "eis am stiel",
      "wassereis",
      "eiscreme",
      "rahmspinat",
      "blätterteig",
      "filoteig",
      "frühlingsrolle",
      "frühlingsrollen",
      "pizzateig",
      "kartoffelpuffer",
      "reibekuchen",
      "rösti",
      "roesti",
      "erbsen",
      "erbse",
    ],
  },
  {
    type: "household",
    terms: [
      "toilet paper",
      "toilet roll",
      "loo roll",
      "kitchen roll",
      "paper towel",
      "dish soap",
      "washing up liquid",
      "laundry detergent",
      "washing powder",
      "fabric softener",
      "detergent",
      "bleach",
      "surface cleaner",
      "glass cleaner",
      "disinfectant",
      "sponge",
      "scourer",
      "bin bag",
      "garbage bag",
      "cling film",
      "plastic wrap",
      "tin foil",
      "aluminium foil",
      "batteries",
      "light bulb",
      "candle",
      "air freshener",
      "insect spray",
      "bin",
      "toilet cleaner",
      "bathroom cleaner",
      "oven cleaner",
      "drain cleaner",
      "floor cleaner",
      "carpet cleaner",
      "upholstery cleaner",
      "mould remover",
      "mold remover",
      "descaler",
      "limescale remover",
      "furniture polish",
      "metal polish",
      "shoe polish",
      "reed diffuser",
      "washing up glove",
      "marigold",
      "mop",
      "mop head",
      "broom",
      "dustpan",
      "bucket",
      "duster",
      "microfibre cloth",
      "microfiber cloth",
      "tea towel",
      "j cloth",
      "rubber glove",
      "bin liner",
      "food bag",
      "freezer bag",
      "sandwich bag",
      "foil",
      "baking paper",
      "greaseproof paper",
      "parchment paper",
      "cocktail stick",
      "straw",
      "paper plate",
      "paper cup",
      "plastic cup",
      "napkin",
      "kitchen towel",
      "battery",
      "fuse",
      "matches",
      "lighter",
      "bbq coal",
      "charcoal",
      "küchenrolle",
      "toilettenpapier",
      "klopapier",
      "taschentücher",
      "taschentuch",
      "spülmittel",
      "spülmaschinentabs",
      "geschirrspültabs",
      "waschmittel",
      "vollwaschmittel",
      "feinwaschmittel",
      "waschpulver",
      "weichspüler",
      "müllbeutel",
      "müllsäcke",
      "müllsack",
      "mülltüten",
      "alufolie",
      "frischhaltefolie",
      "gefrierbeutel",
      "backpapier",
      "schwamm",
      "putzlappen",
      "putzmittel",
      "glasreiniger",
      "badreiniger",
      "allzweckreiniger",
      "scheuermilch",
      "essigreiniger",
      "reiniger",
      "batterien",
      "batterie",
      "glühbirne",
      "glühbirnen",
      "kerze",
      "kerzen",
      "duftspray",
      "insektenspray",
      "raumspray",
      "toilettenstein",
      "abflussreiniger",
      "entkalker",
    ],
  },
  ...DRUGSTORE_RULES,
  {
    type: "personal",
    terms: [
      "shampoo",
      "conditioner",
      "body wash",
      "shower gel",
      "soap",
      "toothpaste",
      "toothbrush",
      "toothpick",
      "dental floss",
      "mouthwash",
      "deodorant",
      "antiperspirant",
      "razor",
      "shaving",
      "tampon",
      "sanitary pad",
      "sanitary towel",
      "panty liner",
      "nappy",
      "diaper",
      "baby wipe",
      "wet wipe",
      "moisturiser",
      "moisturizer",
      "face wash",
      "sunscreen",
      "sun cream",
      "lip balm",
      "hand cream",
      "cotton bud",
      "cotton pad",
      "vitamin",
      "supplement",
      "cod liver oil",
      "paracetamol",
      "acetaminophen",
      "ibuprofen",
      "antihistamine",
      "hayfever",
      "hay fever",
      "rehydration sachet",
      "plaster",
      "bandage",
      "first aid",
      "tissue",
      "facial tissue",
      "face mask",
      "hand sanitizer",
      "hand sanitiser",
      "sanitary product",
      "menstrual cup",
      "incontinence pad",
      "talc",
      "baby powder",
      "cotton wool",
      "nail clipper",
      "tweezers",
      "hairbrush",
      "comb",
      "hair tie",
      "bobby pin",
      "hair clip",
      "hair removal",
      "wax strip",
      "fake tan",
      "self tan",
      "bronzer",
      "foundation",
      "mascara",
      "lipstick",
      "lip gloss",
      "eyeliner",
      "nail polish",
      "makeup remover",
      "micellar water",
      "toner",
      "serum",
      "eye drop",
      "contact lens solution",
      "denture tablet",
      "mouth guard",
      "condom",
      "lubricant",
      "perfume",
      "aftershave",
      "cologne",
      "body lotion",
      "hand soap",
      "bar soap",
      "shower cap",
      "loofah",
      "pumice",
      "body butter",
      "shea butter",
      "hair gel",
      "hairspray",
      "hair mousse",
      "dry shampoo",
      "hair dye",
      "hair colour",
      "hair color",
      "beard oil",
      "shaving foam",
      "shaving gel",
      "shaving cream",
      "epilator",
      "duschgel",
      "seife",
      "handseife",
      "flüssigseife",
      "zahnpasta",
      "zahnbürste",
      "zahnseide",
      "spülung",
      "deo",
      "deospray",
      "deoroller",
      "rasierer",
      "rasierklingen",
      "rasierklinge",
      "rasierschaum",
      "rasiergel",
      "damenbinden",
      "tampons",
      "windeln",
      "feuchttücher",
      "feuchttuch",
      "babypuder",
      "gesichtscreme",
      "handcreme",
      "sonnencreme",
      "sonnenmilch",
      "lippenpflege",
      "lippenstift",
      "vitamintabletten",
      "tabletten",
      "pflaster",
      "verbandszeug",
      "kosmetik",
      "make up",
      "nagellack",
      "parfüm",
      "haarspray",
      "haargel",
      "haarfarbe",
      "augentropfen",
      "wattestäbchen",
      "körperlotion",
      "after shave",
    ],
  },
  {
    type: "pet",
    terms: [
      "pet food",
      "pet treat",
      "dog food",
      "dog treat",
      "dog biscuit",
      "dog chew",
      "dog lead",
      "dog leash",
      "dog collar",
      "dog toy",
      "cat food",
      "cat treat",
      "cat litter",
      "catnip",
      "kitten food",
      "puppy food",
      "bird food",
      "bird seed",
      "fish food",
      "hamster food",
      "rabbit food",
      "guinea pig food",
      "litter",
      "hundefutter",
      "katzenfutter",
      "welpenfutter",
      "katzenstreu",
      "streu",
      "leckerli",
      "hundeleckerli",
      "katzenleckerli",
      "hundesnack",
      "katzensnack",
      "tierfutter",
      "tiernahrung",
      "vogelfutter",
      "hamsterfutter",
      "kaninchenfutter",
      "nagerfutter",
      "fischfutter",
      "katzenmilch",
      "trockenfutter",
      "nassfutter",
      "futter",
      "hundehalsband",
      "halsband",
      "hundeleine",
      "leine",
      "maulkorb",
      "kratzbaum",
      "katzenklo",
    ],
  },
  {
    type: "baking",
    terms: [
      "baking powder",
      "baking soda",
      "bicarbonate of soda",
      "baking chocolate",
      "cake mix",
      "icing sugar",
      "custard powder",
      "cornstarch",
      "cornflour",
      "chocolate chip",
      "vanilla extract",
      "vanilla essence",
      "cocoa powder",
      "flour",
      "sugar",
      "yeast",
      "frosting",
      "sprinkle",
      "marzipan",
      "gelatin",
      "vanilla",
      "baking",
      "self raising flour",
      "self rising flour",
      "plain flour",
      "bread flour",
      "strong flour",
      "wholemeal flour",
      "wholewheat flour",
      "whole wheat flour",
      "spelt flour",
      "rye flour",
      "almond flour",
      "coconut flour",
      "rice flour",
      "gram flour",
      "chickpea flour",
      "cornmeal",
      "polenta",
      "semolina",
      "caster sugar",
      "castor sugar",
      "granulated sugar",
      "brown sugar",
      "demerara",
      "demerara sugar",
      "muscovado",
      "icing",
      "fondant",
      "royal icing",
      "sugar paste",
      "food colouring",
      "food coloring",
      "food colour",
      "food color",
      "cake decoration",
      "sugar strand",
      "hundreds and thousands",
      "edible glitter",
      "sprinkles",
      "cream of tartar",
      "bicarb",
      "bicarbonate",
      "raising agent",
      "cocoa butter",
      "cooking chocolate",
      "plain chocolate",
      "dark chocolate chip",
      "milk chocolate chip",
      "white chocolate chip",
      "chocolate chunk",
      "chocolate callet",
      "cake case",
      "cupcake case",
      "muffin case",
      "baking case",
      "baking parchment",
      "pastry case",
      "tart case",
      "vol au vent",
      "meringue",
      "meringue nest",
      "rose water",
      "orange blossom water",
      "peppermint extract",
      "almond extract",
      "lemon extract",
      "coffee extract",
      "maple extract",
      "caramel",
      "toffee sauce",
      "butterscotch",
      "instant yeast",
      "dried yeast",
      "fresh yeast",
      "active yeast",
      "glace cherry",
      "glace fruit",
      "candied peel",
      "mixed peel",
      "backpulver",
      "natron",
      "mehl",
      "weizenmehl",
      "dinkelmehl",
      "roggenmehl",
      "vollkornmehl",
      "zucker",
      "puderzucker",
      "vanillezucker",
      "hefe",
      "trockenhefe",
      "frischhefe",
      "backhefe",
      "stärke",
      "speisestärke",
      "maisstärke",
      "kartoffelstärke",
      "puddingpulver",
      "vanillepudding",
      "schokopudding",
      "kakaopulver",
      "backkakao",
      "kuvertüre",
      "schokotropfen",
      "tortenguss",
      "backmischung",
      "mohn",
      "kuchenglasur",
      "schokoladenglasur",
      "glasur",
      "mandelblättchen",
    ],
  },
  {
    type: "canned",
    terms: [
      "canned",
      "tinned",
      "tin",
      "can",
      "baked bean",
      "black bean",
      "kidney bean",
      "chickpea",
      "garbanzo",
      "tomato soup",
      "tomato paste",
      "tomato puree",
      "chopped tomato",
      "diced tomato",
      "crushed tomato",
      "peeled tomato",
      "tuna",
      "sardine",
      "anchovy",
      "anchovies",
      "soup",
      "corned beef",
      "spam",
      "sweetcorn",
      "sweet corn",
      "fruit cocktail",
      "canned fruit",
      "pinto bean",
      "cannellini bean",
      "haricot bean",
      "butter bean",
      "borlotti bean",
      "flageolet bean",
      "flagolet bean",
      "refried bean",
      "baby corn",
      "babycorn",
      "mushy pea",
      "processed pea",
      "water chestnut",
      "chestnut",
      "bamboo shoot",
      "artichoke heart",
      "palm heart",
      "chipotle",
      "rice pudding",
      "creamed rice",
      "tapioca pudding",
      "custard",
      "condensed milk",
      "evaporated milk",
      "canned salmon",
      "canned tuna",
      "tinned salmon",
      "tinned tuna",
      "pilchard",
      "broth",
      "consomme",
      "minestrone",
      "bisque",
      "chowder",
      "gazpacho",
      "pineapple ring",
      "pineapple chunk",
      "peach half",
      "fruit in syrup",
      "syrup fruit",
      "konserve",
      "konserven",
      "dose",
      "dosen",
      "dosentomaten",
      "passierte tomaten",
      "gehackte tomaten",
      "stückige tomaten",
      "tomatenmark",
      "sauerkraut",
      "rotkohl",
      "gewürzgurken",
      "essiggurken",
      "konservengurken",
      "senfgurken",
      "mais",
      "kichererbsen",
      "kichererbse",
      "kidneybohnen",
      "kidneybohne",
      "thunfisch",
      "thunfischdose",
      "thunfischdosen",
      "sardinen",
      "ölsardinen",
      "fischkonserve",
      "fischkonserven",
      "dosensuppe",
      "tomatensuppe",
      "hühnersuppe",
      "gemüsebrühe",
      "hühnerbrühe",
      "rinderbrühe",
      "brühe",
      "instantbrühe",
      "kondensmilch",
      "dosenmilch",
      "obstsalat",
    ],
  },
  {
    type: "pasta",
    terms: [
      "pasta",
      "spaghetti",
      "penne",
      "fusilli",
      "macaroni",
      "lasagne",
      "lasagna",
      "noodle",
      "rice",
      "couscous",
      "quinoa",
      "gnocchi",
      "orzo",
      "risotto",
      "tagliatelle",
      "fettuccine",
      "ravioli",
      "tortellini",
      "rigatoni",
      "farfalle",
      "linguine",
      "bucatini",
      "vermicelli",
      "cavatappi",
      "rotini",
      "ditalini",
      "campanelle",
      "gemelli",
      "conchiglie",
      "orecchiette",
      "pappardelle",
      "cannelloni",
      "risoni",
      "angel hair",
      "ramen",
      "udon",
      "soba",
      "instant noodle",
      "pot noodle",
      "egg noodle",
      "rice noodle",
      "glass noodle",
      "basmati",
      "arborio",
      "carnaroli",
      "bulgur",
      "bulghur",
      "freekeh",
      "farro",
      "pearl barley",
      "barley",
      "millet",
      "amaranth",
      "buckwheat",
      "sushi rice",
      "paella rice",
      "pudding rice",
      "nudel",
      "nudeln",
      "eiernudel",
      "eiernudeln",
      "vollkornnudel",
      "vollkornnudeln",
      "suppennudel",
      "suppennudeln",
      "spätzle",
      "reis",
      "basmatireis",
      "jasminreis",
      "risottoreis",
      "milchreis",
      "wildreis",
      "reisnudel",
      "reisnudeln",
      "glasnudel",
      "glasnudeln",
      "teigwaren",
      "makkaroni",
      "schupfnudel",
      "schupfnudeln",
      "hirse",
      "buchweizen",
    ],
  },
  {
    type: "pantry",
    terms: [
      "peanut butter",
      "almond butter",
      "coconut milk",
      "tomato sauce",
      "pasta sauce",
      "soy sauce",
      "hot sauce",
      "brown sauce",
      "barbecue sauce",
      "bbq sauce",
      "olive oil",
      "cooking oil",
      "vegetable oil",
      "sunflower oil",
      "sesame oil",
      "stock cube",
      "stock pot",
      "stock",
      "gravy",
      "lentil",
      "salt",
      "black pepper",
      "vinegar",
      "ketchup",
      "mayonnaise",
      "mustard",
      "relish",
      "pickle",
      "jar",
      "spice",
      "curry powder",
      "breadcrumb",
      "bread crumb",
      "nut",
      "almond",
      "cashew",
      "walnut",
      "raisin",
      "dried fruit",
      "coconut",
      "öl",
      "olivenöl",
      "rapsöl",
      "sonnenblumenöl",
      "pflanzenöl",
      "sesamöl",
      "erdnussöl",
      "essig",
      "balsamico",
      "balsamicoessig",
      "apfelessig",
      "weißweinessig",
      "weissweinessig",
      "senf",
      "süßer senf",
      "tomatenketchup",
      "mayo",
      "remoulade",
      "sojasauce",
      "sojasoße",
      "sojasosse",
      "salz",
      "meersalz",
      "pfeffer",
      "gewürze",
      "gewürzmischung",
      "curry",
      "currypulver",
      "paprikapulver",
      "oregano",
      "thymian",
      "rosmarin",
      "majoran",
      "muskat",
      "muskatnuss",
      "lorbeerblatt",
      "lorbeerblätter",
      "zimt",
      "nelken",
      "vanilleschote",
      "vanilleschoten",
      "safran",
      "kurkuma",
      "knoblauchpulver",
      "zwiebelpulver",
      "sauce",
      "soße",
      "sosse",
      "tomatensauce",
      "tomatensoße",
      "tomatensosse",
      "pesto",
      "tahini",
      "sesammus",
      "erdnussbutter",
      "mandelmus",
      "nussmus",
      "linsen",
      "linse",
      "belugalinsen",
      "nüsse",
      "nuss",
      "mandel",
      "mandeln",
      "walnuss",
      "walnüsse",
      "haselnuss",
      "haselnüsse",
      "cashewkerne",
      "erdnuss",
      "erdnüsse",
      "pistazie",
      "pistazien",
      "pinienkerne",
      "sonnenblumenkerne",
      "sonnenblumenkern",
      "kürbiskerne",
      "kürbiskern",
      "leinsamen",
      "chia",
      "chiasamen",
      "sesam",
      "rosinen",
      "rosine",
      "korinthen",
      "trockenobst",
      "datteln",
      "dattel",
      "kapern",
      "olive",
      "oliven",
      "kokosflocken",
      "kokosraspeln",
      "paniermehl",
      "semmelbrösel",
      "brösel",
      "panko",
      "rotweinessig",
    ],
  },
  {
    type: "drinks",
    terms: [
      "orange juice",
      "apple juice",
      "fruit juice",
      "cranberry juice",
      "tomato juice",
      "sparkling water",
      "mineral water",
      "still water",
      "bottled water",
      "tonic water",
      "soft drink",
      "soda",
      "cola",
      "lemonade",
      "iced tea",
      "sports drink",
      "energy drink",
      "beer",
      "lager",
      "ale",
      "cider",
      "wine",
      "prosecco",
      "champagne",
      "spirit",
      "whisky",
      "whiskey",
      "vodka",
      "gin",
      "rum",
      "juice",
      "squash",
      "cordial",
      "water",
      "drink",
      "kombucha",
      "wasser",
      "mineralwasser",
      "sprudel",
      "sprudelwasser",
      "saft",
      "apfelsaft",
      "orangensaft",
      "fruchtsaft",
      "gemüsesaft",
      "multivitaminsaft",
      "traubensaft",
      "kirschsaft",
      "tomatensaft",
      "nektar",
      "schorle",
      "apfelschorle",
      "limonade",
      "brause",
      "eistee",
      "bier",
      "pils",
      "pilsener",
      "weizenbier",
      "weißbier",
      "weissbier",
      "helles",
      "radler",
      "kölsch",
      "altbier",
      "wein",
      "rotwein",
      "weißwein",
      "weisswein",
      "glühwein",
      "gluehwein",
      "sekt",
      "energydrink",
      "smoothie",
      "sirup",
      "likör",
    ],
  },
  {
    type: "breakfast",
    terms: [
      "cereal",
      "cornflake",
      "muesli",
      "granola",
      "porridge",
      "porridge oat",
      "rolled oat",
      "oatmeal",
      "coffee",
      "espresso",
      "tea",
      "teabag",
      "hot chocolate",
      "cocoa",
      "jam",
      "marmalade",
      "honey",
      "syrup",
      "maple syrup",
      "spread",
      "marmite",
      "vegemite",
      "pancake mix",
      "breakfast bar",
      "müsli",
      "haferflocken",
      "haferflocke",
      "dinkelflocken",
      "knuspermüsli",
      "frühstücksflocken",
      "haferbrei",
      "honig",
      "marmelade",
      "konfitüre",
      "gelee",
      "nougat",
      "nougatcreme",
      "nussnougatcreme",
      "schokocreme",
      "kaffee",
      "kaffeebohnen",
      "kaffeepulver",
      "instantkaffee",
      "espressobohnen",
      "tee",
      "teebeutel",
      "kräutertee",
      "früchtetee",
      "kamillentee",
      "schwarztee",
      "grüntee",
      "kakao",
      "trinkschokolade",
      "knäckebrot",
      "ahornsirup",
      "agavendicksaft",
    ],
  },
  {
    type: "snacks",
    terms: [
      "chocolate",
      "crisp",
      "chip",
      "tortilla chip",
      "popcorn",
      "pretzel",
      "biscuit",
      "cookie",
      "cracker",
      "cereal bar",
      "granola bar",
      "protein bar",
      "candy",
      "sweet",
      "gummy",
      "liquorice",
      "licorice",
      "marshmallow",
      "dip",
      "hummus",
      "olive",
      "brownie",
      "flapjack",
      "snack",
      "kartoffelchips",
      "salzstangen",
      "salzstange",
      "gummibärchen",
      "gummibären",
      "fruchtgummi",
      "weingummi",
      "lakritz",
      "bonbon",
      "keks",
      "kekse",
      "plätzchen",
      "butterkeks",
      "schokoriegel",
      "müsliriegel",
      "fruchtriegel",
      "proteinriegel",
      "studentenfutter",
      "reiswaffel",
      "reiswaffeln",
      "nachos",
      "kaugummi",
      "lolli",
    ],
  },
  {
    type: "bakery",
    terms: [
      "bread",
      "baguette",
      "sourdough",
      "roll",
      "bun",
      "bagel",
      "croissant",
      "tortilla wrap",
      "tortilla",
      "pita",
      "pitta",
      "naan",
      "loaf",
      "pastry",
      "muffin",
      "cake",
      "donut",
      "doughnut",
      "brioche",
      "ciabatta",
      "focaccia",
      "wrap",
      "flatbread",
      "scone",
      "teacake",
      "crumpet",
      "breadstick",
      "brötchen",
      "semmel",
      "semmeln",
      "schrippe",
      "brot",
      "mischbrot",
      "vollkornbrot",
      "toastbrot",
      "weißbrot",
      "weissbrot",
      "schwarzbrot",
      "roggenbrot",
      "bauernbrot",
      "toast",
      "brezel",
      "laugenbrezel",
      "laugenstange",
      "laugenstangen",
      "hörnchen",
      "kuchen",
      "käsekuchen",
      "apfelkuchen",
      "streuselkuchen",
      "torte",
      "sahnetorte",
      "bienenstich",
      "stollen",
      "christstollen",
      "spekulatius",
      "lebkuchen",
      "zwieback",
      "pumpernickel",
      "plunder",
      "käsebrötchen",
      "zwiebelkuchen",
    ],
  },
  {
    type: "cheese",
    terms: [
      "cheese",
      "käse",
      "gouda",
      "edamer",
      "emmentaler",
      "emmental",
      "tilsiter",
      "butterkäse",
      "harzer",
      "bergkäse",
      "appenzeller",
      "gruyère",
      "parmesan",
      "pecorino",
      "mozzarella",
      "burrata",
      "feta",
      "hirtenkäse",
      "halloumi",
      "haloumi",
      "brie",
      "camembert",
      "cheddar",
      "gorgonzola",
      "roquefort",
      "blauschimmelkäse",
      "schimmelkäse",
      "schmelzkäse",
      "frischkäse",
      "weichkäse",
      "hartkäse",
      "schnittkäse",
      "räucherkäse",
      "ziegenkäse",
      "schafskäse",
      "handkäse",
      "raclette",
      "raclettekäse",
      "taleggio",
      "manchego",
      "stilton",
      "red leicester",
      "double gloucester",
      "cream cheese",
      "cottage cheese",
      "ricotta",
      "mascarpone",
      "queso",
      "queso fresco",
      "paneer",
      "cheese spread",
      "kräuterkäse",
    ],
  },
  {
    type: "sausage",
    terms: [
      "sausage",
      "wurst",
      "bratwurst",
      "currywurst",
      "bockwurst",
      "leberwurst",
      "blutwurst",
      "weißwurst",
      "weisswurst",
      "nürnberger",
      "frankfurter",
      "wiener",
      "salami",
      "chorizo",
      "pepperoni",
      "prosciutto",
      "mortadella",
      "pastrami",
      "ham",
      "schinken",
      "speck",
      "mettwurst",
      "teewurst",
      "göttinger",
      "pinkel",
      "leberkäse",
      "hot dog",
      "hotdog",
      "cold cuts",
      "liverwurst",
      "knackwurst",
      "würstchen",
      "rohwurst",
      "landjäger",
      "kabanossi",
      "sucuk",
      "aufschnitt",
      "kochschinken",
      "rauchschinken",
      "serrano",
      "krakauer",
    ],
  },
  {
    type: "meat",
    terms: [
      "chicken",
      "beef",
      "pork",
      "turkey",
      "lamb",
      "salmon",
      "fish",
      "shrimp",
      "prawn",
      "bacon",
      "steak",
      "mince",
      "minced meat",
      "haddock",
      "cod",
      "trout",
      "seafood",
      "deli",
      "burger",
      "meatball",
      "hähnchen",
      "hähnchenbrust",
      "hähnchenschenkel",
      "hähnchenflügel",
      "hühnchen",
      "huhn",
      "pute",
      "putenbrust",
      "rind",
      "rindfleisch",
      "rinderhack",
      "rinderhackfleisch",
      "hackfleisch",
      "hack",
      "schwein",
      "schweinefleisch",
      "schweinefilet",
      "lamm",
      "lammfleisch",
      "lachs",
      "räucherlachs",
      "thunfischsteak",
      "fisch",
      "fischfilet",
      "forelle",
      "garnele",
      "garnelen",
      "krabbe",
      "krabben",
      "hering",
      "makrele",
      "meeresfrüchte",
      "muschel",
      "muscheln",
      "tintenfisch",
      "kalb",
      "kalbfleisch",
      "ente",
      "gulasch",
      "roulade",
      "rouladen",
      "schnitzel",
      "filet",
      "mett",
      "brathähnchen",
      "truthahn",
      "leber",
      "eisbein",
      "rinderfilet",
    ],
  },
  {
    type: "dairy",
    terms: [
      "milk",
      "oat milk",
      "almond milk",
      "soy milk",
      "soya milk",
      "plant milk",
      "cream",
      "butter",
      "yogurt",
      "yoghurt",
      "egg",
      "sour cream",
      "creme fraiche",
      "kefir",
      "margarine",
      "buttermilk",
      "fromage frais",
      "quark",
      "milch",
      "vollmilch",
      "hafermilch",
      "mandelmilch",
      "sojamilch",
      "reismilch",
      "buttermilch",
      "sahne",
      "schlagsahne",
      "kochsahne",
      "sauerrahm",
      "schmand",
      "saure sahne",
      "joghurt",
      "naturjoghurt",
      "fruchtjoghurt",
      "skyr",
      "magerquark",
      "speisequark",
      "kräuterquark",
      "ei",
      "eier",
      "eigelb",
      "kräuterbutter",
      "knoblauchbutter",
    ],
  },
  {
    type: "produce",
    terms: [
      "apple",
      "banana",
      "orange",
      "berry",
      "strawberry",
      "blueberry",
      "raspberry",
      "blackberry",
      "grape",
      "lemon",
      "lime",
      "avocado",
      "tomato",
      "potato",
      "sweet potato",
      "onion",
      "spring onion",
      "garlic",
      "carrot",
      "lettuce",
      "salad",
      "spinach",
      "kale",
      "rocket",
      "broccoli",
      "cauliflower",
      "cucumber",
      "pepper",
      "bell pepper",
      "mushroom",
      "zucchini",
      "courgette",
      "celery",
      "sweetcorn cob",
      "corn on the cob",
      "herb",
      "cilantro",
      "coriander",
      "parsley",
      "basil",
      "mint",
      "fruit",
      "vegetable",
      "veg",
      "watermelon",
      "pineapple",
      "mango",
      "peach",
      "nectarine",
      "pear",
      "cherry",
      "melon",
      "ginger",
      "cabbage",
      "leek",
      "beetroot",
      "radish",
      "aubergine",
      "eggplant",
      "pumpkin",
      "squash",
      "asparagus",
      "green bean",
      "bean sprout",
      "chilli",
      "chili",
      "fig",
      "pomegranate",
      "kiwi",
      "apricot",
      "plum",
      "gemüse",
      "obst",
      "gurke",
      "salatgurke",
      "tomate",
      "tomaten",
      "kirschtomate",
      "kirschtomaten",
      "kartoffel",
      "kartoffeln",
      "zwiebel",
      "zwiebeln",
      "knoblauch",
      "knoblauchzehe",
      "knoblauchzehen",
      "karotte",
      "karotten",
      "möhre",
      "möhren",
      "moehre",
      "moehren",
      "paprika",
      "spitzpaprika",
      "champignon",
      "pilz",
      "pilze",
      "pfifferling",
      "pfifferlinge",
      "steinpilz",
      "steinpilze",
      "spinat",
      "blattspinat",
      "feldsalat",
      "rucola",
      "brokkoli",
      "blumenkohl",
      "kohlrabi",
      "kohl",
      "weisskohl",
      "rosenkohl",
      "grünkohl",
      "wirsing",
      "lauch",
      "porree",
      "sellerie",
      "knollensellerie",
      "staudensellerie",
      "rettich",
      "radieschen",
      "rote bete",
      "rote rüben",
      "kürbis",
      "hokkaido",
      "grüne bohnen",
      "dicke bohnen",
      "spargel",
      "maiskolben",
      "petersilie",
      "schnittlauch",
      "dill",
      "basilikum",
      "eisbergsalat",
      "kopfsalat",
      "apfel",
      "birne",
      "birnen",
      "banane",
      "bananen",
      "orangen",
      "mandarine",
      "mandarinen",
      "zitrone",
      "zitronen",
      "limetten",
      "grapefruit",
      "erdbeere",
      "erdbeeren",
      "himbeere",
      "himbeeren",
      "blaubeere",
      "blaubeeren",
      "heidelbeere",
      "heidelbeeren",
      "brombeere",
      "brombeeren",
      "traube",
      "trauben",
      "weintraube",
      "weintrauben",
      "kirsche",
      "kirschen",
      "pfirsich",
      "pfirsiche",
      "nektarine",
      "nektarinen",
      "pflaume",
      "pflaumen",
      "zwetschge",
      "zwetschgen",
      "aprikose",
      "aprikosen",
      "honigmelone",
      "wassermelone",
      "ananas",
      "feigen",
      "granatapfel",
      "rhabarber",
      "quitte",
      "papaya",
      "maracuja",
      "passionsfrucht",
    ],
  },
];

/** Returns the section category an item name belongs to, or null if it isn't recognised. */
export function classifyItem(name: string): SectionType | null {
  const text = normalize(name);
  if (!text) return null;

  for (const override of PHRASE_OVERRIDES) {
    if (hasTerm(text, override.phrase)) return override.type;
  }

  for (const rule of CLASSIFICATION_RULES) {
    if (rule.terms.some((term) => hasTerm(text, term))) return rule.type;
  }
  return null;
}

/**
 * How an item relates to the stops of the chosen layout:
 * - "unique": exactly one stop of the item's category, so it can be filed there;
 * - "ambiguous": the layout has two or more stops of that category, so only the
 *   shopper can say which one is meant;
 * - "none": the item isn't recognised, or the layout has no stop of its category.
 */
export interface ItemMatch {
  status: "unique" | "ambiguous" | "none";
  /** The stop the item belongs to; only set when the match is unique. */
  sectionId: string | null;
  /** Every stop of the item's category, in walking order (2+ when ambiguous). */
  candidateIds: string[];
}

/**
 * A category a layout doesn't have a stop for can still be filed under a
 * related stop: all food categories belong to the drugstore's "Food" stop
 * instead of the supermarket's baker, butcher and dairy stops, and drugstore
 * care items fit the supermarket's "Personal care" stop.
 */
const SECTION_TYPE_FALLBACKS: Partial<Record<SectionType, SectionType[]>> = {
  produce: ["nutrition"],
  bakery: ["nutrition"],
  meat: ["nutrition"],
  sausage: ["nutrition"],
  cheese: ["nutrition"],
  dairy: ["nutrition"],
  frozen: ["nutrition"],
  baking: ["nutrition"],
  pasta: ["nutrition"],
  canned: ["nutrition"],
  pantry: ["nutrition"],
  breakfast: ["nutrition"],
  snacks: ["nutrition"],
  personal: ["bodycare"],
  makeup: ["personal"],
  facecare: ["personal"],
  bodycare: ["personal"],
  haircare: ["personal"],
  fragrance: ["personal"],
  naturalcosmetics: ["personal"],
  femininehygiene: ["personal"],
  suncare: ["personal"],
  oralcare: ["personal"],
  health: ["personal"],
  baby: ["personal"],
};

/**
 * The category whose stop should take an item of `type` in this layout: its
 * own category when the layout has that stop, otherwise the first related
 * category the layout does have, or null when nothing fits.
 */
export function resolveSectionType(type: SectionType, sections: Section[]): SectionType | null {
  const available = new Set(sections.map((section) => section.type));
  if (available.has(type)) return type;
  for (const fallback of SECTION_TYPE_FALLBACKS[type] ?? []) {
    if (available.has(fallback)) return fallback;
  }
  return null;
}

/** Works out whether the layout gives an item one stop, several, or none. */
export function matchItemToSection(name: string, sections: Section[]): ItemMatch {
  const type = classifyItem(name);
  if (!type) return { status: "none", sectionId: null, candidateIds: [] };
  const target = resolveSectionType(type, sections);
  if (!target) return { status: "none", sectionId: null, candidateIds: [] };
  const candidateIds = sections
    .filter((section) => section.type === target)
    .map((section) => section.id);
  if (candidateIds.length === 0) return { status: "none", sectionId: null, candidateIds: [] };
  if (candidateIds.length === 1) {
    return { status: "unique", sectionId: candidateIds[0], candidateIds };
  }
  return { status: "ambiguous", sectionId: null, candidateIds };
}

/**
 * The stop an item clearly belongs to, or null when the item is unknown or its
 * category has more than one stop in the layout (see `matchItemToSection`).
 */
export function findSectionForItem(name: string, sections: Section[]): string | null {
  const match = matchItemToSection(name, sections);
  return match.status === "unique" ? match.sectionId : null;
}

// ---------------------------------------------------------------------------
// Ordering the list
// ---------------------------------------------------------------------------

/**
 * Groups items by section in walking order, with unchecked items first inside
 * each group. Anything without a matching section ends up in an "Unsorted" group.
 */
export function groupItems(items: Item[], sections: Section[], checkedLast = true): ItemGroup[] {
  const known = new Set(sections.map((section) => section.id));
  const bySection = new Map<string, Item[]>();

  for (const item of items) {
    const key = item.sectionId && known.has(item.sectionId) ? item.sectionId : "__unsorted__";
    const bucket = bySection.get(key);
    if (bucket) bucket.push(item);
    else bySection.set(key, [item]);
  }

  const orderGroup = (groupItems: Item[]) =>
    [...groupItems].sort((a, b) => {
      if (checkedLast && a.checked !== b.checked) return Number(a.checked) - Number(b.checked);
      return a.createdAt - b.createdAt;
    });

  const groups: ItemGroup[] = [];
  sections.forEach((section, index) => {
    const bucket = bySection.get(section.id);
    if (bucket && bucket.length > 0) {
      groups.push({
        key: section.id,
        section,
        items: orderGroup(bucket),
        step: index + 1,
      });
    }
  });

  const unsorted = bySection.get("__unsorted__");
  if (unsorted && unsorted.length > 0) {
    groups.push({ key: "__unsorted__", section: null, items: orderGroup(unsorted), step: null });
  }

  return groups;
}

export interface OrderedItem {
  item: Item;
  section: Section | null;
  step: number | null;
}

/**
 * The flat shopping order: every item in one list, following the walking route.
 * Ticking an item never moves it, so the list stays put while you shop.
 */
export function orderedItems(items: Item[], sections: Section[]): OrderedItem[] {
  return groupItems(items, sections, false).flatMap((group) =>
    group.items.map((item) => ({ item, section: group.section, step: group.step })),
  );
}

/**
 * Moves ticked-off items to the end of the list (the Settings preference
 * "Picked-up items at the bottom"), so the next item still to pick up stays
 * on top. The order inside each half is kept, and the list never changes
 * while an item is being ticked because `items` is not mutated.
 */
export function moveCheckedToBottom(entries: OrderedItem[]): OrderedItem[] {
  return [...entries.filter((entry) => !entry.item.checked), ...entries.filter((entry) => entry.item.checked)];
}

/** Plain-text version of the list for sharing in a chat app. */
export function buildShareText(
  storeName: string,
  items: Item[],
  sections: Section[],
  lang: Lang = "en",
): string {
  const ordered = orderedItems(items, sections);
  const lines = ordered.map(
    ({ item }, index) => `${index + 1}. ${formatQuantity(item.quantity)} ${item.name}`,
  );
  const title = storeName.trim() || (lang === "de" ? "Mein Supermarkt" : "My supermarket");
  const heading = lang === "de" ? "Einkaufsliste" : "Shopping list";
  const count = ordered.length;
  const summary =
    lang === "de"
      ? `${count} ${count === 1 ? "Artikel" : "Artikel"}, in Laufrichtung`
      : `${count} ${count === 1 ? "item" : "items"}, in walking order`;
  return `${heading} · ${title}\n${summary}\n\n${lines.join("\n")}`;
}

/** Moves one entry to a new index, returning a new array. Invalid moves are a no-op. */
export function reorderAt<T>(list: T[], from: number, to: number): T[] {
  if (from === to || from < 0 || from >= list.length) return list;
  const next = [...list];
  const [moved] = next.splice(from, 1);
  const insertAt = Math.max(0, Math.min(next.length, to));
  next.splice(insertAt, 0, moved);
  return next;
}

export interface RowBand {
  top: number;
  bottom: number;
}

/**
 * Works out where a dragged row should land. The dragged row is ignored (it
 * floats under the finger), and the result is an index in the final order.
 */
export function computeDropIndex(rows: Array<RowBand | null>, fromIndex: number, pointerY: number): number {
  const rowCount = rows.length;
  if (rowCount === 0) return 0;

  let dropAt = rowCount;
  for (let index = 0; index < rowCount; index += 1) {
    if (index === fromIndex) continue;
    const row = rows[index];
    if (!row) continue;
    if (pointerY < row.top + (row.bottom - row.top) / 2) {
      dropAt = index;
      break;
    }
  }

  const target = dropAt > fromIndex ? dropAt - 1 : dropAt;
  return Math.max(0, Math.min(rowCount - 1, target));
}

/**
 * How far a row slides out of the way while another row is dragged, in pixels.
 * `rowTravel` is the dragged row's height plus the list gap — one free slot.
 * Rows between the dragged row's old place and the drop slot move by that
 * amount, so a visible gap opens exactly where the dragged row will land.
 * The dragged row itself stays at 0 (it floats under the finger).
 */
export function dragShiftForRow(index: number, from: number, target: number, rowTravel: number): number {
  if (from === target || index === from) return 0;
  if (target > from) {
    return index > from && index <= target ? -rowTravel : 0;
  }
  return index >= target && index < from ? rowTravel : 0;
}

export function uniqueSectionName(base: string, sections: Section[], lang: Lang = "en"): string {
  const clean = base.trim() || "Section";
  // Compare stored names and the names shown in the current language, so a
  // German "Käse" also clashes with a stop still stored as English "Cheese".
  const taken = new Set<string>();
  for (const section of sections) {
    taken.add(section.name.trim().toLowerCase());
    taken.add(displaySectionName(section, lang).trim().toLowerCase());
  }
  if (!taken.has(clean.toLowerCase())) return clean;
  let counter = 2;
  while (taken.has(`${clean} ${counter}`.toLowerCase())) counter += 1;
  return `${clean} ${counter}`;
}

export function mostRecentlyUsedSection(sections: Section[]): Section["type"] {
  const used = new Set(sections.map((section) => section.type));
  return SECTION_TYPES.find((type) => type !== "other" && !used.has(type)) ?? "other";
}

/** True when at least one item on the list is still waiting to be picked up. */
export function hasUncheckedItems(items: Item[]): boolean {
  return items.some((item) => !item.checked);
}

/**
 * A finished shop (every item ticked off) is cleared the next time the app
 * opens. Lists with anything still unchecked are kept as they are.
 */
export function clearFinishedList(items: Item[]): Item[] {
  return items.length > 0 && !hasUncheckedItems(items) ? [] : items;
}

export function loadStoredData(): AppData | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem("aisled:v1");
    if (!raw) return null;
    const data = parseStoredData(JSON.parse(raw) as unknown);
    if (!data) return null;
    return {
      ...data,
      layouts: data.layouts.map((layout) => ({
        ...layout,
        lists: layout.lists.map((list) => ({ ...list, items: clearFinishedList(list.items) })),
      })),
    };
  } catch {
    return null;
  }
}

/**
 * Reads the saved list leniently: entries without a usable name are rejected,
 * while missing optional fields get safe defaults. Returns null when the list
 * itself is malformed so junk files are refused instead of half-imported.
 */
function parseItems(value: unknown): Item[] | null {
  if (!Array.isArray(value)) return null;
  const items: Item[] = [];
  for (const entry of value) {
    if (!entry || typeof entry !== "object" || Array.isArray(entry)) return null;
    const raw = entry as Record<string, unknown>;
    if (typeof raw.name !== "string" || raw.name.trim() === "") return null;
    items.push({
      id: typeof raw.id === "string" && raw.id ? raw.id : makeId("item"),
      name: raw.name,
      quantity: typeof raw.quantity === "string" && raw.quantity.trim() ? raw.quantity : "1",
      sectionId: typeof raw.sectionId === "string" && raw.sectionId ? raw.sectionId : null,
      checked: raw.checked === true,
      createdAt:
        typeof raw.createdAt === "number" && Number.isFinite(raw.createdAt) ? raw.createdAt : 0,
    });
  }
  return items;
}

function isSectionList(value: unknown): value is Section[] {
  return (
    Array.isArray(value) &&
    value.every(
      (section) =>
        section &&
        typeof section.id === "string" &&
        typeof section.name === "string" &&
        typeof section.type === "string" &&
        (SECTION_TYPES as readonly string[]).includes(section.type),
    )
  );
}

/** Valid sections, keeping only a proper custom colour (junk colours are dropped). */
function parseSections(value: unknown): Section[] | null {
  if (!isSectionList(value)) return null;
  return value.map((section) => {
    const color = isHexColor(section.color) ? section.color.toUpperCase() : undefined;
    return color
      ? { id: section.id, name: section.name, type: section.type, color }
      : { id: section.id, name: section.name, type: section.type };
  });
}

/** Reads the lists of a layout: at least one, each with a valid item array. */
function parseLists(value: unknown): ShoppingList[] | null {
  if (!Array.isArray(value) || value.length === 0) return null;
  const lists: ShoppingList[] = [];
  const seen = new Set<string>();
  for (const entry of value) {
    if (!entry || typeof entry !== "object" || Array.isArray(entry)) return null;
    const raw = entry as Record<string, unknown>;
    const items = parseItems(raw.items ?? []);
    if (!items) return null;
    let id = typeof raw.id === "string" && raw.id ? raw.id : makeId("list");
    if (seen.has(id)) id = makeId("list");
    seen.add(id);
    lists.push({ id, name: typeof raw.name === "string" ? raw.name : "", items });
  }
  return lists;
}

/**
 * Reads saved data in the current shape ({ layouts, activeLayoutId }, with
 * every layout carrying its store type, its lists and the chosen list).
 * Older saves are upgraded so nothing already saved is lost:
 * - layouts with a single `items` array: that array becomes the store's main list;
 * - { layouts, activeLayoutId, items }: the single shared list goes to the
 *   active layout, the other layouts start empty;
 * - { storeName, sections, items }: becomes the first supermarket layout.
 * Items pointing at a stop that isn't in their layout are kept as Unsorted.
 */
export function parseStoredData(value: unknown): AppData | null {
  if (!value || typeof value !== "object") return null;
  const data = value as Record<string, unknown>;
  if (data.version !== 1) return null;

  // Current shape: several layouts and the last chosen one.
  if (Array.isArray(data.layouts)) {
    const legacyItems = data.items === undefined ? [] : parseItems(data.items);
    if (!legacyItems) return null;

    const partial: Array<{
      id: string;
      name: string;
      storeType: StoreType;
      sections: Section[];
      lists: ShoppingList[] | null;
      activeListId: string;
      cardApp: string | null;
      legacyItems: Item[] | null;
    }> = [];
    for (const entry of data.layouts) {
      if (!entry || typeof entry !== "object") return null;
      const layout = entry as Record<string, unknown>;
      if (typeof layout.id !== "string" || typeof layout.name !== "string") return null;
      const sections = parseSections(layout.sections);
      if (!sections) return null;
      let lists: ShoppingList[] | null = null;
      if (layout.lists !== undefined) {
        lists = parseLists(layout.lists);
        if (!lists) return null;
      }
      let legacy: Item[] | null = null;
      if (layout.items !== undefined) {
        legacy = parseItems(layout.items);
        if (!legacy) return null;
      }
      partial.push({
        id: layout.id,
        name: layout.name,
        storeType: layout.storeType === "drugstore" ? "drugstore" : "grocery",
        sections,
        lists,
        activeListId: typeof layout.activeListId === "string" ? layout.activeListId : "",
        cardApp: normalizeCardApp(layout.cardApp),
        legacyItems: legacy,
      });
    }
    if (partial.length === 0) return null;

    const activeLayoutId =
      typeof data.activeLayoutId === "string" &&
      partial.some((layout) => layout.id === data.activeLayoutId)
        ? data.activeLayoutId
        : partial[0].id;

    const layouts: SavedLayout[] = partial.map((layout) => {
      const known = new Set(layout.sections.map((section) => section.id));
      const clean = (items: Item[]) =>
        items.map((item) =>
          item.sectionId === null || known.has(item.sectionId) ? item : { ...item, sectionId: null },
        );

      if (layout.lists) {
        const lists = layout.lists.map((list) => ({ ...list, items: clean(list.items) }));
        const activeListId = lists.some((list) => list.id === layout.activeListId)
          ? layout.activeListId
          : lists[0].id;
        return {
          id: layout.id,
          name: layout.name,
          storeType: layout.storeType,
          sections: layout.sections,
          lists,
          activeListId,
          cardApp: layout.cardApp,
        };
      }

      // Older shape: one list directly on the layout. It becomes the main list.
      const items =
        layout.legacyItems ?? (layout.id === activeLayoutId ? legacyItems : []);
      const list: ShoppingList = { id: makeId("list"), name: "", items: clean(items) };
      return {
        id: layout.id,
        name: layout.name,
        storeType: layout.storeType,
        sections: layout.sections,
        lists: [list],
        activeListId: list.id,
        cardApp: layout.cardApp,
      };
    });
    return { version: 1, layouts, activeLayoutId };
  }

  // Older shape: one store directly on the data.
  if (typeof data.storeName === "string") {
    const sections = parseSections(data.sections);
    if (!sections) return null;
    const items = parseItems(data.items);
    if (!items) return null;
    const list: ShoppingList = { id: makeId("list"), name: "", items };
    const layout: SavedLayout = {
      id: makeId("layout"),
      name: data.storeName.trim() || "My supermarket",
      storeType: "grocery",
      sections,
      lists: [list],
      activeListId: list.id,
      cardApp: null,
    };
    return { version: 1, layouts: [layout], activeLayoutId: layout.id };
  }

  return null;
}
