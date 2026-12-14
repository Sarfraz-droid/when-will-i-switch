export const CURRENCIES = {
  INR_LPA: { label: "₹ LPA", format: (n: number) => `₹${trim(n)} LPA` },
  USD_K: { label: "$ thousand / year", format: (n: number) => `$${trim(n)}k` },
  EUR_K: { label: "€ thousand / year", format: (n: number) => `€${trim(n)}k` },
  GBP_K: { label: "£ thousand / year", format: (n: number) => `£${trim(n)}k` },
} as const;

function trim(n: number) {
  return Number(n.toFixed(1)).toLocaleString("en-IN");
}

export type Currency = keyof typeof CURRENCIES;

export const SEARCH_STATUSES = ["never", "window", "applying", "interviewing"] as const;
export type SearchStatus = (typeof SEARCH_STATUSES)[number];

export interface Profile {
  name?: string;
  role: string;
  location?: string;
  experienceYears: number;
  monthsAtCompany: number;
  currentPackage: number;
  currency: Currency;
  lastHikePct: number;
  noticeDays: number;
  frustration: number; // 1 (bliss) to 5 (drafting the resignation)
  searchStatus: SearchStatus;
  rant?: string;
}

export interface Reason {
  label: string;
  direction: "sooner" | "later";
  detail: string;
}

export interface Verdict {
  monthsUntilSwitch: number;
  earliestMonths: number;
  latestMonths: number;
  switchDate: string; // "March 2027", computed on the server
  earliestDate: string;
  latestDate: string;
  packageLow: number;
  packageLikely: number;
  packageHigh: number;
  currentPackage: number;
  currency: Currency;
  confidence: number;
  frogType: string;
  headline: string;
  roast: string;
  reasons: Reason[];
  survivalTips: string[];
  resumeSignals: string[];
  demo: boolean;
}

export type StreamEvent =
  | { type: "step"; message: string }
  | { type: "result"; verdict: Verdict }
  | { type: "error"; message: string };
