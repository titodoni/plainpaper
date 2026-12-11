"use client";

import { useState } from "react";
import Icon from "./Icon";

const VOICE_LANG: Record<string, string> = { en: "en", hi: "hi", gu: "gu" };
const NAMES: Record<string, string> = { en: "English", hi: "Hindi", gu: "Gujarati" };

export default function SummaryCard({ summary, lang }: { summary: string; lang: string }) {
  const [speaking, setSpeaking] = useState(false);
  const [note, setNote] = useState("");

  function toggle() {
    const synth = typeof window !== "undefined" ? window.speechSynthesis : undefined;
    if (!synth) return setNote("Reading aloud is not available in this browser.");
    if (speaking) {
      synth.cancel();
      setSpeaking(false);
      return;
    }
    const prefix = VOICE_LANG[lang] ?? "en";
    const voice = synth.getVoices().find((v) => v.lang.toLowerCase().startsWith(prefix));
    if (!voice && prefix !== "en") {
      return setNote(`This device has no ${NAMES[lang]} voice, so we can't read it aloud.`);
    }
    setNote("");
    const u = new SpeechSynthesisUtterance(summary);
    if (voice) {
      u.voice = voice;
      u.lang = voice.lang;
    }
    u.onend = u.onerror = () => setSpeaking(false);
    synth.cancel();
    synth.speak(u);
    setSpeaking(true);
  }

  return (
    <section className="rounded-2xl border border-line bg-card p-5 sm:p-6" aria-labelledby="short-h">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="short-h" className="text-xl font-bold">
          In short
        </h2>
        <button
          type="button"
          onClick={toggle}
          aria-pressed={speaking}
          className="no-print inline-flex min-h-12 items-center gap-2 rounded-xl border border-line px-4 font-semibold hover:border-brand"
        >
          <Icon name={speaking ? "stop" : "speaker"} /> {speaking ? "Stop" : "Read aloud"}
        </button>
      </div>
      <p className="mt-2 max-w-[680px] whitespace-pre-line">{summary}</p>
      <p role="status" className="mt-2 text-sm text-muted">
        {note}
      </p>
    </section>
  );
}
