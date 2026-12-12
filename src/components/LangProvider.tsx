"use client";

// The language of the whole interface. Picking one changes every word on screen and the language the
// document is explained in. It is remembered in the browser and set on <html lang> for fonts and screen readers.
import { createContext, useContext, useEffect, useMemo, useSyncExternalStore, type ReactNode } from "react";
import { translate, type Key, type UiLang } from "@/lib/i18n";
import { LANGS, type LangCode } from "./types";

const STORAGE_KEY = "plainpaper-lang";
const listeners = new Set<() => void>();

function subscribe(cb: () => void) {
  listeners.add(cb);
  window.addEventListener("storage", cb);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", cb);
  };
}

const read = (): LangCode => {
  const saved = localStorage.getItem(STORAGE_KEY);
  return LANGS.find((l) => l.code === saved)?.code ?? "en";
};

function writeLang(l: LangCode) {
  localStorage.setItem(STORAGE_KEY, l);
  listeners.forEach((f) => f());
}

type T = (key: Key, vars?: Record<string, string | number>) => string;
type Ctx = { lang: LangCode; setLang: (l: LangCode) => void; t: T };

const LangContext = createContext<Ctx | null>(null);

export default function LangProvider({ children }: { children: ReactNode }) {
  // The server and the first paint use English, then the saved choice is applied.
  const lang = useSyncExternalStore(subscribe, read, () => "en" as LangCode);
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);
  const value = useMemo<Ctx>(() => ({ lang, setLang: writeLang, t: (key, vars) => translate(lang as UiLang, key, vars) }), [lang]);
  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}

function useCtx(): Ctx {
  const c = useContext(LangContext);
  if (!c) throw new Error("LangProvider is missing");
  return c;
}

export const useLang = () => {
  const { lang, setLang } = useCtx();
  return { lang, setLang };
};
export const useT = (): T => useCtx().t;
