/** The paper with a highlighted line and a tick, shown on the empty home screen. */
export default function EmptyArt() {
  return (
    <svg className="hero-art mb-3 h-auto w-28" viewBox="0 0 160 120" fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="38" y="10" width="84" height="100" rx="6" fill="#fff" stroke="#d9d3c7" strokeWidth="2" />
      <path d="M52 34h40M52 48h56M52 62h30" stroke="#e1dccf" strokeWidth="5" />
      <rect x="44" y="70" width="60" height="9" rx="2" fill="#ffe27a" />
      <circle cx="112" cy="90" r="18" fill="#e6f4f1" stroke="#0f766e" strokeWidth="2" />
      <path d="m103 90 7 7 12-13" stroke="#0f766e" strokeWidth="3.5" />
    </svg>
  );
}
