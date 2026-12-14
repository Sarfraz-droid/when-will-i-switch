const INK = "#221c5c";

/** Blends the pot water from calm blue to angry red. */
function waterColor(heat: number) {
  const mix = (a: number, b: number) => Math.round(a + (b - a) * heat);
  return `rgb(${mix(96, 255)}, ${mix(190, 93)}, ${mix(255, 82)})`;
}

function Face({ x, y, mood }: { x: number; y: number; mood: "chill" | "worried" | "panic" | "free" }) {
  const mouth = {
    chill: "M-26 22 Q0 40 26 22",
    worried: "M-24 30 Q-8 22 0 30 Q10 38 24 28",
    panic: "M-18 26 Q0 16 18 26 Q14 46 0 46 Q-14 46 -18 26Z",
    free: "M-28 18 Q0 58 28 18Z",
  }[mood];

  return (
    <g transform={`translate(${x} ${y})`} stroke={INK} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
      <ellipse cx="0" cy="18" rx="72" ry="52" fill="#5fd35f" />
      {[-36, 36].map((eye) => (
        <g key={eye}>
          <circle cx={eye} cy="-28" r="26" fill="#5fd35f" />
          <circle cx={eye} cy="-28" r="17" fill="#fff" />
          {mood === "free" ? (
            <path d={`M${eye - 9} -26 Q${eye} -38 ${eye + 9} -26`} fill="none" />
          ) : (
            <circle cx={eye} cy="-27" r={mood === "panic" ? 4 : 8} fill={INK} />
          )}
        </g>
      ))}
      <path d={mouth} fill={mood === "panic" || mood === "free" ? "#ff5d52" : "none"} />
      <ellipse cx="-50" cy="18" rx="10" ry="6" fill="#ff9d94" stroke="none" />
      <ellipse cx="50" cy="18" rx="10" ry="6" fill="#ff9d94" stroke="none" />
    </g>
  );
}

export function BoilingFrog({ heat }: { heat: number }) {
  const mood = heat > 0.7 ? "panic" : heat > 0.4 ? "worried" : "chill";
  const bubbles = Math.round(heat * 7);

  return (
    <svg viewBox="0 0 360 340" className="w-full" role="img" aria-label={`A frog in a pot, ${mood}`}>
      <g className="motion-safe:animate-wobble">
        <Face x={180} y={102} mood={mood} />
      </g>

      <g stroke={INK} strokeWidth="5" strokeLinejoin="round">
        {/* water */}
        <path
          d="M52 148 Q84 134 116 148 T180 148 T244 148 T308 148 V180 H52Z"
          fill={waterColor(heat)}
          className="transition-[fill] duration-500"
        />
        {Array.from({ length: bubbles }, (_, i) => (
          <circle
            key={i}
            cx={70 + ((i * 97) % 220)}
            cy="156"
            r={6 + (i % 3) * 3}
            fill="#fff"
            strokeWidth="3"
            className="motion-safe:animate-bubble"
            style={{ animationDelay: `${i * 0.23}s` }}
          />
        ))}
        {/* pot */}
        <path d="M50 172 H310 L294 268 Q290 288 268 288 H92 Q70 288 66 268Z" fill="#8d87c9" />
        <rect x="36" y="166" width="288" height="22" rx="11" fill="#b7b2e6" />
        <path d="M50 204 H24 Q14 204 14 216 Q14 228 26 228 H54" fill="none" />
        <path d="M310 204 H336 Q346 204 346 216 Q346 228 334 228 H306" fill="none" />
        <path d="M92 208 L98 252" stroke="#fff" strokeWidth="9" strokeLinecap="round" />
      </g>

      {/* flames grow with the heat */}
      <g transform={`translate(0 ${332}) scale(1 ${0.35 + heat * 0.65}) translate(0 -332)`}>
        {[100, 140, 180, 220, 260].map((x, i) => (
          <path
            key={x}
            d={`M${x - 18} 332 Q${x - 22} 312 ${x} 290 Q${x + 4} 308 ${x + 18} 312 Q${x + 22} 326 ${x + 14} 332Z`}
            fill={i % 2 ? "#ffd23f" : "#ff8a3d"}
            stroke={INK}
            strokeWidth="4"
            strokeLinejoin="round"
            className="origin-bottom [transform-box:fill-box] motion-safe:animate-flame"
            style={{ animationDelay: `${i * 0.11}s` }}
          />
        ))}
      </g>
    </svg>
  );
}

export function HoppedFrog() {
  return (
    <svg viewBox="0 0 360 260" className="w-full" role="img" aria-label="A happy frog leaving with a briefcase">
      <g className="motion-safe:animate-hop">
        <Face x={180} y={110} mood="free" />
        <g stroke={INK} strokeWidth="5" strokeLinejoin="round">
          <path d="M252 170 v-12 q0 -8 8 -8 h22 q8 0 8 8 v12" fill="none" />
          <rect x="232" y="170" width="78" height="54" rx="8" fill="#c9833f" />
          <rect x="262" y="188" width="18" height="14" rx="3" fill="#ffd23f" />
          <ellipse cx="130" cy="184" rx="36" ry="16" fill="#5fd35f" />
          <ellipse cx="226" cy="180" rx="24" ry="14" fill="#5fd35f" />
        </g>
      </g>
      <g stroke={INK} strokeWidth="4">
        {[
          [40, 40, "#ff5d52"],
          [80, 130, "#ffd23f"],
          [310, 50, "#5fd35f"],
          [320, 120, "#ff5d52"],
          [60, 210, "#fff"],
          [180, 18, "#ffd23f"],
        ].map(([x, y, fill], i) => (
          <rect key={i} x={x} y={y} width="14" height="14" rx="3" fill={String(fill)} transform={`rotate(${i * 31} ${x} ${y})`} />
        ))}
      </g>
    </svg>
  );
}
