import { useEffect } from "react";
import { usePlaybackStore } from "@entities/playback";
import { audioEngine } from "./engine";

/**
 * Drives the per-frame state pump: time, spectrum, VU.
 * Mounted exactly once at the app root.
 */
export function useAudioLoop() {
  useEffect(() => {
    let raf = 0;
    const tick = () => {
      const setTime = usePlaybackStore.getState().setTime;
      const setDuration = usePlaybackStore.getState().setDuration;
      const setSpectrum = usePlaybackStore.getState().setSpectrum;
      const setVu = usePlaybackStore.getState().setVu;
      const playing = usePlaybackStore.getState().playing;

      setTime(audioEngine.currentTime);
      setDuration(audioEngine.duration || 0);

      const an = audioEngine.analyserNode;
      if (an) {
        const buf = new Uint8Array(an.frequencyBinCount);
        an.getByteFrequencyData(buf);
        const bands = 28;
        const out = new Array<number>(bands);
        const len = buf.length;
        for (let i = 0; i < bands; i++) {
          const start = Math.floor(Math.pow(i / bands, 1.6) * len);
          const end = Math.floor(Math.pow((i + 1) / bands, 1.6) * len);
          let s = 0;
          let n = 0;
          for (let j = start; j < end && j < len; j++) {
            s += buf[j];
            n++;
          }
          out[i] = n ? s / n / 255 : 0;
        }
        setSpectrum(out);

        const tdat = new Uint8Array(an.fftSize);
        an.getByteTimeDomainData(tdat);
        let max = 0;
        for (let i = 0; i < tdat.length; i++) {
          const v = Math.abs(tdat[i] - 128) / 128;
          if (v > max) max = v;
        }
        const prev = usePlaybackStore.getState();
        setVu(prev.vuL * 0.7 + max * 0.3, prev.vuR * 0.7 + max * 0.27);
      } else if (playing) {
        const fake = Array.from({ length: 28 }, () => Math.random() * 0.7 + 0.1);
        setSpectrum(fake);
        setVu(0.4 + Math.random() * 0.4, 0.4 + Math.random() * 0.4);
      } else {
        const prev = usePlaybackStore.getState();
        setSpectrum(prev.spectrum.map((v) => v * 0.85));
        setVu(prev.vuL * 0.85, prev.vuR * 0.85);
      }

      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);
}
