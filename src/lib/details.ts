// Shape and checking of the "Show all details" data (Call C). Pure, no model calls.
import { checkItem, type Checked } from "./verify.ts";

export type KeyFact = { label: string; value: string; quote: string };
export type Amount = { label: string; value: string; consequence: string; quote: string };
export type Obligation = { who: "you" | "other side"; what: string; by_when: string; quote: string };
export type SaysVsMeans = { quote: string; plain_meaning: string };

export type RawDetails = {
  key_facts?: Partial<KeyFact>[];
  amounts?: Partial<Amount>[];
  obligations?: Partial<Obligation>[];
  says_vs_means?: Partial<SaysVsMeans>[];
};

export type DetailsData = {
  key_facts: Checked<KeyFact>[];
  amounts: Checked<Amount>[];
  obligations: Checked<Obligation>[];
  says_vs_means: Checked<SaysVsMeans>[];
};

const s = (v: unknown) => (typeof v === "string" ? v.trim() : "");

/** Clean the model's lists and mark each item checked only if its quote (and number) is in the document. */
export function markChecked(raw: RawDetails, text: string): DetailsData {
  const list = <T>(a: T[] | undefined, max: number) => (Array.isArray(a) ? a.slice(0, max) : []);
  return {
    key_facts: list(raw.key_facts, 8)
      .map((f) => ({ label: s(f.label), value: s(f.value), quote: s(f.quote) }))
      .filter((f) => f.label && f.value)
      .map((f) => checkItem(f, text)),
    amounts: list(raw.amounts, 14)
      .map((a) => ({ label: s(a.label), value: s(a.value), consequence: s(a.consequence), quote: s(a.quote) }))
      .filter((a) => a.label && a.value)
      .map((a) => checkItem(a, text)),
    obligations: list(raw.obligations, 10)
      .map((o) => ({
        who: (o.who === "you" ? "you" : "other side") as Obligation["who"],
        what: s(o.what),
        by_when: s(o.by_when),
        quote: s(o.quote),
      }))
      .filter((o) => o.what)
      .map((o) => checkItem(o, text)),
    says_vs_means: list(raw.says_vs_means, 10)
      .map((m) => ({ quote: s(m.quote), plain_meaning: s(m.plain_meaning) }))
      .filter((m) => m.quote && m.plain_meaning)
      .map((m) => checkItem(m, text)),
  };
}

/** Join the lists of several windows, dropping an item that repeats an earlier one (same quote, or same label and value). */
export function mergeRawDetails(parts: RawDetails[]): RawDetails {
  const norm = (v: unknown) => s(v).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
  const join = <T extends Record<string, unknown>>(pick: (d: RawDetails) => T[] | undefined, id: (x: T) => string): T[] => {
    const seen = new Set<string>();
    const out: T[] = [];
    for (const d of parts) {
      for (const x of pick(d) ?? []) {
        const k = id(x);
        if (!k || seen.has(k)) continue;
        seen.add(k);
        out.push(x);
      }
    }
    return out;
  };
  return {
    key_facts: join((d) => d.key_facts, (x) => norm(x.label) + "|" + norm(x.value)),
    amounts: join((d) => d.amounts, (x) => norm(x.label) + "|" + norm(x.value)),
    obligations: join((d) => d.obligations, (x) => norm(x.what)),
    says_vs_means: join((d) => d.says_vs_means, (x) => norm(x.quote).slice(0, 80)),
  };
}
