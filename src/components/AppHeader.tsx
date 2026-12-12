"use client";

import Icon from "./Icon";
import LanguagePicker from "./LanguagePicker";
import { useLang, useT } from "./LangProvider";
import { Logo } from "./Logo";
import { LANGS, type LangCode } from "./types";

/** Logo, the privacy line, and the language choice. After a result the choice is replaced by a label, since the explanation is already written. */
export default function AppHeader({ canChoose, resultLang }: { canChoose: boolean; resultLang: LangCode }) {
  const t = useT();
  const { lang, setLang } = useLang();
  const langName = LANGS.find((l) => l.code === resultLang)?.label ?? "";
  return (
    <header className="flex flex-none flex-wrap items-center gap-x-4 gap-y-2 py-3">
      <Logo size={30} />
      <p className="hidden items-center gap-1.5 text-sm text-muted md:ml-auto md:flex">
        <Icon name="lock" size={14} /> {t("app.lock")}
      </p>
      <div className="w-full md:ml-0 md:w-auto">
        {canChoose ? (
          <LanguagePicker lang={lang} onChange={setLang} />
        ) : (
          <p className="rounded-full bg-[#efebe3] px-4 py-2.5 text-sm font-semibold max-md:text-center">
            {t("app.explainedIn", { lang: langName })}
          </p>
        )}
      </div>
    </header>
  );
}
