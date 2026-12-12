import Icon from "./Icon";

/** One of the two panels of the desk. `bare` drops the frame on phones, `flush` removes the padding. */
export default function Pane({
  title,
  icon,
  className = "",
  flush,
  bare,
  children,
}: {
  title: string;
  icon: "file" | "todo";
  className?: string;
  flush?: boolean;
  bare?: boolean;
  children: React.ReactNode;
}) {
  return (
    <section
      aria-label={title}
      className={`flex min-h-0 flex-col overflow-hidden rounded-2xl border border-line bg-card ${
        bare ? "max-lg:border-0 max-lg:bg-transparent" : ""
      } ${className}`}
    >
      <h2
        className={`flex flex-none items-center gap-2 border-b border-line px-4 py-3 text-sm font-bold uppercase tracking-wider text-muted ${
          bare ? "max-lg:hidden" : ""
        }`}
      >
        <Icon name={icon} size={16} /> {title}
      </h2>
      <div className={`flex min-h-0 flex-1 flex-col ${flush ? "" : `gap-3 p-4 lg:overflow-hidden ${bare ? "max-lg:p-0" : ""}`}`}>
        {children}
      </div>
    </section>
  );
}
