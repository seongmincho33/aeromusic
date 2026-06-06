// Radar scope — phosphor green sweep with target blips.

function RadarScope({ size = 260, sweep = 0, targets = [] }) {
  // targets: [{ angle (deg, 0=N), range (0..1), id }]
  // sweep is degrees 0..360
  const sweepRad = deg2rad(sweep - 90);

  return (
    <div className="bezel-square" style={{ width: size, height: size }}>
      <div className="bezel-square-inner" style={{ aspectRatio: '1/1' }}>
        <svg viewBox="0 0 200 200" width="100%" height="100%">
          <defs>
            <radialGradient id="sweep-grad" cx="100" cy="100" r="92" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="var(--phosphor)" stopOpacity="0.0" />
              <stop offset="80%" stopColor="var(--phosphor)" stopOpacity="0.7" />
              <stop offset="100%" stopColor="var(--phosphor)" stopOpacity="0.0" />
            </radialGradient>
          </defs>

          {/* range rings */}
          {[0.25, 0.5, 0.75, 1.0].map((r, i) => (
            <circle key={i} cx="100" cy="100" r={r * 88} fill="none"
              stroke="var(--phosphor-dim)" strokeWidth="0.7" opacity="0.6"
              strokeDasharray={i < 3 ? "2 3" : "none"} />
          ))}

          {/* crosshairs */}
          <line x1="100" y1="12" x2="100" y2="188" stroke="var(--phosphor-dim)"
            strokeWidth="0.6" strokeDasharray="2 4" opacity="0.5" />
          <line x1="12" y1="100" x2="188" y2="100" stroke="var(--phosphor-dim)"
            strokeWidth="0.6" strokeDasharray="2 4" opacity="0.5" />

          {/* compass tick marks every 10°, label every 30 */}
          {Array.from({ length: 36 }, (_, i) => {
            const d = i * 10;
            const isMajor = d % 30 === 0;
            const len = isMajor ? 6 : 3;
            const [x1, y1] = polar(100, 100, 92, d);
            const [x2, y2] = polar(100, 100, 92 - len, d);
            return (
              <g key={i}>
                <line x1={x1} y1={y1} x2={x2} y2={y2}
                  stroke="var(--phosphor)" strokeWidth={isMajor ? 1.3 : 0.7} opacity="0.8" />
                {isMajor && (() => {
                  const [tx, ty] = polar(100, 100, 80, d);
                  return (
                    <text x={tx} y={ty + 2} textAnchor="middle" fontSize="6"
                      className="phosphor-dim" fill="var(--phosphor-dim)"
                      fontFamily="'JetBrains Mono', monospace">
                      {String(d).padStart(3, '0')}
                    </text>
                  );
                })()}
              </g>
            );
          })}

          {/* sweep wedge — a 30° trailing fade from the sweep angle */}
          {(() => {
            const trailDeg = 60;
            const segs = 24;
            const sectors = [];
            for (let i = 0; i < segs; i++) {
              const a0 = sweep - (i * trailDeg) / segs;
              const a1 = sweep - ((i + 1) * trailDeg) / segs;
              const [x1, y1] = polar(100, 100, 88, a0);
              const [x2, y2] = polar(100, 100, 88, a1);
              const opacity = (1 - i / segs) * 0.35;
              sectors.push(
                <path key={i}
                  d={`M 100 100 L ${x1} ${y1} A 88 88 0 0 0 ${x2} ${y2} Z`}
                  fill="var(--phosphor)" opacity={opacity} />
              );
            }
            return sectors;
          })()}

          {/* sweep line */}
          <line x1="100" y1="100"
            x2={100 + Math.cos(sweepRad) * 88}
            y2={100 + Math.sin(sweepRad) * 88}
            stroke="var(--phosphor)" strokeWidth="1.5"
            style={{ filter: 'drop-shadow(0 0 2px var(--phosphor))' }} />

          {/* targets */}
          {targets.map((t, i) => {
            const [x, y] = polar(100, 100, t.range * 88, t.angle);
            // brighter if recently swept
            const angDiff = ((sweep - t.angle + 540) % 360) - 180;
            const recent = Math.max(0, 1 - Math.abs(angDiff) / 60);
            const op = 0.25 + recent * 0.75;
            return (
              <g key={i} opacity={op}>
                <rect x={x - 3} y={y - 3} width="6" height="6"
                  fill="var(--phosphor)"
                  style={{ filter: 'drop-shadow(0 0 3px var(--phosphor))' }} />
                {t.id && (
                  <text x={x + 6} y={y + 2} fontSize="6"
                    className="phosphor" fill="var(--phosphor)"
                    fontFamily="'JetBrains Mono', monospace" fontWeight={700}>
                    {t.id}
                  </text>
                )}
              </g>
            );
          })}

          {/* center dot */}
          <circle cx="100" cy="100" r="2" fill="var(--phosphor)"
            style={{ filter: 'drop-shadow(0 0 2px var(--phosphor))' }} />

          {/* labels */}
          <text x="8" y="14" fontSize="7" className="phosphor"
            fill="var(--phosphor)" fontFamily="'JetBrains Mono', monospace" fontWeight={700}>
            RDR · 40NM
          </text>
          <text x="192" y="14" textAnchor="end" fontSize="7" className="phosphor"
            fill="var(--phosphor)" fontFamily="'JetBrains Mono', monospace" fontWeight={700}>
            AZ ±60°
          </text>
          <text x="8" y="194" fontSize="7" className="phosphor-dim"
            fill="var(--phosphor-dim)" fontFamily="'JetBrains Mono', monospace">
            TGT {targets.length}
          </text>
          <text x="192" y="194" textAnchor="end" fontSize="7" className="phosphor-dim"
            fill="var(--phosphor-dim)" fontFamily="'JetBrains Mono', monospace">
            SCAN AUTO
          </text>
        </svg>
        <div className="crt-scanlines" />
        <div className="crt-glow" />
      </div>
    </div>
  );
}

window.RadarScope = RadarScope;
