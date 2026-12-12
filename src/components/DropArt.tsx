/** A sheet of paper in a tray. On hover or drag it lifts out and the highlighter sweeps across a line. */
export default function DropArt() {
  return (
    <svg className="drop-art" viewBox="0 0 120 100" fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <g className="paper-lift">
        <path d="M34 14h34l18 18v50H34z" fill="#fff" stroke="#d9d3c7" strokeWidth="2" />
        <path d="M68 14v18h18" stroke="#d9d3c7" strokeWidth="2" />
        <path d="M42 30h18M42 42h36M42 54h30" stroke="#e1dccf" strokeWidth="4" />
        <rect className="hl-bar" x="40" y="60" width="42" height="8" rx="2" fill="#ffe27a" />
      </g>
      <path className="tray" d="M16 58h88v26a8 8 0 0 1-8 8H24a8 8 0 0 1-8-8z" fill="#e6f4f1" stroke="#0f766e" strokeWidth="2" />
      <path d="M60 82V68M53 74l7-7 7 7" stroke="#0f766e" strokeWidth="3" />
    </svg>
  );
}
