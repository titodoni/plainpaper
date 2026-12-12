import Icon from "./Icon";

/** A short amber note above results, for when part of the document could not be read or checked. */
export default function Notice({ children }: { children: React.ReactNode }) {
  return (
    <p role="status" className="flex items-start gap-2 rounded-xl border border-amber/30 bg-amber-soft p-3 text-[0.95rem] font-semibold text-amber">
      <Icon name="warn" size={18} className="mt-0.5" />
      <span>{children}</span>
    </p>
  );
}
