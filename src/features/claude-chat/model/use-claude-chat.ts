import { useCallback, useEffect, useRef } from "react";
import { invoke } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";
import { useCopilotStore } from "@entities/copilot-session";
import { useLibrary, useLibraryStore } from "@entities/library";
import { usePlaybackStore } from "@entities/playback";
import { useTrackStore, type Track } from "@entities/track";

type ClaudeEvent = {
  kind: "chunk" | "log" | "done" | "error";
  message: string;
};

export function useClaudeListeners() {
  const { rescan } = useLibrary();
  const activeIdRef = useRef<string | null>(null);

  useEffect(() => {
    let unlisten: (() => void) | null = null;
    let active = true;

    listen<ClaudeEvent>("claude:chunk", (e) => {
      const ev = e.payload;
      const store = useCopilotStore.getState();

      if (ev.kind === "chunk") {
        let id = activeIdRef.current;
        if (!id) {
          id = store.appendEntry({ role: "claude", text: "" });
          activeIdRef.current = id;
        }
        store.appendText(id, (ev.message ?? "") + "\n");
        return;
      }
      if (ev.kind === "log") {
        // stderr from claude — surface at low priority
        store.appendEntry({ role: "system", text: ev.message });
        return;
      }
      if (ev.kind === "error") {
        store.appendEntry({ role: "system", text: `✕ ${ev.message}` });
        activeIdRef.current = null;
        return;
      }
      if (ev.kind === "done") {
        activeIdRef.current = null;
        // surface explicit response-end so users don't wonder if claude is still working
        store.appendEntry({ role: "info", text: "── response ended" });
        // give claude a moment to release file handles, then rescan
        setTimeout(() => rescan(), 400);
      }
    }).then((un) => {
      if (active) unlisten = un;
      else un();
    });

    return () => {
      active = false;
      unlisten?.();
    };
  }, [rescan]);
}

export type AskOptions = {
  /** When true (default), prepend cockpit context (current track, paths, tool hints) to the prompt sent to claude. */
  context?: boolean;
};

export function useClaudeChat() {
  const tracks = useTrackStore((s) => s.tracks);
  const trackIdx = usePlaybackStore((s) => s.trackIdx);
  const musicDir = useLibraryStore((s) => s.musicDir);

  const ask = useCallback(
    async (prompt: string, opts?: AskOptions) => {
      const store = useCopilotStore.getState();
      // user-visible entry mirrors the original prompt only — context prefix is internal
      store.appendEntry({ role: "user", text: prompt });
      store.setBusy(true);
      try {
        const track = trackIdx >= 0 ? tracks[trackIdx] : null;
        const history = opts?.context === false ? "" : buildHistoryBlock();
        const fullPrompt =
          opts?.context === false
            ? prompt
            : `${buildContextPrefix(track, musicDir)}\n\n${history}[USER REQUEST]\n${prompt}`;
        await invoke<string>("run_claude", { prompt: fullPrompt });
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        store.appendEntry({ role: "system", text: `✕ ${msg}` });
      } finally {
        store.setBusy(false);
      }
    },
    [tracks, trackIdx, musicDir],
  );

  return { ask };
}

const HISTORY_MAX_TURNS = 8;
const HISTORY_ENTRY_CAP = 1500;

/**
 * Snapshot the recent user/assistant turns from the copilot store and format
 * them as a CONVERSATION HISTORY block. The current user prompt has already
 * been appended to the store just before invoke, so we drop the last entry
 * to avoid duplicating it (it's rendered separately under [USER REQUEST]).
 *
 * Filters out info/system/yt-dlp meta entries to keep the prompt focused on
 * the actual dialog. Each entry is capped to keep prompt size predictable.
 */
function buildHistoryBlock(): string {
  const entries = useCopilotStore.getState().entries;
  const prior = entries.slice(0, Math.max(0, entries.length - 1));
  const dialog = prior
    .filter((e) => e.role === "user" || e.role === "claude")
    .slice(-HISTORY_MAX_TURNS);
  if (dialog.length === 0) return "";

  const lines = ["[CONVERSATION HISTORY]"];
  for (const e of dialog) {
    const role = e.role === "user" ? "USER" : "ASSISTANT";
    const text =
      e.text.length > HISTORY_ENTRY_CAP
        ? `${e.text.slice(0, HISTORY_ENTRY_CAP)}…[truncated]`
        : e.text;
    lines.push(`${role}: ${text}`);
  }
  lines.push("");
  return `${lines.join("\n")}\n`;
}

/**
 * Build a structured context block prepended to user prompts. Gives Claude
 * enough orientation to act on "this track" without the user repeating
 * filenames every time.
 */
function buildContextPrefix(track: Track | null, musicDir: string | null): string {
  const lines: string[] = ["[COCKPIT CONTEXT]"];
  if (musicDir) lines.push(`Music library root: ${musicDir}`);

  if (track && track.path) {
    const dir = dirname(track.path);
    const stem = stripExt(basename(track.path));
    lines.push(
      `Current track: ${track.name}${
        track.artist && track.artist !== "UNKNOWN" ? ` — ${track.artist}` : ""
      }`,
    );
    lines.push(`Current track file: ${track.path}`);
    lines.push(`LRC target path: ${dir}/${stem}.lrc`);
    if (track.playlist) lines.push(`Playlist: ${track.playlist}`);
  } else if (track) {
    lines.push(`Current track: ${track.name} (no filesystem path — browser fallback)`);
  } else {
    lines.push("Current track: (none loaded)");
  }

  lines.push("");
  lines.push(
    "Tools: WebSearch, WebFetch, and file write inside the music root are pre-authorized.",
  );
  lines.push(
    "Constraints: do not modify any audio file. Prefer writing alongside the audio (same directory).",
  );
  lines.push(
    "After you finish writing files the cockpit auto-rescans the library — no manual step needed.",
  );
  lines.push("");
  lines.push("PROGRESS PROTOCOL — follow strictly:");
  lines.push(
    "  1. For any destructive operation (mv, rm, rename, restructure, delete files, mass move):",
  );
  lines.push(
    "     propose a numbered plan first, then STOP and end your response with: [PLAN — AWAITING CONFIRMATION]",
  );
  lines.push(
    "     Do NOT execute file moves/deletes until the user replies with explicit go-ahead in the next prompt.",
  );
  lines.push(
    "  2. While executing, narrate each step in one short line so the cockpit shows liveness:",
  );
  lines.push("       e.g. \"step 2/5 · moving X → Jazz/X\"");
  lines.push("  3. End every response with exactly one of these markers on its own line:");
  lines.push("       [PLAN — AWAITING CONFIRMATION]   plan proposed, waiting for user");
  lines.push("       [DONE — <N> changes]             work complete");
  lines.push("       [PAUSED]                          paused for any other reason");
  lines.push("       [INFO]                            informational reply, no action needed");
  lines.push(
    "  4. Never trail off mid-sentence and never end without one of the markers above.",
  );
  return lines.join("\n");
}

function basename(p: string): string {
  const i = p.lastIndexOf("/");
  return i >= 0 ? p.slice(i + 1) : p;
}

function dirname(p: string): string {
  const i = p.lastIndexOf("/");
  return i >= 0 ? p.slice(0, i) : "";
}

function stripExt(name: string): string {
  const i = name.lastIndexOf(".");
  return i > 0 ? name.slice(0, i) : name;
}
