// Fuel quantity gauge — small half-dial. E .. F.

function FuelGauge({ value = 0.5, size = 200, label = 'FUEL' }) {
  // value 0..1
  const v = clamp(value, 0, 1);
  const startDeg = -120;
  const endDeg = 120;
  const deg = lerp(startDeg, endDeg, v);

  const labels = [
    { v: 0, text: 'E' },
    { v: 0.25, text: '¼' },
    { v: 0.5, text: '½' },
    { v: 0.75, text: '¾' },
    { v: 1, text: 'F' },
  ];

  return (
    <div className="bezel" style={{ width: size, height: size }}>
      <div className="bezel-inner">
        <svg viewBox="0 0 200 200" width="100%" height="100%">
          {/* low warning zone 0..0.1 */}
          <ArcSegment cx={100} cy={100} r={86} width={5}
            startDeg={startDeg} endDeg={lerp(startDeg, endDeg, 0.1)} color="var(--warn)" />
          <ArcSegment cx={100} cy={100} r={86} width={5}
            startDeg={lerp(startDeg, endDeg, 0.1)} endDeg={lerp(startDeg, endDeg, 0.25)} color="var(--caution)" />

          <TickRing cx={100} cy={100} r={80}
            startDeg={startDeg} endDeg={endDeg}
            count={21} length={4} width={1}
            major={5} majorLength={9} majorWidth={2} />

          {labels.map((l, i) => {
            const d = lerp(startDeg, endDeg, l.v);
            const [x, y] = polar(100, 100, 60, d);
            return (
              <text key={i} x={x} y={y}
                textAnchor="middle" dominantBaseline="middle"
                fontSize={18} fill="var(--ink)"
                fontFamily="'Inter', sans-serif" fontWeight={700}>
                {l.text}
              </text>
            );
          })}

          <CenterLabel cx={100} cy={140} lines={[
            { text: label, size: 10, weight: 700 },
            { text: 'LBS × 100', size: 7, weight: 500 },
          ]} />

          <Needle cx={100} cy={100} deg={deg} length={70} width={5} shape="pointer" />
        </svg>
        <div className="glass" />
      </div>
    </div>
  );
}

window.FuelGauge = FuelGauge;
