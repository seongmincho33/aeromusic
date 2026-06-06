// === AVIONICS PRIMITIVE COMPONENTS ===
// Dials, gauges, switches, lights, etc.

const { useState, useEffect, useRef, useMemo, useCallback } = React;

// --- Bezel wrapping for round instruments ---
function InstrumentBezel({ size = 180, label, sublabel, children, screws = true, tag }) {
  return (
    <div className="panel" style={{ width: size + 28, padding: 14, position: 'relative' }}>
      {screws && <>
        <div className="screw tl"></div>
        <div className="screw tr"></div>
        <div className="screw bl"></div>
        <div className="screw br"></div>
      </>}
      <div style={{
        width: size, height: size,
        borderRadius: '50%',
        background: 'radial-gradient(circle at 30% 25%, #2a2d31 0%, #15171a 70%, #07090b 100%)',
        boxShadow: 'inset 0 2px 4px rgba(255,255,255,0.08), inset 0 -3px 6px rgba(0,0,0,0.7), 0 0 0 2px #000, 0 2px 4px rgba(0,0,0,0.6)',
        position: 'relative',
        margin: '0 auto',
      }}>
        <div style={{
          position: 'absolute', inset: 6,
          borderRadius: '50%',
          background: 'radial-gradient(circle at 35% 30%, #0d1014 0%, #050608 90%)',
          border: '1px solid #000',
          boxShadow: 'inset 0 0 30px rgba(0,0,0,0.8)',
          overflow: 'hidden',
        }}>
          {children}
        </div>
      </div>
      {label && <div className="stencil" style={{ textAlign: 'center', marginTop: 6 }}>{label}</div>}
      {sublabel && <div className="stencil" style={{ textAlign: 'center', fontSize: 8, opacity: 0.6 }}>{sublabel}</div>}
      {tag && <div style={{ position: 'absolute', top: 4, right: 18, fontSize: 8, color: '#5a6168', fontFamily: 'IBM Plex Mono' }} className="stencil">{tag}</div>}
    </div>
  );
}

// --- Square gauge bezel for non-round instruments ---
function SquareBezel({ width, height, label, children, sublabel, tag, padding = 8 }) {
  return (
    <div className="panel" style={{ width: width + 20, padding: 10, position: 'relative' }}>
      <div className="screw tl"></div>
      <div className="screw tr"></div>
      <div className="screw bl"></div>
      <div className="screw br"></div>
      <div style={{
        width, height,
        background: 'radial-gradient(ellipse at 35% 25%, #0d1014 0%, #050608 100%)',
        border: '1px solid #000',
        borderRadius: 3,
        boxShadow: 'inset 0 2px 8px rgba(0,0,0,0.8), inset 0 0 0 1px rgba(255,255,255,0.03)',
        position: 'relative',
        overflow: 'hidden',
        padding,
      }}>
        {children}
      </div>
      {label && <div className="stencil" style={{ textAlign: 'center', marginTop: 6 }}>{label}</div>}
      {sublabel && <div className="stencil" style={{ textAlign: 'center', fontSize: 8, opacity: 0.6 }}>{sublabel}</div>}
      {tag && <div style={{ position: 'absolute', top: 4, right: 18, fontSize: 8, color: '#5a6168' }} className="stencil">{tag}</div>}
    </div>
  );
}

// --- Round dial with tick marks and a needle ---
// value 0..1 maps to angleStart..angleEnd (degrees, 0 = up, clockwise)
function RoundDial({
  size = 160,
  value = 0,
  angleStart = -135,
  angleEnd = 135,
  ticks = 12,
  minorTicks = 5,
  labels = null,           // array of strings for each major tick
  needle = 'white',
  redArc = null,           // [v0, v1] in 0..1
  greenArc = null,
  amberArc = null,
  centerCap = true,
  innerLabel = null,
  innerSubLabel = null,
  innerTopLabel = null,
}) {
  const cx = size / 2, cy = size / 2;
  const r = size / 2 - 4;
  const tickOuter = r - 4;
  const tickMajor = r - 14;
  const tickMinor = r - 8;
  const labelR = r - 26;

  const polar = (angDeg, rad) => {
    const a = (angDeg - 90) * Math.PI / 180;
    return [cx + Math.cos(a) * rad, cy + Math.sin(a) * rad];
  };

  const tickList = [];
  const totalTicks = ticks * minorTicks;
  for (let i = 0; i <= totalTicks; i++) {
    const t = i / totalTicks;
    const ang = angleStart + (angleEnd - angleStart) * t;
    const isMajor = i % minorTicks === 0;
    const ri = isMajor ? tickMajor : tickMinor;
    const [x1, y1] = polar(ang, ri);
    const [x2, y2] = polar(ang, tickOuter);
    tickList.push(
      <line key={i} x1={x1} y1={y1} x2={x2} y2={y2}
        stroke={isMajor ? '#e8ebef' : '#7a8088'}
        strokeWidth={isMajor ? 1.5 : 0.8}
        strokeLinecap="round" />
    );
    if (isMajor && labels) {
      const idx = i / minorTicks;
      if (labels[idx] != null) {
        const [lx, ly] = polar(ang, labelR);
        tickList.push(
          <text key={'l'+i} x={lx} y={ly} fill="#cacfd4"
            fontSize={size < 130 ? 7 : 9}
            fontFamily="IBM Plex Mono"
            fontWeight={600}
            textAnchor="middle"
            dominantBaseline="middle">{labels[idx]}</text>
        );
      }
    }
  }

  // Colored arc helper
  const arcPath = (v0, v1) => {
    const a0 = angleStart + (angleEnd - angleStart) * v0;
    const a1 = angleStart + (angleEnd - angleStart) * v1;
    const ar = r - 1;
    const [x0, y0] = polar(a0, ar);
    const [x1, y1] = polar(a1, ar);
    const large = (a1 - a0) > 180 ? 1 : 0;
    return `M ${x0} ${y0} A ${ar} ${ar} 0 ${large} 1 ${x1} ${y1}`;
  };

  const valAng = angleStart + (angleEnd - angleStart) * value;
  const [nx, ny] = polar(valAng, r - 18);

  const needleColor = needle === 'red' ? '#e63946' :
                      needle === 'amber' ? '#f5b342' :
                      '#f0f3f6';

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ display: 'block' }}>
      <defs>
        <radialGradient id={`dialBg-${size}-${labels ? labels[0] : 'x'}`} cx="0.35" cy="0.3" r="0.7">
          <stop offset="0%" stopColor="#101418"/>
          <stop offset="100%" stopColor="#03050a"/>
        </radialGradient>
      </defs>
      <circle cx={cx} cy={cy} r={r} fill="#050608"/>
      {redArc && <path d={arcPath(redArc[0], redArc[1])} stroke="#e63946" strokeWidth="3" fill="none" opacity="0.85"/>}
      {amberArc && <path d={arcPath(amberArc[0], amberArc[1])} stroke="#f5b342" strokeWidth="3" fill="none" opacity="0.85"/>}
      {greenArc && <path d={arcPath(greenArc[0], greenArc[1])} stroke="#3ddc7e" strokeWidth="3" fill="none" opacity="0.85"/>}
      {tickList}
      {innerTopLabel && <text x={cx} y={cy - r * 0.38} fill="#8c9298" fontSize="7" fontFamily="IBM Plex Mono" textAnchor="middle" letterSpacing="1.5">{innerTopLabel}</text>}
      {innerLabel && (
        <g>
          <rect x={cx - r * 0.3} y={cy + r * 0.18} width={r * 0.6} height={r * 0.22} fill="#0a0d11" stroke="#1a1c1f" strokeWidth="1" rx="1"/>
          <text x={cx} y={cy + r * 0.32} fill="#f5b342" fontSize={size < 130 ? 10 : 12} fontFamily="Orbitron, IBM Plex Mono" fontWeight="700" textAnchor="middle" dominantBaseline="middle" style={{filter:'drop-shadow(0 0 3px rgba(245,179,66,0.6))'}}>{innerLabel}</text>
        </g>
      )}
      {innerSubLabel && <text x={cx} y={cy + r * 0.55} fill="#5a6168" fontSize="6.5" fontFamily="IBM Plex Mono" textAnchor="middle" letterSpacing="1">{innerSubLabel}</text>}
      {/* needle */}
      <g style={{ transition: 'transform 0.18s ease-out' }} transform={`rotate(${valAng} ${cx} ${cy})`}>
        <polygon points={`${cx-2},${cy+r*0.08} ${cx+2},${cy+r*0.08} ${cx+1},${cy - r + 14} ${cx-1},${cy - r + 14}`}
          fill={needleColor}
          style={{ filter: 'drop-shadow(0 1px 2px rgba(0,0,0,0.8))' }}/>
      </g>
      {centerCap && <>
        <circle cx={cx} cy={cy} r="6" fill="#1a1c1f" stroke="#000" strokeWidth="1"/>
        <circle cx={cx} cy={cy} r="3" fill="#3a3f45"/>
      </>}
      {/* Glass reflection */}
      <ellipse cx={cx - r*0.25} cy={cy - r*0.5} rx={r*0.5} ry={r*0.18} fill="white" opacity="0.04"/>
    </svg>
  );
}

// --- Knob (rotary control) ---
function Knob({ size = 50, value = 0, label, onChange, indicator = true }) {
  const [dragging, setDragging] = useState(false);
  const startRef = useRef(null);

  const onDown = (e) => {
    setDragging(true);
    startRef.current = { y: e.clientY, v: value };
    e.preventDefault();
  };
  useEffect(() => {
    if (!dragging) return;
    const onMove = (e) => {
      const dy = startRef.current.y - e.clientY;
      const newV = Math.max(0, Math.min(1, startRef.current.v + dy * 0.005));
      onChange && onChange(newV);
    };
    const onUp = () => setDragging(false);
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    return () => { window.removeEventListener('mousemove', onMove); window.removeEventListener('mouseup', onUp); };
  }, [dragging, onChange]);

  const ang = -135 + 270 * value;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
      <div onMouseDown={onDown} style={{
        width: size, height: size,
        borderRadius: '50%',
        background: 'radial-gradient(circle at 30% 25%, #5a6068 0%, #2a2d31 50%, #15171a 100%)',
        border: '1px solid #000',
        boxShadow: 'inset 0 2px 2px rgba(255,255,255,0.18), inset 0 -3px 5px rgba(0,0,0,0.6), 0 2px 3px rgba(0,0,0,0.6)',
        position: 'relative',
        cursor: 'ns-resize',
        userSelect: 'none',
      }}>
        {/* knurled edge */}
        <div style={{
          position: 'absolute', inset: 4,
          borderRadius: '50%',
          background: 'repeating-conic-gradient(#1a1c1f 0deg 6deg, #2a2d31 6deg 12deg)',
          boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.5)',
        }}/>
        <div style={{
          position: 'absolute', inset: 8,
          borderRadius: '50%',
          background: 'radial-gradient(circle at 35% 30%, #3a3f45 0%, #15171a 80%)',
          border: '1px solid #000',
          transform: `rotate(${ang}deg)`,
          transition: dragging ? 'none' : 'transform 0.1s',
        }}>
          {indicator && <div style={{
            position: 'absolute',
            top: 2, left: '50%',
            width: 2, height: '40%',
            background: '#f5b342',
            marginLeft: -1,
            borderRadius: 1,
            boxShadow: '0 0 4px #f5b342',
          }}/>}
        </div>
      </div>
      {label && <div className="stencil" style={{ fontSize: 8 }}>{label}</div>}
    </div>
  );
}

// --- Vertical slider (mixer style) ---
function MixerSlider({ value = 0.5, onChange, label, height = 90 }) {
  const trackRef = useRef(null);
  const [dragging, setDragging] = useState(false);
  const handleHeight = 22;
  const trackPad = 4;

  const updateFromY = (clientY) => {
    if (!trackRef.current) return;
    const rect = trackRef.current.getBoundingClientRect();
    const inner = rect.height - 2 * trackPad - handleHeight;
    let y = clientY - rect.top - trackPad - handleHeight / 2;
    y = Math.max(0, Math.min(inner, y));
    const v = 1 - y / inner;
    onChange && onChange(v);
  };

  const onDown = (e) => { setDragging(true); updateFromY(e.clientY); e.preventDefault(); };
  useEffect(() => {
    if (!dragging) return;
    const onMove = (e) => updateFromY(e.clientY);
    const onUp = () => setDragging(false);
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    return () => { window.removeEventListener('mousemove', onMove); window.removeEventListener('mouseup', onUp); };
  }, [dragging]);

  const handleTop = trackPad + (1 - value) * (height - 2 * trackPad - handleHeight);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
      <div ref={trackRef} onMouseDown={onDown} style={{
        width: 18, height,
        background: 'linear-gradient(90deg, #050608, #15171a, #050608)',
        border: '1px solid #000',
        borderRadius: 2,
        position: 'relative',
        cursor: 'ns-resize',
        boxShadow: 'inset 0 1px 3px rgba(0,0,0,0.8)',
      }}>
        {/* tick marks */}
        {[0, 0.25, 0.5, 0.75, 1].map(t => (
          <div key={t} style={{
            position: 'absolute',
            left: -4, right: -4,
            top: trackPad + t * (height - 2 * trackPad),
            height: 1,
            background: '#3a3f45',
          }}/>
        ))}
        {/* fader handle */}
        <div style={{
          position: 'absolute',
          left: -8, right: -8,
          top: handleTop,
          height: handleHeight,
          background: 'linear-gradient(180deg, #cacfd4 0%, #6a7078 50%, #2a2d31 100%)',
          border: '1px solid #000',
          borderRadius: 2,
          boxShadow: '0 1px 2px rgba(0,0,0,0.7), inset 0 1px 0 rgba(255,255,255,0.4)',
        }}>
          <div style={{
            position: 'absolute',
            top: '50%', left: 2, right: 2, height: 2,
            background: '#f5b342',
            boxShadow: '0 0 4px #f5b342',
            marginTop: -1,
          }}/>
        </div>
      </div>
      {label && <div className="stencil" style={{ fontSize: 8 }}>{label}</div>}
    </div>
  );
}

// --- Toggle switch ---
function ToggleSwitch({ value, onChange, label, sublabelUp = 'ON', sublabelDown = 'OFF' }) {
  const pos = value ? 'up' : 'down';
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
      <div className="stencil" style={{ fontSize: 7, color: '#7a8088' }}>{sublabelUp}</div>
      <div className={`toggle ${pos}`} onClick={() => onChange && onChange(!value)}>
        <div className="tip"></div>
      </div>
      <div className="stencil" style={{ fontSize: 7, color: '#7a8088' }}>{sublabelDown}</div>
      {label && <div className="stencil" style={{ fontSize: 8, marginTop: 2 }}>{label}</div>}
    </div>
  );
}

// --- Annunciator button ---
function Annunc({ children, on, color = 'amber', onClick, wide = false, style }) {
  return (
    <button
      className={`annunc ${on ? 'on ' + color : ''}`}
      onClick={onClick}
      style={{ width: wide ? 90 : 64, ...style }}
    >{children}</button>
  );
}

// --- LED indicator with optional label ---
function LedDot({ on, color = 'red', label, size = 9 }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3 }}>
      <span className={`led ${on ? 'on ' + color : ''}`} style={{ width: size, height: size }}></span>
      {label && <div className="stencil" style={{ fontSize: 7 }}>{label}</div>}
    </div>
  );
}

// --- Round push button ---
function PushBtn({ children, color, lit, onClick, size = 38, label, glyph }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
      <button
        className={`pushbtn ${lit ? 'lit-' + (color || 'amber') : ''}`}
        style={{ width: size, height: size, fontSize: size * 0.4 }}
        onClick={onClick}
      >{glyph || children}</button>
      {label && <div className="stencil" style={{ fontSize: 7 }}>{label}</div>}
    </div>
  );
}

Object.assign(window, {
  InstrumentBezel, SquareBezel, RoundDial, Knob, MixerSlider,
  ToggleSwitch, Annunc, LedDot, PushBtn,
});
