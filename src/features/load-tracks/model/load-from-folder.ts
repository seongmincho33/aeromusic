import { invoke, convertFileSrc } from "@tauri-apps/api/core";
import { open } from "@tauri-apps/plugin-dialog";
import type { Track } from "@entities/track";

type ScannedTrack = {
  path: string;
  name: string;
  size: number;
  lrc_path: string | null;
  cover_path: string | null;
  playlist: string | null;
};

export async function pickAndScanFolder(): Promise<Track[]> {
  const selected = await open({ directory: true, multiple: false });
  if (!selected || typeof selected !== "string") return [];
  return scanFolder(selected);
}

export async function scanFolder(folder: string): Promise<Track[]> {
  const scanned = await invoke<ScannedTrack[]>("scan_music_folder", { folder });
  const tracks: Track[] = [];
  for (let i = 0; i < scanned.length; i++) {
    const s = scanned[i];
    let lrc = "";
    if (s.lrc_path) {
      try {
        lrc = await invoke<string>("read_text_file", { path: s.lrc_path });
      } catch {
        lrc = "";
      }
    }
    tracks.push({
      id: `${s.path}-${i}`,
      name: s.name,
      artist: "UNKNOWN",
      album: s.playlist ?? "LOCAL MEDIA",
      url: convertFileSrc(s.path),
      path: s.path,
      coverUrl: s.cover_path ? convertFileSrc(s.cover_path) : null,
      lrc,
      playlist: s.playlist,
    });
  }
  return tracks;
}
