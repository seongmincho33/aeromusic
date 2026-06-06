// MFD — Multi-Function Display with surrounding option-select buttons (OSBs).
// 4 sides × N buttons each. Pass children for the screen content, and labels[]
// arrays for the four sides. Each button is clickable and supports a `lit` flag
// (highlighted text) and `boxed` flag (currently-selected indicator).
//
// Props:
//   width, height        outer size in px
//   labels: {top:[], right:[], bottom:[], left:[]}    label text per OSB
//   active: {top:[], ...}                             which buttons are "selected" (boxed)
//   onPress(side, idx, label)                         click handler
//   children                                          screen content (rendered inside the CRT face)
//   screenTone                                        'green' | 'amber' | 'color'
//   title                                             small label below screen ("FCR", "MAP", etc)
//
// Children render area is a 1:1 square; size yourself or use the helper screens below.

function MFD({
  width = 380,
  height = 460,
  labels = {},
  active = {},
  onPress = () => {},
  children,
  screenTone = 'green',
  title = 'MFD',
  buttonsPerSide = { top: 5, right: 5, bottom: 5, left: 5 },
}) {
  const sides = ['top', 'right', 'bottom', 'left'];
  const fillLabels = (side) =>
    Array.from({ length: buttonsPerSide[side] }, (_, i) => (labels[side] && labels[side][i]) || '');
  const isActive = (side, i) => !!(active[side] && active[side][i]);

  const toneBg = {
    green: 'radial-gradient(ellipse at 50% 40%, oklch(0.22 0.06 145) 0%, oklch(0.08 0.03 145) 95%)',
    amber: 'radial-gradient(ellipse at 50% 40%, oklch(0.22 0.06 70) 0%, oklch(0.08 0.03 70) 95%)',
    color: 'radial-gradient(ellipse at 50% 40%, oklch(0.18 0.02 240) 0%, oklch(0.06 0.01 240) 95%)',
  }[screenTone];

  // OSB — a single button. Caller passes side + index + label.
  function OSB({ side, idx, label }) {
    const lit = isActive(side, idx);
    return (
      <button
        type="button"
        className={`osb osb-${side} ${lit ? 'osb-lit' : ''}`}
        onClick={() => onPress(side, idx, label)}
      >
        <span className="osb-cap" />
        <span className="osb-label">{label}</span>
      </button>
    );
  }

  return (
    <div className="mfd" style={{ width, height }}>
      {/* corner screws */}
      <div className="mfd-screw mfd-screw-tl" />
      <div className="mfd-screw mfd-screw-tr" />
      <div className="mfd-screw mfd-screw-bl" />
      <div className="mfd-screw mfd-screw-br" />

      {/* TOP row */}
      <div className="osb-row osb-row-top">
        {fillLabels('top').map((l, i) => <OSB key={i} side="top" idx={i} label={l} />)}
      </div>

      {/* LEFT col */}
      <div className="osb-col osb-col-left">
        {fillLabels('left').map((l, i) => <OSB key={i} side="left" idx={i} label={l} />)}
      </div>

      {/* SCREEN */}
      <div className="mfd-screen-wrap">
        <div className="mfd-screen" style={{ background: toneBg }}>
          <div className={`mfd-screen-inner mfd-tone-${screenTone}`}>
            {children}
          </div>
          <div className="crt-scanlines" style={{ borderRadius: 4 }} />
          <div className="crt-glow" style={{ borderRadius: 4 }} />
        </div>
        {title && <div className="mfd-title">{title}</div>}
      </div>

      {/* RIGHT col */}
      <div className="osb-col osb-col-right">
        {fillLabels('right').map((l, i) => <OSB key={i} side="right" idx={i} label={l} />)}
      </div>

      {/* BOTTOM row */}
      <div className="osb-row osb-row-bottom">
        {fillLabels('bottom').map((l, i) => <OSB key={i} side="bottom" idx={i} label={l} />)}
      </div>
    </div>
  );
}

// ── Sample screen contents you can drop into <MFD>{...}</MFD> ────────────

// 1) Tactical / FCR-style screen — radar with target boxes
function MFDTacticalScreen({ sweep = 0, targets = [] }) {
  return (
    <svg viewBox="0 0 200 200" width="100%" height="100%">
      {/* range rings */}
      {[0.33, 0.66, 1.0].map((r, i) => (
        <circle key={i} cx="100" cy="100" r={r * 86} fill="none"
          stroke="var(--phosphor)" strokeWidth="0.6" opacity="0.4"
          strokeDasharray={i < 2 ? '2 4' : 'none'} />
      ))}
      {/* azimuth bracket — 60° cone */}
      <path d="M 100 100 L 26 26 M 100 100 L 174 26"
        stroke="var(--phosphor)" strokeWidth="0.7" opacity="0.5" />
      {/* range numbers */}
      {[10, 20, 40].map((n, i) => (
        <text key={i} x="104" y={100 - (i + 1) * 28.7 + 4} fontSize="7"
          fill="var(--phosphor-dim)" fontFamily="'JetBrains Mono', monospace">{n}</text>
      ))}
      {/* sweep line */}
      <line x1="100" y1="100"
        x2={100 + Math.cos(deg2rad(sweep - 90)) * 86}
        y2={100 + Math.sin(deg2rad(sweep - 90)) * 86}
        stroke="var(--phosphor)" strokeWidth="1.2"
        style={{ filter: 'drop-shadow(0 0 2px var(--phosphor))' }} />
      {/* targets — boxed contacts */}
      {targets.map((t, i) => {
        const [x, y] = polar(100, 100, t.range * 86, t.angle);
        return (
          <g key={i}>
            <rect x={x - 5} y={y - 5} width="10" height="10" fill="none"
              stroke="var(--phosphor)" strokeWidth="1.2"
              style={{ filter: 'drop-shadow(0 0 2px var(--phosphor))' }} />
            <text x={x + 8} y={y + 1} fontSize="6"
              fill="var(--phosphor)" fontFamily="'JetBrains Mono', monospace" fontWeight={700}>
              {t.alt || ''}
            </text>
          </g>
        );
      })}
      {/* aircraft symbol bottom-center */}
      <path d="M 100 186 L 96 196 L 104 196 Z" fill="var(--phosphor)" />

      {/* corner readouts */}
      <text x="6" y="14" fontSize="9" className="phosphor"
        fill="var(--phosphor)" fontFamily="'JetBrains Mono', monospace" fontWeight={700}>FCR</text>
      <text x="194" y="14" textAnchor="end" fontSize="9" className="phosphor"
        fill="var(--phosphor)" fontFamily="'JetBrains Mono', monospace" fontWeight={700}>40 NM</text>
      <text x="6" y="194" fontSize="8" className="phosphor-dim"
        fill="var(--phosphor-dim)" fontFamily="'JetBrains Mono', monospace">RWS · A-A</text>
      <text x="194" y="194" textAnchor="end" fontSize="8" className="phosphor-dim"
        fill="var(--phosphor-dim)" fontFamily="'JetBrains Mono', monospace">M0.86</text>
    </svg>
  );
}

// 2) Map / situation screen — abstract terrain with route line
function MFDMapScreen({ heading = 0 }) {
  return (
    <svg viewBox="0 0 200 200" width="100%" height="100%">
      {/* abstract terrain blobs */}
      <g opacity="0.35">
        <path d="M 0 140 Q 40 100 80 130 T 160 120 L 200 140 L 200 200 L 0 200 Z"
          fill="oklch(0.40 0.10 90)" />
        <path d="M 0 165 Q 50 145 100 160 T 200 165 L 200 200 L 0 200 Z"
          fill="oklch(0.50 0.12 50)" />
      </g>
      {/* river */}
      <path d="M 20 30 Q 70 80 90 100 T 130 160 L 160 200"
        fill="none" stroke="oklch(0.60 0.10 230)" strokeWidth="2" opacity="0.7" />
      {/* route */}
      <path d="M 100 180 L 60 130 L 80 80 L 140 40"
        fill="none" stroke="var(--phosphor)" strokeWidth="1.6"
        strokeDasharray="4 3"
        style={{ filter: 'drop-shadow(0 0 2px var(--phosphor))' }} />
      {/* waypoints */}
      {[[60,130,'WP1'],[80,80,'WP2'],[140,40,'WP3']].map(([x,y,n],i)=>(
        <g key={i}>
          <circle cx={x} cy={y} r="3" fill="none" stroke="var(--phosphor)" strokeWidth="1.4" />
          <text x={x+5} y={y+8} fontSize="6" fill="var(--phosphor)"
            fontFamily="'JetBrains Mono', monospace" fontWeight={700}>{n}</text>
        </g>
      ))}
      {/* aircraft */}
      <g transform={`translate(100 180) rotate(${heading})`}>
        <path d="M 0 -8 L 5 6 L 0 3 L -5 6 Z" fill="var(--caution)"
          stroke="oklch(0 0 0 / 0.5)" strokeWidth="0.5" />
      </g>
      {/* corner */}
      <text x="6" y="14" fontSize="9" className="phosphor"
        fill="var(--phosphor)" fontFamily="'JetBrains Mono', monospace" fontWeight={700}>HSD</text>
      <text x="194" y="14" textAnchor="end" fontSize="9" className="phosphor"
        fill="var(--phosphor)" fontFamily="'JetBrains Mono', monospace" fontWeight={700}>20 NM</text>
      <text x="6" y="194" fontSize="8" className="phosphor-dim"
        fill="var(--phosphor-dim)" fontFamily="'JetBrains Mono', monospace">N → {String(Math.round(heading)).padStart(3,'0')}</text>
    </svg>
  );
}

// 3) Engine / data list screen — text grid like the cockpit's center cluster
function MFDDataScreen({ rows }) {
  const data = rows || [
    ['RPM',  '94.2'], ['FTIT', '720°C'],
    ['NOZ',  ' 18%'], ['OIL',  ' 58'],
    ['FF',   '6800'], ['HYD A','3050'],
    ['HYD B','3050'], ['EPU',  ' OFF'],
    ['ECS',  ' ON'],  ['INS',  ' NAV'],
  ];
  return (
    <svg viewBox="0 0 200 200" width="100%" height="100%">
      <text x="100" y="14" textAnchor="middle" fontSize="9" className="phosphor"
        fill="var(--phosphor)" fontFamily="'JetBrains Mono', monospace" fontWeight={700}>
        ENG · SYS DATA
      </text>
      <line x1="10" y1="20" x2="190" y2="20" stroke="var(--phosphor)" strokeWidth="0.5" opacity="0.5" />
      {data.map(([k, v], i) => {
        const col = i % 2, row = Math.floor(i / 2);
        const x = 14 + col * 96;
        const y = 36 + row * 16;
        return (
          <g key={i}>
            <text x={x} y={y} fontSize="9" className="phosphor-dim"
              fill="var(--phosphor-dim)" fontFamily="'JetBrains Mono', monospace">{k}</text>
            <text x={x + 50} y={y} fontSize="9" className="phosphor"
              fill="var(--phosphor)" fontFamily="'JetBrains Mono', monospace" fontWeight={700}>{v}</text>
          </g>
        );
      })}
      <line x1="10" y1="186" x2="190" y2="186" stroke="var(--phosphor)" strokeWidth="0.5" opacity="0.5" />
      <text x="14" y="195" fontSize="7" className="phosphor"
        fill="var(--phosphor)" fontFamily="'JetBrains Mono', monospace">● NORM</text>
      <text x="186" y="195" textAnchor="end" fontSize="7" className="phosphor-dim"
        fill="var(--phosphor-dim)" fontFamily="'JetBrains Mono', monospace">SCRATCHPAD ▔</text>
    </svg>
  );
}

Object.assign(window, { MFD, MFDTacticalScreen, MFDMapScreen, MFDDataScreen });
