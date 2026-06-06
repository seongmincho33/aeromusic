import type { PlaybackMode } from "@entities/playback";

const KEY_MAP: Record<string, PlaybackMode> = {
  HRZ: "horizon",
  LRC: "lyrics",
  SPC: "spectrum",
  COV: "cover",
  COP: "copilot",
};

const ACTIVE_KEY: Record<PlaybackMode, string> = {
  horizon: "HRZ",
  lyrics: "LRC",
  spectrum: "SPC",
  cover: "COV",
  copilot: "COP",
};

type Props = {
  mode: PlaybackMode;
  onSelect: (m: PlaybackMode) => void;
};

export function MfdSoftkeys({ mode, onSelect }: Props) {
  const activeKey = ACTIVE_KEY[mode];
  return (
    <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8, gap: 4 }}>
      {(["HRZ", "LRC", "SPC", "COV", "COP"] as const).map((label) => {
        const isActive = label === activeKey;
        return (
          <div
            key={label}
            onClick={() => {
              const next = KEY_MAP[label];
              if (next) onSelect(next);
            }}
            style={{
              flex: 1,
              background: isActive
                ? "linear-gradient(180deg, #f5b342, #c08818)"
                : "#1a1c1f",
              border: "1px solid #000",
              borderRadius: 2,
              padding: "4px 6px",
              textAlign: "center",
              fontFamily: "IBM Plex Mono",
              fontSize: 9,
              letterSpacing: "0.15em",
              fontWeight: 700,
              color: isActive ? "#2a1a00" : "#7a8088",
              boxShadow: isActive
                ? "inset 0 1px 0 rgba(255,255,255,0.3)"
                : "inset 0 1px 0 rgba(255,255,255,0.05)",
              cursor: "pointer",
            }}
          >
            {label}
          </div>
        );
      })}
    </div>
  );
}
