import type { Suggestions } from "../server/parseResume";
import type { Currency, SearchStatus, StreamEvent } from "../shared/types";

/** Number inputs stay strings while being typed. */
export interface FormValues {
  file: File | null;
  resumeText: string;
  name: string;
  role: string;
  location: string;
  experienceYears: string;
  monthsAtCompany: string;
  currentPackage: string;
  currency: Currency;
  lastHikePct: string;
  noticeDays: string;
  frustration: number;
  searchStatus: SearchStatus;
  rant: string;
}

export const emptyForm: FormValues = {
  file: null,
  resumeText: "",
  name: "",
  role: "",
  location: "",
  experienceYears: "",
  monthsAtCompany: "",
  currentPackage: "",
  currency: "INR_LPA",
  lastHikePct: "",
  noticeDays: "",
  frustration: 3,
  searchStatus: "window",
  rant: "",
};

/** How hot the pot is, 0 to 1, from what has been filled in so far. */
export function heatOf(v: FormValues): number {
  const mood = (v.frustration - 1) / 4;
  const search = { never: 0, window: 0.35, applying: 0.7, interviewing: 1 }[v.searchStatus];
  const tenure = Math.min(Number(v.monthsAtCompany) / 36, 1);
  const stingy = v.lastHikePct === "" ? 0 : Math.max(0, 1 - Number(v.lastHikePct) / 20);
  return Math.min(1, mood * 0.45 + search * 0.25 + tenure * 0.15 + stingy * 0.15);
}

export async function predict(values: FormValues, onEvent: (event: StreamEvent) => void, signal: AbortSignal) {
  const { file, ...rest } = values;
  const data = new FormData();
  for (const [key, value] of Object.entries(rest)) {
    if (value !== "") data.set(key, String(value));
  }
  if (file) data.set("resume", file);

  const response = await fetch("/api/predict", { method: "POST", body: data, signal });
  if (!response.ok || !response.body) {
    const problem = (await response.json().catch(() => ({}))) as { error?: string };
    throw new Error(problem.error ?? "The server didn't answer. Try again.");
  }

  const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
  let buffer = "";
  let finished = false;
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += value;
    const lines = buffer.split("\n");
    buffer = lines.pop()!;
    for (const line of lines) {
      if (!line.trim()) continue;
      let event: StreamEvent;
      try {
        event = JSON.parse(line);
        if (!["step","result","error"].includes(event.type)) throw new Error();
      } catch {
        throw new Error("The prediction service returned an unreadable response. Please retry.");
      }
      finished ||= event.type !== "step";
      onEvent(event);
    }
  }
  if (!finished) throw new Error("The connection dropped before the prophecy arrived. Try again.");
}

// A replacement resume may overwrite earlier suggestions, but keep user edits.
export function mergeSuggestions(values: FormValues, fields: Suggestions, previous: Suggestions = {}): FormValues {
  const next = { ...values };
  const keys = Object.keys({ ...previous, ...fields }) as (keyof Suggestions)[];
  const edited = (key: keyof Suggestions) => values[key] !== (previous[key] ?? emptyForm[key]);
  for (const key of keys) {
    if (edited(key)) continue;
    if ((key === "currency" || key === "currentPackage") && (edited("currency") || edited("currentPackage"))) continue;
    Object.assign(next, { [key]: fields[key] ?? emptyForm[key] });
  }
  return next;
}
