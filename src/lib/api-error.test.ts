import test from "node:test";
import assert from "node:assert/strict";
import { fail, failure } from "./api-error.ts";
import { InputError } from "./extract.ts";
import { GeminiError } from "./gemini.ts";
import { apiMessage } from "./i18n/api-message.ts";
import { translate, type UiLang } from "./i18n/index.ts";

const LANGS: UiLang[] = ["en", "hi", "gu", "id"];

test("a failure carries a code the browser can translate, and English for logs", async () => {
  const r = fail("err.tooManyPhotos", 400, { n: 6 });
  assert.equal(r.status, 400);
  assert.deepEqual(await r.json(), { error: "Please use at most 6 photos at a time.", code: "err.tooManyPhotos", vars: { n: 6 } });
});

test("bad input is 400, a busy model is 502, anything else is 500 with the fallback words", async () => {
  assert.equal(failure(new InputError("err.noText"), "err.generic", "t").status, 400);
  const busy = failure(new GeminiError("x", 503), "err.generic", "t");
  assert.equal(busy.status, 502);
  assert.equal((await busy.json()).code, "err.busy");
  const other = failure(new Error("boom"), "err.risks", "t");
  assert.equal(other.status, 500);
  assert.equal((await other.json()).code, "err.risks");
});

test("the browser shows the code in the reader's language, and never raw server text", () => {
  for (const lang of LANGS) {
    const t = (k: Parameters<typeof translate>[1], v?: Record<string, string | number>) => translate(lang, k, v);
    assert.equal(apiMessage(t, { code: "err.tooManyPages", vars: { n: 70, max: 50 } }, "err.generic"), translate(lang, "err.tooManyPages", { n: 70, max: 50 }));
    assert.equal(apiMessage(t, { error: "Some English text" }, "err.generic"), translate(lang, "err.generic"));
    assert.equal(apiMessage(t, { code: "nope.unknown" }, "err.generic"), translate(lang, "err.generic"));
    assert.equal(apiMessage(t, undefined, "err.file"), translate(lang, "err.file"));
  }
});
