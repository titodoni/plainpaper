// Groq (free tier, text only): the last resort when Gemini is busy.
import { logCall } from "./model-log.ts";

export const GROQ_MODELS = (process.env.GROQ_MODELS ?? "openai/gpt-oss-120b,qwen/qwen3.8-27b,openai/gpt-oss-20b")
  .split(",")
  .map((m) => m.trim())
  .filter(Boolean);

/** One call to Groq's OpenAI-compatible endpoint. Returns the parsed JSON, or "retry" when busy. */
export async function groqJson<T>(prompt: string, model: string, key: string, timeoutMs: number): Promise<T | "retry"> {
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
