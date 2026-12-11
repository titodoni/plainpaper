import type { Checked } from "./types";
import Icon from "./Icon";

export default function QuoteLine({ c }: { c: Checked }) {
  if (!c.quote) return null;
  return (
    <details className="mt-2 text-sm text-muted">
      <summary className="inline-flex min-h-11 cursor-pointer items-center font-semibold text-brand-dark underline-offset-2 hover:underline">
        See the exact line
      </summary>
      <blockquote className="rounded bg-mark/70 p-2 text-ink">{c.quote}</blockquote>
      {c.checked ? (
        <p className="mt-1 flex items-center gap-1 text-xs font-semibold text-green">
          <Icon name="check" size={14} /> Checked against your document
        </p>
      ) : (
        <p className="mt-1 flex items-center gap-1 text-xs font-semibold text-amber">
          <Icon name="warn" size={14} /> Please check this line yourself
        </p>
      )}
    </details>
  );
}
