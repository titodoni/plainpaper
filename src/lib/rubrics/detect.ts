// Decide what kind of document this is by counting each kind's vocabulary. Plain text search, no model call.
import type { DocKind } from "./types.ts";

/** Count matches of each kind's vocabulary in the whole text and pick the clear winner. */
export function detectKind(text: string): DocKind {
  const count = (re: RegExp) => (text.match(re) ?? []).length;
  const score: Record<Exclude<DocKind, "other">, number> = {
    rent: count(/licen[cs]or|licen[cs]ee|landlord|tenant|lessor|lessee|security deposit|lock-?in|(?<!room )\brent\b/gi),
    school: count(/\bschool\b|\bterm \d|tuition|academic session|parents?\b/gi),
    insurance: count(/sum insured|insurer|premium|policy ?holder|insured person|hospitali[sz]ation|waiting period|co-?payment|cashless|pre-?existing/gi),
    loan: count(/\bEMI\b|borrower|lender|\bloan\b|interest rate|prepayment|foreclos|guarantor|disburs|outstanding/gi),
    employment: count(/\bemployee\b|\bemployer\b|probation|notice period|\bsalary\b|joining bonus|non-?compete|variable pay|appointment letter|offer letter/gi),
    court: count(/\bcourt\b|summons|plaintiff|defendant|petitioner|respondent|written statement|ex[- ]parte|\bdecree\b|\bjudge\b|tribunal|legal notice/gi),
  };
  const [kind, best] = (Object.entries(score) as [Exclude<DocKind, "other">, number][]).sort((a, b) => b[1] - a[1])[0];
  return best >= 5 ? kind : "other";
}
