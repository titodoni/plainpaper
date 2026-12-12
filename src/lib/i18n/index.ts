// Look up the interface words for a language.
import { en, type Dict, type Key } from "./en.ts";
import { gu } from "./gu.ts";
import { hi } from "./hi.ts";
import { id } from "./id.ts";

export type { Dict, Key };
export type UiLang = "en" | "hi" | "gu" | "id";

const DICTS: Record<UiLang, Dict> = { en, hi, gu, id };

export function dictFor(lang: UiLang): Dict {
  return DICTS[lang];
}

/** Fill {name} markers. A marker with no value stays as written, so a mistake is visible, not silent. */
export function format(template: string, vars?: Record<string, string | number>): string {
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m));
}

export function translate(lang: UiLang, key: Key, vars?: Record<string, string | number>): string {
  return format(DICTS[lang][key], vars);
}
