import { useEffect, useRef, useState } from "react";
import type { Verdict } from "../shared/types";
import { Arcade } from "./Arcade";
import { IntakeForm } from "./components/IntakeForm";
import { VerdictView } from "./components/VerdictView";
import { emptyForm, predict } from "./form";

export function App() {
  const [values, setValues] = useState(emptyForm);
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const [step, setStep] = useState("");
  const [error, setError] = useState("");
  const request = useRef<AbortController | null>(null);
  const main = useRef<HTMLElement>(null);
  const cooking = step !== "";

  useEffect(() => () => request.current?.abort(), []);

  // Bring the loading screen or result into view after the long form.
  useEffect(() => {
    if (cooking || verdict) main.current?.scrollIntoView({ block: "start" });
  }, [cooking, verdict]);

  const submit = async () => {
    const controller = new AbortController();
    request.current = controller;
    setError("");
    setStep("Initializing forecast");
    try {
      await predict(
        values,
        (event) => {
          if (event.type === "step") setStep(event.message);
          else if (event.type === "result") setVerdict(event.verdict);
          else setError(event.message);
        },
        controller.signal,
      );
    } catch (problem) {
      if (!controller.signal.aborted) setError(problem instanceof Error ? problem.message : "Something went wrong.");
    }
    setStep("");
  };

  const [page, setPage] = useState(0);
  return (
    <div className="shell">
      <div>
        <Arcade/>
        <main ref={main} className="min-w-0 scroll-mt-4">
          {verdict ? (
            <VerdictView
              verdict={verdict}
              name={values.name.trim()}
              onReset={() => {
                setVerdict(null);
                setValues(emptyForm); setPage(0);
              }}
            />
          ) : cooking ? (
            <section className="rounded-3xl border-4 border-ink bg-white p-8 text-center shadow-toon">
              <progress aria-label="Analyzing profile" />
              <p role="status" className="mt-4 font-display text-3xl text-balance">
                {step}...
              </p>
              <p className="mt-3 text-lg">This takes a few seconds.</p>
              <button
                type="button"
                className="mt-6 cursor-pointer font-bold underline"
                onClick={() => request.current?.abort()}
              >
                Cancel
              </button>
            </section>
          ) : (
            <IntakeForm page={page} go={(next)=>{setPage(next);setError("");window.scrollTo(0,0)}} values={values} onChange={setValues} onSubmit={submit} error={error} />
          )}

          <footer className="mt-6">
            Satire, not career advice. Your resume is not saved. Emails, links and phone numbers are removed, and the rest
            is sent to an AI model through OpenRouter to make the guess.
          </footer>
        </main>
      </div>
    </div>
  );
}
