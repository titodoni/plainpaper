// Words for a failed API call, in the reader's language. The server sends a `code` (an `err.*` key);
// anything else, or a code this version does not know, falls back to a general message.
import { en, type Key } from "./en.ts";

type Reply = { code?: unknown; vars?: unknown; error?: unknown } | null | undefined;
type T = (key: Key, vars?: Record<string, string | number>) => string;

export function apiMessage(t: T, reply: Reply, fallback: Key): string {
  const code = reply?.code;
  if (typeof code === "string" && code.startsWith("err.") && code in en) {
    const vars = reply?.vars && typeof reply.vars === "object" ? (reply.vars as Record<string, string | number>) : undefined;
    return t(code as Key, vars);
  }
  return t(fallback);
}
