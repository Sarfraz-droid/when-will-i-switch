import index from "../web/index.html";
import { handleApi, model } from "./runtime";

const server = Bun.serve({
  port: Number(process.env.PORT) || 3000,
  hostname: process.env.HOST || "localhost",
  // The default of 10s would cut off a slow model mid-stream.
  idleTimeout: 200,
  maxRequestBodySize: 6 * 1024 * 1024,
  development: process.env.NODE_ENV !== "production",
  routes: {
    "/": index,
    "/api/*": (request, server) => handleApi(request, server.requestIP(request)?.address ?? "unknown"),
  },
});

console.log(`When Will I Switch? running at ${server.url}`);
console.log(process.env.OPENROUTER_API_KEY ? `Model: ${model}` : "No OPENROUTER_API_KEY set: running in demo mode.");
