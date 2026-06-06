import { useCallback, useEffect, useRef } from "react";
import { invoke } from "@tauri-apps/api/core";
import { usePlaybackStore } from "@entities/playback";
import { useTrackStore, type Track } from "@entities/track";
import {
  useWingmanStore,
  type WingmanMode,
  type WingmanTarget,
} from "@entities/ai-wingman";

const DEBOUNCE_MS = 1500;
const MAX_LIBRARY_ROWS = 80;

const isTauri = (): boolean =>
  typeof window !== "undefined" &&
  Boolean((window as unknown as { __TAURI_INTERNALS__?: unknown }).__TAURI_INTERNALS__);

type ClaudeTarget = {
  trackId?: number | string | null;
  name?: string;
  similarity?: number;
  bpmDelta?: number;
  reason?: string;
};

/**
 * Subscribes to current track + mode changes and asks Claude (silent invoke)
 * for similar/mood/genre/wild recommendations. Debounced and cached so we
 * don't burn API calls on rapid skipping.
 *
 * Returns `scan(force?)` for OSB-driven manual re-scans.
 */
export function useReconScan() {
  const trackIdx = usePlaybackStore((s) => s.trackIdx);
  const tracks = useTrackStore((s) => s.tracks);
  const mode = useWingmanStore((s) => s.mode);
  const off = useWingmanStore((s) => s.off);
  const setTargets = useWingmanStore((s) => s.setTargets);
  const setScanning = useWingmanStore((s) => s.setScanning);

  const cacheRef = useRef<Map<string, WingmanTarget[]>>(new Map());
  const inflightRef = useRef<string | null>(null);
  const timerRef = useRef<number | null>(null);

  const scan = useCallback(
    async (force = false) => {
      if (off || !isTauri()) return;
      const current = trackIdx >= 0 ? tracks[trackIdx] : null;
      if (!current || tracks.length === 0) return;

      const cacheKey = `${current.id}::${mode}`;
      if (!force) {
        const cached = cacheRef.current.get(cacheKey);
        if (cached) {
          setTargets(cached);
          return;
        }
      } else {
        cacheRef.current.delete(cacheKey);
      }

      if (inflightRef.current === cacheKey) return;
      inflightRef.current = cacheKey;
      setScanning(true);

      try {
        const targets = await runScan(current, tracks, mode);
        cacheRef.current.set(cacheKey, targets);
        setTargets(targets);
      } catch (err) {
        console.warn("[wingman] scan failed", err);
      } finally {
        if (inflightRef.current === cacheKey) inflightRef.current = null;
        setScanning(false);
      }
    },
    [trackIdx, tracks, mode, off, setTargets, setScanning],
  );

  useEffect(() => {
    if (off) return;
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      void scan(false);
    }, DEBOUNCE_MS);
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [scan, off]);

  return { scan };
}

async function runScan(
  current: Track,
  library: Track[],
  mode: WingmanMode,
): Promise<WingmanTarget[]> {
  const trimmed = library.slice(0, MAX_LIBRARY_ROWS);
  const libraryLines = trimmed
    .map(
      (t, i) =>
        `[${i + 1}] ${t.name}${t.artist && t.artist !== "UNKNOWN" ? ` — ${t.artist}` : ""}`,
    )
    .join("\n");

  const prompt = buildPrompt(current, libraryLines, mode);
  const raw = await invoke<string>("query_claude", { prompt });
  const json = extractJson(raw);
  if (!json) return [];

  let parsed: { targets?: ClaudeTarget[] };
  try {
    parsed = JSON.parse(json) as { targets?: ClaudeTarget[] };
  } catch {
    return [];
  }
  const targets = parsed.targets ?? [];

  return targets
    .map((t) => normalizeTarget(t, trimmed))
    .filter((t): t is WingmanTarget => t !== null)
    .slice(0, 7);
}

function buildPrompt(current: Track, libraryLines: string, mode: WingmanMode): string {
  return [
    "You are WINGMAN, an autonomous music recommender embedded in a cockpit MFD.",
    "Return STRICT JSON only — no prose, no markdown, no code fences.",
    "",
    `Current track: "${current.name}"${
      current.artist && current.artist !== "UNKNOWN" ? ` by ${current.artist}` : ""
    }`,
    `Mode: ${mode}`,
    "",
    "Library (1-based index for trackId references):",
    libraryLines || "(empty)",
    "",
    "Return up to 7 recommendations. Prefer items from the library when reasonable;",
    "you may also propose external suggestions (set trackId to null then).",
    "Each target: trackId (1-based int OR null for external), name (string),",
    "similarity (0..1 confidence), bpmDelta (-1..+1, your tempo intuition),",
    "reason (one short sentence, <40 chars).",
    "",
    "Schema:",
    '{"targets":[{"trackId":number|null,"name":"...","similarity":0.0,"bpmDelta":0.0,"reason":"..."}]}',
  ].join("\n");
}

/**
 * Claude may wrap JSON in fences or include a leading sentence despite our prompt.
 * Extract the first {...} block we can find.
 */
function extractJson(raw: string): string | null {
  const trimmed = raw.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/);
  const candidate = fenced ? fenced[1].trim() : trimmed;
  const first = candidate.indexOf("{");
  const last = candidate.lastIndexOf("}");
  if (first === -1 || last === -1 || last <= first) return null;
  return candidate.slice(first, last + 1);
}

function normalizeTarget(t: ClaudeTarget, library: Track[]): WingmanTarget | null {
  const name = (t.name ?? "").trim();
  if (!name) return null;

  let trackIdx: number | null = null;
  if (typeof t.trackId === "number" && Number.isFinite(t.trackId)) {
    const i = Math.floor(t.trackId) - 1;
    if (i >= 0 && i < library.length) trackIdx = i;
  } else if (typeof t.trackId === "string") {
    const i = library.findIndex((tr) => tr.name === t.trackId || tr.id === t.trackId);
    if (i >= 0) trackIdx = i;
  }

  const similarity = clamp(t.similarity ?? 0.5, 0, 1);
  const bpmDelta = clamp(t.bpmDelta ?? 0, -1, 1);
  const reason = (t.reason ?? "").trim().slice(0, 60) || "no reason given";

  const id = trackIdx !== null ? library[trackIdx].id : `ext::${name}`;
  return { id, name, similarity, bpmDelta, reason, trackIdx };
}

function clamp(v: number, lo: number, hi: number) {
  return Math.max(lo, Math.min(hi, v));
}
