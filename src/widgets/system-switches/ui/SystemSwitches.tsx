import { Panel } from "@shared/ui/panel";
import { LedDot, type LedColor } from "@shared/ui/led-dot";
import { ToggleSwitch } from "@shared/ui/toggle-switch";
import { usePlaybackStore } from "@entities/playback";

const LED_COLORS: LedColor[] = [
  "red", "amber", "green", "green", "amber", "red", "amber",
  "green", "green", "blue", "blue", "amber", "green", "red",
];

export function SystemSwitches() {
  const time = usePlaybackStore((s) => s.time);
  const hiFi = usePlaybackStore((s) => s.hiFi);
  const setHiFi = usePlaybackStore((s) => s.setHiFi);
  const dolby = usePlaybackStore((s) => s.dolby);
  const setDolby = usePlaybackStore((s) => s.setDolby);
  const autoMix = usePlaybackStore((s) => s.autoMix);
  const setAutoMix = usePlaybackStore((s) => s.setAutoMix);
  const crossfade = usePlaybackStore((s) => s.crossfade);
  const setCrossfade = usePlaybackStore((s) => s.setCrossfade);
  const normalizer = usePlaybackStore((s) => s.normalizer);
  const setNormalizer = usePlaybackStore((s) => s.setNormalizer);
  const shuffle = usePlaybackStore((s) => s.shuffle);
  const setShuffle = usePlaybackStore((s) => s.setShuffle);
  const repeat = usePlaybackStore((s) => s.repeat);
  const setRepeat = usePlaybackStore((s) => s.setRepeat);
  const muted = usePlaybackStore((s) => s.muted);
  const setMuted = usePlaybackStore((s) => s.setMuted);
  const alarm = usePlaybackStore((s) => s.alarm);
  const setAlarm = usePlaybackStore((s) => s.setAlarm);

  const flickerStep = Math.floor(time * 8);

  return (
    <Panel style={{ width: "100%", padding: 12 }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 12,
        }}
      >
        <div className="stencil">SYSTEM SWITCHES</div>
        <div style={{ display: "flex", gap: 6 }}>
          {LED_COLORS.map((color, i) => (
            <LedDot
              key={i}
              on
              color={color}
              opacity={(i + flickerStep) % 3 === 0 ? 1 : 0.45}
            />
          ))}
        </div>
      </div>
      <div style={{ display: "flex", justifyContent: "space-around", marginTop: 10, gap: 8 }}>
        <ToggleSwitch value={hiFi} onChange={setHiFi} label="HI-FI" />
        <ToggleSwitch value={dolby} onChange={setDolby} label="DOLBY" />
        <ToggleSwitch value={autoMix} onChange={setAutoMix} label="AUTOMIX" />
        <ToggleSwitch value={crossfade} onChange={setCrossfade} label="XFADE" />
        <ToggleSwitch value={normalizer} onChange={setNormalizer} label="NORM" />
        <ToggleSwitch value={shuffle} onChange={setShuffle} label="SHFL" />
        <ToggleSwitch value={repeat} onChange={setRepeat} label="RPT" />
        <ToggleSwitch value={muted} onChange={setMuted} label="MUTE" />
        <ToggleSwitch value={!alarm} onChange={(v) => setAlarm(!v)} label="ARM" />
      </div>
    </Panel>
  );
}
