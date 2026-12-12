import { useT } from "./LangProvider";
import { LANGS, type LangCode } from "./types";

/** Segmented control. Real radio inputs underneath, so the keyboard and screen readers work as before. */
export default function LanguagePicker({ lang, onChange }: { lang: LangCode; onChange: (l: LangCode) => void }) {
  const t = useT();
  const idx = Math.max(0, LANGS.findIndex((l) => l.code === lang));
  return (
    <fieldset className="min-w-0">
      <legend className="sr-only">{t("lang.legend")}</legend>
      <div className="relative grid grid-cols-4 rounded-full bg-[#efebe3] p-[3px]">
        <span
          aria-hidden="true"
          className="absolute inset-y-[3px] left-[3px] w-[calc((100%-6px)/4)] rounded-full bg-card shadow-sm transition-transform duration-300 ease-out"
          style={{ transform: `translateX(${idx * 100}%)` }}
        />
        {LANGS.map((l) => (
          <label
            key={l.code}
            lang={l.code}
            className={`relative z-10 flex min-h-11 cursor-pointer items-center justify-center whitespace-nowrap rounded-full px-2.5 text-center text-sm font-semibold transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-[3px] has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-brand sm:px-3.5 ${
              lang === l.code ? "text-ink" : "text-muted hover:text-ink"
            }`}
          >
            <input
              type="radio"
              name="lang"
              value={l.code}
              checked={lang === l.code}
              onChange={() => onChange(l.code)}
              className="sr-only"
            />
            {l.code === "id" ? "Indonesia" : l.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
