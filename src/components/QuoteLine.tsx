import type { Checked } from "./types";
import Icon from "./Icon";
import { useT } from "./LangProvider";

export default function QuoteLine({ c }: { c: Checked }) {
  const t = useT();
  if (!c.quote) return null;
  return (
    <details className="mt-1 text-sm text-muted">
      <summary className="inline-flex min-h-10 cursor-pointer items-center font-semibold text-brand-dark underline-offset-2 hover:underline">
        {t("quote.see")}
      </summary>
      <blockquote className="quote-line mb-1 text-ink">{c.quote}</blockquote>
      {c.checked ? (
        <p className="mt-1 flex items-center gap-1 text-xs font-semibold text-green">
          <Icon name="check" size={14} /> {t("quote.checked")}
        </p>
      ) : (
        <p className="mt-1 flex items-center gap-1 text-xs font-semibold text-amber">
          <Icon name="warn" size={14} /> {t("quote.unchecked")}
        </p>
      )}
    </details>
  );
}
