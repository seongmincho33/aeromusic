import { useEffect, useRef, useState } from "react";
import { useCopilotStore } from "@entities/copilot-session";
import { useLibraryStore } from "@entities/library";
import { usePlaybackStore } from "@entities/playback";
import { useTrackStore } from "@entities/track";
import { isYoutubeUrl, isLikelyHttpUrl, useYtImport } from "@features/yt-import";
import { useClaudeChat } from "@features/claude-chat";
import { useCopilotActions } from "@features/copilot-actions";

const ROLE_COLORS: Record<string, { color: string; glow: string; label: string }> = {
  user: { color: "#ffd584", glow: "rgba(245,179,66,0.4)", label: "PILOT" },
  claude: { color: "#aaffc8", glow: "rgba(109,255,166,0.4)", label: "CLAUDE" },
  system: { color: "#ff8b95", glow: "rgba(230,57,70,0.4)", label: "SYS" },
  "yt-dlp": { color: "#8cd4ff", glow: "rgba(58,169,255,0.4)", label: "YT" },
  info: { color: "#7a8088", glow: "rgba(122,128,136,0.25)", label: "──" },
};

export function MfdCopilot() {
  const entries = useCopilotStore((s) => s.entries);
  const busy = useCopilotStore((s) => s.busy);
  const download = useCopilotStore((s) => s.download);
  const tools = useLibraryStore((s) => s.tools);

  const { downloadFromUrl } = useYtImport();
  const { ask } = useClaudeChat();
  const { fetchLyrics } = useCopilotActions();
  const trackIdx = usePlaybackStore((s) => s.trackIdx);
  const tracks = useTrackStore((s) => s.tracks);
  const hasTrack = trackIdx >= 0 && !!tracks[trackIdx];
  const [draft, setDraft] = useState("");
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [entries.length, download?.percent, download?.status]);

  const submit = async () => {
    const text = draft.trim();
    if (!text || busy) return;
    setDraft("");
    if (isYoutubeUrl(text)) {
      void downloadFromUrl(text);
    } else if (isLikelyHttpUrl(text)) {
      void downloadFromUrl(text);
    } else {
      void ask(text);
    }
  };

  const onKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      submit();
    }
  };

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: "radial-gradient(ellipse at center, #061a0d 0%, #020806 100%)",
        display: "flex",
        flexDirection: "column",
        padding: "10px 12px 8px",
        fontFamily: "IBM Plex Mono, monospace",
        color: "#aaffc8",
      }}
      onClick={(e) => e.stopPropagation()}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage:
            "linear-gradient(rgba(109,255,166,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(109,255,166,0.06) 1px, transparent 1px)",
          backgroundSize: "20px 20px",
          pointerEvents: "none",
        }}
      />

      <div
        style={{
          position: "relative",
          display: "flex",
          justifyContent: "space-between",
          color: "#6dffa6",
          fontSize: 9,
          letterSpacing: "0.2em",
          textShadow: "0 0 4px rgba(109,255,166,0.5)",
          borderBottom: "1px solid rgba(109,255,166,0.4)",
          paddingBottom: 4,
          marginBottom: 6,
        }}
      >
        <span>COPILOT · CLAUDE CODE</span>
        <span style={{ display: "flex", gap: 12 }}>
          <ToolBadge label="YT-DLP" ok={!!tools.yt_dlp} />
          <ToolBadge label="FFMPEG" ok={!!tools.ffmpeg} />
          <ToolBadge label="CLAUDE" ok={!!tools.claude} />
        </span>
      </div>

      <div
        ref={scrollRef}
        style={{
          flex: 1,
          overflowY: "auto",
          fontSize: 11,
          lineHeight: 1.55,
          paddingRight: 4,
          position: "relative",
        }}
      >
        {entries.length === 0 && (
          <div style={{ opacity: 0.6, fontSize: 10, padding: 6 }}>
            &gt; PASTE YOUTUBE URL TO IMPORT, OR ASK CLAUDE
            <br />
            &gt; e.g. "재즈 폴더로 정리해줘", "모든 트랙을 분위기별로 분류해줘"
          </div>
        )}
        {entries.map((e) => {
          const meta = ROLE_COLORS[e.role] ?? ROLE_COLORS.system;
          return (
            <div key={e.id} style={{ marginBottom: 6 }}>
              <span
                style={{
                  fontSize: 8,
                  letterSpacing: "0.2em",
                  color: meta.color,
                  textShadow: `0 0 4px ${meta.glow}`,
                  marginRight: 6,
                }}
              >
                [{meta.label}]
              </span>
              <span
                style={{
                  color: meta.color,
                  textShadow: `0 0 4px ${meta.glow}`,
                  whiteSpace: "pre-wrap",
                  wordBreak: "break-word",
                }}
              >
                {e.text}
              </span>
            </div>
          );
        })}
      </div>

      {download && download.status !== "done" && (
        <div
          style={{
            position: "relative",
            border: "1px solid rgba(109,255,166,0.3)",
            background: "rgba(0,0,0,0.4)",
            padding: "4px 8px",
            marginTop: 4,
            fontSize: 10,
            color: "#8cd4ff",
            textShadow: "0 0 4px rgba(58,169,255,0.5)",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 2 }}>
            <span style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
              ↓ {download.url}
            </span>
            <span>{download.percent.toFixed(1)}%</span>
          </div>
          <div
            style={{
              height: 4,
              background: "rgba(0,0,0,0.6)",
              borderRadius: 1,
              overflow: "hidden",
            }}
          >
            <div
              style={{
                height: "100%",
                width: `${Math.min(100, download.percent)}%`,
                background: "linear-gradient(90deg, #3aa9ff, #6dffa6)",
                boxShadow: "0 0 6px rgba(58,169,255,0.6)",
                transition: "width 0.15s",
              }}
            />
          </div>
          <div
            style={{
              marginTop: 2,
              fontSize: 9,
              opacity: 0.7,
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            {download.message}
          </div>
        </div>
      )}

      <div
        style={{
          position: "relative",
          marginTop: 6,
          display: "flex",
          gap: 4,
          flexWrap: "wrap",
        }}
      >
        <ActionChip
          label="↓ SYNC"
          hint="synced LRC only · won't overwrite if none found"
          disabled={busy || !hasTrack}
          onClick={() => void fetchLyrics("synced")}
        />
        <ActionChip
          label="↓ PLAIN"
          hint="plain text lyrics · always overwrites"
          disabled={busy || !hasTrack}
          onClick={() => void fetchLyrics("plain")}
        />
        <ActionChip label="🎨 COVER" hint="album art (TBA)" disabled />
        <ActionChip label="🏷 META" hint="metadata cleanup (TBA)" disabled />
      </div>

      <div
        style={{
          position: "relative",
          marginTop: 4,
          display: "flex",
          alignItems: "center",
          gap: 6,
          borderTop: "1px solid rgba(109,255,166,0.4)",
          paddingTop: 6,
        }}
      >
        <span style={{ color: "#6dffa6", fontSize: 12, textShadow: "0 0 4px rgba(109,255,166,0.6)" }}>
          &gt;
        </span>
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={onKey}
          placeholder={busy ? "WORKING..." : "URL or instruction…"}
          disabled={busy}
          style={{
            flex: 1,
            background: "transparent",
            border: "none",
            outline: "none",
            color: "#aaffc8",
            fontFamily: "IBM Plex Mono, monospace",
            fontSize: 12,
            textShadow: "0 0 4px rgba(109,255,166,0.5)",
            caretColor: "#6dffa6",
          }}
        />
        {busy && (
          <span style={{ fontSize: 9, color: "#ffba5c", letterSpacing: "0.2em" }}>● BUSY</span>
        )}
      </div>
    </div>
  );
}

function ActionChip({
  label,
  hint,
  disabled,
  onClick,
}: {
  label: string;
  hint?: string;
  disabled?: boolean;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      title={hint}
      onClick={onClick}
      disabled={disabled}
      style={{
        background: disabled
          ? "rgba(20,28,24,0.6)"
          : "linear-gradient(180deg, rgba(20,40,30,0.85), rgba(8,18,14,0.85))",
        border: `1px solid ${disabled ? "rgba(109,255,166,0.2)" : "rgba(109,255,166,0.55)"}`,
        borderRadius: 2,
        color: disabled ? "rgba(109,255,166,0.35)" : "#a8ffcc",
        textShadow: disabled ? "none" : "0 0 4px rgba(109,255,166,0.5)",
        fontFamily: "IBM Plex Mono, monospace",
        fontSize: 9,
        fontWeight: 700,
        letterSpacing: "0.12em",
        padding: "3px 8px",
        cursor: disabled ? "default" : "pointer",
        boxShadow: disabled ? "none" : "inset 0 1px 0 rgba(255,255,255,0.05)",
      }}
    >
      {label}
    </button>
  );
}

function ToolBadge({ label, ok }: { label: string; ok: boolean }) {
  return (
    <span
      style={{
        color: ok ? "#6dffa6" : "#ff8b95",
        textShadow: `0 0 4px ${ok ? "rgba(109,255,166,0.5)" : "rgba(230,57,70,0.5)"}`,
      }}
    >
      {ok ? "●" : "○"} {label}
    </span>
  );
}
