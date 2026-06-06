import { useCallback } from "react";
import { useLibrary } from "@entities/library";
import { audioEngine } from "@entities/audio-engine";
import { usePlaybackStore } from "@entities/playback";
import { useTrackStore } from "@entities/track";
import { tracksFromFileList } from "./load-from-files";
import { pickAndImportFiles } from "./import-files";

const isTauri = (): boolean =>
  typeof window !== "undefined" &&
  Boolean((window as unknown as { __TAURI_INTERNALS__?: unknown }).__TAURI_INTERNALS__);

export function useLoadTracks() {
  const { rescan } = useLibrary();

  const ingestBlob = useCallback(
    (incoming: Awaited<ReturnType<typeof tracksFromFileList>>) => {
      if (incoming.length === 0) return;
      const wasEmpty = useTrackStore.getState().tracks.length === 0;
      useTrackStore.getState().appendTracks(incoming);
      if (wasEmpty) {
        const first = useTrackStore.getState().tracks[0];
        if (first) {
          usePlaybackStore.getState().setTrackIdx(0);
          audioEngine.load(first.url);
        }
      }
    },
    [],
  );

  const onPickFiles = useCallback(
    async (files: FileList | null) => {
      if (!files) return;
      ingestBlob(await tracksFromFileList(files));
    },
    [ingestBlob],
  );

  /**
   * In Tauri: opens the system file picker, copies selected audio/lrc/cover
   * files into the managed `music/` library, then rescans. In a plain browser,
   * falls back to an in-memory file picker (blob URLs).
   */
  const onImport = useCallback(async () => {
    if (isTauri()) {
      try {
        const copied = await pickAndImportFiles(null);
        if (copied.length > 0) {
          await rescan();
        }
      } catch (err) {
        console.warn("import_files failed", err);
      }
    } else {
      document.getElementById("av-file-input")?.click();
    }
  }, [rescan]);

  return { onPickFiles, onImport };
}
