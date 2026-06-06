// Vertical Speed Indicator (VSI) — feet per minute.
// Center at 9 o'clock (180°)? Classic VSI: 0 at 9 o'clock, +UP top half, -DN bottom.
// We'll use 0 at right (90°), -2000 at bottom, +2000 at top going around left side.
// Actually classic: 0 at 9 o'clock (left), needle swings up for climb, down for descent.

function VSI({ value = 0, max = 2000, size = 220 }) {
  const v = clamp(value, -max, max);
  // 0 at -90° (left); +max at +90° (top); going clockwise through top; -max also at +90 going other way
  // Actually let's do: 0 at left (-90°), full circle 360 doesn't work. Standard VSI is:
  // 0 at left (-90°), +max at top (0°) and continues to right (+90°) for over-range, but typical
  // is 0 at 9 o'clock and the needle covers 270° total, +max at top, -max at bottom.
  // We'll use 0 at -90°, +max at +90° going clockwise via top (so deg = -90 + 180*v/max)
  const deg = -90 + (v / max) * 180;

  const labels = [];
  // Major labels at -2,-1,0,1,2 (in thousands)
  for (let i = -2; i <= 2; i++) {
    labels.push({ value: i, deg: -90 + (i / 2) * 180 });
  }

  const ticks = [];
  // 0..2 in steps of 0.1 on each side
  for (let i = -20; i <= 20; i++) {
    const val = i / 10; // -2..+2
    const d = -90 + (val / 2) * 180;
    const isMajor = i % 5 === 0;
    const isMid = i % 2 === 0;
    ticks.push({ deg: d, isMajor, isMid });
  }

  return (
    <div className="bezel" style={{ width: size, height: size }}>
      <div className="bezel-inner">
        <svg viewBox="0 0 200 200" width="100%" height="100%">
          {/* tick marks */}
          {ticks.map((t, i) => {
            const len = t.isMajor ? 10 : t.isMid ? 6 : 3;
            const w = t.isMajor ? 2 : 1;
            const [x1, y1] = polar(100, 100, 86, t.deg);
            const [x2, y2] = polar(100, 100, 86 - len, t.deg);
            return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2}
              stroke="var(--ink)" strokeWidth={w} strokeLinecap="round" />;
          })}

          {/* labels */}
          {labels.map((l, i) => {
            const [x, y] = polar(100, 100, 66, l.deg);
            return (
              <text key={i} x={x} y={y}
                textAnchor="middle" dominantBaseline="middle"
                fontSize={16} fill="var(--ink)"
                fontFamily="'JetBrains Mono', monospace" fontWeight={700}>
                {Math.abs(l.value)}
              </text>
            );
          })}

          {/* UP / DOWN labels */}
          <text x="100" y="40" textAnchor="middle" fontSize="9"
            fill="var(--ink-soft)" fontFamily="'JetBrains Mono', monospace"
            letterSpacing="0.2em" fontWeight={700}>
            ▲ UP
          </text>
          <text x="100" y="170" textAnchor="middle" fontSize="9"
            fill="var(--ink-soft)" fontFamily="'JetBrains Mono', monospace"
            letterSpacing="0.2em" fontWeight={700}>
            ▼ DOWN
          </text>

          <CenterLabel cx={100} cy={130} lines={[
            { text: '100 FT/MIN', size: 8, weight: 600 },
            { text: 'VERT SPEED', size: 8, weight: 600 },
          ]} />

          <Needle cx={100} cy={100} deg={deg} length={78} width={4}
            shape="pointer" />
        </svg>
        <div className="glass" />
      </div>
    </div>
  );
}

window.VSI = VSI;
