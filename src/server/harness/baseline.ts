import type { Profile } from "../../shared/types";

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

/**
 * A deliberately simple rule of thumb. The model uses it as an anchor,
 * and demo mode uses it on its own. It is not market data.
 */
export function computeBaseline(p: Profile) {
  const searchShift = { never: 8, window: 3, applying: -3, interviewing: -7 }[p.searchStatus];
  const hikeShift = p.lastHikePct < 8 ? -2 : p.lastHikePct > 20 ? 4 : 0;

  const months = clamp(
    Math.round(
      clamp(26 - p.monthsAtCompany, 3, 24) +
        searchShift +
        hikeShift -
        2 * (p.frustration - 3) +
        p.noticeDays / 30,
    ),
    // Nobody can leave sooner than their notice period plus a month to land an offer.
    Math.ceil(p.noticeDays / 30) + 1,
    36,
  );

  let hikePct = 30;
  if (p.experienceYears < 3) hikePct += 10;
  if (p.experienceYears > 10) hikePct -= 8;
  if (p.lastHikePct < 8) hikePct += 5;

  const at = (pct: number) => Number((p.currentPackage * (1 + pct / 100)).toFixed(1));

  return {
    monthsUntilSwitch: months,
    typicalHikePct: hikePct,
    packageLow: at(hikePct - 12),
    packageLikely: at(hikePct),
    packageHigh: at(hikePct + 18),
  };
}

export function monthFromNow(months: number, now = new Date()): string {
  const date = new Date(now.getFullYear(), now.getMonth() + months, 1);
  return date.toLocaleDateString("en-US", { month: "long", year: "numeric" });
}
