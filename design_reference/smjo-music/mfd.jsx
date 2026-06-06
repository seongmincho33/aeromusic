// === MAIN DISPLAY (MFD) — artificial-horizon-style screen for album/lyrics ===
const { useState: useStateMFD, useEffect: useEffectMFD, useRef: useRefMFD } = React;

// Artificial horizon background (sky/ground split with pitch ladder)
function HorizonBg({ pitch = 0, roll = 0 }) {
  // pitch in degrees, shifts horizon up/down
  // roll in degrees, rotates whole image
  const shift = pitch * 3; // px per degree
  return (
    <div style={{
      position: 'absolute', inset: 0,
      transform: `rotate(${roll}deg)`,
      transformOrigin: 'center',
      transition: 'transform 0.4s ease-out',
    }}>
      <div style={{
        position: 'absolute', left: '-50%', right: '-50%', top: '-50%', bottom: '-50%',
        background: `linear-gradient(180deg,
          #1a4a82 0%, #2a6fb3 calc(50% + ${shift}px - 1px),
          #f0f3f6 calc(50% + ${shift}px - 1px), #f0f3f6 calc(50% + ${shift}px + 1px),
          #6b3a1a calc(50% + ${shift}px + 1px), #3d2110 100%)`,
        transition: 'background 0.3s',
      }}/>
      {/* Pitch ladder */}
      <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
        {[-30, -20, -10, 10, 20, 30].map(p => {
          const y = `calc(50% + ${shift - p * 3}px)`;
          const len = Math.abs(p) === 10 ? 60 : Math.abs(p) === 20 ? 40 : 30;
          return (
            <g key={p}>
              <line x1={`calc(50% - ${len/2}px)`} y1={y} x2={`calc(50% + ${len/2}px)`} y2={y}
                stroke="#f0f3f6" strokeWidth="1" opacity="0.7"/>
              <text x={`calc(50% - ${len/2 + 14}px)`} y={y} fill="#f0f3f6" fontSize="9"
                fontFamily="IBM Plex Mono" textAnchor="middle" dominantBaseline="middle" opacity="0.7">{Math.abs(p)}</text>
              <text x={`calc(50% + ${len/2 + 14}px)`} y={y} fill="#f0f3f6" fontSize="9"
                fontFamily="IBM Plex Mono" textAnchor="middle" dominantBaseline="middle" opacity="0.7">{Math.abs(p)}</text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

// MFD: central rectangular display
function MFD({
  size = 360,
  mode,            // 'horizon' | 'lyrics' | 'spectrum' | 'cover'
  trackTitle, artist, album,
  currentLyric, nextLyric,
  spectrumData,    // array of 0..1
  pitch, roll,
  cover,           // dataURL
  elapsed, duration, // strings
  onCycleMode,
}) {
  const padding = 14;
  return (
    <div className="panel" style={{ padding: 12, position: 'relative' }}>
      <div className="screw tl"></div>
      <div className="screw tr"></div>
      <div className="screw bl"></div>
      <div className="screw br"></div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
        <div className="stencil stencil-light" style={{ fontSize: 9 }}>PFD · PRIMARY MUSIC DISPLAY</div>
        <div className="stencil" style={{ fontSize: 9, color: '#f5b342' }}>MODE · {mode.toUpperCase()}</div>
      </div>
      <div style={{
        width: size, height: size * 0.78,
        background: '#000',
        border: '2px solid #000',
        borderRadius: 6,
        boxShadow: 'inset 0 0 30px rgba(0,0,0,0.95), inset 0 0 0 2px #1a1c1f, 0 0 0 4px #0a0b0c',
        position: 'relative',
        overflow: 'hidden',
      }} className="scanlines" onClick={onCycleMode}>
        {/* HORIZON or COVER */}
        {(mode === 'horizon' || mode === 'cover') && (
          <>
            {mode === 'horizon' && <HorizonBg pitch={pitch} roll={roll}/>}
            {mode === 'cover' && (
              <div style={{
                position: 'absolute', inset: 0,
                background: cover ? `url(${cover}) center/cover` :
                  'repeating-linear-gradient(45deg, #1a3050 0 16px, #0d1828 16px 32px)',
                filter: 'saturate(1.1)',
              }}>
                {!cover && <div style={{
                  position: 'absolute', inset: 0,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: 'rgba(109,255,166,0.6)', fontSize: 11, letterSpacing: '0.3em',
                  textShadow: '0 0 4px rgba(109,255,166,0.6)',
                }}>NO IMAGE · LOAD MEDIA</div>}
              </div>
            )}
            {/* Aircraft symbol overlay */}
            <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
              <g stroke="#f5b342" strokeWidth="2.5" fill="none" style={{ filter: 'drop-shadow(0 0 3px rgba(0,0,0,0.8))' }}>
                <line x1="50%" y1="50%" x2="35%" y2="50%"/>
                <line x1="50%" y1="50%" x2="65%" y2="50%"/>
                <circle cx="50%" cy="50%" r="3" fill="#f5b342"/>
              </g>
              <g stroke="#f0f3f6" strokeWidth="1" fill="none" opacity="0.8">
                <polygon points="50%,8 47%,16 53%,16" fill="#f5b342"/>
              </g>
            </svg>
            {/* Track ID overlay */}
            <div style={{
              position: 'absolute', left: 8, bottom: 8, right: 8,
              background: 'rgba(0,0,0,0.7)', padding: '4px 8px',
              border: '1px solid rgba(109,255,166,0.4)',
              fontFamily: 'IBM Plex Mono',
              fontSize: 11,
              color: '#6dffa6',
              textShadow: '0 0 4px rgba(109,255,166,0.6)',
            }}>
              <div style={{ fontWeight: 700, textTransform: 'uppercase', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{trackTitle || '— NO SIGNAL —'}</div>
              <div style={{ fontSize: 9, opacity: 0.7, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{artist || 'STANDBY'} · {album || '----'}</div>
            </div>
            {/* HUD corners — speed, alt, time */}
            <div style={{ position: 'absolute', left: 6, top: 6, color: '#6dffa6', fontFamily: 'IBM Plex Mono', fontSize: 10, textShadow: '0 0 4px rgba(109,255,166,0.6)' }}>
              <div style={{ border: '1px solid #6dffa6', padding: '2px 6px', background: 'rgba(0,0,0,0.5)' }}>SPD {(elapsed || '0:00').padStart(5,' ')}</div>
            </div>
            <div style={{ position: 'absolute', right: 6, top: 6, color: '#6dffa6', fontFamily: 'IBM Plex Mono', fontSize: 10, textShadow: '0 0 4px rgba(109,255,166,0.6)' }}>
              <div style={{ border: '1px solid #6dffa6', padding: '2px 6px', background: 'rgba(0,0,0,0.5)' }}>DUR {(duration || '0:00').padStart(5,' ')}</div>
            </div>
          </>
        )}

        {/* LYRICS mode */}
        {mode === 'lyrics' && (
          <div style={{
            position: 'absolute', inset: 0,
            background: 'radial-gradient(ellipse at center, #061a0d 0%, #020806 100%)',
            display: 'flex', flexDirection: 'column',
            padding: '20px 16px',
            fontFamily: 'IBM Plex Mono',
          }}>
            {/* grid overlay */}
            <div style={{
              position: 'absolute', inset: 0,
              backgroundImage: 'linear-gradient(rgba(109,255,166,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(109,255,166,0.08) 1px, transparent 1px)',
              backgroundSize: '20px 20px',
              pointerEvents: 'none',
            }}/>
            <div style={{
              borderBottom: '1px solid rgba(109,255,166,0.4)',
              paddingBottom: 6, marginBottom: 14,
              display: 'flex', justifyContent: 'space-between',
              color: '#6dffa6', fontSize: 9, letterSpacing: '0.2em',
              textShadow: '0 0 4px rgba(109,255,166,0.5)',
            }}>
              <span>LRC · CH 01</span>
              <span>SYNC ●</span>
              <span>{elapsed} / {duration}</span>
            </div>
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', textAlign: 'center', position: 'relative', zIndex: 1 }}>
              <div style={{ color: 'rgba(109,255,166,0.4)', fontSize: 12, marginBottom: 16, textShadow: '0 0 4px rgba(109,255,166,0.3)', minHeight: 16 }}>
                {currentLyric ? '' : ''}
              </div>
              <div style={{ color: '#aaffc8', fontSize: 17, fontWeight: 600, lineHeight: 1.4, textShadow: '0 0 6px rgba(109,255,166,0.8), 0 0 14px rgba(109,255,166,0.4)', minHeight: 48 }}>
                {currentLyric || '— LYRICS NOT LOADED —'}
              </div>
              <div style={{ color: 'rgba(109,255,166,0.5)', fontSize: 12, marginTop: 16, textShadow: '0 0 4px rgba(109,255,166,0.3)', minHeight: 16 }}>
                {nextLyric || ''}
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', color: '#6dffa6', fontSize: 9, letterSpacing: '0.2em', borderTop: '1px solid rgba(109,255,166,0.4)', paddingTop: 6 }}>
              <span>{trackTitle || '—'}</span>
              <span>{artist || '—'}</span>
            </div>
          </div>
        )}

        {/* SPECTRUM mode */}
        {mode === 'spectrum' && (
          <div style={{
            position: 'absolute', inset: 0,
            background: 'radial-gradient(ellipse at center, #001f0e 0%, #000403 100%)',
            display: 'flex', alignItems: 'flex-end', justifyContent: 'space-around',
            padding: '40px 16px 30px',
          }}>
            <div style={{
              position: 'absolute', inset: 0,
              backgroundImage: 'linear-gradient(rgba(109,255,166,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(109,255,166,0.08) 1px, transparent 1px)',
              backgroundSize: '24px 24px',
            }}/>
            {(spectrumData || Array(28).fill(0)).map((v, i) => (
              <div key={i} style={{
                width: 6, height: `${5 + v * 85}%`,
                background: `linear-gradient(0deg, #6dffa6 0%, #ffba5c 70%, #e63946 100%)`,
                boxShadow: '0 0 6px rgba(109,255,166,0.6)',
                borderRadius: '1px',
                transition: 'height 0.08s',
              }}/>
            ))}
            <div style={{ position: 'absolute', top: 8, left: 12, color: '#6dffa6', fontSize: 10, fontFamily: 'IBM Plex Mono', textShadow: '0 0 4px #6dffa6', letterSpacing: '0.2em' }}>
              FFT · 32 BAND · {elapsed}
            </div>
            <div style={{ position: 'absolute', top: 8, right: 12, color: '#ffba5c', fontSize: 10, fontFamily: 'IBM Plex Mono', textShadow: '0 0 4px #ffba5c', letterSpacing: '0.2em' }}>
              ▲ PEAK HOLD
            </div>
            <div style={{ position: 'absolute', bottom: 6, left: 0, right: 0, textAlign: 'center', color: 'rgba(109,255,166,0.6)', fontSize: 9, fontFamily: 'IBM Plex Mono', letterSpacing: '0.2em' }}>
              20Hz · 60Hz · 200Hz · 1kHz · 4kHz · 12kHz · 20kHz
            </div>
          </div>
        )}
      </div>
      {/* MFD bezel softkeys */}
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8, gap: 4 }}>
        {['HRZ','LRC','SPC','COV','MENU'].map(l => (
          <div key={l} style={{
            flex: 1,
            background: l === mode.slice(0,3).toUpperCase() ? 'linear-gradient(180deg, #f5b342, #c08818)' : '#1a1c1f',
            border: '1px solid #000', borderRadius: 2,
            padding: '4px 6px', textAlign: 'center',
            fontFamily: 'IBM Plex Mono', fontSize: 9, letterSpacing: '0.15em', fontWeight: 700,
            color: l === mode.slice(0,3).toUpperCase() ? '#2a1a00' : '#7a8088',
            boxShadow: l === mode.slice(0,3).toUpperCase() ? 'inset 0 1px 0 rgba(255,255,255,0.3)' : 'inset 0 1px 0 rgba(255,255,255,0.05)',
            cursor: 'pointer',
          }} onClick={() => {
            const map = { HRZ:'horizon', LRC:'lyrics', SPC:'spectrum', COV:'cover', MEN:'menu' };
            const next = map[l.slice(0,3)];
            if (next && next !== 'menu') onCycleMode && onCycleMode(next);
          }}>{l}</div>
        ))}
      </div>
    </div>
  );
}

window.MFD = MFD;
