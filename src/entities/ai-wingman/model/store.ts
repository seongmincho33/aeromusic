import { create } from "zustand";

export type WingmanMode = "similar" | "mood" | "genre" | "wild";

/** A single AI-recommended target on the radar. distance/angle are normalized. */
export type WingmanTarget = {
  /** Stable id — usually the matching library trackId; synthesized when AI suggests an unknown. */
  id: string;
  /** Human-readable name shown on the radar / readout. */
  name: string;
  /** 0..1 — closer to 1 means stronger AI confidence; mapped to inverse radar distance. */
  similarity: number;
  /** -1..+1 — BPM delta vs current track; mapped to radar angle. */
  bpmDelta: number;
  /** One-line natural language reason for the recommendation. */
  reason: string;
  /** Optional library trackIdx if this target maps to a local file. */
  trackIdx: number | null;
};

/** Library-health style report computed locally from the track store. */
export type WingmanIntel = {
  total: number;
  withoutLrc: number;
  withoutCover: number;
  duplicates: number;
  playlists: number;
  lastComputedAt: number;
};

type WingmanStore = {
  off: boolean;
  mode: WingmanMode;
  targets: WingmanTarget[];
  lockedIdx: number | null;
  selectedIdx: number;
  scanning: boolean;
  lastScannedAt: number;
  intel: WingmanIntel;
  whyOpen: boolean;

  setOff: (v: boolean) => void;
  setMode: (m: WingmanMode) => void;
  setTargets: (t: WingmanTarget[]) => void;
  setSelectedIdx: (idx: number) => void;
  toggleLock: (idx: number) => void;
  setScanning: (v: boolean) => void;
  setIntel: (i: WingmanIntel) => void;
  setWhyOpen: (v: boolean) => void;
};

export const useWingmanStore = create<WingmanStore>((set) => ({
  // Default OFF so the AI doesn't fire a Claude call on every track change.
  // User toggles it ON via the TOP[4] OFF softkey when they actually want
  // recommendations.
  off: true,
  mode: "similar",
  targets: [],
  lockedIdx: null,
  selectedIdx: 0,
  scanning: false,
  lastScannedAt: 0,
  intel: { total: 0, withoutLrc: 0, withoutCover: 0, duplicates: 0, playlists: 0, lastComputedAt: 0 },
  whyOpen: false,

  setOff: (v) => set({ off: v, whyOpen: false }),
  setMode: (m) => set({ mode: m }),
  setTargets: (t) => set({ targets: t, selectedIdx: 0, lockedIdx: null, lastScannedAt: Date.now() }),
  setSelectedIdx: (idx) => set({ selectedIdx: idx, whyOpen: false }),
  toggleLock: (idx) => set((s) => ({ lockedIdx: s.lockedIdx === idx ? null : idx })),
  setScanning: (v) => set({ scanning: v }),
  setIntel: (i) => set({ intel: i }),
  setWhyOpen: (v) => set({ whyOpen: v }),
}));
