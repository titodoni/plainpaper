// Thin Gemini client: JSON mode, retry on rate limit or overload, hard timeout.

export const GEMINI_MODEL = process.env.GEMINI_MODEL ?? "gemini-3.5-flash-lite";

/** Set LOG_MODEL_CALLS=1 to print one line per request sent to a model provider (used to count calls). */
function logCall(provider: string, model: string, status: number | string) {
  if (process.env.LOG_MODEL_CALLS === "1") console.log(`model-call ${provider} ${model} ${status}`);
}

type Part = { text: string } | { inlineData: { mimeType: string; data: string } };

export class GeminiError extends Error {
  constructor(message: string, public status: number) {
    super(message);
  }
}

// Models and keys are tried in turn when one is busy, so a rate limit on one does not stop the app.
// Groq (free tier, text only) is the last resort when Gemini is busy.
const FALLBACK_MODEL = process.env.GEMINI_FALLBACK_MODEL ?? "gemini-3.1-flash-lite";
// Groq limits tokens per minute for each model (8,000 on the free tier), so a busy moment is spread over several models.
const GROQ_MODELS = (process.env.GROQ_MODELS ?? "openai/gpt-oss-120b,qwen/qwen3.8-27b,openai/gpt-oss-20b")
  .split(",")
  .map((m) => m.trim())
  .filter(Boolean);

function apiKeys(): string[] {
  return [process.env.GEMINI_API_KEY, process.env.GEMINI_API_KEY_2].filter((k): k is string => !!k);
}

type Step = { provider: "gemini"; model: string; key: string } | { provider: "groq"; model: string; key: string };

/** One call to Groq's OpenAI-compatible endpoint. Returns the parsed JSON, or "retry" when busy. */
async function groqJson<T>(prompt: string, model: string, key: string, timeoutMs: number): Promise<T | "retry"> {
  let res: Response;
  try {
    res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
      body: JSON.stringify({
        model,
        messages: [{ role: "user", content: prompt }],
        response_format: { type: "json_object" },
        temperature: 0.2,
        reasoning_effort: "low",
      }),
      signal: AbortSignal.timeout(timeoutMs),
    });
  } catch {
    return "retry";
  }
  logCall("groq", model, res.status);
  if (!res.ok) return "retry"; // 413 (document too long for the free tier), 429, 5xx: try the next option
  const json = await res.json();
  const text: string | undefined = json.choices?.[0]?.message?.content;
  if (!text) return "retry";
  try {
    return JSON.parse(text) as T;
  } catch {
    return "retry";
  }
}

export async function generateJson<T>(parts: Part[], opts: { timeoutMs?: number } = {}): Promise<T> {
  const keys = apiKeys();
  const groqKey = process.env.GROQ_API_KEY;
  const textOnly = parts.every((p): p is { text: string } => "text" in p);
  const groqOk = !!groqKey && textOnly;
  if (keys.length === 0 && !groqOk) throw new GeminiError("The server is missing its API key.", 500);

  const body = JSON.stringify({
    contents: [{ parts }],
    generationConfig: { responseMimeType: "application/json", temperature: 0.2 },
  });
  const deadline = Date.now() + (opts.timeoutMs ?? 55_000);

  // Order: Gemini (key 1, key 2), Gemini fallback model, Groq, then Gemini once more.
  const plan: Step[] = [];
  if (keys[0]) plan.push({ provider: "gemini", model: GEMINI_MODEL, key: keys[0] });
  if (keys[1]) plan.push({ provider: "gemini", model: GEMINI_MODEL, key: keys[1] });
  if (keys[0]) plan.push({ provider: "gemini", model: FALLBACK_MODEL, key: keys[0] });
  if (groqOk) for (const m of GROQ_MODELS) plan.push({ provider: "groq", model: m, key: groqKey! });
  if (keys[0]) plan.push({ provider: "gemini", model: GEMINI_MODEL, key: keys[0] });
  // Test switch: skip Gemini and go straight to Groq.
  const steps = process.env.FORCE_FALLBACK_PROVIDER === "groq" ? plan.filter((s) => s.provider === "groq") : plan;

  let lastStatus = 0;
  for (let attempt = 0; attempt < steps.length; attempt++) {
    const remaining = deadline - Date.now();
    if (remaining < 4_000) break;
    const step = steps[attempt];

    if (step.provider === "groq") {
      const prompt = (parts as { text: string }[]).map((p) => p.text).join("\n\n");
      const out = await groqJson<T>(prompt, step.model, step.key, Math.min(remaining, 25_000));
      if (out !== "retry") return out;
      lastStatus = 503;
      continue;
    }

    let res: Response;
    try {
      res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${step.model}:generateContent`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-goog-api-key": step.key },
        body,
        // Leave time for the Groq step when Gemini is slow.
        signal: AbortSignal.timeout(groqOk && attempt < 3 ? Math.min(remaining, 28_000) : remaining),
      });
    } catch {
      logCall("gemini", step.model, "timeout");
      lastStatus = 504;
      continue;
    }
    logCall("gemini", step.model, res.status);
    lastStatus = res.status;

    if (res.status === 429 || res.status === 503 || res.status === 500) {
      await new Promise((r) => setTimeout(r, Math.min(800 * (attempt + 1), 2500)));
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
