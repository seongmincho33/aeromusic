import { useCallback } from "react";
import { invoke } from "@tauri-apps/api/core";
import { useTrackStore, type Track } from "@entities/track";

const isTauri = (): boolean =>
  typeof window !== "undefined" &&
  Boolean((window as unknown as { __TAURI_INTERNALS__?: unknown }).__TAURI_INTERNALS__);

type SaveResult = { ok: true; lrcPath: string | null } | { ok: false; error: string };

export function useLyricsEdit() {
  const updateTrackLrc = useTrackStore((s) => s.updateTrackLrc);

  const save = useCallback(
    async (track: Track, text: string): Promise<SaveResult> => {
      if (!isTauri()) {
        // browser fallback: keep in memory only
        updateTrackLrc(track.id, text);
        return { ok: true, lrcPath: null };
      }
      if (!track.path) {
        return { ok: false, error: "track has no filesystem path (use LOAD to import)" };
      }
      try {
        const lrcPath = await invoke<string | null>("save_lyrics", {
          audioPath: track.path,
          text,
        });
        updateTrackLrc(track.id, text);
        return { ok: true, lrcPath };
      } catch (err) {
        return { ok: false, error: err instanceof Error ? err.message : String(err) };
      }
    },
    [updateTrackLrc],
  );

  return { save };
}
