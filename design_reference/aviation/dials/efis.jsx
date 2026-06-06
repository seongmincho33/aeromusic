// EFIS-style multi-line text display (CRT). Renders a list of {label, value, color}.

function EFISReadout({ size = 260, lines, title = 'NAV STATUS' }) {
  const data = lines || [
    { label: 'WPT',  value: 'KSEA',   c: 'on' },
    { label: 'DST',  value: '142.6 NM' },
    { label: 'BRG',  value: '274°' },
    { label: 'TRK',  value: '271°' },
    { label: 'GS',   value: '462 KT' },
    { label: 'TAS',  value: '510 KT' },
    { label: 'WIND', value: '230 / 42' },
    { label: 'TEMP', value: '-54 °C' },
    { label: 'ETA',  value: '14:32:08' },
    { label: 'FUEL', value: '8420 LB' },
    { label: 'XPDR', value: '4721', c: 'on' },
    { label: 'MODE', value: 'NAV ARM' },
  ];

  return (
    <div className="bezel-square" style={{ width: size, height: size * 0.62 }}>
      <div className="bezel-square-inner" style={{ width: '100%', height: '100%' }}>
        <svg viewBox="0 0 260 160" width="100%" height="100%">
          {/* title bar */}
          <line x1="10" y1="22" x2="250" y2="22"
            stroke="var(--phosphor)" strokeWidth="0.6" opacity="0.5" />
          <text x="14" y="16" fontSize="9" className="phosphor"
            fill="var(--phosphor)" fontFamily="'JetBrains Mono', monospace" fontWeight={700}>
            {title}
          </text>
          <text x="246" y="16" textAnchor="end" fontSize="9" className="phosphor-dim"
            fill="var(--phosphor-dim)" fontFamily="'JetBrains Mono', monospace">
            ARINC 429
          </text>

          {data.slice(0, 12).map((row, i) => {
            const col = i % 2;
            const r = Math.floor(i / 2);
            const x = 14 + col * 124;
            const y = 38 + r * 18;
            const isOn = row.c === 'on';
            return (
              <g key={i}>
                <text x={x} y={y} fontSize="9" className="phosphor-dim"
                  fill="var(--phosphor-dim)"
                  fontFamily="'JetBrains Mono', monospace" fontWeight={500}>
                  {row.label}
                </text>
                <text x={x + 50} y={y} fontSize="10"
                  className={isOn ? 'phosphor' : 'phosphor'}
                  fill={isOn ? 'var(--caution)' : 'var(--phosphor)'}
                  fontFamily="'JetBrains Mono', monospace" fontWeight={700}>
                  {row.value}
                </text>
              </g>
            );
          })}

          {/* bottom status */}
          <line x1="10" y1="138" x2="250" y2="138"
            stroke="var(--phosphor)" strokeWidth="0.6" opacity="0.4" />
          <text x="14" y="152" fontSize="8" className="phosphor"
            fill="var(--phosphor)" fontFamily="'JetBrains Mono', monospace" fontWeight={700}>
            ● LINK OK
          </text>
          <text x="246" y="152" textAnchor="end" fontSize="8" className="phosphor-dim"
            fill="var(--phosphor-dim)" fontFamily="'JetBrains Mono', monospace">
            T+00:42:18
          </text>
        </svg>
        <div className="crt-scanlines" />
        <div className="crt-glow" />
      </div>
    </div>
  );
}

window.EFISReadout = EFISReadout;
