// === MAIN APP — Cockpit music player ===
const { useState: useStateApp, useEffect: useEffectApp, useRef: useRefApp, useMemo: useMemoApp, useCallback: useCallbackApp } = React;

// Parse simple LRC format -> [{time, text}]
function parseLRC(text) {
  if (!text) return [];
  const lines = text.split(/\r?\n/);
  const out = [];
  for (const line of lines) {
    const matches = [...line.matchAll(/\[(\d{1,2}):(\d{1,2})(?:\.(\d{1,3}))?\]/g)];
    if (matches.length === 0) continue;
    const txt = line.replace(/\[[^\]]+\]/g, '').trim();
    for (const m of matches) {
      const min = parseInt(m[1]);
      const sec = parseInt(m[2]);
      const ms = m[3] ? parseInt(m[3].padEnd(3,'0')) : 0;
      out.push({ time: min*60 + sec + ms/1000, text: txt });
    }
  }
  out.sort((a,b)=>a.time-b.time);
  return out;
}

function fmtTime(s) {
  if (!isFinite(s) || s < 0) s = 0;
  const m = Math.floor(s/60);
  const r = Math.floor(s%60);
  return `${m}:${r.toString().padStart(2,'0')}`;
}

function App() {
  // === Audio state ===
  const audioRef = useRefApp(null);
  const [tracks, setTracks] = useStateApp([]); // [{id,name,url,artist,album,duration,coverUrl,lrc}]
  const [trackIdx, setTrackIdx] = useStateApp(-1);
  const [playing, setPlaying] = useStateApp(false);
  const [time, setTime] = useStateApp(0);
  const [duration, setDuration] = useStateApp(0);
  const [volume, setVolume] = useStateApp(0.75);
  const [muted, setMuted] = useStateApp(false);
  const [shuffle, setShuffle] = useStateApp(false);
  const [repeat, setRepeat] = useStateApp(false);
  const [mode, setMode] = useStateApp('horizon');

  // EQ
  const [eq, setEq] = useStateApp({ '60':0.5, '170':0.5, '350':0.5, '1k':0.5, '3k':0.5, '6k':0.5, '12k':0.5 });
  const [bassBoost, setBassBoost] = useStateApp(0.4);
  const [treble, setTreble] = useStateApp(0.5);
  const [balance, setBalance] = useStateApp(0.5);
  const [reverb, setReverb] = useStateApp(0.2);

  // System toggles (decorative, but wired where reasonable)
  const [autoMix, setAutoMix] = useStateApp(true);
  const [crossfade, setCrossfade] = useStateApp(false);
  const [normalizer, setNormalizer] = useStateApp(true);
  const [hiFi, setHiFi] = useStateApp(true);
  const [dolby, setDolby] = useStateApp(false);

  // Alarm/alerts
  const [alarm, setAlarm] = useStateApp(false);

  // Web Audio for spectrum
  const audioCtxRef = useRefApp(null);
  const analyserRef = useRefApp(null);
  const sourceRef = useRefApp(null);
  const [spectrum, setSpectrum] = useStateApp(Array(28).fill(0));
  const [vuL, setVuL] = useStateApp(0);
  const [vuR, setVuR] = useStateApp(0);

  // Lyrics
  const currentTrack = trackIdx >= 0 ? tracks[trackIdx] : null;
  const lrcLines = useMemoApp(() => currentTrack ? parseLRC(currentTrack.lrc) : [], [currentTrack]);
  const [currentLyric, nextLyric] = useMemoApp(() => {
    if (!lrcLines.length) return [null, null];
    let idx = -1;
    for (let i = 0; i < lrcLines.length; i++) {
      if (lrcLines[i].time <= time) idx = i;
      else break;
    }
    const cur = idx >= 0 ? lrcLines[idx].text : (lrcLines[0]?.text);
    const nxt = idx + 1 < lrcLines.length ? lrcLines[idx+1].text : '';
    return [cur, nxt];
  }, [lrcLines, time]);

  // === Setup audio context once ===
  useEffectApp(() => {
    const a = audioRef.current;
    if (!a) return;
    a.volume = volume;
    a.muted = muted;
  }, [volume, muted]);

  const ensureAudioCtx = () => {
    if (audioCtxRef.current) return;
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const src = ctx.createMediaElementSource(audioRef.current);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      src.connect(analyser);
      analyser.connect(ctx.destination);
      audioCtxRef.current = ctx;
      analyserRef.current = analyser;
      sourceRef.current = src;
    } catch (e) {
      console.warn('AudioCtx setup failed', e);
    }
  };

  // === Time/spectrum loop ===
  useEffectApp(() => {
    let raf;
    const tick = () => {
      const a = audioRef.current;
      if (a) {
        setTime(a.currentTime);
        setDuration(a.duration || 0);
      }
      const an = analyserRef.current;
      if (an) {
        const buf = new Uint8Array(an.frequencyBinCount);
        an.getByteFrequencyData(buf);
        const bands = 28;
        const out = [];
        const len = buf.length;
        for (let i = 0; i < bands; i++) {
          // log-ish distribution
          const start = Math.floor(Math.pow(i/bands, 1.6) * len);
          const end = Math.floor(Math.pow((i+1)/bands, 1.6) * len);
          let s = 0, n = 0;
          for (let j = start; j < end && j < len; j++) { s += buf[j]; n++; }
          out.push(n ? (s/n)/255 : 0);
        }
        setSpectrum(out);
        // VU
        const tdat = new Uint8Array(an.fftSize);
        an.getByteTimeDomainData(tdat);
        let max = 0;
        for (let i = 0; i < tdat.length; i++) {
          const v = Math.abs(tdat[i] - 128) / 128;
          if (v > max) max = v;
        }
        setVuL(prev => prev * 0.7 + max * 0.3);
        setVuR(prev => prev * 0.7 + max * 0.27);
      } else if (playing) {
        // fake spectrum if no analyser yet
        setSpectrum(prev => prev.map(() => Math.random() * 0.7 + 0.1));
        setVuL(0.4 + Math.random() * 0.4);
        setVuR(0.4 + Math.random() * 0.4);
      } else {
        setSpectrum(prev => prev.map(v => v * 0.85));
        setVuL(v => v * 0.85);
        setVuR(v => v * 0.85);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing]);

  // === File loading ===
  const onLoadFiles = (files) => {
    const audioFiles = [...files].filter(f => f.type.startsWith('audio/') || /\.(mp3|wav|ogg|m4a|flac|aac)$/i.test(f.name));
    const lrcFiles = [...files].filter(f => /\.lrc$/i.test(f.name) || f.type === 'text/plain');
    const imgFiles = [...files].filter(f => f.type.startsWith('image/'));

    const newTracks = audioFiles.map((f, i) => {
      // try match LRC
      const baseName = f.name.replace(/\.[^.]+$/, '').toLowerCase();
      const lrcMatch = lrcFiles.find(l => l.name.replace(/\.[^.]+$/, '').toLowerCase() === baseName);
      const imgMatch = imgFiles.find(im => im.name.replace(/\.[^.]+$/, '').toLowerCase() === baseName) || imgFiles[0];
      return {
        id: Date.now() + i,
        name: f.name.replace(/\.[^.]+$/, ''),
        artist: 'UNKNOWN',
        album: 'LOCAL MEDIA',
        url: URL.createObjectURL(f),
        coverUrl: imgMatch ? URL.createObjectURL(imgMatch) : null,
        lrcFile: lrcMatch,
        lrc: '',
      };
    });

    // load LRC contents
    Promise.all(newTracks.map(t => t.lrcFile ? t.lrcFile.text() : Promise.resolve(''))).then(lrcs => {
      const filled = newTracks.map((t, i) => ({ ...t, lrc: lrcs[i] }));
      setTracks(prev => {
        const combined = [...prev, ...filled];
        if (trackIdx === -1 && combined.length) {
          setTimeout(() => loadTrack(0, combined), 50);
        }
        return combined;
      });
    });
  };

  const loadTrack = (idx, list) => {
    const arr = list || tracks;
    if (!arr[idx]) return;
    setTrackIdx(idx);
    const a = audioRef.current;
    a.src = arr[idx].url;
    a.load();
  };

  const togglePlay = () => {
    ensureAudioCtx();
    const a = audioRef.current;
    if (!a.src) {
      // Trigger file picker
      document.getElementById('file-input').click();
      return;
    }
    if (a.paused) { a.play(); setPlaying(true); }
    else { a.pause(); setPlaying(false); }
  };

  const stop = () => {
    const a = audioRef.current;
    a.pause(); a.currentTime = 0; setPlaying(false);
  };

  const next = () => {
    if (!tracks.length) return;
    let n;
    if (shuffle) n = Math.floor(Math.random() * tracks.length);
    else n = (trackIdx + 1) % tracks.length;
    loadTrack(n);
    setTimeout(() => { audioRef.current.play(); setPlaying(true); }, 80);
  };
  const prev = () => {
    if (!tracks.length) return;
    const n = (trackIdx - 1 + tracks.length) % tracks.length;
    loadTrack(n);
    setTimeout(() => { audioRef.current.play(); setPlaying(true); }, 80);
  };

  const onAudioEnded = () => {
    if (repeat) { audioRef.current.play(); return; }
    next();
  };

  const seek = (p) => {
    const a = audioRef.current;
    if (a && duration) { a.currentTime = p * duration; }
  };

  // For horizon mode — playback "attitude"
  const pitch = useMemoApp(() => {
    if (!duration) return 0;
    return (time/duration - 0.5) * -30; // descends as track progresses (climbs at first)
  }, [time, duration]);
  const roll = useMemoApp(() => Math.sin(time * 0.4) * 12, [time]);

  // === Render ===
  return (
    <div style={{
      width: '100%', height: '100vh',
      background:
        'radial-gradient(ellipse at center, #1a1c1f 0%, #07090b 100%)',
      padding: 8,
      overflow: 'auto',
    }}>
      <audio ref={audioRef} onEnded={onAudioEnded}
        onLoadedMetadata={(e) => setDuration(e.target.duration || 0)}
        onPlay={()=>setPlaying(true)} onPause={()=>setPlaying(false)}
      />
      <input id="file-input" type="file" multiple accept="audio/*,.mp3,.wav,.ogg,.m4a,.flac,.lrc,image/*"
        onChange={(e) => onLoadFiles(e.target.files)}/>

      {/* Title strip */}
      <div className="titlestrip" style={{ marginBottom: 6 }}>
        <span>◢ AVIONIX MUSIC SYS · MODEL MX-1900 · FLT MGMT v3.4 ◣</span>
        <span style={{ color: '#6dffa6', textShadow: '0 0 4px #6dffa6' }}>● SYSTEM NOMINAL · {new Date().toUTCString().slice(17,25)}Z</span>
        <span>FUEL 87% · ALT 35,000 FT · MACH 0.84</span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '320px 1fr 320px', gap: 8 }}>

        {/* === LEFT PANEL === */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {/* Annunciator panel */}
          <div className="panel" style={{ padding: 12, position: 'relative' }}>
            <div className="screw tl"></div><div className="screw tr"></div>
            <div className="screw bl"></div><div className="screw br"></div>
            <div className="stencil" style={{ marginBottom: 8, textAlign: 'center' }}>MASTER WARNING / CAUTION</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 4 }}>
              <Annunc on={alarm} color="red" onClick={()=>setAlarm(!alarm)}>ALARM</Annunc>
              <Annunc on={playing} color="green">PLAY</Annunc>
              <Annunc on={!playing && !!currentTrack} color="amber">PAUSE</Annunc>
              <Annunc on={muted} color="red">MUTE</Annunc>
              <Annunc on={shuffle} color="amber">SHFL</Annunc>
              <Annunc on={repeat} color="amber">RPT</Annunc>
              <Annunc on={hiFi} color="blue">HI-FI</Annunc>
              <Annunc on={dolby} color="blue">DOLBY</Annunc>
              <Annunc on={normalizer} color="green">NRM</Annunc>
              <Annunc on={crossfade} color="amber">XFD</Annunc>
              <Annunc on={autoMix} color="green">AUTO</Annunc>
              <Annunc on={mode==='lyrics'} color="amber">LRC</Annunc>
            </div>
          </div>

          {/* RPM dial (track tempo proxy) */}
          <div style={{ display: 'flex', gap: 8 }}>
            <InstrumentBezel size={150} label="TEMPO · BPM" tag="N1">
              <RoundDial size={150} value={Math.min(1, (time%60)/60 * 0.6 + 0.3)}
                ticks={9} minorTicks={5}
                labels={['0','40','80','120','160','200','240','280','320']}
                redArc={[0.85, 1]}
                greenArc={[0.3, 0.7]}
                innerTopLabel="BPM × 10"
                innerLabel={Math.floor(80 + (vuL+vuR)*120).toString().padStart(3,'0')}
                innerSubLabel="BEATS"
              />
            </InstrumentBezel>
            <InstrumentBezel size={150} label="OUTPUT · dB" tag="VU-L">
              <RoundDial size={150} value={vuL}
                ticks={10} minorTicks={5}
                labels={['-∞','-30','-20','-10','-6','-3','0','+3','+6','+9','+12']}
                redArc={[0.78,1]}
                amberArc={[0.65,0.78]}
                greenArc={[0,0.65]}
                needle="amber"
                innerLabel={`${(vuL*12-6).toFixed(1)} dB`}
                innerSubLabel="LEFT"
              />
            </InstrumentBezel>
          </div>

          <div style={{ display: 'flex', gap: 8 }}>
            <InstrumentBezel size={150} label="OUTPUT · dB" tag="VU-R">
              <RoundDial size={150} value={vuR}
                ticks={10} minorTicks={5}
                labels={['-∞','-30','-20','-10','-6','-3','0','+3','+6','+9','+12']}
                redArc={[0.78,1]}
                amberArc={[0.65,0.78]}
                greenArc={[0,0.65]}
                needle="amber"
                innerLabel={`${(vuR*12-6).toFixed(1)} dB`}
                innerSubLabel="RIGHT"
              />
            </InstrumentBezel>
            <InstrumentBezel size={150} label="VOLUME · MASTER" tag="VOL">
              <RoundDial size={150} value={volume}
                ticks={11} minorTicks={5}
                labels={['0','1','2','3','4','5','6','7','8','9','10']}
                redArc={[0.85,1]}
                innerTopLabel="dB ATTEN"
                innerLabel={Math.round(volume*100).toString().padStart(3,'0')}
                innerSubLabel="× 100"
              />
            </InstrumentBezel>
          </div>

          {/* Mixer block */}
          <div className="panel" style={{ padding: 12, position: 'relative' }}>
            <div className="screw tl"></div><div className="screw tr"></div>
            <div className="screw bl"></div><div className="screw br"></div>
            <div className="stencil" style={{ marginBottom: 8, textAlign: 'center' }}>EQUALIZER · 7-BAND PARAMETRIC</div>
            <div style={{ display: 'flex', justifyContent: 'space-around', alignItems: 'flex-end' }}>
              {Object.keys(eq).map(k => (
                <MixerSlider key={k} value={eq[k]} label={k}
                  onChange={(v)=>setEq(prev=>({...prev,[k]:v}))}
                  height={90}/>
              ))}
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-around', marginTop: 12, gap: 4 }}>
              <Knob size={42} value={bassBoost} label="BASS" onChange={setBassBoost}/>
              <Knob size={42} value={treble} label="TRBL" onChange={setTreble}/>
              <Knob size={42} value={balance} label="BAL" onChange={setBalance}/>
              <Knob size={42} value={reverb} label="REV" onChange={setReverb}/>
            </div>
          </div>
        </div>

        {/* === CENTER PANEL === */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, alignItems: 'center' }}>
          {/* MFD */}
          <MFD
            size={520}
            mode={mode}
            trackTitle={currentTrack?.name}
            artist={currentTrack?.artist}
            album={currentTrack?.album}
            cover={currentTrack?.coverUrl}
            currentLyric={currentLyric}
            nextLyric={nextLyric}
            spectrumData={spectrum}
            pitch={pitch} roll={roll}
            elapsed={fmtTime(time)} duration={fmtTime(duration)}
            onCycleMode={(m) => setMode(m)}
          />

          {/* Transport panel */}
          <div className="panel" style={{ width: '100%', padding: 14, position: 'relative' }}>
            <div className="screw tl"></div><div className="screw tr"></div>
            <div className="screw bl"></div><div className="screw br"></div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
              <div className="stencil">TRANSPORT · PLAYBACK CONTROL</div>
              <div className="stencil" style={{ color: '#f5b342' }}>TRK {String(trackIdx+1).padStart(2,'0')}/{String(tracks.length).padStart(2,'0')}</div>
            </div>

            {/* Progress bar */}
            <div style={{
              height: 22,
              background: '#050608',
              border: '1px solid #000',
              borderRadius: 2,
              boxShadow: 'inset 0 1px 4px rgba(0,0,0,0.8)',
              position: 'relative',
              cursor: 'pointer',
              marginBottom: 10,
            }} onClick={(e) => {
              const r = e.currentTarget.getBoundingClientRect();
              seek((e.clientX - r.left) / r.width);
            }}>
              <div style={{
                position: 'absolute', left: 0, top: 0, bottom: 0,
                width: `${duration ? (time/duration)*100 : 0}%`,
                background: 'linear-gradient(180deg, #f5b342, #c08818)',
                boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.4), 0 0 6px rgba(245,179,66,0.4)',
              }}/>
              {/* tick marks */}
              {Array.from({length: 21}).map((_,i) => (
                <div key={i} style={{
                  position: 'absolute', left: `${i*5}%`, top: 0, bottom: 0,
                  width: 1, background: 'rgba(0,0,0,0.4)',
                }}/>
              ))}
              <div style={{
                position: 'absolute', left: 0, right: 0, top: '50%', transform: 'translateY(-50%)',
                textAlign: 'center', fontFamily: 'Orbitron, IBM Plex Mono', fontSize: 12, fontWeight: 700,
                color: '#fff', textShadow: '0 0 4px rgba(0,0,0,0.8), 0 0 8px rgba(0,0,0,0.6)',
                letterSpacing: '0.15em',
              }}>
                {fmtTime(time)} ─── {fmtTime(duration)}
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
              <PushBtn size={48} color="amber" lit={false} onClick={prev} label="PREV" glyph="◀◀"/>
              <PushBtn size={48} color="green" lit={playing} onClick={togglePlay} label={playing?"PAUSE":"PLAY"} glyph={playing?"❚❚":"▶"}/>
              <PushBtn size={48} color="red" lit={false} onClick={stop} label="STOP" glyph="■"/>
              <PushBtn size={48} color="amber" lit={false} onClick={next} label="NEXT" glyph="▶▶"/>
              <div style={{ width: 1, height: 50, background: '#000', boxShadow: '1px 0 0 #2a2d31' }}/>
              <PushBtn size={42} color="amber" lit={shuffle} onClick={()=>setShuffle(!shuffle)} label="SHFL" glyph="⤭"/>
              <PushBtn size={42} color="amber" lit={repeat} onClick={()=>setRepeat(!repeat)} label="RPT" glyph="↻"/>
              <PushBtn size={42} color="red" lit={muted} onClick={()=>setMuted(!muted)} label="MUTE" glyph="✕"/>
              <PushBtn size={42} color="blue" lit={mode==='lyrics'} onClick={()=>setMode('lyrics')} label="LRC" glyph="字"/>
              <PushBtn size={42} color="blue" lit={mode==='spectrum'} onClick={()=>setMode('spectrum')} label="SPEC" glyph="≡"/>
              <PushBtn size={42} color="blue" lit={mode==='cover'} onClick={()=>setMode('cover')} label="ART" glyph="◉"/>
              <div style={{ width: 1, height: 50, background: '#000', boxShadow: '1px 0 0 #2a2d31' }}/>
              <PushBtn size={42} color="green" lit={false} onClick={()=>document.getElementById('file-input').click()} label="LOAD" glyph="↑"/>
            </div>
          </div>

          {/* Bottom strip — toggle bank + LED row */}
          <div className="panel" style={{ width: '100%', padding: 12, position: 'relative' }}>
            <div className="screw tl"></div><div className="screw tr"></div>
            <div className="screw bl"></div><div className="screw br"></div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
              <div className="stencil">SYSTEM SWITCHES</div>
              <div style={{ display: 'flex', gap: 6 }}>
                {Array.from({length: 14}).map((_,i) => (
                  <span key={i} className={`led on ${['red','amber','green','green','amber','red','amber','green','green','blue','blue','amber','green','red'][i]}`} style={{
                    opacity: (i + Math.floor(time*8)) % 3 === 0 ? 1 : 0.45,
                  }}/>
                ))}
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-around', marginTop: 10, gap: 8 }}>
              <ToggleSwitch value={hiFi} onChange={setHiFi} label="HI-FI"/>
              <ToggleSwitch value={dolby} onChange={setDolby} label="DOLBY"/>
              <ToggleSwitch value={autoMix} onChange={setAutoMix} label="AUTOMIX"/>
              <ToggleSwitch value={crossfade} onChange={setCrossfade} label="XFADE"/>
              <ToggleSwitch value={normalizer} onChange={setNormalizer} label="NORM"/>
              <ToggleSwitch value={shuffle} onChange={setShuffle} label="SHFL"/>
              <ToggleSwitch value={repeat} onChange={setRepeat} label="RPT"/>
              <ToggleSwitch value={muted} onChange={setMuted} label="MUTE"/>
              <ToggleSwitch value={!alarm} onChange={(v)=>setAlarm(!v)} label="ARM"/>
            </div>
          </div>
        </div>

        {/* === RIGHT PANEL === */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {/* Track list (CRT style) */}
          <div className="panel" style={{ padding: 10, position: 'relative' }}>
            <div className="screw tl"></div><div className="screw tr"></div>
            <div className="screw bl"></div><div className="screw br"></div>
            <div className="stencil" style={{ marginBottom: 6, textAlign: 'center' }}>FLIGHT MANIFEST · TRACK LIST</div>
            <div style={{
              background: '#03070a',
              border: '1px solid #000',
              borderRadius: 3,
              boxShadow: 'inset 0 0 20px rgba(0,0,0,0.9), inset 0 0 0 1px rgba(109,255,166,0.15)',
              padding: 8,
              height: 220,
              overflowY: 'auto',
              fontFamily: 'IBM Plex Mono',
              fontSize: 10,
            }} className="scanlines">
              {tracks.length === 0 ? (
                <div style={{ color: 'rgba(109,255,166,0.6)', textShadow: '0 0 4px rgba(109,255,166,0.5)', textAlign: 'center', padding: 20, lineHeight: 1.8 }}>
                  ┌─────────────────────┐<br/>
                  │  NO MEDIA LOADED    │<br/>
                  │  &gt; PRESS [ ↑ LOAD ]   │<br/>
                  │  &gt; SELECT MP3 / LRC │<br/>
                  └─────────────────────┘
                </div>
              ) : tracks.map((t, i) => (
                <div key={t.id} onClick={() => { loadTrack(i); setTimeout(()=>{audioRef.current.play();setPlaying(true);},80);}} style={{
                  padding: '3px 6px',
                  marginBottom: 1,
                  cursor: 'pointer',
                  background: i === trackIdx ? 'rgba(245,179,66,0.2)' : 'transparent',
                  borderLeft: i === trackIdx ? '3px solid #f5b342' : '3px solid transparent',
                  color: i === trackIdx ? '#ffd584' : '#6dffa6',
                  textShadow: i === trackIdx ? '0 0 4px #f5b342' : '0 0 4px rgba(109,255,166,0.5)',
                  whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                }}>
                  {String(i+1).padStart(2,'0')}. {t.name}
                </div>
              ))}
            </div>
          </div>

          {/* COMPASS / ALTITUDE */}
          <div style={{ display: 'flex', gap: 8 }}>
            <InstrumentBezel size={150} label="POS · TRACK CURSOR" tag="HSI">
              <RoundDial size={150} value={duration ? time/duration : 0}
                ticks={12} minorTicks={3}
                labels={['N','3','6','E','12','15','S','21','24','W','30','33']}
                amberArc={[0,duration?time/duration:0]}
                needle="white"
                innerTopLabel="ELAPSED"
                innerLabel={fmtTime(time)}
                innerSubLabel={`/ ${fmtTime(duration)}`}
              />
            </InstrumentBezel>
            <InstrumentBezel size={150} label="ALT · BIT RATE" tag="ALT">
              <RoundDial size={150} value={hiFi ? 0.92 : 0.5}
                ticks={10} minorTicks={5}
                labels={['0','64','96','128','160','192','256','320','512','768','1k']}
                greenArc={[0.5,0.85]}
                redArc={[0.95,1]}
                innerTopLabel="kbps"
                innerLabel={hiFi ? '320' : '128'}
                innerSubLabel="MP3 · CBR"
              />
            </InstrumentBezel>
          </div>

          {/* Smaller dials row */}
          <div style={{ display: 'flex', gap: 8 }}>
            <InstrumentBezel size={150} label="SAMPLE · kHz" tag="FS">
              <RoundDial size={150} value={hiFi ? 0.88 : 0.45}
                ticks={6} minorTicks={4}
                labels={['8','16','22','32','44.1','48','96']}
                innerTopLabel="kHz"
                innerLabel={hiFi ? '44.1' : '22.05'}
                innerSubLabel="SAMPLE RATE"
              />
            </InstrumentBezel>
            <InstrumentBezel size={150} label="SIGNAL · STR" tag="DB">
              <RoundDial size={150} value={Math.min(1, vuL * 0.7 + vuR * 0.3 + 0.1)}
                ticks={10} minorTicks={5}
                labels={['0','1','2','3','4','5','6','7','8','9','10']}
                redArc={[0.85,1]}
                amberArc={[0.7,0.85]}
                greenArc={[0,0.7]}
                needle="white"
                innerTopLabel="STEREO"
                innerLabel="L+R"
                innerSubLabel="dBFS"
              />
            </InstrumentBezel>
          </div>

          {/* Numeric LCD readouts */}
          <div className="panel" style={{ padding: 12, position: 'relative' }}>
            <div className="screw tl"></div><div className="screw tr"></div>
            <div className="screw bl"></div><div className="screw br"></div>
            <div className="stencil" style={{ marginBottom: 8 }}>FLIGHT DATA RECORDER</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
              {[
                ['ELAPSED', fmtTime(time)],
                ['REMAIN', fmtTime(Math.max(0, duration - time))],
                ['VOL %', Math.round(volume*100).toString().padStart(3,'0')],
                ['BPM', Math.floor(80 + (vuL+vuR)*120).toString().padStart(3,'0')],
                ['TRK NO', String(trackIdx+1).padStart(2,'0')],
                ['QUEUE', String(Math.max(0, tracks.length - trackIdx - 1)).padStart(2,'0')],
                ['L dB', `${(vuL*12-6).toFixed(1)}`],
                ['R dB', `${(vuR*12-6).toFixed(1)}`],
              ].map(([k,v]) => (
                <div key={k} style={{
                  background: '#020303',
                  border: '1px solid #000',
                  boxShadow: 'inset 0 1px 4px rgba(0,0,0,0.9)',
                  padding: '6px 8px',
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                }}>
                  <span className="stencil" style={{ fontSize: 8, color: '#5a6168' }}>{k}</span>
                  <span style={{ fontFamily: 'Orbitron, IBM Plex Mono', fontWeight: 700, fontSize: 14, color: '#f5b342', textShadow: '0 0 6px rgba(245,179,66,0.7)' }}>{v}</span>
                </div>
              ))}
            </div>
            {/* Numeric pad */}
            <div style={{ marginTop: 10 }}>
              <div className="stencil" style={{ fontSize: 8, marginBottom: 4 }}>JUMP TO TRACK · KEYPAD</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 4 }}>
                {['1','2','3','+','4','5','6','-','7','8','9','GO','CLR','0','.','◀'].map((k,i) => (
                  <button key={i} className="pushbtn" style={{
                    width: '100%', height: 28, borderRadius: 3, fontSize: 10,
                    fontFamily: 'IBM Plex Mono', fontWeight: 700,
                    color: ['+','-','GO','CLR','◀'].includes(k) ? '#ffd584' : '#cacfd4',
                  }}>{k}</button>
                ))}
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App/>);
