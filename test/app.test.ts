import { describe, expect, test } from "bun:test";
import { createApp } from "../src/server/app";
import { runHarness } from "../src/server/harness/agent";
import type { Complete, Message } from "../src/server/harness/openrouter";
import { redact } from "../src/server/resume";
import type { Profile, StreamEvent } from "../src/shared/types";

const profile: Profile = {
  role: "Developer",
  experienceYears: 4,
  monthsAtCompany: 22,
  currentPackage: 18,
  currency: "INR_LPA",
  lastHikePct: 6,
  noticeDays: 60,
  frustration: 4,
  searchStatus: "applying",
};

const good = {
  monthsUntilSwitch: 5,
  earliestMonths: 3,
  latestMonths: 9,
  packageLow: 22,
  packageLikely: 26,
  packageHigh: 31,
  confidence: 60,
  frogType: "Tree frog",
  headline: "Hop soon",
  roast: "Pizza is not a raise.",
  reasons: [
    { label: "Hike", direction: "sooner", detail: "Low" },
    { label: "Tenure", direction: "sooner", detail: "Long" },
  ],
  survivalTips: ["Save money", "Prepare"],
  resumeSignals: [],
};

const call = (name: string, args: object): Message => ({
  role: "assistant",
  content: null,
  tool_calls: [{ id: crypto.randomUUID(), type: "function", function: { name, arguments: JSON.stringify(args) } }],
});

const scripted = (...replies: Message[]): Complete & { seen: Message[] } => {
  const seen: Message[] = [];
  const complete = async (messages: Message[]) => {
    seen.splice(0, seen.length, ...messages);
    return replies.shift() ?? { role: "assistant" as const, content: "hmm" };
  };
  return Object.assign(complete, { seen });
};

const form = (overrides: Record<string, string | Blob> = {}) => {
  const data = new FormData();
  for (const [key, value] of Object.entries({ ...profile, ...overrides })) {
    data.set(key, typeof value === "object" ? (value as Blob) : String(value));
  }
  return new Request("http://localhost/api/predict", { method: "POST", body: data });
};

const events = async (response: Response) =>
  (await response.text()).trim().split("\n").map((line) => JSON.parse(line) as StreamEvent);

describe("harness", () => {
  test("rejects an impossible verdict and accepts the correction", async () => {
    const complete = scripted(
      call("get_baseline", {}),
      call("submit_verdict", { ...good, packageHigh: 900 }),
      call("submit_verdict", good),
    );
    const verdict = await runHarness(profile, "", { complete, now: new Date(2026, 11, 12) });
    expect(verdict.switchDate).toBe("May 2027");
    expect(verdict.packageHigh).toBe(31);
    expect(complete.seen.some((m) => m.content?.startsWith("Rejected"))).toBe(true);
  });

  test("gives up if the model never submits", async () => {
    await expect(runHarness(profile, "", { complete: scripted() })).rejects.toThrow("nonsense");
  });
});

describe("api", () => {
  test("streams a verdict for an uploaded resume, with contacts redacted", async () => {
    const complete = scripted(call("submit_verdict", good));
    const resume = new File(["React dev. me@example.com +91 98765 43210. 2019 - 2023"], "cv.txt");
    const out = await events(await createApp({ complete }).handle(form({ resume })));
    expect(out.at(-1)?.type).toBe("result");
    const sent = complete.seen.map((m) => m.content).join();
    expect(sent).toContain("[email]");
    expect(sent).toContain("[phone]");
    expect(sent).toContain("2019 - 2023");
    expect(sent).not.toContain("98765");
  });

  test("demo mode answers without a key and says so", async () => {
    const out = await events(await createApp({}).handle(form()));
    const last = out.at(-1)!;
    expect(last.type === "result" && last.verdict.demo).toBe(true);
  });

  test("explains bad input and bad files", async () => {
    const app = createApp({});
    const invalid = await app.handle(form({ currentPackage: "-1" }));
    expect(invalid.status).toBe(422);
    expect(((await invalid.json()) as { error: string }).error).toContain("greater than 0");

    const missing = await app.handle(form({ role: "" }));
    expect(((await missing.json()) as { error: string }).error).toContain("role");

    const wrong = await app.handle(form({ resume: new File(["x"], "cv.exe") }));
    expect(wrong.status).toBe(400);
  });
});

test("redact leaves ordinary text alone", () => {
  expect(redact("Built 3 services in 2021")).toBe("Built 3 services in 2021");
  expect(redact("Call (555) 123-4567 or 9876543210")).toBe("Call [phone] or [phone]");
});
