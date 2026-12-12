// The languages the app can write in, and what to say when the document is silent.
export const LANGUAGES = { en: "English", hi: "Hindi", gu: "Gujarati", id: "Indonesian" } as const;
export type LangCode = keyof typeof LANGUAGES;

export const NOT_SAID: Record<LangCode, string> = {
  en: "The document doesn't say.",
  hi: "दस्तावेज़ में यह नहीं बताया गया है।",
  gu: "દસ્તાવેજમાં આ જણાવ્યું નથી.",
  id: "Dokumen tidak menyebutkannya.",
};
