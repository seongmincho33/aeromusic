import { Panel } from "@shared/ui/panel";
import { MixerSlider } from "@shared/ui/mixer-slider";
import { Knob } from "@shared/ui/knob";
import { usePlaybackStore } from "@entities/playback";

export function EqPanel() {
  const eq = usePlaybackStore((s) => s.eq);
  const setEqBand = usePlaybackStore((s) => s.setEqBand);
  const bass = usePlaybackStore((s) => s.bass);
  const setBass = usePlaybackStore((s) => s.setBass);
  const treble = usePlaybackStore((s) => s.treble);
  const setTreble = usePlaybackStore((s) => s.setTreble);
  const balance = usePlaybackStore((s) => s.balance);
  const setBalance = usePlaybackStore((s) => s.setBalance);
  const reverb = usePlaybackStore((s) => s.reverb);
  const setReverb = usePlaybackStore((s) => s.setReverb);

  return (
    <Panel style={{ padding: 12 }}>
      <div className="stencil" style={{ marginBottom: 8, textAlign: "center" }}>
        EQUALIZER · 7-BAND PARAMETRIC
      </div>
      <div style={{ display: "flex", justifyContent: "space-around", alignItems: "flex-end" }}>
        {Object.keys(eq).map((band) => (
          <MixerSlider
            key={band}
            value={eq[band]}
            label={band}
            onChange={(v) => setEqBand(band, v)}
            height={90}
          />
        ))}
      </div>
      <div style={{ display: "flex", justifyContent: "space-around", marginTop: 12, gap: 4 }}>
        <Knob size={42} value={bass} label="BASS" onChange={setBass} />
        <Knob size={42} value={treble} label="TRBL" onChange={setTreble} />
        <Knob size={42} value={balance} label="BAL" onChange={setBalance} />
        <Knob size={42} value={reverb} label="REV" onChange={setReverb} />
      </div>
    </Panel>
  );
}
