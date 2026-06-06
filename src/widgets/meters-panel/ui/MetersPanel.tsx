import { InstrumentBezel } from "@shared/ui/instrument-bezel";
import { RoundDial } from "@shared/ui/round-dial";
import { usePlaybackStore } from "@entities/playback";

const VU_LABELS = ["-∞", "-30", "-20", "-10", "-6", "-3", "0", "+3", "+6", "+9", "+12"];

export function MetersPanel() {
  const time = usePlaybackStore((s) => s.time);
  const volume = usePlaybackStore((s) => s.volume);
  const vuL = usePlaybackStore((s) => s.vuL);
  const vuR = usePlaybackStore((s) => s.vuR);

  return (
    <>
      <div style={{ display: "flex", gap: 8 }}>
        <InstrumentBezel size={162} label="TEMPO · BPM" tag="N1">
          <RoundDial
            size={162}
            value={Math.min(1, ((time % 60) / 60) * 0.6 + 0.3)}
            ticks={9}
            minorTicks={5}
            labels={["0", "40", "80", "120", "160", "200", "240", "280", "320"]}
            redArc={[0.85, 1]}
            greenArc={[0.3, 0.7]}
            innerTopLabel="BPM × 10"
            innerLabel={Math.floor(80 + (vuL + vuR) * 120).toString().padStart(3, "0")}
            innerSubLabel="BEATS"
          />
        </InstrumentBezel>
        <InstrumentBezel size={162} label="OUTPUT · dB" tag="VU-L">
          <RoundDial
            size={162}
            value={vuL}
            ticks={10}
            minorTicks={5}
            labels={VU_LABELS}
            redArc={[0.78, 1]}
            amberArc={[0.65, 0.78]}
            greenArc={[0, 0.65]}
            needle="amber"
            innerLabel={`${(vuL * 12 - 6).toFixed(1)} dB`}
            innerSubLabel="LEFT"
          />
        </InstrumentBezel>
      </div>
      <div style={{ display: "flex", gap: 8 }}>
        <InstrumentBezel size={162} label="OUTPUT · dB" tag="VU-R">
          <RoundDial
            size={162}
            value={vuR}
            ticks={10}
            minorTicks={5}
            labels={VU_LABELS}
            redArc={[0.78, 1]}
            amberArc={[0.65, 0.78]}
            greenArc={[0, 0.65]}
            needle="amber"
            innerLabel={`${(vuR * 12 - 6).toFixed(1)} dB`}
            innerSubLabel="RIGHT"
          />
        </InstrumentBezel>
        <InstrumentBezel size={162} label="VOLUME · MASTER" tag="VOL">
          <RoundDial
            size={162}
            value={volume}
            ticks={11}
            minorTicks={5}
            labels={["0", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10"]}
            redArc={[0.85, 1]}
            innerTopLabel="dB ATTEN"
            innerLabel={Math.round(volume * 100).toString().padStart(3, "0")}
            innerSubLabel="× 100"
          />
        </InstrumentBezel>
      </div>
    </>
  );
}
