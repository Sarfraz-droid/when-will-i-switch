import { type Static, Type } from "@sinclair/typebox";
import { Value } from "@sinclair/typebox/value";
import type { Profile } from "../../shared/types";
import { computeBaseline } from "./baseline";

const months = Type.Integer({ minimum: 1, maximum: 48 });
const money = Type.Number({ exclusiveMinimum: 0 });

export const VerdictSchema = Type.Object({
  monthsUntilSwitch: months,
  earliestMonths: months,
  latestMonths: months,
  packageLow: money,
  packageLikely: money,
  packageHigh: money,
  confidence: Type.Integer({ minimum: 5, maximum: 95 }),
  frogType: Type.String({ maxLength: 60, description: "A short career profile label for this person" }),
  headline: Type.String({ maxLength: 160, description: "One punchy satirical line" }),
  roast: Type.String({ maxLength: 900, description: "Affectionate roast, 2-4 sentences" }),
  reasons: Type.Array(
    Type.Object({
      label: Type.String({ maxLength: 60 }),
      direction: Type.Union([Type.Literal("sooner"), Type.Literal("later")]),
      detail: Type.String({ maxLength: 300 }),
    }),
    { minItems: 2, maxItems: 5 },
  ),
  survivalTips: Type.Array(Type.String({ maxLength: 240 }), { minItems: 2, maxItems: 4 }),
  resumeSignals: Type.Array(Type.String({ maxLength: 80 }), {
    maxItems: 6,
    description: "Skills or facts from the resume that affected the estimate. Empty if no resume.",
  }),
});

export type ModelVerdict = Static<typeof VerdictSchema>;

/** Returns a list of problems; empty means the verdict is usable. */
export function checkVerdict(value: unknown, profile: Profile): string[] {
  if (!Value.Check(VerdictSchema, value)) {
    return [...Value.Errors(VerdictSchema, value)].slice(0, 6).map((e) => `${e.path || "/"}: ${e.message}`);
  }

  const problems: string[] = [];
  const v = value;
  if (!(v.earliestMonths <= v.monthsUntilSwitch && v.monthsUntilSwitch <= v.latestMonths)) {
    problems.push("Need earliestMonths <= monthsUntilSwitch <= latestMonths.");
  }
  if (!(v.packageLow <= v.packageLikely && v.packageLikely <= v.packageHigh)) {
    problems.push("Need packageLow <= packageLikely <= packageHigh.");
  }
  const min = profile.currentPackage * 0.7;
  const max = profile.currentPackage * 3;
  if (v.packageLow < min || v.packageHigh > max) {
    problems.push(
      `Packages must be between ${min.toFixed(1)} and ${max.toFixed(1)}, in the same unit as the current package.`,
    );
  }
  const base = computeBaseline(profile);
  if (v.packageLikely === base.packageLikely && v.packageLow === base.packageLow && v.packageHigh === base.packageHigh) {
    problems.push("Do not copy the baseline packages. Estimate this person's own pay change from their role, skills and market.");
  }
  return problems;
}
