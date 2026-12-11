// Thin Gemini client: JSON mode, retry on rate limit or overload, hard timeout.

export const GEMINI_MODEL = process.env.GEMINI_MODEL ?? "gemini-3.5-flash-lite";

type Part = { text: string } | { inlineData: { mimeType: string; data: string } };

export class GeminiError extends Error {
  constructor(message: string, public status: number) {
    super(message);
  }
}

export async function generateJson<T>(parts: Part[], opts: { timeoutMs?: number } = {}): Promise<T> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new GeminiError("The server is missing its API key.", 500);

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;
  const body = JSON.stringify({
    contents: [{ parts }],
    generationConfig: { responseMimeType: "application/json", temperature: 0.2 },
  });

  let lastStatus = 0;
  for (let attempt = 0; attempt < 3; attempt++) {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-goog-api-key": key },
      body,
      signal: AbortSignal.timeout(opts.timeoutMs ?? 55_000),
    });
    lastStatus = res.status;

    if (res.status === 429 || res.status === 503) {
      await new Promise((r) => setTimeout(r, 1500 * (attempt + 1)));
      continue;
    }
    if (!res.ok) throw new GeminiError(`Model call failed (${res.status}).`, res.status);

    const json = await res.json();
    const text: string | undefined = json.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) throw new GeminiError("The model returned nothing.", 502);
    try {
      return JSON.parse(text) as T;
    } catch {
      if (attempt === 2) throw new GeminiError("The model returned a broken answer.", 502);
    }
  }
  throw new GeminiError("The service is busy. Please try again.", lastStatus || 503);
}
