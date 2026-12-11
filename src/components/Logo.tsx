import type { ReactElement } from "react";

type LogoProps = {
  /** Height of the mark in px. The wordmark scales with it. */
  size?: number;
  showWordmark?: boolean;
  /** "dark" text for light backgrounds, "light" for dark ones. */
  tone?: "dark" | "light";
  className?: string;
};

/** PlainPaper mark: a sheet of paper with one line picked out by a highlighter. */
export function Logo({ size = 32, showWordmark = true, tone = "dark", className }: LogoProps): ReactElement {
  const light = tone === "light";
  const sheet = light ? "#FAF8F4" : "#0F766E";
  const lines = light ? "#0F766E" : "#FFFFFF";
  const text = light ? "#FAF8F4" : "#1B1F23";

  return (
    <span
      className={className}
      role="img"
      aria-label="PlainPaper"
      style={{ display: "inline-flex", alignItems: "center", gap: size * 0.28, lineHeight: 1 }}
    >
      <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" focusable="false">
        <path d="M16 4H41L53 16V55A5 5 0 0 1 48 60H16A5 5 0 0 1 11 55V9A5 5 0 0 1 16 4Z" fill={sheet} />
        <path d="M41 4V13A3 3 0 0 0 44 16H53Z" fill="#9AD4CC" />
        <rect x="18" y="22" width="20" height="4.5" rx="2.25" fill={lines} />
        <rect x="6" y="31" width="52" height="13" rx="2.5" fill="#FFE27A" />
        <rect x="18" y="35.25" width="26" height="4.5" rx="2.25" fill="#0F766E" />
        <rect x="18" y="49" width="16" height="4.5" rx="2.25" fill={lines} />
      </svg>
      {showWordmark && (
        <span
          aria-hidden="true"
          style={{
            fontFamily: "var(--font-display, Georgia, serif)",
            fontWeight: 600,
            fontSize: size * 0.72,
            letterSpacing: "-0.01em",
            color: text,
          }}
        >
          PlainPaper
        </span>
      )}
    </span>
  );
}
