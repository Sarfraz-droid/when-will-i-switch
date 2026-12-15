import type { Suggestions } from "../../server/parseResume";
import { type FormEvent, type ReactNode, useState } from "react";
import { CURRENCIES, type Currency, type SearchStatus } from "../../shared/types";
import { mergeSuggestions, type FormValues } from "../form";

const input =
  "w-full min-w-0 rounded-xl border-3 border-ink bg-white px-3 py-2 text-lg placeholder:text-ink/40 focus:outline-4 focus:outline-offset-2 focus:outline-pot";

const MOODS = [
  ["😇", "I love it here"],
  ["🙂", "It pays"],
  ["😐", "Meh"],
  ["😤", "One more sync..."],
  ["🤬", "Resignation drafted"],
];

const SEARCH: Record<SearchStatus, string> = {
  never: "What's a job portal?",
  window: "Just window shopping",
  applying: "Applying at 2 a.m.",
  interviewing: "Interviewing on 'sick leave'",
};

function Field({ label, children, className = "" }: { label: string; children: ReactNode; className?: string }) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1 block font-bold">{label}</span>
      {children}
    </label>
  );
}

function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-3xl border-4 border-ink bg-white p-5 shadow-toon sm:p-7">
      <h2 className="mb-4 font-display text-3xl">{title}</h2>
      {children}
    </section>
  );
}

interface Props {
  page: number;
  go: (next:number)=>void;
  values: FormValues;
  onChange: (values: FormValues) => void;
  onSubmit: () => void;
  error: string;
}

export function IntakeForm({ page, go, values, onChange, onSubmit, error }: Props) {
  const [dragging, setDragging] = useState(false);
  const set = <K extends keyof FormValues>(key: K, value: FormValues[K]) => onChange({ ...values, [key]: value });

  // Plain render helper (not a component), so inputs keep focus while typing.
  const number = (key: keyof FormValues, placeholder: string, max: number, step = "1") => (
    <input
      className={input}
      type="number"
      inputMode="decimal"
      required
      min={key === "currentPackage" ? "0.1" : "0"}
      max={max}
      step={step}
      placeholder={placeholder}
      value={String(values[key])}
      onChange={(e) => set(key, e.target.value)}
    />
  );

  const [reading, setReading] = useState(false);
  const [notice, setNotice] = useState("");
  const [previous, setPrevious] = useState<{source: File | string; fields: Suggestions}>();

  const advance = async () => {
    if (values.file && values.file.size > 4 * 1024 * 1024) {
      setNotice("Choose a resume up to 4 MB or paste the text instead.");
      return;
    }
    const source = values.file ?? values.resumeText.trim();
    if (source === previous?.source) { setNotice(source ? "Review your profile details." : ""); return go(1); }
    setReading(true);
    setNotice("");
    try {
      let fields: Suggestions = {};
      if (source) {
        const data = new FormData();
        if (values.file) data.append("resume", values.file);
        else data.append("resumeText", values.resumeText);
        const response = await fetch("/api/resume", {method:"POST", body:data});
        const payload = await response.json().catch(() => null);
        if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
          throw new Error("Resume service unavailable (HTTP " + response.status + "). Retry or skip the resume.");
        }
        if (!response.ok) throw new Error(payload.error || "Could not read resume.");
        fields = payload;
        setNotice(Object.keys(fields).length
          ? "Review the details estimated from your resume and fill any gaps."
          : "No profile details detected. Enter them below.");
      }
      onChange(mergeSuggestions(values, fields, previous?.fields));
      setPrevious({source,fields});
      go(1);
    } catch (err) {
      setNotice(err instanceof Error ? err.message : "Could not read resume.");
    } finally {
      setReading(false);
    }
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (reading) return;
    if (page === 0) void advance();
    else if (page === 1) go(2);
    else onSubmit();
  };

  return (
    <form onSubmit={submit} >
      <nav aria-label="Progress">{["Resume","Profile","Work life"].map((title,i)=>
        <button key={title} type="button" disabled={i>=page} onClick={()=>go(i)} aria-current={page===i?"step":undefined}><b>{i<page?"✓":i+1}</b>{title}</button>)}</nav>
      <fieldset disabled={reading} className="min-w-0">
      {page===0 &&
      <Panel title="Add your resume">
        <label
          onDragOver={(e) => {
            e.preventDefault();
            if (reading) return;
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            if (reading) return;
            setDragging(false);
            const file = e.dataTransfer.files[0];
            if (file) set("file", file);
          }}
          className={`block cursor-pointer rounded-2xl border-4 border-dashed border-ink px-4 py-7 text-center has-focus-visible:outline-4 has-focus-visible:outline-pot ${dragging ? "bg-mustard" : "bg-pond/40 hover:bg-pond/70"}`}
        >
          <input
            type="file"
            accept=".pdf,.docx,.txt,.md"
            className="sr-only"
            onChange={(e) => set("file", e.target.files?.[0] ?? null)}
          />
          <svg className="mx-auto mb-3" width="44" viewBox="0 0 22 20" aria-hidden shapeRendering="crispEdges">
            <path fill="#85baff" stroke="currentColor" strokeWidth="2" d="M1 5V2h8v2h10v14H1Z"/>
            <path fill="#72f3c9" stroke="currentColor" strokeWidth="2" d="M1 7h20v11H1Z"/>
            <path fill="currentColor" d="M10 16v-4H7v-1h2v-1h1V9h2v1h1v1h2v1h-3v4Z"/>
          </svg>
          <span className="block text-xl font-bold break-all">
            {values.file ? `📎 ${values.file.name}` : "Drop a file here or click to browse"}
          </span>
          <span className="block">PDF, DOCX, MD or TXT, up to 4 MB</span>
        </label>

        {values.file ? (
          <button type="button" className="mt-3 cursor-pointer font-bold underline" onClick={() => set("file", null)}>
            Remove file
          </button>
        ) : (
          <Field label="Or paste your resume (optional)" className="mt-4">
            <textarea
              className={input}
              rows={2}
              maxLength={30000}
              placeholder="Paste resume text here..."
              value={values.resumeText}
              onChange={(e) => set("resumeText", e.target.value)}
            />
          </Field>
        )}
      </Panel>}
      {page===1 && <Panel title="Your job profile">
        {notice && <p role="status" className="mb-4">{notice}</p>}
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Name (optional)">
            <input className={input} maxLength={60} value={values.name} onChange={(e) => set("name", e.target.value)} />
          </Field>
          <Field label="Current role">
            <input
              className={input}
              required
              maxLength={100}
              placeholder="Software Engineer"
              value={values.role}
              onChange={(e) => set("role", e.target.value)}
            />
          </Field>
          <Field label="City (optional)">
            <input
              className={input}
              maxLength={80}
              placeholder="Bengaluru"
              value={values.location}
              onChange={(e) => set("location", e.target.value)}
            />
          </Field>
          <Field label="Total experience (years)">{number("experienceYears", "4", 50, "0.1")}</Field>
          <Field label="Months at this company">{number("monthsAtCompany", "22", 600)}</Field>
          <Field label="Notice period (days)">{number("noticeDays", "60", 180)}</Field>
          <Field label="Current package">
            <div className="flex gap-2">
              {number("currentPackage", "18", 100000, "any")}
              <select
                aria-label="Package unit"
                className={`${input} w-36! shrink-0`}
                value={values.currency}
                onChange={(e) => set("currency", e.target.value as Currency)}
              >
                {Object.entries(CURRENCIES).map(([key, { label }]) => (
                  <option key={key} value={key}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
          </Field>
          <Field label="Last hike (%)">{number("lastHikePct", "6", 300, "0.1")}</Field>
        </div>
      </Panel>}
      {page===2 && <Panel title="Work life">
        <fieldset>
          <legend className="mb-2 font-bold">How's work?</legend>
          <div className="grid grid-cols-5 gap-2">
            {MOODS.map(([emoji, text], i) => (
              <label
                key={text}
                className="cursor-pointer rounded-2xl border-3 border-ink p-2 text-center has-checked:bg-mustard has-checked:shadow-toon-sm has-focus-visible:outline-4 has-focus-visible:outline-pot"
              >
                <input
                  type="radio"
                  name="frustration"
                  className="sr-only"
                  checked={values.frustration === i + 1}
                  onChange={() => set("frustration", i + 1)}
                />
                <span className="block text-3xl sm:text-4xl" aria-hidden>
                  {emoji}
                </span>
                <span className="block text-xs leading-tight max-sm:sr-only">{text}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className="mt-5">
          <legend className="mb-2 font-bold">Job hunting?</legend>
          <div className="flex flex-wrap gap-3">
            {Object.entries(SEARCH).map(([key, text]) => (
              <label
                key={key}
                className="cursor-pointer rounded-full border-3 border-ink px-4 py-2 has-checked:bg-frog has-checked:font-bold has-checked:shadow-toon-sm has-focus-visible:outline-4 has-focus-visible:outline-pot"
              >
                <input
                  type="radio"
                  name="searchStatus"
                  className="sr-only"
                  checked={values.searchStatus === key}
                  onChange={() => set("searchStatus", key as SearchStatus)}
                />
                {text}
              </label>
            ))}
          </div>
        </fieldset>

        <Field label="Anything your manager should never read? (optional)" className="mt-5">
          <textarea
            className={input}
            rows={2}
            maxLength={800}
            placeholder="They scheduled a sync to plan the sync."
            value={values.rant}
            onChange={(e) => set("rant", e.target.value)}
          />
        </Field>
      </Panel>}

      {page===0 && notice && <p role="status" className="px-6">{notice}</p>}
      {error && (
        <p role="alert" className="rounded-2xl border-4 border-ink bg-pot px-4 py-3 text-lg font-bold">
          {error}
        </p>
      )}

      <div className="actions">
        {page > 0 ? (
          <button type="button" onClick={() => go(page - 1)}>← Back</button>
        ) : values.file || values.resumeText ? (
          <button type="button" onClick={() => {
            onChange(mergeSuggestions({...values, file:null, resumeText:""}, {}, previous?.fields));
            setPrevious(undefined);
            setNotice("");
            go(1);
          }}>Skip resume</button>
        ) : (
          <button type="button" onClick={() => void advance()}>Skip resume</button>
        )}
        <button type="submit">{reading?"Reading with AI…":page===2?"Generate card":"Next step"} ▶</button>
      </div>
      </fieldset>
    </form>
  );
}
