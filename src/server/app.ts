import { parseResume } from "./parseResume";
import { Elysia, t } from "elysia";
import { SEARCH_STATUSES, type Profile, type StreamEvent } from "../shared/types";
import { UserError } from "./errors";
import { runHarness } from "./harness/agent";
import { demoVerdict } from "./harness/demo";
import type { Complete } from "./harness/openrouter";
import { readResume, redact } from "./resume";

const body = t.Object({
  resume: t.Optional(t.File({ maxSize: "4m" })),
  resumeText: t.Optional(t.String({ maxLength: 30_000 })),
  name: t.Optional(t.String({ maxLength: 60 })),
  role: t.String({ minLength: 1, maxLength: 100 }),
  location: t.Optional(t.String({ maxLength: 80 })),
  experienceYears: t.Numeric({ minimum: 0, maximum: 50 }),
  monthsAtCompany: t.Numeric({ minimum: 0, maximum: 600 }),
  currentPackage: t.Numeric({ exclusiveMinimum: 0, maximum: 100_000 }),
  currency: t.Union([t.Literal("INR_LPA"), t.Literal("USD_K"), t.Literal("EUR_K"), t.Literal("GBP_K")]),
  lastHikePct: t.Numeric({ minimum: 0, maximum: 300 }),
  noticeDays: t.Numeric({ minimum: 0, maximum: 180 }),
  frustration: t.Numeric({ minimum: 1, maximum: 5 }),
  searchStatus: t.Union(SEARCH_STATUSES.map((s) => t.Literal(s))),
  rant: t.Optional(t.String({ maxLength: 800 })),
});

/** Pass `complete: undefined` to run in demo mode. */
export function createApp({ complete }: { complete?: Complete }) {
  return new Elysia({ prefix: "/api" })
    .onError(({ code, error, status }) => {
      if (code === "VALIDATION") {
        // Number fields come through with an empty path, so fall back to the rule that failed.
        const issue = error.all[0];
        const field = issue && "path" in issue ? String(issue.path).slice(1) : "";
        const rule = issue?.summary ?? "something is missing or out of range";
        return status(422, {
          error: field ? `Check ${field}: it's missing or out of range.` : `One of your numbers is off: ${rule}.`,
        });
      }
      if (code === "NOT_FOUND") return status(404, { error: "Page unavailable." });
      console.error(error);
      return status(500, { error: "Something broke on our side. Try again." });
    })
    .get("/health", () => ({ ok: true, demo: !complete }))
    .post("/resume", async ({ body, status, request }) => {
      if (!complete) return status(503, {error:"AI resume extraction is unavailable. Skip the resume to enter your profile manually."});
      try {
        const text = body.resume ? await readResume(body.resume) : body.resumeText ?? "";
        return await parseResume(text, complete, request.signal);
      } catch (error) {
        if (error instanceof UserError) return status(400, { error: error.message });
        throw error;
      }
    }, { body: t.Pick(body, ["resume", "resumeText"]) })
    .post(
      "/predict",
      async ({ body, request, status }) => {
        const { resume: file, resumeText, ...fields } = body;
        const profile: Profile = { ...fields, rant: fields.rant && redact(fields.rant) };

        let resume: string;
        try {
          resume = redact(file ? await readResume(file) : (resumeText ?? "")).trim();
        } catch (error) {
          if (error instanceof UserError) return status(400, { error: error.message });
          throw error;
        }

        const encoder = new TextEncoder();
        const abort = new AbortController();
        request.signal.addEventListener("abort", () => abort.abort());

        // Newline-delimited JSON so the page can show what the harness is doing.
        const stream = new ReadableStream({
          async start(controller) {
            const send = (event: StreamEvent) => {
              if (!abort.signal.aborted) controller.enqueue(encoder.encode(`${JSON.stringify(event)}\n`));
            };
            try {
              const verdict = complete
                ? await runHarness(profile, resume, {
                    complete,
                    signal: abort.signal,
                    onStep: (message) => send({ type: "step", message }),
                  })
                : demoVerdict(profile);
              send({ type: "result", verdict });
            } catch (error) {
              if (!(error instanceof UserError)) console.error(error);
              send({
                type: "error",
                message: error instanceof UserError ? error.message : "The oracle fell over. Try again.",
              });
            }
            if (!abort.signal.aborted) controller.close();
          },
          cancel() {
            abort.abort();
          },
        });

        return new Response(stream, { headers: { "Content-Type": "application/x-ndjson" } });
      },
      { body },
    );
}
