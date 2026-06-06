// HSI — Horizontal Situation Indicator (CRT phosphor style).
// Combines compass with course deviation indicator (CDI) and bearing pointer.

function HSI({ heading = 0, course = 90, deviation = 0, bearing = 45, size = 240 }) {
  // deviation: -1..+1 (dots from course)
  const cardRot = -heading;
  const courseRot = course - heading;
  const bearingRot = bearing - heading;

  const ticks = [];
  for (let d = 0; d < 360; d += 5) {
    const isMajor = d % 30 === 0;
    const isMid = d % 10 === 0;
    const len = isMajor ? 9 : isMid ? 5 : 3;
    const w = isMajor ? 2 : 1;
    const [x1, y1] = polar(100, 100, 84, d);
    const [x2, y2] = polar(100, 100, 84 - len, d);
    ticks.push(<line key={d} x1={x1} y1={y1} x2={x2} y2={y2}
      className="phosphor-stroke" stroke="var(--phosphor)" strokeWidth={w} />);
  }

  const labels = [
    { deg: 0, text: 'N' }, { deg: 30, text: '3' }, { deg: 60, text: '6' },
    { deg: 90, text: 'E' }, { deg: 120, text: '12' }, { deg: 150, text: '15' },
    { deg: 180, text: 'S' }, { deg: 210, text: '21' }, { deg: 240, text: '24' },
    { deg: 270, text: 'W' }, { deg: 300, text: '30' }, { deg: 330, text: '33' },
  ];

  return (
    <div className="bezel" style={{ width: size, height: size }}>
      <div className="bezel-inner crt">
        <svg viewBox="0 0 200 200" width="100%" height="100%">
          {/* compass card (rotates with heading) */}
          <g transform={`rotate(${cardRot} 100 100)`}>
            {ticks}
            {labels.map(({ deg, text }) => (
              <g key={deg} transform={`rotate(${deg} 100 100) translate(0 -28)`}>
                <text x="100" y="100" textAnchor="middle" dominantBaseline="middle"
                  fontSize={text.length === 1 ? 16 : 11}
                  className="phosphor" fill="var(--phosphor)"
                  fontFamily="'JetBrains Mono', monospace" fontWeight={700}>
                  {text}
                </text>
              </g>
            ))}
          </g>

          {/* course arrow + CDI bar (rotates with course) */}
          <g transform={`rotate(${courseRot} 100 100)`}>
            {/* course pointer arrow (top) */}
            <path d="M 100 28 L 94 42 L 106 42 Z M 97 42 L 97 60 L 103 60 L 103 42 Z"
              className="phosphor" fill="var(--phosphor)" />
            {/* tail */}
            <rect x="97" y="140" width="6" height="32" className="phosphor" fill="var(--phosphor)" />

            {/* CDI bar — translates left/right based on deviation */}
            <g transform={`translate(${deviation * 18} 0)`}>
              <rect x="98" y="68" width="4" height="64" className="phosphor" fill="var(--phosphor)" />
            </g>

            {/* dots */}
            {[-2, -1, 1, 2].map((i) => (
              <circle key={i} cx={100 + i * 9} cy="100" r="2"
                className="phosphor-stroke" fill="none"
                stroke="var(--phosphor)" strokeWidth="1.2" />
            ))}
          </g>

          {/* bearing pointer (single needle, no tail) */}
          <g transform={`rotate(${bearingRot} 100 100)`}>
            <line x1="100" y1="34" x2="100" y2="62"
              className="phosphor-stroke" stroke="var(--phosphor)" strokeWidth="2" />
            <path d="M 100 32 L 96 42 L 104 42 Z"
              className="phosphor" fill="var(--phosphor)" />
            <circle cx="100" cy="166" r="3" className="phosphor-stroke"
              fill="none" stroke="var(--phosphor)" strokeWidth="2" />
          </g>

          {/* aircraft symbol (fixed) */}
          <g stroke="var(--phosphor)" strokeWidth="2" className="phosphor-stroke" fill="none">
            <line x1="100" y1="92" x2="100" y2="108" />
            <line x1="92" y1="100" x2="108" y2="100" />
            <line x1="95" y1="106" x2="105" y2="106" />
          </g>

          {/* fixed lubber */}
          <path d="M 100 12 L 96 22 L 104 22 Z"
            fill="var(--caution)" />

          {/* readout corners */}
          <text x="14" y="20" fontSize="9" className="phosphor" fill="var(--phosphor)"
            fontFamily="'JetBrains Mono', monospace" fontWeight={700}>
            HDG {String(Math.round(heading) % 360).padStart(3, '0')}
          </text>
          <text x="186" y="20" textAnchor="end" fontSize="9" className="phosphor" fill="var(--phosphor)"
            fontFamily="'JetBrains Mono', monospace" fontWeight={700}>
            CRS {String(Math.round(course) % 360).padStart(3, '0')}
          </text>
          <text x="14" y="190" fontSize="8" className="phosphor-dim" fill="var(--phosphor-dim)"
            fontFamily="'JetBrains Mono', monospace">
            DME 12.4
          </text>
          <text x="186" y="190" textAnchor="end" fontSize="8" className="phosphor-dim" fill="var(--phosphor-dim)"
            fontFamily="'JetBrains Mono', monospace">
            GS 240
          </text>
        </svg>
        <div className="crt-scanlines" />
        <div className="crt-glow" />
        <div className="glass" />
      </div>
    </div>
  );
}

window.HSI = HSI;
