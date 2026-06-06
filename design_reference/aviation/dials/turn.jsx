// Turn coordinator — rate of turn + slip/skid ball

function TurnCoordinator({ rate = 0, slip = 0, size = 220 }) {
  // rate is in standard turns: -2..+2 (where 1 = 3°/sec)
  // visual: airplane silhouette banks. Bank angle = rate * 20° (caps at ~25)
  const bankDeg = clamp(rate, -2.5, 2.5) * 20;

  // slip ball: -1..+1 (lateral g)
  const ballX = 100 + clamp(slip, -1.5, 1.5) * 22;

  return (
    <div className="bezel" style={{ width: size, height: size }}>
      <div className="bezel-inner dark">
        <svg viewBox="0 0 200 200" width="100%" height="100%">
          {/* center labels */}
          <text x="100" y="46" textAnchor="middle" fontSize="9"
            fill="var(--ink-soft)" fontFamily="'JetBrains Mono', monospace"
            letterSpacing="0.18em" fontWeight={700}>
            TURN COORD
          </text>

          {/* L / R hash marks */}
          <text x="40" y="80" textAnchor="middle" fontSize="11"
            fill="var(--face)" fontFamily="'JetBrains Mono', monospace" fontWeight={700}>L</text>
          <text x="160" y="80" textAnchor="middle" fontSize="11"
            fill="var(--face)" fontFamily="'JetBrains Mono', monospace" fontWeight={700}>R</text>

          {/* standard rate marks */}
          <line x1="34" y1="98" x2="46" y2="98" stroke="var(--face)" strokeWidth="2" />
          <line x1="154" y1="98" x2="166" y2="98" stroke="var(--face)" strokeWidth="2" />

          {/* aircraft silhouette banked by bankDeg (top-down rear view) */}
          <g transform={`rotate(${bankDeg} 100 100)`}>
            {/* fuselage */}
            <circle cx="100" cy="100" r="6" fill="var(--face)" />
            {/* wings */}
            <rect x="50" y="97" width="100" height="6" fill="var(--face)"
              stroke="oklch(0 0 0 / 0.5)" strokeWidth="0.5" rx="1.5" />
            {/* tail */}
            <rect x="98" y="84" width="4" height="14" fill="var(--face)" />
          </g>

          {/* "2 MIN" label */}
          <text x="100" y="78" textAnchor="middle" fontSize="7"
            fill="var(--ink-soft)" fontFamily="'JetBrains Mono', monospace"
            letterSpacing="0.18em">2 MIN</text>

          {/* inclinometer (slip/skid) tube */}
          <g>
            <rect x="68" y="146" width="64" height="18" fill="oklch(0 0 0 / 0.4)"
              stroke="var(--ink-soft)" strokeWidth="0.5" rx="9" />
            {/* center hash */}
            <line x1="94" y1="148" x2="94" y2="162" stroke="var(--face)" strokeWidth="1" />
            <line x1="106" y1="148" x2="106" y2="162" stroke="var(--face)" strokeWidth="1" />
            {/* ball */}
            <circle cx={ballX} cy="155" r="6"
              fill="oklch(0.18 0.005 250)"
              stroke="oklch(0.30 0.005 250)" strokeWidth="0.8" />
            <circle cx={ballX - 1.5} cy="153" r="2.2" fill="oklch(0.40 0.005 250)" opacity="0.7" />
          </g>

          {/* "NO PITCH INFORMATION" classic label */}
          <text x="100" y="178" textAnchor="middle" fontSize="6"
            fill="var(--ink-soft)" fontFamily="'JetBrains Mono', monospace"
            letterSpacing="0.16em">NO PITCH INFO</text>
        </svg>
        <div className="glass" />
      </div>
    </div>
  );
}

window.TurnCoordinator = TurnCoordinator;
