import { Panel } from "@shared/ui/panel";
import { Annunc } from "@shared/ui/annunc";
import { usePlaybackStore } from "@entities/playback";
import { useTrackStore } from "@entities/track";

export function AnnunciatorPanel() {
  const playing = usePlaybackStore((s) => s.playing);
  const trackIdx = usePlaybackStore((s) => s.trackIdx);
  const muted = usePlaybackStore((s) => s.muted);
  const shuffle = usePlaybackStore((s) => s.shuffle);
  const repeat = usePlaybackStore((s) => s.repeat);
  const hiFi = usePlaybackStore((s) => s.hiFi);
  const dolby = usePlaybackStore((s) => s.dolby);
  const normalizer = usePlaybackStore((s) => s.normalizer);
  const crossfade = usePlaybackStore((s) => s.crossfade);
  const autoMix = usePlaybackStore((s) => s.autoMix);
  const mode = usePlaybackStore((s) => s.mode);
  const alarm = usePlaybackStore((s) => s.alarm);
  const setAlarm = usePlaybackStore((s) => s.setAlarm);

  const tracks = useTrackStore((s) => s.tracks);
  const currentTrack = trackIdx >= 0 ? tracks[trackIdx] : null;

  return (
    <Panel style={{ padding: 12 }}>
      <div className="stencil" style={{ marginBottom: 8, textAlign: "center" }}>
        MASTER WARNING / CAUTION
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 4 }}>
        <Annunc on={alarm} color="red" onClick={() => setAlarm(!alarm)}>ALARM</Annunc>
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
        <Annunc on={mode === "lyrics"} color="amber">LRC</Annunc>
      </div>
    </Panel>
  );
}
