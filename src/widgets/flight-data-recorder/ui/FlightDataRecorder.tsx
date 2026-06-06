import { Panel } from "@shared/ui/panel";
import { NumericReadout } from "@shared/ui/numeric-readout";
import { KeypadButton } from "@shared/ui/keypad-button";
import { fmtTime } from "@shared/lib/format-time";
import { usePlaybackStore } from "@entities/playback";
import { useTrackStore } from "@entities/track";
import { audioEngine } from "@entities/audio-engine";
import { usePlaybackControl } from "@features/playback-control";
import { useEffect, useRef, useState } from "react";

const KEYS = ["1", "2", "3", "+", "4", "5", "6", "-", "7", "8", "9", "GO", "CLR", "0", ".", "◀"];

export function FlightDataRecorder() {
  const time = usePlaybackStore((s) => s.time);
  const duration = usePlaybackStore((s) => s.duration);
  const volume = usePlaybackStore((s) => s.volume);
  const vuL = usePlaybackStore((s) => s.vuL);
  const vuR = usePlaybackStore((s) => s.vuR);
  const trackIdx = usePlaybackStore((s) => s.trackIdx);
  const tracks = useTrackStore((s) => s.tracks);
  const { loadTrack } = usePlaybackControl();

  const [buf, setBuf] = useState("");
  const lastKeyRef = useRef<number>(0);

  useEffect(() => {
    if (!buf) return;
    const id = window.setTimeout(() => {
      if (Date.now() - lastKeyRef.current > 1500) setBuf("");
    }, 1600);
    return () => window.clearTimeout(id);
  }, [buf]);

  const onKey = (k: string) => {
    lastKeyRef.current = Date.now();
    if (k === "CLR") {
      setBuf("");
      return;
    }
    if (k === "◀") {
      setBuf((b) => b.slice(0, -1));
      return;
    }
    if (k === "GO") {
      const target = parseInt(buf, 10) - 1;
      if (!Number.isNaN(target) && target >= 0 && target < tracks.length) {
        loadTrack(target);
        setTimeout(() => audioEngine.play(), 80);
      }
      setBuf("");
      return;
    }
    if (k === "+") {
      const target = (trackIdx + 1) % Math.max(1, tracks.length);
      loadTrack(target);
      setTimeout(() => audioEngine.play(), 80);
      return;
    }
    if (k === "-") {
      const target = (trackIdx - 1 + tracks.length) % Math.max(1, tracks.length);
      loadTrack(target);
      setTimeout(() => audioEngine.play(), 80);
      return;
    }
    if (/^[0-9]$/.test(k) || k === ".") {
      setBuf((b) => (b + k).slice(0, 4));
    }
  };

  const readouts: Array<[string, string | number]> = [
    ["ELAPSED", fmtTime(time)],
    ["REMAIN", fmtTime(Math.max(0, duration - time))],
    ["VOL %", Math.round(volume * 100).toString().padStart(3, "0")],
    ["BPM", Math.floor(80 + (vuL + vuR) * 120).toString().padStart(3, "0")],
    ["TRK NO", String(trackIdx + 1).padStart(2, "0")],
    ["QUEUE", String(Math.max(0, tracks.length - trackIdx - 1)).padStart(2, "0")],
    ["L dB", `${(vuL * 12 - 6).toFixed(1)}`],
    ["R dB", `${(vuR * 12 - 6).toFixed(1)}`],
  ];

  return (
    <Panel style={{ padding: 12 }}>
      <div className="stencil" style={{ marginBottom: 8 }}>
        FLIGHT DATA RECORDER
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
        {readouts.map(([k, v]) => (
          <NumericReadout key={k} label={k} value={v} />
        ))}
      </div>
      <div style={{ marginTop: 10 }}>
        <div className="stencil" style={{ fontSize: 8, marginBottom: 4 }}>
          JUMP TO TRACK · KEYPAD {buf && `· ${buf}`}
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 4 }}>
          {KEYS.map((k) => (
            <KeypadButton
              key={k}
              label={k}
              accent={["+", "-", "GO", "CLR", "◀"].includes(k)}
              onClick={() => onKey(k)}
            />
          ))}
        </div>
      </div>
    </Panel>
  );
}
