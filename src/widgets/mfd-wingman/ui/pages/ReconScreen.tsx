import { useEffect, useState } from "react";
import { useWingmanStore } from "@entities/ai-wingman";

/**
 * RECON page — radar-style recommender.
 *
 * Polar mapping:
 *  - distance from center = (1 - similarity) → high-confidence targets sit close to the aircraft.
 *  - angle = bpmDelta mapped to ±90° (12 o'clock = same BPM, 3 o'clock = +faster, 9 o'clock = slower).
 */
export function ReconScreen() {
  const targets = useWingmanStore((s) => s.targets);
  const lockedIdx = useWingmanStore((s) => s.lockedIdx);
  const selectedIdx = useWingmanStore((s) => s.selectedIdx);
  const scanning = useWingmanStore((s) => s.scanning);
  const lastScannedAt = useWingmanStore((s) => s.lastScannedAt);
  const off = useWingmanStore((s) => s.off);
  const mode = useWingmanStore((s) => s.mode);

  const [sweep, setSweep] = useState(0);
  useEffect(() => {
    let raf = 0;
    const tick = () => {
      setSweep((s) => (s + 0.8) % 360);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const whyOpen = useWingmanStore((s) => s.whyOpen);
  const selected = targets[selectedIdx];
  const dwell = lastScannedAt ? Math.max(0, (Date.now() - lastScannedAt) / 1000) : 0;

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        display: "flex",
        flexDirection: "column",
        fontFamily: "IBM Plex Mono",
        color: "#6dffa6",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          fontSize: 9,
          fontWeight: 700,
          letterSpacing: "0.18em",
          padding: "8px 10px 4px",
          textShadow: "0 0 4px rgba(109,255,166,0.55)",
        }}
      >
        <span>RECON · {mode.toUpperCase()}</span>
        <span style={{ color: off ? "#ffba5c" : scanning ? "#ffba5c" : "#6dffa6" }}>
          {off ? "● OFF" : scanning ? "◌ SCAN" : `● ${targets.length} TGT`}
        </span>
      </div>

      <div style={{ flex: 1, position: "relative" }}>
        <svg viewBox="0 0 200 200" width="100%" height="100%" style={{ position: "absolute", inset: 0 }}>
          {/* range rings */}
          {[0.33, 0.66, 1.0].map((r, i) => (
            <circle
              key={i}
              cx="100"
              cy="100"
              r={r * 86}
              fill="none"
              stroke="#6dffa6"
              strokeWidth="0.6"
              opacity="0.35"
              strokeDasharray={i < 2 ? "2 4" : "none"}
            />
          ))}

          {/* azimuth bracket — ±90° cone */}
          <path
            d="M 100 100 L 26 26 M 100 100 L 174 26"
            stroke="#6dffa6"
            strokeWidth="0.6"
            opacity="0.4"
          />
          <line x1="100" y1="14" x2="100" y2="100" stroke="#6dffa6" strokeWidth="0.4" opacity="0.25" />

          {/* range labels */}
          {[33, 66, 100].map((n, i) => (
            <text
              key={i}
              x="104"
              y={100 - (i + 1) * 28.7 + 4}
              fontSize="6"
              fill="#6dffa6"
              opacity="0.5"
              fontFamily="IBM Plex Mono"
            >
              {n}
            </text>
          ))}

          {/* sweep line */}
          {!off && (
            <line
              x1="100"
              y1="100"
              x2={100 + Math.cos(deg2rad(sweep - 90)) * 86}
              y2={100 + Math.sin(deg2rad(sweep - 90)) * 86}
              stroke="#6dffa6"
              strokeWidth="1"
              opacity="0.7"
              style={{ filter: "drop-shadow(0 0 2px #6dffa6)" }}
            />
          )}

          {/* targets */}
          {!off &&
            targets.map((t, i) => {
              const distance = (1 - clamp(t.similarity, 0, 1)) * 84;
              const angleDeg = clamp(t.bpmDelta, -1, 1) * 90; // ±90°
              const [x, y] = polar(100, 100, distance, angleDeg);
              const isSelected = i === selectedIdx;
              const isLocked = i === lockedIdx;
              const sz = isLocked ? 7 : 5;
              return (
                <g key={t.id}>
                  {isLocked && (
                    <rect
                      x={x - sz - 2}
                      y={y - sz - 2}
                      width={sz * 2 + 4}
                      height={sz * 2 + 4}
                      fill="none"
                      stroke="#ffba5c"
                      strokeWidth="1"
                      style={{ filter: "drop-shadow(0 0 3px #ffba5c)" }}
                    />
                  )}
                  <rect
                    x={x - sz / 2}
                    y={y - sz / 2}
                    width={sz}
                    height={sz}
                    fill={isLocked ? "#ffba5c" : isSelected ? "#a8ffcc" : "none"}
                    stroke={isLocked ? "#ffba5c" : "#6dffa6"}
                    strokeWidth={isSelected ? 1.4 : 1}
                    style={{
                      filter: isSelected
                        ? "drop-shadow(0 0 3px #6dffa6)"
                        : isLocked
                        ? "drop-shadow(0 0 3px #ffba5c)"
                        : "drop-shadow(0 0 1.5px #6dffa6)",
                    }}
                  />
                  {isSelected && (
                    <text
                      x={x + sz}
                      y={y - sz / 2 - 2}
                      fontSize="5.5"
                      fill="#a8ffcc"
                      fontFamily="IBM Plex Mono"
                      fontWeight={700}
                    >
                      {String(i + 1).padStart(2, "0")}
                    </text>
                  )}
                </g>
              );
            })}

          {/* aircraft (current track) */}
          <path d="M 100 184 L 96 196 L 104 196 Z" fill="#f5b342" />
          <circle cx="100" cy="100" r="2" fill="#f5b342" />
        </svg>

        {/* Empty / scanning state — overlay when no targets yet */}
        {!off && targets.length === 0 && (
          <div
            style={{
              position: "absolute",
              inset: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexDirection: "column",
              gap: 4,
              fontSize: 9,
              color: scanning ? "#ffba5c" : "rgba(109,255,166,0.6)",
              textShadow: scanning
                ? "0 0 4px rgba(255,186,92,0.5)"
                : "0 0 4px rgba(109,255,166,0.5)",
              letterSpacing: "0.2em",
              pointerEvents: "none",
            }}
          >
            <div>{scanning ? "◌ SCANNING…" : "STANDBY"}</div>
            <div style={{ fontSize: 7, opacity: 0.7 }}>
              {scanning ? "QUERYING WINGMAN" : "PRESS SCAN OR LOAD MEDIA"}
            </div>
          </div>
        )}

        {/* WHY? overlay — large reason text on top of the radar */}
        {whyOpen && selected && !off && (
          <div
            style={{
              position: "absolute",
              inset: 8,
              background: "rgba(0,0,0,0.78)",
              border: "1px solid rgba(109,255,166,0.5)",
              borderRadius: 3,
              display: "flex",
              flexDirection: "column",
              padding: "8px 10px",
              gap: 4,
              fontFamily: "IBM Plex Mono",
              color: "#a8ffcc",
              textShadow: "0 0 4px rgba(109,255,166,0.55)",
              pointerEvents: "none",
            }}
          >
            <div
              style={{
                fontSize: 8,
                letterSpacing: "0.25em",
                color: "#6dffa6",
                opacity: 0.8,
              }}
            >
              WHY · TARGET {String(selectedIdx + 1).padStart(2, "0")}
            </div>
            <div
              style={{
                fontSize: 11,
                fontWeight: 700,
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              {selected.name}
            </div>
            <div style={{ fontSize: 10, lineHeight: 1.4, marginTop: 2 }}>
              {selected.reason}
            </div>
            <div
              style={{
                marginTop: "auto",
                fontSize: 8,
                opacity: 0.6,
                display: "flex",
                justifyContent: "space-between",
              }}
            >
              <span>SIM {(selected.similarity * 100).toFixed(0)}%</span>
              <span>ΔBPM {fmtDelta(selected.bpmDelta)}</span>
              <span>PRESS WHY? AGAIN</span>
            </div>
          </div>
        )}

        {/* corner readouts */}
        <div
          style={{
            position: "absolute",
            left: 6,
            top: 4,
            fontSize: 8,
            color: "#6dffa6",
            opacity: 0.6,
            textShadow: "0 0 4px rgba(109,255,166,0.5)",
          }}
        >
          DWELL {dwell.toFixed(1)}s
        </div>
        <div
          style={{
            position: "absolute",
            right: 6,
            top: 4,
            fontSize: 8,
            color: "#6dffa6",
            opacity: 0.6,
            textShadow: "0 0 4px rgba(109,255,166,0.5)",
          }}
        >
          AZ ±90°
        </div>
      </div>

      {/* bottom readout */}
      <div
        style={{
          padding: "4px 10px 8px",
          borderTop: "1px solid rgba(109,255,166,0.25)",
          fontSize: 9,
          letterSpacing: "0.05em",
          color: "#6dffa6",
        }}
      >
        {off ? (
          <span style={{ color: "rgba(255,186,92,0.7)" }}>— STANDBY · WINGMAN OFFLINE —</span>
        ) : selected ? (
          <>
            <div
              style={{
                fontWeight: 700,
                color: lockedIdx === selectedIdx ? "#ffba5c" : "#a8ffcc",
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
                textShadow:
                  lockedIdx === selectedIdx
                    ? "0 0 4px rgba(255,186,92,0.6)"
                    : "0 0 4px rgba(109,255,166,0.55)",
              }}
            >
              {String(selectedIdx + 1).padStart(2, "0")} · {selected.name}
            </div>
            <div style={{ fontSize: 8, opacity: 0.7, marginTop: 1 }}>
              SIM {(selected.similarity * 100).toFixed(0)}% · ΔBPM {fmtDelta(selected.bpmDelta)} · {selected.reason}
            </div>
          </>
        ) : (
          <span style={{ opacity: 0.6 }}>NO TARGETS · PRESS SCAN</span>
        )}
      </div>
    </div>
  );
}

function clamp(v: number, lo: number, hi: number) {
  return Math.max(lo, Math.min(hi, v));
}

function deg2rad(d: number) {
  return (d * Math.PI) / 180;
}

function polar(cx: number, cy: number, r: number, deg: number): [number, number] {
  // 0° = up (12 o'clock); positive degrees clockwise.
  const rad = deg2rad(deg - 90);
  return [cx + Math.cos(rad) * r, cy + Math.sin(rad) * r];
}

function fmtDelta(d: number) {
  const pct = Math.round(d * 100);
  if (pct === 0) return "±0";
  return pct > 0 ? `+${pct}` : `${pct}`;
}
