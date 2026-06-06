import { Panel } from "@shared/ui/panel";
import { PushBtn } from "@shared/ui/push-btn";
import { fmtTime } from "@shared/lib/format-time";
import { usePlaybackStore } from "@entities/playback";
import { useTrackStore } from "@entities/track";
import { usePlaybackControl } from "@features/playback-control";
import { useLoadTracks } from "@features/load-tracks";

export function TransportPanel() {
  const playing = usePlaybackStore((s) => s.playing);
  const time = usePlaybackStore((s) => s.time);
  const duration = usePlaybackStore((s) => s.duration);
  const trackIdx = usePlaybackStore((s) => s.trackIdx);
  const muted = usePlaybackStore((s) => s.muted);
  const setMuted = usePlaybackStore((s) => s.setMuted);
  const shuffle = usePlaybackStore((s) => s.shuffle);
  const setShuffle = usePlaybackStore((s) => s.setShuffle);
  const repeat = usePlaybackStore((s) => s.repeat);
  const setRepeat = usePlaybackStore((s) => s.setRepeat);
  const mode = usePlaybackStore((s) => s.mode);
  const setMode = usePlaybackStore((s) => s.setMode);
  const tracks = useTrackStore((s) => s.tracks);

  const { togglePlay, stop, next, prev, seek } = usePlaybackControl();
  const { onImport } = useLoadTracks();

  return (
    <Panel style={{ width: "100%", padding: 14 }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
        <div className="stencil">TRANSPORT · PLAYBACK CONTROL</div>
        <div className="stencil" style={{ color: "#f5b342" }}>
          TRK {String(trackIdx + 1).padStart(2, "0")}/{String(tracks.length).padStart(2, "0")}
        </div>
      </div>

      <div
        style={{
          height: 22,
          background: "#050608",
          border: "1px solid #000",
          borderRadius: 2,
          boxShadow: "inset 0 1px 4px rgba(0,0,0,0.8)",
          position: "relative",
          cursor: "pointer",
          marginBottom: 10,
        }}
        onClick={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          seek((e.clientX - r.left) / r.width);
        }}
      >
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            bottom: 0,
            width: `${duration ? (time / duration) * 100 : 0}%`,
            background: "linear-gradient(180deg, #f5b342, #c08818)",
            boxShadow:
              "inset 0 1px 0 rgba(255,255,255,0.4), 0 0 6px rgba(245,179,66,0.4)",
          }}
        />
        {Array.from({ length: 21 }).map((_, i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              left: `${i * 5}%`,
              top: 0,
              bottom: 0,
              width: 1,
              background: "rgba(0,0,0,0.4)",
            }}
          />
        ))}
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: "50%",
            transform: "translateY(-50%)",
            textAlign: "center",
            fontFamily: "Orbitron, IBM Plex Mono",
            fontSize: 12,
            fontWeight: 700,
            color: "#fff",
            textShadow:
              "0 0 4px rgba(0,0,0,0.8), 0 0 8px rgba(0,0,0,0.6)",
            letterSpacing: "0.15em",
          }}
        >
          {fmtTime(time)} ─── {fmtTime(duration)}
        </div>
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 6 }}>
        <PushBtn size={48} color="amber" onClick={prev} label="PREV" glyph="◀◀" />
        <PushBtn
          size={48}
          color="green"
          lit={playing}
          onClick={togglePlay}
          label={playing ? "PAUSE" : "PLAY"}
          glyph={playing ? "❚❚" : "▶"}
        />
        <PushBtn size={48} color="red" onClick={stop} label="STOP" glyph="■" />
        <PushBtn size={48} color="amber" onClick={next} label="NEXT" glyph="▶▶" />
        <Divider />
        <PushBtn size={42} color="amber" lit={shuffle} onClick={() => setShuffle(!shuffle)} label="SHFL" glyph="⤭" />
        <PushBtn size={42} color="amber" lit={repeat} onClick={() => setRepeat(!repeat)} label="RPT" glyph="↻" />
        <PushBtn size={42} color="red" lit={muted} onClick={() => setMuted(!muted)} label="MUTE" glyph="✕" />
        <PushBtn
          size={42}
          color="blue"
          lit={mode === "lyrics"}
          onClick={() => setMode("lyrics")}
          label="LRC"
          glyph="字"
        />
        <PushBtn
          size={42}
          color="blue"
          lit={mode === "spectrum"}
          onClick={() => setMode("spectrum")}
          label="SPEC"
          glyph="≡"
        />
        <PushBtn
          size={42}
          color="blue"
          lit={mode === "cover"}
          onClick={() => setMode("cover")}
          label="ART"
          glyph="◉"
        />
        <PushBtn
          size={42}
          color="green"
          lit={mode === "copilot"}
          onClick={() => setMode("copilot")}
          label="COP"
          glyph="✦"
        />
        <Divider />
        <PushBtn size={42} color="green" onClick={() => onImport()} label="LOAD" glyph="↑" />
      </div>
    </Panel>
  );
}

function Divider() {
  return (
    <div
      style={{
        width: 1,
        height: 50,
        background: "#000",
        boxShadow: "1px 0 0 #2a2d31",
      }}
    />
  );
}
