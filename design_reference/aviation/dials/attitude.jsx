// Attitude indicator (artificial horizon) — pitch + roll.
// pitch in degrees (negative = nose down); roll in degrees (negative = left bank)

function AttitudeIndicator({ pitch = 0, roll = 0, size = 220 }) {
  // pitch translation: 1 degree ~ 1.6 px on the sphere (realistic-ish)
  const pitchPx = clamp(pitch, -90, 90) * 1.6;
  const rollDeg = clamp(roll, -90, 90);

  const pitchLines = [];
  for (let p = -80; p <= 80; p += 10) {
    if (p === 0) continue;
    const isMajor = p % 20 === 0;
    const w = isMajor ? 38 : 22;
    pitchLines.push(
      <g key={p}>
        <line x1={-w / 2} y1={-p * 1.6} x2={w / 2} y2={-p * 1.6}
          stroke="var(--face)" strokeWidth={isMajor ? 1.5 : 1} />
        {isMajor && (
          <>
            <text x={-w / 2 - 6} y={-p * 1.6 + 3} fontSize="7"
              textAnchor="end" fill="var(--face)" fontFamily="'JetBrains Mono', monospace">{Math.abs(p)}</text>
            <text x={w / 2 + 6} y={-p * 1.6 + 3} fontSize="7"
              textAnchor="start" fill="var(--face)" fontFamily="'JetBrains Mono', monospace">{Math.abs(p)}</text>
          </>
        )}
      </g>
    );
  }

  // roll markings: small ticks around the top
  const rollMarks = [];
  for (const d of [-60, -45, -30, -20, -10, 0, 10, 20, 30, 45, 60]) {
    const isMajor = [0, -30, 30, -60, 60].includes(d);
    const len = isMajor ? 8 : 5;
    const [x1, y1] = polar(100, 100, 86, d);
    const [x2, y2] = polar(100, 100, 86 - len, d);
    rollMarks.push(<line key={d} x1={x1} y1={y1} x2={x2} y2={y2}
      stroke="var(--face)" strokeWidth={isMajor ? 2 : 1} />);
  }

  return (
    <div className="bezel" style={{ width: size, height: size }}>
      <div className="bezel-inner dark">
        <svg viewBox="0 0 200 200" width="100%" height="100%">
          {/* clipping circle for the sphere */}
          <defs>
            <clipPath id="ai-clip">
              <circle cx="100" cy="100" r="80" />
            </clipPath>
          </defs>

          {/* sphere — sky/ground, rotated by roll, translated by pitch */}
          <g clipPath="url(#ai-clip)">
            <g transform={`rotate(${-rollDeg} 100 100)`}>
              <g transform={`translate(0 ${pitchPx})`}>
                {/* sky */}
                <rect x="-200" y="-300" width="600" height="400"
                  fill="var(--sky)" />
                {/* ground */}
                <rect x="-200" y="100" width="600" height="400"
                  fill="var(--ground)" />
                {/* horizon line */}
                <line x1="-200" y1="100" x2="400" y2="100"
                  stroke="var(--face)" strokeWidth="1.5" />

                {/* pitch ladder centered on horizon (y=100) */}
                <g transform="translate(100 100)">
                  {pitchLines}
                </g>
              </g>
            </g>
          </g>

          {/* fixed roll arc with marks */}
          <g>
            {rollMarks}
            {/* sky pointer triangle at top */}
            <g transform={`rotate(${-rollDeg} 100 100)`}>
              <path d="M 100 22 L 96 32 L 104 32 Z" fill="var(--needle)" />
            </g>
            {/* fixed center sky pointer */}
            <path d="M 100 18 L 95 12 L 105 12 Z" fill="var(--face)" opacity="0.0" />
          </g>

          {/* fixed aircraft symbol (front view) */}
          <g>
            <rect x="98.5" y="98.5" width="3" height="3" fill="var(--caution)" stroke="oklch(0 0 0 / 0.5)" strokeWidth="0.4" />
            {/* wings */}
            <rect x="55" y="98.5" width="30" height="3" fill="var(--caution)" stroke="oklch(0 0 0 / 0.6)" strokeWidth="0.5" />
            <rect x="115" y="98.5" width="30" height="3" fill="var(--caution)" stroke="oklch(0 0 0 / 0.6)" strokeWidth="0.5" />
            {/* downward stubs */}
            <rect x="55" y="101.5" width="3" height="6" fill="var(--caution)" stroke="oklch(0 0 0 / 0.6)" strokeWidth="0.5" />
            <rect x="142" y="101.5" width="3" height="6" fill="var(--caution)" stroke="oklch(0 0 0 / 0.6)" strokeWidth="0.5" />
          </g>

          {/* face ring */}
          <circle cx="100" cy="100" r="80" fill="none"
            stroke="oklch(0 0 0 / 0.6)" strokeWidth="2" />

          <CenterLabel cx={100} cy={170} lines={[
            { text: 'ATTITUDE', size: 8, weight: 700, color: 'var(--face)' },
          ]} />
        </svg>
        <div className="glass" />
      </div>
    </div>
  );
}

window.AttitudeIndicator = AttitudeIndicator;
