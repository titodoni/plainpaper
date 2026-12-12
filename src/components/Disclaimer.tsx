"use client";

import { useT } from "./LangProvider";

export default function Disclaimer() {
  const t = useT();
  return (
    <aside className="mt-6 border-t border-line pt-4 text-sm text-muted lg:mt-1 lg:border-0 lg:pt-0 lg:text-xs">
      <p className="max-w-[110ch] lg:max-w-none">
        {t("disc.text")}
      </p>
    </aside>
  );
}
