// RPM / Tachometer — engine RPM (×100). Range 0..10 (×100 RPM, so 0..10000) but we show 0..100% N1 style.
// Configurable: scale label.

function RPMGauge({ value = 0, max = 100, redline = 95, size = 220, label = 'RPM %' }) {
  const v = clamp(value, 0, max * 1.05);
  const startDeg = -135;
  const endDeg = 135;
  const deg = lerp(startDeg, endDeg, v / max);

  const ticks = [];
  for (let i = 0; i <= 20; i++) ticks.push(i);
  const labels = [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100];

  const zoneAt = (val) => lerp(startDeg, endDeg, val / max);

  return (
    <div className="bezel" style={{ width: size, height: size }}>
      <div className="bezel-inner">
        <svg viewBox="0 0 200 200" width="100%" height="100%">
          {/* arc zones */}
          <ArcSegment cx={100} cy={100} r={88} width={5}
            startDeg={zoneAt(0)} endDeg={zoneAt(60)} color="var(--safe)" />
          <ArcSegment cx={100} cy={100} r={88} width={5}
            startDeg={zoneAt(60)} endDeg={zoneAt(redline)} color="var(--caution)" />
          <ArcSegment cx={100} cy={100} r={88} width={5}
            startDeg={zoneAt(redline)} endDeg={zoneAt(max * 1.05)} color="var(--warn)" />

          {/* redline tick */}
          {(() => {
            const [x1, y1] = polar(100, 100, 90, zoneAt(redline));
            const [x2, y2] = polar(100, 100, 78, zoneAt(redline));
            return <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="var(--warn)" strokeWidth="2.5" />;
          })()}

          <TickRing cx={100} cy={100} r={82}
            startDeg={startDeg} endDeg={endDeg}
            count={21} length={4} width={1.2}
            major={2} majorLength={9} majorWidth={2} />

          <LabelRing cx={100} cy={100} r={64}
            startDeg={startDeg} endDeg={endDeg}
            values={labels} fontSize={12} />

          <CenterLabel cx={100} cy={140} lines={[
            { text: label, size: 9, weight: 700 },
          ]} />

          {/* digital readout */}
          <g>
            <rect x="74" y="150" width="52" height="14"
              fill="oklch(0 0 0 / 0.7)" stroke="var(--ink)" strokeWidth="0.5" rx="2" />
            <text x="100" y="161" textAnchor="middle" fontSize="11"
              fill="var(--phosphor)" className="phosphor"
              fontFamily="'JetBrains Mono', monospace" fontWeight={700}>
              {value.toFixed(1)}
            </text>
          </g>

          <Needle cx={100} cy={100} deg={deg} length={78} width={5} shape="pointer" />
        </svg>
        <div className="glass" />
      </div>
    </div>
  );
}

window.RPMGauge = RPMGauge;
