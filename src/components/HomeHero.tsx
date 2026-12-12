"use client";

import { useT } from "./LangProvider";

/** The headline and one-line promise. Shown on the home screen only. */
export default function HomeHero() {
  const t = useT();
  return (
    <>
      <h1 className="display max-w-[20ch] text-balance">{t("hero.title")}</h1>
      <p className="hero-tag mt-3 max-w-[40ch] text-lg text-muted">{t("hero.sub")}</p>
    </>
  );
}
