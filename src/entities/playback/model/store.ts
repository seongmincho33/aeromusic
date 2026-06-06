import { create } from "zustand";

export type PlaybackMode = "horizon" | "lyrics" | "spectrum" | "cover" | "copilot";

type PlaybackStore = {
  trackIdx: number;
  playing: boolean;
  time: number;
  duration: number;
  volume: number;
  muted: boolean;
  shuffle: boolean;
  repeat: boolean;
  alarm: boolean;
  mode: PlaybackMode;

  // EQ + tone
  eq: Record<string, number>;
  bass: number;
  treble: number;
  balance: number;
  reverb: number;

  // System toggles
  hiFi: boolean;
  dolby: boolean;
  autoMix: boolean;
  crossfade: boolean;
  normalizer: boolean;

  // Live audio metrics (driven by audio-engine)
  spectrum: number[];
  vuL: number;
  vuR: number;

  setTrackIdx: (idx: number) => void;
  setPlaying: (v: boolean) => void;
  setTime: (v: number) => void;
  setDuration: (v: number) => void;
  setVolume: (v: number) => void;
  setMuted: (v: boolean) => void;
  setShuffle: (v: boolean) => void;
  setRepeat: (v: boolean) => void;
  setAlarm: (v: boolean) => void;
  setMode: (m: PlaybackMode) => void;

  setEqBand: (band: string, value: number) => void;
  setBass: (v: number) => void;
  setTreble: (v: number) => void;
  setBalance: (v: number) => void;
  setReverb: (v: number) => void;

  setHiFi: (v: boolean) => void;
  setDolby: (v: boolean) => void;
  setAutoMix: (v: boolean) => void;
  setCrossfade: (v: boolean) => void;
  setNormalizer: (v: boolean) => void;

  setSpectrum: (s: number[]) => void;
  setVu: (l: number, r: number) => void;
};

export const usePlaybackStore = create<PlaybackStore>((set) => ({
  trackIdx: -1,
  playing: false,
  time: 0,
  duration: 0,
  volume: 0.75,
  muted: false,
  shuffle: false,
  repeat: false,
  alarm: false,
  mode: "horizon",

  eq: { "60": 0.5, "170": 0.5, "350": 0.5, "1k": 0.5, "3k": 0.5, "6k": 0.5, "12k": 0.5 },
  bass: 0.4,
  treble: 0.5,
  balance: 0.5,
  reverb: 0.2,

  hiFi: true,
  dolby: false,
  autoMix: true,
  crossfade: false,
  normalizer: true,

  spectrum: Array(28).fill(0),
  vuL: 0,
  vuR: 0,

  setTrackIdx: (idx) => set({ trackIdx: idx }),
  setPlaying: (v) => set({ playing: v }),
  setTime: (v) => set({ time: v }),
  setDuration: (v) => set({ duration: v }),
  setVolume: (v) => set({ volume: v }),
  setMuted: (v) => set({ muted: v }),
  setShuffle: (v) => set({ shuffle: v }),
  setRepeat: (v) => set({ repeat: v }),
  setAlarm: (v) => set({ alarm: v }),
  setMode: (m) => set({ mode: m }),

  setEqBand: (band, value) => set((s) => ({ eq: { ...s.eq, [band]: value } })),
  setBass: (v) => set({ bass: v }),
  setTreble: (v) => set({ treble: v }),
  setBalance: (v) => set({ balance: v }),
  setReverb: (v) => set({ reverb: v }),

  setHiFi: (v) => set({ hiFi: v }),
  setDolby: (v) => set({ dolby: v }),
  setAutoMix: (v) => set({ autoMix: v }),
  setCrossfade: (v) => set({ crossfade: v }),
  setNormalizer: (v) => set({ normalizer: v }),

  setSpectrum: (s) => set({ spectrum: s }),
  setVu: (l, r) => set({ vuL: l, vuR: r }),
}));
