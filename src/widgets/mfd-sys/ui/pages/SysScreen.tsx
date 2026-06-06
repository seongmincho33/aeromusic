import { audioEngine } from "@entities/audio-engine";
import { usePlaybackStore } from "@entities/playback";
import { useTrackStore } from "@entities/track";

type Cell = {
  key: string;
  value: string;
  warn?: boolean;
};

export function SysScreen() {
  const volume = usePlaybackStore((s) => s.volume);
  const muted = usePlaybackStore((s) => s.muted);
  const vuL = usePlaybackStore((s) => s.vuL);
  const vuR = usePlaybackStore((s) => s.vuR);
  const trackIdx = usePlaybackStore((s) => s.trackIdx);
  const mode = usePlaybackStore((s) => s.mode);
  const playing = usePlaybackStore((s) => s.playing);
  const tracks = useTrackStore((s) => s.tracks);

  const sampleRate = audioEngine.sampleRate;
  const latencyMs = audioEngine.outputLatency * 1000;
  const ctxState = audioEngine.ctxState.toUpperCase();
  const fft = audioEngine.fftSize;
  const channels = audioEngine.channelCount;
  const src = audioEngine.currentSrc;

  const peakLdB = vuL > 0 ? (vuL * 12 - 6).toFixed(1) : "-∞";
  const peakRdB = vuR > 0 ? (vuR * 12 - 6).toFixed(1) : "-∞";
  const trkLabel = tracks.length
    ? `${String(Math.max(trackIdx, 0) + 1).padStart(2, "0")}/${String(tracks.length).padStart(2, "0")}`
    : "--/--";
  const srcLabel = src ? extractFilename(src) : "—";

  const cells: Cell[] = [
    { key: "RATE", value: sampleRate ? `${(sampleRate / 1000).toFixed(1)}kHz` : "—" },
    { key: "LAT", value: latencyMs > 0 ? `${latencyMs.toFixed(1)}ms` : "—" },
    { key: "STATE", value: ctxState, warn: ctxState === "SUSPENDED" },
    { key: "FFT", value: fft ? String(fft) : "—" },
    { key: "CHAN", value: channels ? String(channels) : "—" },
    { key: "VOL", value: muted ? "MUTE" : `${Math.round(volume * 100)}%`, warn: muted },
    { key: "PLAY", value: playing ? "RUN" : "PAUSE" },
    { key: "TRK", value: trkLabel },
    { key: "PK-L", value: peakLdB === "-∞" ? "-∞" : `${peakLdB}dB`, warn: vuL > 0.85 },
    { key: "PK-R", value: peakRdB === "-∞" ? "-∞" : `${peakRdB}dB`, warn: vuR > 0.85 },
    { key: "MODE", value: mode.slice(0, 4).toUpperCase() },
    { key: "SRC", value: srcLabel },
  ];

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        padding: "18px 12px 10px",
        fontFamily: "IBM Plex Mono",
        fontSize: 10,
        color: "#6dffa6",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          fontWeight: 700,
          textShadow: "0 0 4px rgba(109,255,166,0.6)",
          borderBottom: "1px solid rgba(109,255,166,0.25)",
          paddingBottom: 3,
          marginBottom: 8,
        }}
      >
        <span>ENG · SYS DATA</span>
        <span style={{ color: ctxState === "RUNNING" ? "#6dffa6" : "#ffba5c" }}>
          ● {ctxState}
        </span>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          rowGap: 5,
          columnGap: 14,
        }}
      >
        {cells.map(({ key, value, warn }) => (
          <div key={key} style={{ display: "flex", justifyContent: "space-between", gap: 4 }}>
            <span style={{ color: "rgba(109,255,166,0.55)" }}>{key}</span>
            <span
              style={{
                fontWeight: 700,
                color: warn ? "#ffba5c" : "#6dffa6",
                textShadow: warn
                  ? "0 0 4px rgba(255,186,92,0.7)"
                  : "0 0 4px rgba(109,255,166,0.55)",
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
                maxWidth: 110,
              }}
              title={value}
            >
              {value}
            </span>
          </div>
        ))}
      </div>

      <div
        style={{
          marginTop: "auto",
          borderTop: "1px solid rgba(109,255,166,0.25)",
          paddingTop: 4,
          display: "flex",
          justifyContent: "space-between",
          color: "rgba(109,255,166,0.55)",
          fontSize: 8,
          letterSpacing: "0.12em",
        }}
      >
        <span>● NORM</span>
        <span>SCRATCHPAD ▔</span>
      </div>
    </div>
  );
}

function extractFilename(src: string): string {
  try {
    const u = new URL(src);
    const last = u.pathname.split("/").filter(Boolean).pop() ?? "";
    const decoded = decodeURIComponent(last);
    return decoded.length > 18 ? `…${decoded.slice(-17)}` : decoded || "BLOB";
  } catch {
    const last = src.split("/").filter(Boolean).pop() ?? src;
    return last.length > 18 ? `…${last.slice(-17)}` : last;
  }
}
