import type { Suggestions } from "../../server/parseResume";
import { type FormEvent, type ReactNode, useState } from "react";
import { CURRENCIES, type Currency, type SearchStatus } from "../../shared/types";
import { mergeSuggestions, type FormValues } from "../form";

const input = "control";

const MOODS = [
  "I love it here",
  "It pays",
  "Meh",
  "One more sync...",
  "Resignation drafted",
];

// Pixel-ish faces, one per mood, so the picker has no emoji glyphs.
const MOUTHS = [
  "M7 14h10v1h-1v2H8v-2H7Z",
  "M8 15h8v1h-1v1H9v-1H8Z",
  "M8 16h8v1H8Z",
  "M8 17h2v-1h4v1h2v1H8Z",
  "M7 18h2v-2h6v2h2v-2h-1v-2H8v2H7Z",
];

function MoodFace({ level }: { level: number }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" shapeRendering="crispEdges">
      <path fill="currentColor" d="M6 2h12v2h2v2h2v12h-2v2h-2v2H6v-2H4v-2H2V6h2V4h2Z" opacity=".16" />
      <path fill="none" stroke="currentColor" strokeWidth="2" d="M6 3h12v2h2v2h1v10h-1v2h-2v2H6v-2H4v-2H3V7h1V5h2Z" />
      <path fill="currentColor" d="M8 8h2v3H8ZM14 8h2v3h-2Z" />
      {level >= 4 && <path fill="currentColor" d="M7 6h4v1H7ZM13 6h4v1h-4Z" />}
      <path fill="currentColor" d={MOUTHS[level - 1]} />
    </svg>
  );
}

const SEARCH: Record<SearchStatus, string> = {
  never: "What's a job portal?",
  window: "Just window shopping",
  applying: "Applying at 2 a.m.",
  interviewing: "Interviewing on 'sick leave'",
};

function Field({ label, children, className = "" }: { label: string; children: ReactNode; className?: string }) {
  return (
    <label className={`field ${className}`}>
      <span>{label}</span>
      {children}
    </label>
  );
}

function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="panel">
      <h2 className="panel-title">{title}</h2>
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
    <form onSubmit={submit} className="intake">
      <nav aria-label="Progress"><ol className="rail">{["Resume","Profile","Work life"].map((title,i)=>
        <li key={title}><button type="button" disabled={i>=page} onClick={()=>go(i)} aria-current={page===i?"step":undefined}><b aria-hidden="true">{i<page?"✓":i+1}</b>{title}</button></li>)}</ol></nav>
      <fieldset disabled={reading} className="stage">
      <div className="body">
      {page===0 &&
      <Panel title="Add your resume">
        <label
          data-drag={dragging}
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
          className="dropzone"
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
          <strong>
            {values.file ? values.file.name : "Tap to choose a file, or drop one here"}
          </strong>
          <small>PDF, DOCX, MD or TXT, up to 4 MB</small>
        </label>

        {values.file ? (
          <button type="button" className="link" onClick={() => set("file", null)}>
            Remove file
          </button>
        ) : (
          <Field label="Or paste your resume (optional)" className="note">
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
        <div className="grid-fields">
          <Field label="Current role" className="span-2">
            <input
              className={input}
              required
              maxLength={100}
              placeholder="Software Engineer"
              value={values.role}
              onChange={(e) => set("role", e.target.value)}
            />
          </Field>
          <Field label="Name (optional)">
            <input className={input} maxLength={60} value={values.name} onChange={(e) => set("name", e.target.value)} />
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
          <Field label="Experience (yrs)">{number("experienceYears", "4", 50, "0.1")}</Field>
          <Field label="Months here">{number("monthsAtCompany", "22", 600)}</Field>
          <Field label="Notice (days)">{number("noticeDays", "60", 180)}</Field>
          <Field label="Last hike (%)">{number("lastHikePct", "6", 300, "0.1")}</Field>
          <Field label="Current package" className="span-2">
            <div className="pair">
              {number("currentPackage", "18", 100000, "any")}
              <select
                aria-label="Package unit"
                className={input}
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
        </div>
      </Panel>}
      {page===2 && <Panel title="Work life">
        <fieldset className="picker">
          <legend>How’s work?</legend>
          <div className="moods">
            {MOODS.map((text, i) => (
              <label key={text} className="mood">
                <input
                  type="radio"
                  name="frustration"
                  className="sr-only"
                  checked={values.frustration === i + 1}
                  onChange={() => set("frustration", i + 1)}
                />
                <MoodFace level={i + 1} />
                <span>{text}</span>
              </label>
            ))}
          </div>
          <p className="mood-now" aria-hidden="true">{MOODS[values.frustration - 1]}</p>
        </fieldset>

        <fieldset className="picker">
          <legend>Job hunting?</legend>
          <div className="chips">
            {Object.entries(SEARCH).map(([key, text]) => (
              <label key={key} className="chip">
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

        <Field label="Anything your manager should never read? (optional)">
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

      {page===0 && notice && <p role="status" className="note px-4 sm:px-8">{notice}</p>}
      {error && (
        <p role="alert" className="alert">
          {error}
        </p>
      )}

      </div>
      <div className="actions">
        {page > 0 ? (
          <button type="button" className="link" onClick={() => go(page - 1)}>Back</button>
        ) : values.file || values.resumeText ? (
          <button type="button" className="link" onClick={() => {
            onChange(mergeSuggestions({...values, file:null, resumeText:""}, {}, previous?.fields));
            setPrevious(undefined);
            setNotice("");
            go(1);
          }}>Skip resume</button>
        ) : (
          <button type="button" className="link" onClick={() => void advance()}>Skip resume</button>
        )}
        <button type="submit" className="go">{reading?"Reading with AI…":page===2?"Generate card":"Next step"}</button>
      </div>
      </fieldset>
    </form>
  );
}
