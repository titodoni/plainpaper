"use client";

import Icon from "./Icon";
import { useT } from "./LangProvider";

export default function ErrorCard({ message }: { message: string }) {
  const t = useT();
  return (
    <div role="alert" className="rounded-2xl border border-red/30 bg-red-soft p-5">
      <p className="flex items-center gap-2 text-lg font-bold text-red">
        <Icon name="warn" /> {t("err.title")}
      </p>
      <p className="mt-1 text-ink">{message}</p>
      <p className="mt-1 text-sm text-muted">{t("err.hint")}</p>
    </div>
  );
}
