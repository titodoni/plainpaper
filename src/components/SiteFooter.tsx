"use client";

import { useT } from "./LangProvider";
import { Logo } from "./Logo";

const YEAR = 2026;

export function SiteFooter() {
  const t = useT();
  return (
    <footer className="site-footer">
      <div className="wrap site-footer__inner">
        <Logo size={26} />
        <p className="site-footer__meta">
          <span>
            © {YEAR} Tito ·{" "}
            <a href="https://asmorodonitito.my.id" rel="noopener">
              asmorodonitito.my.id
            </a>
          </span>
          <span>{t("foot.built", { year: YEAR })}</span>
          <span>
            <a href="https://github.com/titodoni/plainpaper" rel="noopener">
              {t("foot.source")}
            </a>
          </span>
        </p>
      </div>
    </footer>
  );
}
