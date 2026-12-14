import { SwitchCard } from "./SwitchCard";
import { CURRENCIES, type Verdict } from "../../shared/types";


const card = "rounded-3xl border-4 border-ink bg-white p-5 shadow-toon sm:p-7";

export function VerdictView({ verdict: v, name, onReset }: { verdict: Verdict; name: string; onReset: () => void }) {

  const money = CURRENCIES[v.currency].format;
  const scale = Math.max(v.packageHigh, v.currentPackage);
  const bars = [
    ["Today", v.currentPackage, "bg-pond"],
    ["If they lowball", v.packageLow, "bg-mustard"],
    ["Most likely", v.packageLikely, "bg-frog"],
    ["If you negotiate", v.packageHigh, "bg-pot"],
  ] as const;

  return (
    <div className="space-y-7" aria-live="polite">
      <SwitchCard verdict={v} />

      <section className={card}>
        <h2 className="font-display">Prediction details</h2>
        {v.demo && <p className="my-3 bg-mustard p-2 font-bold">Demo estimate based on your answers. No AI analysis was used.</p>}
        <p className="mt-3 font-bold">{name ? name + " · " : ""}{v.frogType}</p>
        <p className="my-3 text-lg">{v.headline}</p>
        <p>Estimated window from {v.earliestDate} to {v.latestDate} · {v.confidence}% confidence</p>
      </section>

      <section className={card}>
        <h3 className="mb-4 font-display text-3xl">Your next package: {money(v.packageLikely)}</h3>
        <ul className="space-y-3">
          {bars.map(([label, amount, color]) => (
            <li key={label}>
              <div className="flex justify-between gap-3 font-bold">
                <span>{label}</span>
                <span>{money(amount)}</span>
              </div>
              <div className="h-6 overflow-hidden rounded-full border-3 border-ink">
                <div className={`h-full border-r-3 border-ink ${color}`} style={{ width: `${(amount / scale) * 100}%` }} />
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className={card}>
        <h3 className="mb-2 font-display text-3xl">The roast</h3>
        <p className="text-xl">{v.roast}</p>
      </section>

      <section className={card}>
        <h3 className="mb-4 font-display text-3xl">Prediction factors</h3>
        <ul className="space-y-4">
          {v.reasons.map((reason) => (
            <li key={reason.label}>
              <span className="text-lg font-bold">{reason.label}</span>
              <span
                className={`ml-2 inline-block rounded-full border-2 border-ink px-2 text-sm font-bold ${reason.direction === "sooner" ? "bg-pot" : "bg-pond"}`}
              >
                switch {reason.direction}
              </span>
              <p>{reason.detail}</p>
            </li>
          ))}
        </ul>
        {v.resumeSignals.length > 0 && (
          <>
            <h4 className="mt-5 mb-2 font-bold">Spotted in your resume</h4>
            <ul className="flex flex-wrap gap-2">
              {v.resumeSignals.map((signal) => (
                <li key={signal} className="rounded-full border-2 border-ink bg-mustard px-3">
                  {signal}
                </li>
              ))}
            </ul>
          </>
        )}
      </section>

      <section className={card}>
        <h3 className="mb-3 font-display text-3xl">Survive until then</h3>
        <ul className="list-disc space-y-2 pl-5 text-lg">
          {v.survivalTips.map((tip) => (
            <li key={tip}>{tip}</li>
          ))}
        </ul>
      </section>

      <div className="flex flex-wrap gap-4">
        <button
          type="button"
          onClick={onReset}
          className="cursor-pointer rounded-full border-4 border-ink bg-white px-6 py-3 font-display text-2xl shadow-toon-sm active:translate-0.5 active:shadow-none"
        >
          Start over
        </button>
      </div>
    </div>
  );
}
