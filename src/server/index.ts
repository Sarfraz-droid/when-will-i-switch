import index from "../web/index.html";
import { createApp } from "./app";
import { openRouter } from "./harness/openrouter";

const apiKey = process.env.OPENROUTER_API_KEY;
const model = process.env.OPENROUTER_MODEL || "anthropic/claude-haiku-5.5";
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

const server = Bun.serve({
  port: Number(process.env.PORT) || 3000,
  hostname: process.env.HOST || "localhost",
  // The default of 10s would cut off a slow model mid-stream.
  idleTimeout: 200,
  maxRequestBodySize: 6 * 1024 * 1024,
  development: process.env.NODE_ENV !== "production",
  routes: {
    "/": index,
    "/api/*": (request, server) => {
      const ip = server.requestIP(request)?.address ?? "unknown";
      if (request.method === "POST" && rateLimited(ip)) {
        return Response.json({ error: "Request limit reached. Try again in a few minutes." }, { status: 429 });
      }
      return app.handle(request);
    },
  },
});

console.log(`When Will I Switch? running at ${server.url}`);
console.log(apiKey ? `Model: ${model}` : "No OPENROUTER_API_KEY set: running in demo mode.");
