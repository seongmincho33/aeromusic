import { useEffect, useMemo, useRef, useState } from "react";
import { fmtTime } from "@shared/lib/format-time";
import { isLrcFormatted, stripLrcTimestamps } from "@shared/lib/parse-lrc";
import { usePlaybackStore } from "@entities/playback";
import { useTrackStore } from "@entities/track";
import { useCurrentLyric } from "@features/lyrics-sync";
import { useLyricsEdit } from "@features/lyrics-edit";

type ViewMode = "sync" | "plain";

const PLACEHOLDER = `paste lyrics here

· LRC format ([mm:ss.xx] line) syncs with playback
· plain text scrolls without sync

ESC = cancel · ⌘/Ctrl+Enter = save`;

export function MfdLyrics() {
  const time = usePlaybackStore((s) => s.time);
  const duration = usePlaybackStore((s) => s.duration);
  const trackIdx = usePlaybackStore((s) => s.trackIdx);
  const tracks = useTrackStore((s) => s.tracks);
  const track = trackIdx >= 0 ? tracks[trackIdx] : null;

  const { current, next } = useCurrentLyric();
  const elapsed = fmtTime(time);
  const dur = fmtTime(duration);

  const { save } = useLyricsEdit();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");
  const [saveStatus, setSaveStatus] = useState<string | null>(null);
  const taRef = useRef<HTMLTextAreaElement | null>(null);

  // exit edit mode whenever the track changes
  useEffect(() => {
    setEditing(false);
    setDraft("");
    setSaveStatus(null);
  }, [track?.id]);

  useEffect(() => {
    if (editing) {
      requestAnimationFrame(() => taRef.current?.focus());
    }
  }, [editing]);

  const lyrText = track?.lrc ?? "";
  const synced = isLrcFormatted(lyrText);
  const [viewMode, setViewMode] = useState<ViewMode>("sync");

  // Reset view mode whenever the track changes — default to sync if available.
  useEffect(() => {
    setViewMode(synced ? "sync" : "plain");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [track?.id, synced]);

  // Plain rendering of synced LRC: strip [mm:ss.xx] prefixes on the fly.
  const plainText = useMemo(
    () => (synced ? stripLrcTimestamps(lyrText) : lyrText),
    [lyrText, synced],
  );

  const startEdit = () => {
    if (!track) return;
    setDraft(track.lrc ?? "");
    setEditing(true);
    setSaveStatus(null);
  };

  const cancelEdit = () => {
    setEditing(false);
    setDraft("");
    setSaveStatus(null);
  };

  const onSave = async () => {
    if (!track) return;
    setSaveStatus("SAVING…");
    const r = await save(track, draft);
    if (r.ok) {
      setSaveStatus("SAVED");
      setEditing(false);
      setTimeout(() => setSaveStatus(null), 1500);
    } else {
      setSaveStatus(`✕ ${r.error}`);
    }
  };

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      style={{
        position: "absolute",
        inset: 0,
        background: "radial-gradient(ellipse at center, #061a0d 0%, #020806 100%)",
        display: "flex",
        flexDirection: "column",
        padding: "10px 16px 12px",
        fontFamily: "IBM Plex Mono, monospace",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage:
            "linear-gradient(rgba(109,255,166,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(109,255,166,0.08) 1px, transparent 1px)",
          backgroundSize: "20px 20px",
          pointerEvents: "none",
        }}
      />

      <div
        style={{
          position: "relative",
          borderBottom: "1px solid rgba(109,255,166,0.4)",
          paddingBottom: 6,
          marginBottom: 12,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          color: "#6dffa6",
          fontSize: 9,
          letterSpacing: "0.2em",
          textShadow: "0 0 4px rgba(109,255,166,0.5)",
          gap: 8,
        }}
      >
        <span>LRC · CH 01</span>
        <span style={{ display: "flex", gap: 4 }}>
          <ModeBtn
            label="SYNC"
            active={viewMode === "sync" && synced}
            disabled={!synced}
            onClick={() => setViewMode("sync")}
          />
          <ModeBtn
            label="PLAIN"
            active={viewMode === "plain" || !synced}
            disabled={!lyrText}
            onClick={() => setViewMode("plain")}
          />
        </span>
        <span style={{ flex: 1, textAlign: "right" }}>
          {elapsed} / {dur}
        </span>
        <span style={{ display: "flex", gap: 4 }}>
          {editing ? (
            <>
              <SoftBtn onClick={cancelEdit} label="CANCEL" />
              <SoftBtn onClick={onSave} label="SAVE" primary />
            </>
          ) : (
            <SoftBtn onClick={startEdit} label="EDIT" disabled={!track} />
          )}
        </span>
      </div>

      <div
        style={{
          flex: 1,
          position: "relative",
          zIndex: 1,
          display: "flex",
          flexDirection: "column",
          minHeight: 0,
        }}
      >
        {editing ? (
          <textarea
            ref={taRef}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                e.preventDefault();
                cancelEdit();
              } else if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
                e.preventDefault();
                onSave();
              }
              e.stopPropagation();
            }}
            placeholder={PLACEHOLDER}
            spellCheck={false}
            style={{
              flex: 1,
              minHeight: 0,
              background: "rgba(0,0,0,0.5)",
              color: "#aaffc8",
              border: "1px solid rgba(109,255,166,0.4)",
              borderRadius: 2,
              padding: 10,
              fontFamily: "IBM Plex Mono, monospace",
              fontSize: 12,
              lineHeight: 1.5,
              resize: "none",
              outline: "none",
              caretColor: "#6dffa6",
              textShadow: "0 0 4px rgba(109,255,166,0.4)",
            }}
          />
        ) : !lyrText ? (
          <EmptyView />
        ) : viewMode === "sync" && synced ? (
          <SyncedView current={current} next={next} />
        ) : (
          <PlainView text={plainText} />
        )}
      </div>

      <div
        style={{
          position: "relative",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          color: "#6dffa6",
          fontSize: 9,
          letterSpacing: "0.2em",
          borderTop: "1px solid rgba(109,255,166,0.4)",
          paddingTop: 6,
          marginTop: 6,
          gap: 8,
        }}
      >
        <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
          {track?.name ?? "—"}
        </span>
        <span style={{ color: saveStatus?.startsWith("✕") ? "#ff8b95" : "#ffba5c" }}>
          {saveStatus ?? ""}
        </span>
        <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
          {track?.artist ?? "—"}
        </span>
      </div>
    </div>
  );
}

function SyncedView({ current, next }: { current: string | null; next: string }) {
  return (
    <div
      style={{
        flex: 1,
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        textAlign: "center",
      }}
    >
      <div
        style={{
          color: "#aaffc8",
          fontSize: 17,
          fontWeight: 600,
          lineHeight: 1.4,
          textShadow:
            "0 0 6px rgba(109,255,166,0.8), 0 0 14px rgba(109,255,166,0.4)",
          minHeight: 48,
        }}
      >
        {current ?? ""}
      </div>
      <div
        style={{
          color: "rgba(109,255,166,0.5)",
          fontSize: 12,
          marginTop: 16,
          textShadow: "0 0 4px rgba(109,255,166,0.3)",
          minHeight: 16,
        }}
      >
        {next}
      </div>
    </div>
  );
}

function PlainView({ text }: { text: string }) {
  return (
    <pre
      style={{
        flex: 1,
        margin: 0,
        overflowY: "auto",
        whiteSpace: "pre-wrap",
        wordBreak: "break-word",
        color: "#aaffc8",
        fontFamily: "IBM Plex Mono, monospace",
        fontSize: 13,
        lineHeight: 1.55,
        textShadow: "0 0 4px rgba(109,255,166,0.5)",
        padding: "4px 6px",
      }}
    >
      {text}
    </pre>
  );
}

function EmptyView() {
  return (
    <div
      style={{
        flex: 1,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        color: "rgba(109,255,166,0.5)",
        fontSize: 11,
        letterSpacing: "0.3em",
        textShadow: "0 0 4px rgba(109,255,166,0.3)",
      }}
    >
      — LYRICS NOT LOADED · PRESS [EDIT] —
    </div>
  );
}

function ModeBtn({
  label,
  active,
  disabled,
  onClick,
}: {
  label: string;
  active: boolean;
  disabled?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      style={{
        background: active
          ? "linear-gradient(180deg, rgba(109,255,166,0.35), rgba(109,255,166,0.15))"
          : "rgba(0,0,0,0.4)",
        border: `1px solid ${active ? "#6dffa6" : "rgba(109,255,166,0.3)"}`,
        color: disabled ? "rgba(109,255,166,0.25)" : active ? "#aaffc8" : "rgba(109,255,166,0.55)",
        padding: "1px 6px",
        fontFamily: "IBM Plex Mono, monospace",
        fontSize: 8,
        letterSpacing: "0.2em",
        fontWeight: 700,
        borderRadius: 2,
        cursor: disabled ? "not-allowed" : "pointer",
        textShadow: active ? "0 0 4px rgba(109,255,166,0.55)" : "none",
        opacity: disabled ? 0.4 : 1,
      }}
    >
      {label}
    </button>
  );
}

function SoftBtn({
  onClick,
  label,
  primary,
  disabled,
}: {
  onClick: () => void;
  label: string;
  primary?: boolean;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      style={{
        background: primary
          ? "linear-gradient(180deg, #f5b342, #c08818)"
          : "rgba(0,0,0,0.4)",
        border: `1px solid ${primary ? "#6b4a08" : "rgba(109,255,166,0.4)"}`,
        color: primary ? "#2a1a00" : disabled ? "#3a4040" : "#6dffa6",
        padding: "2px 8px",
        fontFamily: "IBM Plex Mono, monospace",
        fontSize: 9,
        letterSpacing: "0.2em",
        fontWeight: 700,
        borderRadius: 2,
        cursor: disabled ? "not-allowed" : "pointer",
        textShadow: primary ? "none" : "0 0 4px rgba(109,255,166,0.5)",
        opacity: disabled ? 0.4 : 1,
      }}
    >
      {label}
    </button>
  );
}
