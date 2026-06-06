import { InstrumentBezel } from "@shared/ui/instrument-bezel";
import { RoundDial } from "@shared/ui/round-dial";
import { fmtTime } from "@shared/lib/format-time";
import { usePlaybackStore } from "@entities/playback";

export function InstrumentsRight() {
  const time = usePlaybackStore((s) => s.time);
  const duration = usePlaybackStore((s) => s.duration);
  const hiFi = usePlaybackStore((s) => s.hiFi);
  const vuL = usePlaybackStore((s) => s.vuL);
  const vuR = usePlaybackStore((s) => s.vuR);

  const progress = duration ? time / duration : 0;

  return (
    <>
      <div style={{ display: "flex", gap: 8 }}>
        <InstrumentBezel size={162} label="POS · TRACK CURSOR" tag="HSI">
          <RoundDial
            size={162}
            value={progress}
            ticks={12}
            minorTicks={3}
            labels={["N", "3", "6", "E", "12", "15", "S", "21", "24", "W", "30", "33"]}
            amberArc={[0, progress]}
            needle="white"
            innerTopLabel="ELAPSED"
            innerLabel={fmtTime(time)}
            innerSubLabel={`/ ${fmtTime(duration)}`}
          />
        </InstrumentBezel>
        <InstrumentBezel size={162} label="ALT · BIT RATE" tag="ALT">
          <RoundDial
            size={162}
            value={hiFi ? 0.92 : 0.5}
            ticks={10}
            minorTicks={5}
            labels={["0", "64", "96", "128", "160", "192", "256", "320", "512", "768", "1k"]}
            greenArc={[0.5, 0.85]}
            redArc={[0.95, 1]}
            innerTopLabel="kbps"
            innerLabel={hiFi ? "320" : "128"}
            innerSubLabel="MP3 · CBR"
          />
        </InstrumentBezel>
      </div>
      <div style={{ display: "flex", gap: 8 }}>
        <InstrumentBezel size={162} label="SAMPLE · kHz" tag="FS">
          <RoundDial
            size={162}
            value={hiFi ? 0.88 : 0.45}
            ticks={6}
            minorTicks={4}
            labels={["8", "16", "22", "32", "44.1", "48", "96"]}
            innerTopLabel="kHz"
            innerLabel={hiFi ? "44.1" : "22.05"}
            innerSubLabel="SAMPLE RATE"
          />
        </InstrumentBezel>
        <InstrumentBezel size={162} label="SIGNAL · STR" tag="DB">
          <RoundDial
            size={162}
            value={Math.min(1, vuL * 0.7 + vuR * 0.3 + 0.1)}
            ticks={10}
            minorTicks={5}
            labels={["0", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10"]}
            redArc={[0.85, 1]}
            amberArc={[0.7, 0.85]}
            greenArc={[0, 0.7]}
            needle="white"
            innerTopLabel="STEREO"
            innerLabel="L+R"
            innerSubLabel="dBFS"
          />
        </InstrumentBezel>
      </div>
    </>
  );
}
