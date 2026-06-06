import { useEffect, useRef } from "react";
import { audioEngine, useAudioLoop } from "@entities/audio-engine";
import { useLibrary } from "@entities/library";
import { useVolumeSync } from "@features/volume-control";
import { usePlaybackControl } from "@features/playback-control";
import { useLoadTracks } from "@features/load-tracks";
import { useYtImportListeners } from "@features/yt-import";
import { useClaudeListeners } from "@features/claude-chat";

/**
 * Hosts the singleton <audio> element and the file input. Only one of these
 * exists in the entire app; widgets reach into the audio engine via stores
 * instead of mounting their own elements.
 */
export function AudioMount() {
  const ref = useRef<HTMLAudioElement | null>(null);
  const { onAudioEnded } = usePlaybackControl();
  const { onPickFiles } = useLoadTracks();
  const { bootstrap } = useLibrary();

  useAudioLoop();
  useVolumeSync();
  useYtImportListeners();
  useClaudeListeners();

  useEffect(() => {
    if (ref.current) audioEngine.attach(ref.current);
  }, []);

  useEffect(() => {
    void bootstrap();
  }, [bootstrap]);

  return (
    <>
      <audio ref={ref} onEnded={onAudioEnded} />
      <input
        id="av-file-input"
        type="file"
        multiple
        accept="audio/*,.mp3,.wav,.ogg,.m4a,.flac,.lrc,image/*"
        onChange={(e) => onPickFiles(e.target.files)}
      />
    </>
  );
}
