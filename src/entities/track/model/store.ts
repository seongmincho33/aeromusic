import { create } from "zustand";
import type { Track } from "./types";

type TrackStore = {
  tracks: Track[];
  appendTracks: (next: Track[]) => void;
  clearTracks: () => void;
  removeTrack: (id: string) => void;
  updateTrackLrc: (id: string, lrc: string) => void;
};

export const useTrackStore = create<TrackStore>((set) => ({
  tracks: [],
  appendTracks: (next) => set((s) => ({ tracks: [...s.tracks, ...next] })),
  clearTracks: () => set({ tracks: [] }),
  removeTrack: (id) =>
    set((s) => ({ tracks: s.tracks.filter((t) => t.id !== id) })),
  updateTrackLrc: (id, lrc) =>
    set((s) => ({
      tracks: s.tracks.map((t) => (t.id === id ? { ...t, lrc } : t)),
    })),
}));
