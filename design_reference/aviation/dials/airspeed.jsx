// Airspeed indicator — knots.
// 0 at top? No — classic airspeed indicators sweep clockwise from ~ -150° (40 kts)
// around to almost full circle. We'll use 0 at -150°, range 0..400 over 300°.

function AirspeedIndicator({ value = 0, max = 400, size = 220 }) {
  const v = clamp(value, 0, max);
  const startDeg = -150;
  const endDeg = 150;
  const deg = lerp(startDeg, endDeg, v / max);

  // Tick values: 0..400 every 20, label every 50
  const ticks = [];
  for (let i = 0; i <= 20; i++) ticks.push(i);
  const labels = [0, 50, 100, 150, 200, 250, 300, 350, 400];

  // arc zones
  const zoneAt = (val) => lerp(startDeg, endDeg, val / max);

  return (
    <div className="bezel" style={{ width: size, height: size }}>
      <div className="bezel-inner">
        <svg viewBox="0 0 200 200" width="100%" height="100%">
          {/* face inner ring */}
          <circle cx="100" cy="100" r="96" fill="none" stroke="var(--ink)" strokeWidth="0.5" opacity="0.3" />

          {/* color arc zones */}
          <ArcSegment cx={100} cy={100} r={88} width={4}
            startDeg={zoneAt(60)} endDeg={zoneAt(140)} color="var(--safe)" />
          <ArcSegment cx={100} cy={100} r={88} width={4}
            startDeg={zoneAt(140)} endDeg={zoneAt(280)} color="oklch(0.85 0.005 80)" />
          <ArcSegment cx={100} cy={100} r={88} width={4}
            startDeg={zoneAt(280)} endDeg={zoneAt(340)} color="var(--caution)" />
          <ArcSegment cx={100} cy={100} r={88} width={4}
            startDeg={zoneAt(340)} endDeg={zoneAt(400)} color="var(--warn)" />

          <TickRing cx={100} cy={100} r={82}
            startDeg={startDeg} endDeg={endDeg}
            count={ticks.length} length={4} width={1.2}
            major={5} majorLength={9} majorWidth={2} />

          <LabelRing cx={100} cy={100} r={64}
            startDeg={startDeg} endDeg={endDeg}
            values={labels} fontSize={13} />

          <CenterLabel cx={100} cy={140} lines={[
            { text: 'KNOTS', size: 9, weight: 700 },
            { text: 'AIRSPEED', size: 8, weight: 500 },
          ]} />

          <Needle cx={100} cy={100} deg={deg} length={78} width={5} shape="pointer" />
        </svg>
        <div className="glass" />
      </div>
    </div>
  );
}

window.AirspeedIndicator = AirspeedIndicator;
