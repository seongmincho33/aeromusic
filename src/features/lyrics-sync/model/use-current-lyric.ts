import { useMemo } from "react";
import { usePlaybackStore } from "@entities/playback";
import { useTrackStore } from "@entities/track";
import { parseLRC } from "@shared/lib/parse-lrc";

export function useCurrentLyric(): { current: string | null; next: string } {
  const idx = usePlaybackStore((s) => s.trackIdx);
  const time = usePlaybackStore((s) => s.time);
  const tracks = useTrackStore((s) => s.tracks);
  const track = idx >= 0 ? tracks[idx] : null;

  const lines = useMemo(() => (track ? parseLRC(track.lrc) : []), [track]);

  return useMemo(() => {
    if (lines.length === 0) return { current: null, next: "" };
    let i = -1;
    for (let k = 0; k < lines.length; k++) {
      if (lines[k].time <= time) i = k;
      else break;
    }
    const current = i >= 0 ? lines[i].text : (lines[0]?.text ?? null);
    const next = i + 1 < lines.length ? lines[i + 1].text : "";
    return { current, next };
  }, [lines, time]);
}
