import test from "node:test";
import assert from "node:assert/strict";
import { dictFor, format, translate, type UiLang } from "./index.ts";
import { en } from "./en.ts";

const LANGS: UiLang[] = ["en", "hi", "gu", "id"];
const markers = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(",");

test("every language has exactly the English keys", () => {
  for (const lang of LANGS) assert.deepEqual(Object.keys(dictFor(lang)).sort(), Object.keys(en).sort(), lang);
});

test("every text keeps the same {markers} as English, so no number or name goes missing", () => {
  for (const lang of LANGS) {
    for (const [key, text] of Object.entries(dictFor(lang))) {
      assert.equal(markers(text), markers(en[key as keyof typeof en]), `${lang}: ${key}`);
      assert.ok(text.trim().length > 0, `${lang}: ${key} is empty`);
    }
  }
});

test("digits stay 0-9 in every language, as in the document", () => {
  for (const lang of LANGS) for (const [key, text] of Object.entries(dictFor(lang))) assert.doesNotMatch(text, /[\u0966-\u096F\u0AE6-\u0AEF]/, `${lang}: ${key}`);
});

test("hindi and gujarati are really translated", () => {
  for (const lang of ["hi", "gu"] as UiLang[]) {
    const same = Object.entries(dictFor(lang)).filter(([k, v]) => v === en[k as keyof typeof en] && !/^(foot\.|disc\.)/.test(k));
    assert.deepEqual(same.map(([k]) => k), [], `${lang}: left in English`);
  }
});

test("format fills markers and leaves unknown ones visible", () => {
  assert.equal(format("{n} of {total} done", { n: 2, total: 5 }), "2 of 5 done");
  assert.equal(format("{n} pages", {}), "{n} pages");
  assert.equal(translate("id", "doc.pageN", { n: 3 }), "3 halaman");
});
