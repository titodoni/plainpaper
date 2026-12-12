// How the server reports a failure. The reply carries a `code` (an `err.*` interface key) and its
// `vars`; the browser shows the words in the reader's language. `error` stays English, for logs and evals.
import { GeminiError } from "./gemini.ts";
import { InputError } from "./extract.ts";
import { translate, type Key } from "./i18n/index.ts";

type Vars = Record<string, string | number>;

/** A JSON error reply. */
export function fail(code: Key, status: number, vars?: Vars): Response {
  return Response.json({ error: translate("en", code, vars), code, ...(vars ? { vars } : {}) }, { status });
}

/** Turns anything a route can throw into the right reply: bad input is 400, a busy model is 502, the rest is 500. */
export function failure(e: unknown, fallback: Key, label: string): Response {
  if (e instanceof InputError) return fail(e.code, 400, e.vars);
  if (e instanceof GeminiError) return fail("err.busy", 502);
  console.error(`${label} failed`, e instanceof Error ? e.message : "unknown");
  return fail(fallback, 500);
}
