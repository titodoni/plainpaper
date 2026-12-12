// Extra rules per language. English gets nothing, so English output stays unchanged.
import type { LangCode } from "../languages.ts";
import { guGuide } from "./gu.ts";
import { hiGuide } from "./hi.ts";
import { idGuide } from "./id.ts";

export const LANG_GUIDE: Record<LangCode, string> = { en: "", hi: hiGuide, gu: guGuide, id: idGuide };
