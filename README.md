# Hop o'Clock 🐸

A satirical site that guesses when you will switch jobs and what package you will get.

## Run

    bun install
    cp .env.example .env   # add your OpenRouter key
    bun dev                # http://localhost:3000

Without `OPENROUTER_API_KEY` it runs in demo mode (rules of thumb, no AI).

`bun start` runs it in production mode, `bun test` and `bun run typecheck` check it.
Set `HOST=0.0.0.0` to accept connections from other machines.

## Layout

- `src/server/app.ts`: Elysia API, `POST /api/predict` streams newline-delimited JSON
- `src/server/resume.ts`: PDF / DOCX / text extraction and contact-detail redaction
- `src/server/harness/`: the LLM harness (tool loop, schema and sanity checks, retries, demo mode)
- `src/web/`: React and Tailwind front end, bundled by Bun
