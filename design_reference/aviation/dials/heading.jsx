// Heading indicator (compass) — heading in degrees (0..360, 0 = N)

function HeadingIndicator({ heading = 0, size = 220 }) {
  // The compass card rotates so the current heading sits at the top.
  const cardRot = -heading;

  // Cardinal letters at 0, 90, 180, 270; numbers (3,6,12,15,21,24,30,33) at 30° intervals
  const labels = [
    { deg: 0, text: 'N', major: true },
    { deg: 30, text: '3' },
    { deg: 60, text: '6' },
    { deg: 90, text: 'E', major: true },
    { deg: 120, text: '12' },
    { deg: 150, text: '15' },
    { deg: 180, text: 'S', major: true },
    { deg: 210, text: '21' },
    { deg: 240, text: '24' },
    { deg: 270, text: 'W', major: true },
    { deg: 300, text: '30' },
    { deg: 330, text: '33' },
  ];

  const ticks = [];
  for (let d = 0; d < 360; d += 5) {
    const isMajor = d % 30 === 0;
    const isMid = d % 10 === 0;
    const len = isMajor ? 10 : isMid ? 6 : 3;
    const w = isMajor ? 2 : 1;
    const [x1, y1] = polar(100, 100, 84, d);
    const [x2, y2] = polar(100, 100, 84 - len, d);
    ticks.push(<line key={d} x1={x1} y1={y1} x2={x2} y2={y2}
      stroke="var(--face)" strokeWidth={w} />);
  }

  return (
    <div className="bezel" style={{ width: size, height: size }}>
      <div className="bezel-inner dark">
        <svg viewBox="0 0 200 200" width="100%" height="100%">
          {/* rotating compass card */}
          <g transform={`rotate(${cardRot} 100 100)`}>
            {ticks}
            {labels.map(({ deg, text, major }) => {
              const [x, y] = polar(100, 100, 64, deg);
              return (
                <g key={deg} transform={`rotate(${deg} 100 100) translate(0 -28)`}>
                  <text x="100" y="100"
                    textAnchor="middle" dominantBaseline="middle"
                    fontSize={major ? 18 : 13}
                    fill={major ? 'var(--caution)' : 'var(--face)'}
                    fontFamily="'JetBrains Mono', monospace"
                    fontWeight={700}>
                    {text}
                  </text>
                </g>
              );
            })}
          </g>

          {/* fixed lubber line + airplane symbol */}
          <g>
            {/* top lubber line (yellow) */}
            <path d="M 100 14 L 95 26 L 105 26 Z" fill="var(--caution)" />

            {/* aircraft silhouette */}
            <g stroke="var(--face)" strokeWidth="1.5" fill="var(--face)" opacity="0.95">
              <line x1="100" y1="76" x2="100" y2="124" strokeWidth="2.5" />
              <line x1="74" y1="100" x2="126" y2="100" strokeWidth="2.5" />
              <line x1="88" y1="120" x2="112" y2="120" strokeWidth="2" />
            </g>
          </g>

          {/* digital readout */}
          <g>
            <rect x="74" y="158" width="52" height="18"
              fill="oklch(0 0 0 / 0.6)" stroke="var(--ink-soft)" strokeWidth="0.5" rx="2" />
            <text x="100" y="171" textAnchor="middle" fontSize="13"
              fill="var(--phosphor)" className="phosphor"
              fontFamily="'JetBrains Mono', monospace" fontWeight={700}>
              {String(Math.round(heading) % 360).padStart(3, '0')}°
            </text>
          </g>

          <CenterLabel cx={100} cy={36} lines={[
            { text: 'HDG', size: 8, weight: 700, color: 'var(--ink-soft)' },
          ]} />
        </svg>
        <div className="glass" />
      </div>
    </div>
  );
}

window.HeadingIndicator = HeadingIndicator;
