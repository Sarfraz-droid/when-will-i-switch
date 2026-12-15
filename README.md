# When Will I Switch?

A satirical site that guesses when you will switch jobs and what package you will get.

## Run

    bun install
    cp .env.example .env   # add your OpenRouter key
    bun dev                # http://localhost:3000

Resume autofill requires `OPENROUTER_API_KEY` and a model supporting forced tool calls. Without a key, skip the resume and enter your profile manually for a demo prediction.

`bun start` runs it in production mode, `bun test` and `bun run typecheck` check it.
Set `HOST=0.0.0.0` to accept connections from other machines.

## Vercel

Import the repository root with the Other framework preset. Keep the build settings from
`vercel.json`. Bun builds the React site into `dist` and `api/[route].ts` serves the API
without starting the local HTTP listener.

- Leave `OPENROUTER_API_KEY` unset for demo mode. For AI predictions add it to the project's server environment and optionally set `OPENROUTER_MODEL`. Redeploy after changing variables.
- Check `/api/health` for `ok` and `demo`. With a key configured, try a small text resume and generate a card to check both POST routes.
- Files are capped at 4 MB to leave space for multipart data under Vercel's 4.5 MB request limit.
- The in-memory limits apply per warm instance. For a shared spending limit configure a provider budget or platform rate limits before public use.

Run `bun run build` to check the static bundle locally. Use `bun start` for the full local app.

## Layout

- `src/server/app.ts`: Elysia API, `POST /api/predict` streams newline-delimited JSON
- `src/server/resume.ts`: PDF / DOCX / text extraction and contact-detail redaction
- `src/server/harness/`: the LLM harness (tool loop, schema and sanity checks, retries, demo mode)
- `src/web/`: React and Tailwind front end, bundled by Bun
