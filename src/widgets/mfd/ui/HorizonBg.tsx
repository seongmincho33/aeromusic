type Props = { pitch: number; roll: number };

export function HorizonBg({ pitch, roll }: Props) {
  const shift = pitch * 3;
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        transform: `rotate(${roll}deg)`,
        transformOrigin: "center",
        transition: "transform 0.4s ease-out",
      }}
    >
      <div
        style={{
          position: "absolute",
          left: "-50%",
          right: "-50%",
          top: "-50%",
          bottom: "-50%",
          background: `linear-gradient(180deg,
            #1a4a82 0%, #2a6fb3 calc(50% + ${shift}px - 1px),
            #f0f3f6 calc(50% + ${shift}px - 1px), #f0f3f6 calc(50% + ${shift}px + 1px),
            #6b3a1a calc(50% + ${shift}px + 1px), #3d2110 100%)`,
          transition: "background 0.3s",
        }}
      />
      <svg style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" }}>
        {[-30, -20, -10, 10, 20, 30].map((p) => {
          const y = `calc(50% + ${shift - p * 3}px)`;
          const len = Math.abs(p) === 10 ? 60 : Math.abs(p) === 20 ? 40 : 30;
          return (
            <g key={p}>
              <line
                x1={`calc(50% - ${len / 2}px)`}
                y1={y}
                x2={`calc(50% + ${len / 2}px)`}
                y2={y}
                stroke="#f0f3f6"
                strokeWidth={1}
                opacity={0.7}
              />
              <text
                x={`calc(50% - ${len / 2 + 14}px)`}
                y={y}
                fill="#f0f3f6"
                fontSize={9}
                fontFamily="IBM Plex Mono"
                textAnchor="middle"
                dominantBaseline="middle"
                opacity={0.7}
              >
                {Math.abs(p)}
              </text>
              <text
                x={`calc(50% + ${len / 2 + 14}px)`}
                y={y}
                fill="#f0f3f6"
                fontSize={9}
                fontFamily="IBM Plex Mono"
                textAnchor="middle"
                dominantBaseline="middle"
                opacity={0.7}
              >
                {Math.abs(p)}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
