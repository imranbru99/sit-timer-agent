export function RoundClock({
  planned,
  sat,
  label,
}: {
  planned: number;
  sat: number;
  label?: string;
}) {
  const cx = 110;
  const cy = 110;
  const outer = 86;
  const inner = 70;
  const outerCirc = 2 * Math.PI * outer;
  const innerCirc = 2 * Math.PI * inner;
  const plannedSweep = Math.max(0, Math.min(60, planned)) / 60;
  const satSweep = Math.max(0, Math.min(60, sat)) / 60;
  const hand = ((sat % 60) / 60) * 360;
  const ticks = Array.from({ length: 12 }, (_, index) => index);

  return (
    <figure className="clock-card">
      <svg viewBox="0 0 220 220" role="img" aria-label={label || `Round clock. ${sat} minutes sat of ${planned} planned.`}>
        <circle cx={cx} cy={cy} r="102" className="clock-rim" />
        <circle cx={cx} cy={cy} r="92" className="clock-face" />
        <circle cx={cx} cy={cy} r={outer} fill="none" className="clock-track" strokeWidth="9" />
        <circle
          cx={cx}
          cy={cy}
          r={outer}
          fill="none"
          className="clock-planned"
          strokeWidth="9"
          strokeDasharray={`${outerCirc * plannedSweep} ${outerCirc}`}
          strokeLinecap="butt"
          transform={`rotate(-90 ${cx} ${cy})`}
        />
        <circle cx={cx} cy={cy} r={inner} fill="none" className="clock-track-inner" strokeWidth="5" />
        <circle
          cx={cx}
          cy={cy}
          r={inner}
          fill="none"
          className="clock-sat"
          strokeWidth="5"
          strokeDasharray={`${innerCirc * satSweep} ${innerCirc}`}
          strokeLinecap="butt"
          transform={`rotate(-90 ${cx} ${cy})`}
        />
        {ticks.map((index) => {
          const angle = (index / 12) * Math.PI * 2 - Math.PI / 2;
          const start = index % 3 === 0 ? 62 : 74;
          const end = 84;
          return (
            <line
              key={index}
              x1={cx + Math.cos(angle) * start}
              y1={cy + Math.sin(angle) * start}
              x2={cx + Math.cos(angle) * end}
              y2={cy + Math.sin(angle) * end}
              className={index % 3 === 0 ? "clock-tick clock-tick-strong" : "clock-tick"}
            />
          );
        })}
        <g transform={`rotate(${hand} ${cx} ${cy})`}>
          <line x1={cx} y1={cy + 14} x2={cx} y2={cy - 58} className="clock-hand" />
        </g>
        <circle cx={cx} cy={cy} r="5" className="clock-cap" />
        <text x={cx} y="34" textAnchor="middle" className="clock-num">
          12
        </text>
        <text x="188" y="115" textAnchor="middle" className="clock-num">
          3
        </text>
        <text x={cx} y="198" textAnchor="middle" className="clock-num">
          6
        </text>
        <text x="32" y="115" textAnchor="middle" className="clock-num">
          9
        </text>
      </svg>
      <figcaption>
        <strong className="num">{sat}</strong> sat of <strong className="num">{planned}</strong> planned
      </figcaption>
      {planned > 60 || sat > 60 ? (
        <p className="muted">The face holds one hour. The counts beside it stay exact.</p>
      ) : (
        <p className="muted">Outer ring is planned minutes. Inner ring and hand are minutes sat.</p>
      )}
    </figure>
  );
}
