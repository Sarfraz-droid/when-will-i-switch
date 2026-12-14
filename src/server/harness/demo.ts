import type { Profile, Verdict } from "../../shared/types";
import { buildVerdict } from "./agent";
import { computeBaseline } from "./baseline";

/** Used when no OpenRouter key is set. Rules of thumb plus canned jokes; the resume is not read by an AI. */
export function demoVerdict(profile: Profile): Verdict {
  const base = computeBaseline(profile);
  const months = base.monthsUntilSwitch;

  return buildVerdict(
    {
      monthsUntilSwitch: months,
      earliestMonths: Math.max(1, months - 3),
      latestMonths: months + 5,
      packageLow: base.packageLow,
      packageLikely: base.packageLikely,
      packageHigh: base.packageHigh,
      confidence: 40,
      frogType: "Simulated profile",
      headline: "Your manager is about to discover the phrase 'counter offer'.",
      roast:
        "You have survived town halls, a 'fun Friday' that was on a Tuesday, and at least one pizza party in lieu of a raise. The water is warm and you keep calling it a culture.",
      reasons: [
        {
          label: "Time served",
          direction: profile.monthsAtCompany > 18 ? "sooner" : "later",
          detail: `${profile.monthsAtCompany} months in the same pot.`,
        },
        {
          label: "Last hike",
          direction: profile.lastHikePct < 12 ? "sooner" : "later",
          detail: `${profile.lastHikePct}% last time. Inflation sends its regards.`,
        },
      ],
      survivalTips: [
        "Update your resume while you still remember what you did.",
        "Never announce your search in the team chat. Yes, someone has.",
      ],
      resumeSignals: [],
    },
    profile,
    true,
  );
}
