import { createApp } from "./app";
import { openRouter } from "./harness/openrouter";

const apiKey = process.env.OPENROUTER_API_KEY;
export const model = process.env.OPENROUTER_MODEL || "anthropic/claude-haiku-5.5";
const app = createApp({ complete: apiKey ? openRouter(apiKey, model) : undefined });

// Each prediction costs money, so cap how often one address can ask.
const LIMIT = 10;
const WINDOW_MS = 10 * 60_000;
const hits = new Map<string, number[]>();

function rateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((time) => now - time < WINDOW_MS);
  const limited = recent.length >= LIMIT;
  if (!limited) recent.push(now);
  hits.set(ip, recent);
  return limited;
}

export function handleApi(request: Request, ip: string) {
  const path = new URL(request.url).pathname;
  if (request.method === "POST" && rateLimited((path === "/api/resume" ? "resume:" : "predict:") + ip)) {
    return Response.json({ error: "Request limit reached. Try again in a few minutes." }, { status: 429 });
  }
  return app.handle(request);
}
