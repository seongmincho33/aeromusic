export type Track = {
  id: string;
  name: string;
  artist: string;
  album: string;
  url: string;
  /** Absolute filesystem path for tracks managed by the Rust side. null when only a blob URL is available (browser fallback). */
  path: string | null;
  coverUrl: string | null;
  lrc: string;
  playlist: string | null;
};
