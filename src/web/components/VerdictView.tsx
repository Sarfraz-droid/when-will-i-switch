import { SwitchCard } from "./SwitchCard";
import { CURRENCIES, type Verdict } from "../../shared/types";


const card = "card";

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
    <div className="stack" aria-live="polite">
      <SwitchCard verdict={v} />

      <section className={card}>
        <h2 className="card-title">Prediction details</h2>
        {v.demo && <p className="mb-3 border-2 border-ink bg-mustard p-2 font-bold">Demo estimate based on your answers. No AI analysis was used.</p>}
        <div className="facts">
          {name && <p className="font-bold">{name}</p>}
          <p><span className="tag bg-mustard">{v.frogType}</span></p>
          <p className="mt-2 text-xl font-bold text-balance">{v.headline}</p>
          <p>Estimated window from {v.earliestDate} to {v.latestDate}.</p>
          <p>{v.confidence}% confidence.</p>
        </div>
      </section>

      <section className={card}>
        <h3 className="card-sub">Your next package: {money(v.packageLikely)}</h3>
        <ul className="bars">
          {bars.map(([label, amount, color]) => (
            <li key={label}>
              <div className="bar-row">
                <span>{label}</span>
                <span>{money(amount)}</span>
              </div>
              <div className="bar" role="presentation">
                <div className={color} style={{ width: `${(amount / scale) * 100}%` }} />
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className={card}>
        <h3 className="card-sub">The roast</h3>
        <p className="text-xl">{v.roast}</p>
      </section>

      <section className={card}>
        <h3 className="card-sub">Prediction factors</h3>
        <ul className="space-y-4">
          {v.reasons.map((reason) => (
            <li key={reason.label}>
              <span className="text-lg font-bold">{reason.label}</span>
              <span
                className={`tag ml-2 ${reason.direction === "sooner" ? "bg-pot" : "bg-pond"}`}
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
                <li key={signal} className="tag bg-mustard">
                  {signal}
                </li>
              ))}
            </ul>
          </>
        )}
      </section>

      <section className={card}>
        <h3 className="card-sub">Survive until then</h3>
        <ul className="list-disc space-y-2 pl-5 text-lg">
          {v.survivalTips.map((tip) => (
            <li key={tip}>{tip}</li>
          ))}
        </ul>
      </section>

      <div>
        <button
          type="button"
          onClick={onReset}
          className="ghost w-full sm:w-auto"
        >
          Start over
        </button>
      </div>
    </div>
  );
}
