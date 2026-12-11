import { LANGS, type LangCode } from "./types";

export default function LanguagePicker({ lang, onChange }: { lang: LangCode; onChange: (l: LangCode) => void }) {
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-semibold text-muted">Explain it in</legend>
      <div className="grid grid-cols-2 gap-2 min-[420px]:grid-cols-4">
        {LANGS.map((l) => (
          <label
            key={l.code}
            lang={l.code}
            className={`flex min-h-12 cursor-pointer items-center justify-center rounded-xl border px-3 text-center font-semibold has-[:focus-visible]:outline has-[:focus-visible]:outline-[3px] has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-brand ${
              lang === l.code ? "border-brand bg-brand text-white" : "border-line bg-card hover:border-brand"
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
            {l.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
