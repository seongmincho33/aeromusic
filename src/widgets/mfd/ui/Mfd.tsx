import { useMemo } from "react";
import { Panel } from "@shared/ui/panel";
import { usePlaybackStore } from "@entities/playback";
import { useTrackStore } from "@entities/track";
import { fmtTime } from "@shared/lib/format-time";
import { HorizonBg } from "./HorizonBg";
import { MfdLyrics } from "./MfdLyrics";
import { MfdSpectrum } from "./MfdSpectrum";
import { MfdSoftkeys } from "./MfdSoftkeys";
import { MfdCopilot } from "./MfdCopilot";

export function Mfd() {
  const mode = usePlaybackStore((s) => s.mode);
  const setMode = usePlaybackStore((s) => s.setMode);
  const time = usePlaybackStore((s) => s.time);
  const duration = usePlaybackStore((s) => s.duration);
  const spectrum = usePlaybackStore((s) => s.spectrum);
  const trackIdx = usePlaybackStore((s) => s.trackIdx);
  const tracks = useTrackStore((s) => s.tracks);
  const track = trackIdx >= 0 ? tracks[trackIdx] : null;

  const pitch = useMemo(() => {
    if (!duration) return 0;
    return (time / duration - 0.5) * -30;
  }, [time, duration]);
  const roll = useMemo(() => Math.sin(time * 0.4) * 12, [time]);

  const elapsed = fmtTime(time);
  const dur = fmtTime(duration);

  return (
    <Panel style={{ padding: 12, width: "100%" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
        <div className="stencil stencil-light" style={{ fontSize: 9 }}>
          PFD · PRIMARY MUSIC DISPLAY
        </div>
        <div className="stencil" style={{ fontSize: 9, color: "#f5b342" }}>
          MODE · {mode.toUpperCase()}
        </div>
      </div>
      <div
        className="scanlines"
        onClick={() => {
          if (mode === "copilot") return; // input lives inside the screen
          const order: Array<typeof mode> = ["horizon", "lyrics", "spectrum", "cover"];
          const idx = order.indexOf(mode);
          setMode(order[(idx + 1) % order.length]);
        }}
        style={{
          width: "100%",
          aspectRatio: "1 / 0.78",
          background: "#000",
          border: "2px solid #000",
          borderRadius: 6,
          boxShadow:
            "inset 0 0 30px rgba(0,0,0,0.95), inset 0 0 0 2px #1a1c1f, 0 0 0 4px #0a0b0c",
          position: "relative",
          overflow: "hidden",
          cursor: "pointer",
        }}
      >
        {(mode === "horizon" || mode === "cover") && (
          <>
            {mode === "horizon" && <HorizonBg pitch={pitch} roll={roll} />}
            {mode === "cover" && (
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  background: track?.coverUrl
                    ? `url(${track.coverUrl}) center/cover`
                    : "repeating-linear-gradient(45deg, #1a3050 0 16px, #0d1828 16px 32px)",
                  filter: "saturate(1.1)",
                }}
              >
                {!track?.coverUrl && (
                  <div
                    style={{
                      position: "absolute",
                      inset: 0,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "rgba(109,255,166,0.6)",
                      fontSize: 11,
                      letterSpacing: "0.3em",
                      textShadow: "0 0 4px rgba(109,255,166,0.6)",
                    }}
                  >
                    NO IMAGE · LOAD MEDIA
                  </div>
                )}
              </div>
            )}
            <svg
              style={{
                position: "absolute",
                inset: 0,
                width: "100%",
                height: "100%",
                pointerEvents: "none",
              }}
            >
              <g
                stroke="#f5b342"
                strokeWidth={2.5}
                fill="none"
                style={{ filter: "drop-shadow(0 0 3px rgba(0,0,0,0.8))" }}
              >
                <line x1="50%" y1="50%" x2="35%" y2="50%" />
                <line x1="50%" y1="50%" x2="65%" y2="50%" />
                <circle cx="50%" cy="50%" r={3} fill="#f5b342" />
              </g>
              <g stroke="#f0f3f6" strokeWidth={1} fill="none" opacity={0.8}>
                <polygon points="50%,8 47%,16 53%,16" fill="#f5b342" />
              </g>
            </svg>
            <div
              style={{
                position: "absolute",
                left: 8,
                bottom: 8,
                right: 8,
                background: "rgba(0,0,0,0.7)",
                padding: "4px 8px",
                border: "1px solid rgba(109,255,166,0.4)",
                fontFamily: "IBM Plex Mono",
                fontSize: 11,
                color: "#6dffa6",
                textShadow: "0 0 4px rgba(109,255,166,0.6)",
              }}
            >
              <div
                style={{
                  fontWeight: 700,
                  textTransform: "uppercase",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {track?.name ?? "— NO SIGNAL —"}
              </div>
              <div
                style={{
                  fontSize: 9,
                  opacity: 0.7,
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {track?.artist ?? "STANDBY"} · {track?.album ?? "----"}
              </div>
            </div>
            <div
              style={{
                position: "absolute",
                left: 6,
                top: 6,
                color: "#6dffa6",
                fontFamily: "IBM Plex Mono",
                fontSize: 10,
                textShadow: "0 0 4px rgba(109,255,166,0.6)",
              }}
            >
              <div
                style={{
                  border: "1px solid #6dffa6",
                  padding: "2px 6px",
                  background: "rgba(0,0,0,0.5)",
                }}
              >
                SPD {elapsed.padStart(5, " ")}
              </div>
            </div>
            <div
              style={{
                position: "absolute",
                right: 6,
                top: 6,
                color: "#6dffa6",
                fontFamily: "IBM Plex Mono",
                fontSize: 10,
                textShadow: "0 0 4px rgba(109,255,166,0.6)",
              }}
            >
              <div
                style={{
                  border: "1px solid #6dffa6",
                  padding: "2px 6px",
                  background: "rgba(0,0,0,0.5)",
                }}
              >
                DUR {dur.padStart(5, " ")}
              </div>
            </div>
          </>
        )}

        {mode === "lyrics" && <MfdLyrics />}
        {mode === "spectrum" && <MfdSpectrum data={spectrum} elapsed={elapsed} />}
        {mode === "copilot" && <MfdCopilot />}
      </div>
      <MfdSoftkeys mode={mode} onSelect={setMode} />
    </Panel>
  );
}
