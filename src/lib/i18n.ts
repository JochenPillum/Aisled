import { createContext, useContext } from "react";
import type { Lang } from "./groceries";

/**
 * Tiny translation helper: `tr("English text", "Deutscher Text")` returns the
 * text for the chosen language. English is the fallback everywhere.
 */
export interface I18n {
  lang: Lang;
  tr: (en: string, de: string) => string;
}

export const I18nContext = createContext<I18n>({ lang: "en", tr: (en) => en });

export function useI18n(): I18n {
  return useContext(I18nContext);
}

export const LANG_KEY = "aisled:lang";
