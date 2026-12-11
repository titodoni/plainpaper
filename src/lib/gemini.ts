// Thin Gemini client: JSON mode, retry on rate limit or overload, hard timeout.

export const GEMINI_MODEL = process.env.GEMINI_MODEL ?? "gemini-3.5-flash-lite";

type Part = { text: string } | { inlineData: { mimeType: string; data: string } };

export class GeminiError extends Error {
  constructor(message: string, public status: number) {
    super(message);
  }
}

// Models and keys are tried in turn when one is busy, so a rate limit on one does not stop the app.
const FALLBACK_MODEL = process.env.GEMINI_FALLBACK_MODEL ?? "gemini-3.1-flash-lite";

function apiKeys(): string[] {
  return [process.env.GEMINI_API_KEY, process.env.GEMINI_API_KEY_2].filter((k): k is string => !!k);
}

export async function generateJson<T>(parts: Part[], opts: { timeoutMs?: number } = {}): Promise<T> {
  const keys = apiKeys();
  if (keys.length === 0) throw new GeminiError("The server is missing its API key.", 500);

  const body = JSON.stringify({
    contents: [{ parts }],
    generationConfig: { responseMimeType: "application/json", temperature: 0.2 },
  });
  const deadline = Date.now() + (opts.timeoutMs ?? 55_000);

  // Attempt order: main model with key 1, main model with key 2 (if any), then the fallback model.
  const plan: { model: string; key: string }[] = [
    { model: GEMINI_MODEL, key: keys[0] },
    ...(keys[1] ? [{ model: GEMINI_MODEL, key: keys[1] }] : []),
    { model: FALLBACK_MODEL, key: keys[0] },
    { model: GEMINI_MODEL, key: keys[0] },
    { model: FALLBACK_MODEL, key: keys[keys.length - 1] },
  ];

  let lastStatus = 0;
  for (let attempt = 0; attempt < plan.length; attempt++) {
    const remaining = deadline - Date.now();
    if (remaining < 4_000) break;
    const { model, key } = plan[attempt];
    let res: Response;
    try {
      res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-goog-api-key": key },
        body,
        signal: AbortSignal.timeout(remaining),
      });
    } catch {
      lastStatus = 504;
      break;
    }
    lastStatus = res.status;

    if (res.status === 429 || res.status === 503 || res.status === 500) {
      await new Promise((r) => setTimeout(r, Math.min(1200 * (attempt + 1), 4000)));
      continue;
    }
    if (!res.ok) throw new GeminiError(`Model call failed (${res.status}).`, res.status);

    const json = await res.json();
    const text: string | undefined = json.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) continue;
    try {
      return JSON.parse(text) as T;
    } catch {
      continue; // broken JSON: try the next option
    }
  }
  throw new GeminiError("The service is busy. Please try again in a moment.", lastStatus || 503);
}
