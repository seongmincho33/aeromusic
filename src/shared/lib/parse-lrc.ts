export type LrcLine = { time: number; text: string };

const LRC_TS_RX = /\[\d{1,2}:\d{1,2}(?:\.\d{1,3})?\]/;

export function isLrcFormatted(text: string | null | undefined): boolean {
  if (!text) return false;
  return LRC_TS_RX.test(text);
}

/**
 * Strip [mm:ss.xx] timestamps from an LRC body so a synced file can be
 * rendered as plain reading text without re-fetching from a different source.
 * Empty lines collapse so the result reads cleanly.
 */
export function stripLrcTimestamps(text: string | null | undefined): string {
  if (!text) return "";
  return text
    .split(/\r?\n/)
    .map((line) => line.replace(/\[\d{1,2}:\d{1,2}(?:\.\d{1,3})?\]/g, "").trim())
    .filter((line, i, arr) => !(line === "" && arr[i - 1] === ""))
    .join("\n")
    .trim();
}

export function parseLRC(text: string | null | undefined): LrcLine[] {
  if (!text) return [];
  const out: LrcLine[] = [];
  for (const raw of text.split(/\r?\n/)) {
    const matches = [...raw.matchAll(/\[(\d{1,2}):(\d{1,2})(?:\.(\d{1,3}))?\]/g)];
    if (matches.length === 0) continue;
    const txt = raw.replace(/\[[^\]]+\]/g, "").trim();
    for (const m of matches) {
      const min = parseInt(m[1], 10);
      const sec = parseInt(m[2], 10);
      const ms = m[3] ? parseInt(m[3].padEnd(3, "0"), 10) : 0;
      out.push({ time: min * 60 + sec + ms / 1000, text: txt });
    }
  }
  out.sort((a, b) => a.time - b.time);
  return out;
}
