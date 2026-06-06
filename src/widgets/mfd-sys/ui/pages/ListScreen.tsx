import { useEffect, useMemo, useRef } from "react";
import { audioEngine } from "@entities/audio-engine";
import { usePlaybackStore } from "@entities/playback";
import { useTrackStore, type Track } from "@entities/track";
import { usePlaybackControl } from "@features/playback-control";

type Props = {
  cursor: number;
  onCursorChange: (next: number) => void;
};

const ROOT_KEY = "__root__";

type Group = {
  key: string;
  title: string;
  items: Array<{ track: Track; idx: number }>;
};

export function ListScreen({ cursor, onCursorChange }: Props) {
  const tracks = useTrackStore((s) => s.tracks);
  const trackIdx = usePlaybackStore((s) => s.trackIdx);
  const { loadTrack } = usePlaybackControl();
  const cursorRowRef = useRef<HTMLDivElement | null>(null);

  // Group by playlist (folder name) preserving the order they first appear in the flat list.
  // Track idx stays global so cursor / PLAY / LOCK keep working unchanged.
  const groups = useMemo<Group[]>(() => {
    const map = new Map<string, Group>();
    const order: string[] = [];
    tracks.forEach((track, idx) => {
      const key = track.playlist ?? ROOT_KEY;
      if (!map.has(key)) {
        map.set(key, {
          key,
          title: key === ROOT_KEY ? "ROOT" : key,
          items: [],
        });
        order.push(key);
      }
      map.get(key)!.items.push({ track, idx });
    });
    return order.map((k) => map.get(k)!);
  }, [tracks]);

  useEffect(() => {
    cursorRowRef.current?.scrollIntoView({ block: "nearest" });
  }, [cursor]);

  if (tracks.length === 0) {
    return <EmptyState />;
  }

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        padding: "20px 10px 8px",
        fontFamily: "IBM Plex Mono",
        fontSize: 10,
        color: "#6dffa6",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <Header total={tracks.length} cursor={cursor} groupCount={groups.length} />
      <div style={{ flex: 1, overflowY: "auto", marginTop: 4, paddingRight: 4 }}>
        {groups.map((g) => (
          <div key={g.key} style={{ marginBottom: 4 }}>
            <GroupHeader title={g.title} count={g.items.length} isRoot={g.key === ROOT_KEY} />
            {g.items.map(({ track, idx }) => {
              const isPlaying = idx === trackIdx;
              const isCursor = idx === cursor;
              return (
                <div
                  key={track.id}
                  ref={isCursor ? cursorRowRef : undefined}
                  onClick={() => {
                    onCursorChange(idx);
                    loadTrack(idx);
                    setTimeout(() => audioEngine.play(), 80);
                  }}
                  style={{
                    padding: "2px 6px",
                    marginBottom: 1,
                    cursor: "pointer",
                    background: isCursor
                      ? "rgba(245,179,66,0.18)"
                      : isPlaying
                      ? "rgba(109,255,166,0.08)"
                      : "transparent",
                    borderLeft: isCursor
                      ? "2px solid #f5b342"
                      : isPlaying
                      ? "2px solid #6dffa6"
                      : "2px solid transparent",
                    color: isCursor ? "#ffd584" : isPlaying ? "#a8ffcc" : "#6dffa6",
                    textShadow: isCursor
                      ? "0 0 4px #f5b342"
                      : "0 0 4px rgba(109,255,166,0.5)",
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    lineHeight: 1.5,
                  }}
                >
                  <span style={{ opacity: 0.7, marginRight: 6 }}>
                    {isPlaying ? "▶" : isCursor ? "▸" : " "}
                  </span>
                  {String(idx + 1).padStart(2, "0")} · {track.name}
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

function Header({
  total,
  cursor,
  groupCount,
}: {
  total: number;
  cursor: number;
  groupCount: number;
}) {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        fontWeight: 700,
        color: "#6dffa6",
        textShadow: "0 0 4px rgba(109,255,166,0.6)",
        borderBottom: "1px solid rgba(109,255,166,0.25)",
        paddingBottom: 3,
      }}
    >
      <span>FLT MANIFEST · {groupCount} GRP</span>
      <span>
        {String(cursor + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
      </span>
    </div>
  );
}

function GroupHeader({
  title,
  count,
  isRoot,
}: {
  title: string;
  count: number;
  isRoot: boolean;
}) {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "baseline",
        padding: "4px 4px 2px",
        marginTop: 2,
        fontSize: 8,
        letterSpacing: "0.18em",
        color: isRoot ? "rgba(109,255,166,0.4)" : "rgba(109,255,166,0.65)",
        textShadow: isRoot ? "none" : "0 0 4px rgba(109,255,166,0.4)",
        borderBottom: "1px dashed rgba(109,255,166,0.2)",
        textTransform: "uppercase",
      }}
    >
      <span style={{ fontWeight: 700, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
        {isRoot ? "─" : "■"} {title}
      </span>
      <span style={{ opacity: 0.7, fontWeight: 600 }}>{count} TRK</span>
    </div>
  );
}

function EmptyState() {
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: "IBM Plex Mono",
        fontSize: 10,
        color: "rgba(109,255,166,0.7)",
        textShadow: "0 0 4px rgba(109,255,166,0.55)",
        lineHeight: 1.7,
        letterSpacing: "0.05em",
      }}
    >
      <pre style={{ margin: 0, fontFamily: "inherit" }}>
{`┌──────────────────────┐
│   NO MEDIA LOADED    │
│  > PRESS [ ◁ LOAD ]  │
│  > SELECT MP3 / LRC  │
└──────────────────────┘`}
      </pre>
    </div>
  );
}
