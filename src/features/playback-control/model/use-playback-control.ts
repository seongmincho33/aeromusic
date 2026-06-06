import { useCallback } from "react";
import { audioEngine } from "@entities/audio-engine";
import { usePlaybackStore } from "@entities/playback";
import { useTrackStore } from "@entities/track";

export function usePlaybackControl() {
  const tracks = useTrackStore((s) => s.tracks);
  const trackIdx = usePlaybackStore((s) => s.trackIdx);
  const setTrackIdx = usePlaybackStore((s) => s.setTrackIdx);
  const shuffle = usePlaybackStore((s) => s.shuffle);
  const repeat = usePlaybackStore((s) => s.repeat);

  const loadTrack = useCallback(
    (idx: number, list = tracks) => {
      const target = list[idx];
      if (!target) return;
      setTrackIdx(idx);
      audioEngine.load(target.url);
    },
    [tracks, setTrackIdx],
  );

  const togglePlay = useCallback(async () => {
    if (!audioEngine.hasSource) {
      document.getElementById("av-file-input")?.click();
      return;
    }
    if (audioEngine.isPaused) {
      await audioEngine.play();
    } else {
      audioEngine.pause();
    }
  }, []);

  const stop = useCallback(() => {
    audioEngine.stop();
  }, []);

  const next = useCallback(async () => {
    if (!tracks.length) return;
    const n = shuffle
      ? Math.floor(Math.random() * tracks.length)
      : (trackIdx + 1) % tracks.length;
    loadTrack(n);
    setTimeout(() => audioEngine.play(), 80);
  }, [tracks.length, shuffle, trackIdx, loadTrack]);

  const prev = useCallback(async () => {
    if (!tracks.length) return;
    const n = (trackIdx - 1 + tracks.length) % tracks.length;
    loadTrack(n);
    setTimeout(() => audioEngine.play(), 80);
  }, [tracks.length, trackIdx, loadTrack]);

  const seek = useCallback((p: number) => audioEngine.seek(p), []);

  const onAudioEnded = useCallback(() => {
    if (repeat) {
      audioEngine.play();
      return;
    }
    next();
  }, [repeat, next]);

  return { loadTrack, togglePlay, stop, next, prev, seek, onAudioEnded };
}
