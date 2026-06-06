// Altimeter — 3-needle (10k, 1k, 100ft). Classic Kollsman style.
// 0..1000 ft per revolution for the small needle.

function Altimeter({ value = 0, size = 220 }) {
  const v = Math.max(0, value);
  const hundreds = (v % 1000) / 1000;
  const thousands = (v % 10000) / 10000;
  const tenThousands = (v % 100000) / 100000;

  const degHundreds = hundreds * 360;
  const degThousands = thousands * 360;
  const degTenThousands = tenThousands * 360;

  // Labels 0..9 at every 100 ft mark (for the hundreds needle's primary scale)
  const labels = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

  return (
    <div className="bezel" style={{ width: size, height: size }}>
      <div className="bezel-inner">
        <svg viewBox="0 0 200 200" width="100%" height="100%">
          {/* outer ticks every 20 ft (50 ticks/rev), major every 100 (10 majors) */}
          <TickRing cx={100} cy={100} r={88}
            startDeg={0} endDeg={360}
            count={51} length={4} width={1}
            major={5} majorLength={9} majorWidth={2} />

          <LabelRing cx={100} cy={100} r={68}
            startDeg={0} endDeg={324}
            values={labels} fontSize={16} fontWeight={700} />

          {/* low altitude warning ring 0..1k feet */}
          <ArcSegment cx={100} cy={100} r={94} width={3}
            startDeg={-2} endDeg={36} color="var(--warn)" />

          {/* tens of thousands odometer-style window */}
          <g>
            <rect x="62" y="118" width="34" height="18" fill="var(--face-dark)"
              stroke="var(--ink)" strokeWidth="0.6" rx="2" />
            <text x="79" y="131" textAnchor="middle" fontSize="13"
              fill="var(--face)" fontFamily="'JetBrains Mono', monospace" fontWeight={700}>
              {String(Math.floor(v / 1000)).padStart(3, '0')}
            </text>
            <text x="79" y="146" textAnchor="middle" fontSize="6"
              fill="var(--ink-soft)" fontFamily="'JetBrains Mono', monospace" letterSpacing="0.15em">
              ×1000 FT
            </text>
          </g>

          {/* baro window */}
          <g>
            <rect x="118" y="92" width="36" height="14" fill="var(--face-dark)"
              stroke="var(--ink)" strokeWidth="0.5" rx="1.5" />
            <text x="136" y="102" textAnchor="middle" fontSize="9"
              fill="var(--face)" fontFamily="'JetBrains Mono', monospace" fontWeight={600}>
              29.92
            </text>
          </g>

          <CenterLabel cx={100} cy={70} lines={[
            { text: 'ALT', size: 9, weight: 700 },
          ]} />

          {/* 10,000 ft needle — small with triangle */}
          <g transform={`translate(100 100) rotate(${degTenThousands})`}>
            <path d="M 0 -82 L 5 -68 L -5 -68 Z" fill="var(--needle)"
              stroke="oklch(0 0 0 / 0.4)" strokeWidth="0.5" />
          </g>

          {/* 1,000 ft needle — medium */}
          <Needle cx={100} cy={100} deg={degThousands} length={56} width={5}
            shape="fat" hub={false} />

          {/* 100 ft needle — long, thin */}
          <Needle cx={100} cy={100} deg={degHundreds} length={82} width={4}
            shape="pointer" />
        </svg>
        <div className="glass" />
      </div>
    </div>
  );
}

window.Altimeter = Altimeter;
