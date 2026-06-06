import { useEffect } from "react";
import { audioEngine } from "@entities/audio-engine";
import { usePlaybackStore } from "@entities/playback";

/** Mirror playback store's volume/muted onto the audio element. Mount once. */
export function useVolumeSync() {
  const volume = usePlaybackStore((s) => s.volume);
  const muted = usePlaybackStore((s) => s.muted);

  useEffect(() => {
    audioEngine.setVolume(volume);
  }, [volume]);

  useEffect(() => {
    audioEngine.setMuted(muted);
  }, [muted]);
}
