import { useEffect } from "react";
import { useTrackStore } from "@entities/track";
import { useWingmanStore } from "@entities/ai-wingman";

/** Library health readout — computed locally from the track store, no AI call. */
export function IntelScreen() {
  const tracks = useTrackStore((s) => s.tracks);
  const intel = useWingmanStore((s) => s.intel);
  const setIntel = useWingmanStore((s) => s.setIntel);

  useEffect(() => {
    const withoutLrc = tracks.filter((t) => !t.lrc || !t.lrc.trim()).length;
    const withoutCover = tracks.filter((t) => !t.coverUrl).length;

    const seen = new Map<string, number>();
    for (const t of tracks) {
      const key = `${t.name.toLowerCase()}::${(t.artist ?? "").toLowerCase()}`;
      seen.set(key, (seen.get(key) ?? 0) + 1);
    }
    let duplicates = 0;
    for (const c of seen.values()) if (c > 1) duplicates += c - 1;

    const playlists = new Set<string>();
    for (const t of tracks) if (t.playlist) playlists.add(t.playlist);

    setIntel({
      total: tracks.length,
      withoutLrc,
      withoutCover,
      duplicates,
      playlists: playlists.size,
      lastComputedAt: Date.now(),
    });
  }, [tracks, setIntel]);

  const rows: Array<[string, string, boolean]> = [
    ["TRACKS", String(intel.total).padStart(3, " "), false],
    ["W/O LRC", String(intel.withoutLrc).padStart(3, " "), intel.withoutLrc > 0],
    ["W/O COVER", String(intel.withoutCover).padStart(3, " "), intel.withoutCover > 0],
    ["DUPLICATES", String(intel.duplicates).padStart(3, " "), intel.duplicates > 0],
    ["PLAYLISTS", String(intel.playlists).padStart(3, " "), false],
  ];

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        padding: "18px 14px 10px",
        fontFamily: "IBM Plex Mono",
        fontSize: 10,
        color: "#6dffa6",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          fontWeight: 700,
          textShadow: "0 0 4px rgba(109,255,166,0.55)",
          borderBottom: "1px solid rgba(109,255,166,0.25)",
          paddingBottom: 3,
          marginBottom: 8,
        }}
      >
        <span>LIBRARY · INTEL</span>
        <span style={{ opacity: 0.6 }}>{intel.lastComputedAt ? "● LIVE" : "○"}</span>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        {rows.map(([k, v, warn]) => (
          <div key={k} style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
            <span style={{ color: "rgba(109,255,166,0.6)" }}>{k}</span>
            <span
              style={{
                fontWeight: 700,
                color: warn ? "#ffba5c" : "#6dffa6",
                textShadow: warn
                  ? "0 0 4px rgba(255,186,92,0.7)"
                  : "0 0 4px rgba(109,255,166,0.6)",
              }}
            >
              {v}
              {warn && <span style={{ marginLeft: 6 }}>⚠</span>}
            </span>
          </div>
        ))}
      </div>

      <div
        style={{
          marginTop: "auto",
          fontSize: 8,
          opacity: 0.55,
          letterSpacing: "0.12em",
          paddingTop: 6,
          borderTop: "1px solid rgba(109,255,166,0.2)",
          display: "flex",
          justifyContent: "space-between",
        }}
      >
        <span>● PASSIVE</span>
        <span>AI INSIGHT · TBA</span>
      </div>
    </div>
  );
}
