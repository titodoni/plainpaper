const COLORS = ["bg-brand", "bg-amber", "bg-green", "bg-red", "bg-muted"];

/** A bar and legend showing how a count divides, e.g. by language. */
export default function StatSplit({ title, data, names }: { title: string; data: Record<string, number>; names: Record<string, string> }) {
  const entries = Object.entries(data)
    .filter(([, v]) => v > 0)
    .sort((a, b) => b[1] - a[1]);
  const total = entries.reduce((s, [, v]) => s + v, 0);
  if (total === 0) return null;
  return (
    <div>
      <p className="text-sm font-semibold text-muted">{title}</p>
      <div className="mt-2 flex h-2.5 overflow-hidden rounded-full bg-line" role="img" aria-label={title}>
        {entries.map(([k, v], i) => (
          <span key={k} className={COLORS[i % COLORS.length]} style={{ width: `${(v / total) * 100}%` }} />
        ))}
      </div>
      <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm">
        {entries.map(([k, v], i) => (
          <li key={k} className="flex items-center gap-1.5">
            <span aria-hidden className={`inline-block h-2.5 w-2.5 rounded-full ${COLORS[i % COLORS.length]}`} />
            {names[k] ?? k} <span className="text-muted">{Math.round((v / total) * 100)}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
