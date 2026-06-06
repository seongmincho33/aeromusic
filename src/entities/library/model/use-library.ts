import { useCallback } from "react";
import { invoke, convertFileSrc } from "@tauri-apps/api/core";
import { audioEngine } from "@entities/audio-engine";
import { usePlaybackStore } from "@entities/playback";
import { useTrackStore, type Track } from "@entities/track";
import { useLibraryStore, type ToolStatus } from "./store";

type ScannedTrack = {
  path: string;
  name: string;
  size: number;
  lrc_path: string | null;
  cover_path: string | null;
  playlist: string | null;
};

const isTauri = (): boolean =>
  typeof window !== "undefined" &&
  Boolean(
    (window as unknown as { __TAURI_INTERNALS__?: unknown }).__TAURI_INTERNALS__,
  );

async function readLrc(path: string | null): Promise<string> {
  if (!path) return "";
  try {
    return await invoke<string>("read_text_file", { path });
  } catch {
    return "";
  }
}

export function useLibrary() {
  const setMusicDir = useLibraryStore((s) => s.setMusicDir);
  const setTools = useLibraryStore((s) => s.setTools);

  const bootstrap = useCallback(async () => {
    if (!isTauri()) return;
    try {
      const tools = await invoke<ToolStatus>("ensure_tools");
      setTools(tools);
    } catch (err) {
      console.warn("ensure_tools failed", err);
    }
    try {
      const dir = await invoke<string>("music_dir");
      setMusicDir(dir);
    } catch (err) {
      console.warn("music_dir failed", err);
    }
    await rescan();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const rescan = useCallback(async () => {
    if (!isTauri()) return;
    let scanned: ScannedTrack[] = [];
    try {
      scanned = await invoke<ScannedTrack[]>("rescan_library");
    } catch (err) {
      console.warn("rescan_library failed", err);
      return;
    }
    const tracks: Track[] = await Promise.all(
      scanned.map(async (s, i) => ({
        id: `${s.path}-${i}`,
        name: s.name,
        artist: "UNKNOWN",
        album: s.playlist ?? "LOCAL MEDIA",
        url: convertFileSrc(s.path),
        path: s.path,
        coverUrl: s.cover_path ? convertFileSrc(s.cover_path) : null,
        lrc: await readLrc(s.lrc_path),
        playlist: s.playlist,
      })),
    );

    const prevTracks = useTrackStore.getState().tracks;
    const prevIdx = usePlaybackStore.getState().trackIdx;
    const prevId = prevIdx >= 0 ? prevTracks[prevIdx]?.id : undefined;

    useTrackStore.setState({ tracks });

    if (tracks.length > 0) {
      const nextIdx =
        prevId !== undefined
          ? tracks.findIndex((t) => t.id === prevId)
          : -1;
      if (nextIdx >= 0) {
        usePlaybackStore.getState().setTrackIdx(nextIdx);
      } else if (prevIdx === -1) {
        // first load — preselect index 0 without auto-playing
        usePlaybackStore.getState().setTrackIdx(0);
        audioEngine.load(tracks[0].url);
      } else {
        usePlaybackStore.getState().setTrackIdx(0);
      }
    } else {
      usePlaybackStore.getState().setTrackIdx(-1);
    }
  }, []);

  return { bootstrap, rescan };
}
