import Icon from "./Icon";
import { useT } from "./LangProvider";

/** A sheet of paper standing in for the document: it is scanned while we read it, and highlighted when done. */
export default function DocSheet({ reading, name, pages }: { reading: boolean; name: string; pages?: number }) {
  const t = useT();
  return (
    <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-3">
      <div className={`sheet ${reading ? "reading" : ""}`} aria-hidden="true">
        {reading && <div className="scan" />}
        <div className="ln h" />
        <div className="ln" />
        <div className="ln" style={{ width: "92%" }} />
        <div className={`ln ${reading ? "" : "mk"}`} style={{ width: "80%" }} />
        <div className="ln" style={{ marginTop: 20 }} />
        <div className="ln" style={{ width: "88%" }} />
        <div className={`ln ${reading ? "" : "mk mk2"}`} style={{ width: "70%" }} />
        <div className="ln" style={{ width: "95%" }} />
        <div className="ln" style={{ marginTop: 20, width: "60%" }} />
        <div className="ln" style={{ width: "90%" }} />
        <div className="ln" style={{ width: "75%" }} />
      </div>
      <p className="flex max-w-full items-center gap-2 text-sm text-muted">
        <Icon name="file" size={15} />
        <span className="truncate">{name}</span>
        {pages !== undefined && <span className="flex-none">· {pages === 1 ? t("doc.page1") : t("doc.pageN", { n: pages })}</span>}
      </p>
    </div>
  );
}
