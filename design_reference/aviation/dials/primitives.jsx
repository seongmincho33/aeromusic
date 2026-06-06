// Shared SVG primitives used across all gauges.
// Exposed on window so other Babel scripts can use them.

const TAU = Math.PI * 2;
const deg2rad = (d) => (d * Math.PI) / 180;
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const lerp = (a, b, t) => a + (b - a) * t;
const polar = (cx, cy, r, deg) => {
  const a = deg2rad(deg - 90);
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
};

// Renders a series of tick marks around a circle.
// startDeg/endDeg are in degrees (0 = top, clockwise). count = number of ticks.
function TickRing({
  cx = 100, cy = 100, r = 90,
  startDeg = -135, endDeg = 135, count = 11,
  length = 8, width = 2, color = 'var(--ink)',
  major = 1, // every Nth is major (longer)
  majorLength = 12, majorWidth = 3,
}) {
  const ticks = [];
  for (let i = 0; i < count; i++) {
    const t = count === 1 ? 0 : i / (count - 1);
    const deg = lerp(startDeg, endDeg, t);
    const isMajor = major > 0 && i % major === 0;
    const len = isMajor ? majorLength : length;
    const w = isMajor ? majorWidth : width;
    const [x1, y1] = polar(cx, cy, r, deg);
    const [x2, y2] = polar(cx, cy, r - len, deg);
    ticks.push(
      <line key={i} x1={x1} y1={y1} x2={x2} y2={y2}
        stroke={color} strokeWidth={w} strokeLinecap="round" />
    );
  }
  return <g>{ticks}</g>;
}

// Numeric labels around a ring.
function LabelRing({
  cx = 100, cy = 100, r = 70,
  startDeg = -135, endDeg = 135,
  values = [], formatter = (v) => v,
  fontSize = 14, color = 'var(--ink)',
  fontFamily = "'JetBrains Mono', monospace",
  fontWeight = 600,
}) {
  return (
    <g>
      {values.map((v, i) => {
        const t = values.length === 1 ? 0 : i / (values.length - 1);
        const deg = lerp(startDeg, endDeg, t);
        const [x, y] = polar(cx, cy, r, deg);
        return (
          <text key={i} x={x} y={y}
            textAnchor="middle" dominantBaseline="middle"
            fontSize={fontSize} fill={color}
            fontFamily={fontFamily} fontWeight={fontWeight}>
            {formatter(v)}
          </text>
        );
      })}
    </g>
  );
}

// A long pointer needle, pivoted at (cx, cy), rotated `deg` degrees.
function Needle({
  cx = 100, cy = 100, length = 80, tail = 14, width = 6,
  deg = 0, color = 'var(--needle)',
  shape = 'pointer', // 'pointer' | 'arrow' | 'thin' | 'fat'
  hub = true,
}) {
  let path;
  if (shape === 'arrow') {
    path = `M 0 ${-length} L ${width} ${-length + width * 2.5} L ${width / 2} ${-length + width * 2.5}
            L ${width / 2} ${tail} L ${-width / 2} ${tail}
            L ${-width / 2} ${-length + width * 2.5} L ${-width} ${-length + width * 2.5} Z`;
  } else if (shape === 'thin') {
    path = `M 0 ${-length} L ${width / 2} ${-length / 2} L ${width / 2} ${tail}
            L ${-width / 2} ${tail} L ${-width / 2} ${-length / 2} Z`;
  } else if (shape === 'fat') {
    path = `M 0 ${-length} L ${width} 0 L ${width / 2} ${tail}
            L ${-width / 2} ${tail} L ${-width} 0 Z`;
  } else {
    // pointer: tapered diamond
    path = `M 0 ${-length} L ${width} ${-length * 0.25}
            L ${width / 2} ${tail} L ${-width / 2} ${tail}
            L ${-width} ${-length * 0.25} Z`;
  }
  return (
    <g transform={`translate(${cx} ${cy}) rotate(${deg})`}>
      <path d={path} fill={color} stroke="oklch(0 0 0 / 0.4)" strokeWidth="0.5"
        style={{ filter: 'drop-shadow(1px 2px 1.5px oklch(0 0 0 / 0.5))' }}
      />
      {hub && (
        <>
          <circle r={width * 1.4} fill="var(--bezel-3)" />
          <circle r={width * 0.7} fill={color} />
        </>
      )}
    </g>
  );
}

// Small label-set centerpiece used on a few gauges (e.g. "KNOTS")
function CenterLabel({ cx = 100, cy = 100, lines = [], color = 'var(--ink-soft)' }) {
  return (
    <g>
      {lines.map((line, i) => {
        const offset = (i - (lines.length - 1) / 2) * (line.size || 11) * 1.2;
        return (
          <text key={i} x={cx} y={cy + offset}
            textAnchor="middle" dominantBaseline="middle"
            fontSize={line.size || 11}
            fill={line.color || color}
            fontFamily="'JetBrains Mono', monospace"
            fontWeight={line.weight || 500}
            letterSpacing="0.12em">
            {line.text}
          </text>
        );
      })}
    </g>
  );
}

// Colored arc segment (for caution/warning zones)
function ArcSegment({
  cx = 100, cy = 100, r = 86, width = 6,
  startDeg, endDeg, color = 'var(--warn)',
}) {
  const [x1, y1] = polar(cx, cy, r, startDeg);
  const [x2, y2] = polar(cx, cy, r, endDeg);
  const large = Math.abs(endDeg - startDeg) > 180 ? 1 : 0;
  const sweep = endDeg > startDeg ? 1 : 0;
  return (
    <path
      d={`M ${x1} ${y1} A ${r} ${r} 0 ${large} ${sweep} ${x2} ${y2}`}
      stroke={color} strokeWidth={width} fill="none" strokeLinecap="butt"
    />
  );
}

// The visible glass + scanlines overlay for CRT faces
function CRTOverlay() {
  return (
    <>
      <div className="crt-scanlines" />
      <div className="crt-glow" />
      <div className="glass" />
    </>
  );
}

Object.assign(window, { TickRing, LabelRing, Needle, CenterLabel, ArcSegment, CRTOverlay, polar, lerp, clamp, deg2rad });
