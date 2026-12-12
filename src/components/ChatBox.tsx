"use client";

import { useEffect, useRef, useState } from "react";
import Icon from "./Icon";
import { useT } from "./LangProvider";
import { apiMessage } from "@/lib/i18n/api-message";

type Msg = { q: string; a?: string; quote?: string; found?: boolean; error?: string };

type Props = { docText: string; lang: string; suggestions: string[] };

export default function ChatBox({ docText, lang, suggestions }: Props) {
  const t = useT();
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (msgs.length) endRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [msgs]);

  async function ask(question: string) {
    const clean = question.trim();
    if (!clean || busy) return;
    setQ("");
    setBusy(true);
    const history = msgs.filter((m) => m.a).map((m) => ({ q: m.q, a: m.a }));
    setMsgs((m) => [...m, { q: clean }]);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: docText, lang, question: clean, history }),
      });
      const d = await res.json();
      if (!res.ok) throw new Error(apiMessage(t, d, "err.generic"));
      setMsgs((m) => m.map((x, i) => (i === m.length - 1 ? { ...x, a: d.answer, quote: d.quote, found: d.found } : x)));
    } catch (e) {
      // A browser network failure (TypeError) is not for the reader to see; show the general message.
      const msg = e instanceof Error && !(e instanceof TypeError) ? e.message : t("err.generic");
      setMsgs((m) => m.map((x, i) => (i === m.length - 1 ? { ...x, error: msg } : x)));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section id="ask" className="no-print flex min-h-[26rem] flex-1 flex-col lg:min-h-0" aria-labelledby="ask-h">
      <h2 id="ask-h" className="sec-h flex items-center gap-2">
        <Icon name="chat" /> {t("chat.title")}
      </h2>
      <p className="text-sm text-muted">{t("chat.sub")}</p>

      {msgs.length === 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {suggestions.map((s) => (
            <button
              type="button"
              key={s}
              onClick={() => ask(s)}
              disabled={busy}
              className="min-h-12 rounded-full border border-brand bg-brand-soft px-4 py-2 text-left text-sm font-semibold text-brand-dark hover:bg-card disabled:opacity-60"
            >
              {s}
            </button>
          ))}
        </div>
      )}

      <div className="mt-3 min-h-0 flex-1 space-y-3 overflow-auto pr-1" aria-live="polite">
        {msgs.map((m, i) => (
          <div key={i} className="space-y-2">
            <p className="pop ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-sm bg-brand px-4 py-2 text-white">{m.q}</p>
            {!m.a && !m.error && (
              <div className="pop flex w-fit gap-1 rounded-2xl rounded-bl-sm bg-line/60 px-4 py-3.5" role="status" aria-label={t("chat.looking")}>
                <i className="dotty" />
                <i className="dotty" style={{ animationDelay: ".15s" }} />
                <i className="dotty" style={{ animationDelay: ".3s" }} />
              </div>
            )}
            {m.error && (
              <p role="alert" className="pop rounded-xl bg-red-soft p-3 text-red">
                {t("chat.error", { error: m.error })}
              </p>
            )}
            {m.a && (
              <div className={`pop max-w-[90%] rounded-2xl rounded-bl-sm border p-3 ${m.found ? "border-line bg-paper" : "border-amber/30 bg-amber-soft"}`}>
                <p className="font-semibold">{m.a}</p>
                {m.found && m.quote && (
                  <>
                    <blockquote className="mt-2 rounded bg-mark/70 p-2 text-sm">{m.quote}</blockquote>
                    <p className="mt-1 flex items-center gap-1 text-xs font-semibold text-green">
                      <Icon name="check" size={14} /> {t("chat.from")}
                    </p>
                  </>
                )}
                {!m.found && (
                  <p className="mt-1 text-sm text-muted">{t("chat.notSaid")}</p>
                )}
              </div>
            )}
          </div>
        ))}
        <div ref={endRef} />
      </div>

      <form
        className="mt-3 flex gap-2 border-t border-line pt-3"
        onSubmit={(e) => {
          e.preventDefault();
          ask(q);
        }}
      >
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          maxLength={500}
          placeholder={t("chat.placeholder")}
          aria-label={t("chat.aria")}
          disabled={busy}
          className="min-h-12 min-w-0 flex-1 rounded-xl border border-line bg-paper px-3 disabled:opacity-60"
        />
        <button
          type="submit"
          disabled={busy || q.trim().length < 2}
          className="grid min-h-12 min-w-12 place-items-center rounded-xl bg-brand px-4 font-bold text-white hover:bg-brand-dark disabled:opacity-50"
        >
          <Icon name="send" size={18} />
          <span className="sr-only">{t("chat.ask")}</span>
        </button>
      </form>
    </section>
  );
}
