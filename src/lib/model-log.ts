/** Set LOG_MODEL_CALLS=1 to print one line per request sent to a model provider (used to count calls). */
export function logCall(provider: string, model: string, status: number | string) {
  if (process.env.LOG_MODEL_CALLS === "1") console.log(`model-call ${provider} ${model} ${status}`);
}
