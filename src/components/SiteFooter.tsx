import { Logo } from "./Logo";

const YEAR = 2026;

export function SiteFooter() {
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
          <span>Built for the Edvinci AI Hackathon {YEAR}</span>
          <span>
            <a href="https://github.com/titodoni/plainpaper" rel="noopener">
              Source code on GitHub
            </a>
          </span>
        </p>
      </div>
    </footer>
  );
}
