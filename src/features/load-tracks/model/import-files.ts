import { invoke } from "@tauri-apps/api/core";
import { open } from "@tauri-apps/plugin-dialog";

export async function pickAndImportFiles(
  playlist?: string | null,
): Promise<string[]> {
  const selected = await open({
    multiple: true,
    directory: false,
    filters: [
      {
        name: "Audio",
        extensions: ["mp3", "wav", "ogg", "m4a", "flac", "aac", "opus"],
      },
      { name: "Lyrics", extensions: ["lrc"] },
      { name: "Cover", extensions: ["jpg", "jpeg", "png", "webp"] },
    ],
  });
  if (!selected) return [];
  const paths = Array.isArray(selected) ? selected : [selected];
  if (paths.length === 0) return [];
  return invoke<string[]>("import_files", { paths, playlist: playlist ?? null });
}
