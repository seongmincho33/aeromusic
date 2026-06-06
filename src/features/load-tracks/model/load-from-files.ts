import type { Track } from "@entities/track";

const AUDIO_RX = /\.(mp3|wav|ogg|m4a|flac|aac|opus)$/i;
const LRC_RX = /\.lrc$/i;

export async function tracksFromFileList(files: FileList | File[]): Promise<Track[]> {
  const arr = Array.from(files);
  const audios = arr.filter((f) => f.type.startsWith("audio/") || AUDIO_RX.test(f.name));
  const lrcs = arr.filter((f) => LRC_RX.test(f.name) || f.type === "text/plain");
  const imgs = arr.filter((f) => f.type.startsWith("image/"));

  const built = await Promise.all(
    audios.map(async (f, i) => {
      const baseName = f.name.replace(/\.[^.]+$/, "").toLowerCase();
      const lrcMatch = lrcs.find(
        (l) => l.name.replace(/\.[^.]+$/, "").toLowerCase() === baseName,
      );
      const imgMatch =
        imgs.find((im) => im.name.replace(/\.[^.]+$/, "").toLowerCase() === baseName) ??
        imgs[0];
      const lrcText = lrcMatch ? await lrcMatch.text() : "";
      return {
        id: `${Date.now()}-${i}-${f.name}`,
        name: f.name.replace(/\.[^.]+$/, ""),
        artist: "UNKNOWN",
        album: "LOCAL MEDIA",
        url: URL.createObjectURL(f),
        path: null,
        coverUrl: imgMatch ? URL.createObjectURL(imgMatch) : null,
        lrc: lrcText,
        playlist: null,
      } satisfies Track;
    }),
  );
  return built;
}
