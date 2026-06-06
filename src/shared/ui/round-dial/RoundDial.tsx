type Needle = "white" | "amber" | "red";

type Props = {
  size?: number;
  value: number; // 0..1
  angleStart?: number;
  angleEnd?: number;
  ticks?: number;
  minorTicks?: number;
  labels?: string[];
  needle?: Needle;
  redArc?: [number, number] | null;
  greenArc?: [number, number] | null;
  amberArc?: [number, number] | null;
  centerCap?: boolean;
  innerLabel?: string | null;
  innerSubLabel?: string | null;
  innerTopLabel?: string | null;
};

export function RoundDial({
  size = 160,
  value,
  angleStart = -135,
  angleEnd = 135,
  ticks = 12,
  minorTicks = 5,
  labels,
  needle = "white",
  redArc,
  greenArc,
  amberArc,
  centerCap = true,
  innerLabel,
  innerSubLabel,
  innerTopLabel,
}: Props) {
  const cx = size / 2;
  const cy = size / 2;
  const r = size / 2 - 4;
  const tickOuter = r - 4;
  const tickMajor = r - 14;
  const tickMinor = r - 8;
  const labelR = r - 26;

  const polar = (angDeg: number, rad: number): [number, number] => {
    const a = ((angDeg - 90) * Math.PI) / 180;
    return [cx + Math.cos(a) * rad, cy + Math.sin(a) * rad];
  };

  const tickList: JSX.Element[] = [];
  const totalTicks = ticks * minorTicks;
  for (let i = 0; i <= totalTicks; i++) {
    const t = i / totalTicks;
    const ang = angleStart + (angleEnd - angleStart) * t;
    const isMajor = i % minorTicks === 0;
    const ri = isMajor ? tickMajor : tickMinor;
    const [x1, y1] = polar(ang, ri);
    const [x2, y2] = polar(ang, tickOuter);
    tickList.push(
      <line
        key={i}
        x1={x1}
        y1={y1}
        x2={x2}
        y2={y2}
        stroke={isMajor ? "#e8ebef" : "#7a8088"}
        strokeWidth={isMajor ? 1.5 : 0.8}
        strokeLinecap="round"
      />,
    );
    if (isMajor && labels) {
      const idx = i / minorTicks;
      const text = labels[idx];
      if (text != null) {
        const [lx, ly] = polar(ang, labelR);
        tickList.push(
          <text
            key={"l" + i}
            x={lx}
            y={ly}
            fill="#cacfd4"
            fontSize={size < 130 ? 7 : 9}
            fontFamily="IBM Plex Mono"
            fontWeight={600}
            textAnchor="middle"
            dominantBaseline="middle"
          >
            {text}
          </text>,
        );
      }
    }
  }

  const arcPath = (v0: number, v1: number) => {
    const a0 = angleStart + (angleEnd - angleStart) * v0;
    const a1 = angleStart + (angleEnd - angleStart) * v1;
    const ar = r - 1;
    const [x0, y0] = polar(a0, ar);
    const [x1, y1] = polar(a1, ar);
    const large = a1 - a0 > 180 ? 1 : 0;
    return `M ${x0} ${y0} A ${ar} ${ar} 0 ${large} 1 ${x1} ${y1}`;
  };

  const clamped = Math.max(0, Math.min(1, value));
  const valAng = angleStart + (angleEnd - angleStart) * clamped;
  const needleColor = needle === "red" ? "#e63946" : needle === "amber" ? "#f5b342" : "#f0f3f6";

  return (
    <svg
      width="100%"
      height="100%"
      viewBox={`0 0 ${size} ${size}`}
      preserveAspectRatio="xMidYMid meet"
      style={{ display: "block" }}
    >
      <circle cx={cx} cy={cy} r={r} fill="#050608" />
      {redArc && (
        <path d={arcPath(redArc[0], redArc[1])} stroke="#e63946" strokeWidth={3} fill="none" opacity={0.85} />
      )}
      {amberArc && (
        <path d={arcPath(amberArc[0], amberArc[1])} stroke="#f5b342" strokeWidth={3} fill="none" opacity={0.85} />
      )}
      {greenArc && (
        <path d={arcPath(greenArc[0], greenArc[1])} stroke="#3ddc7e" strokeWidth={3} fill="none" opacity={0.85} />
      )}
      {tickList}
      {innerTopLabel && (
        <text
          x={cx}
          y={cy - r * 0.38}
          fill="#8c9298"
          fontSize={7}
          fontFamily="IBM Plex Mono"
          textAnchor="middle"
          letterSpacing="1.5"
        >
          {innerTopLabel}
        </text>
      )}
      {innerLabel && (
        <g>
          <rect
            x={cx - r * 0.3}
            y={cy + r * 0.18}
            width={r * 0.6}
            height={r * 0.22}
            fill="#0a0d11"
            stroke="#1a1c1f"
            strokeWidth={1}
            rx={1}
          />
          <text
            x={cx}
            y={cy + r * 0.32}
            fill="#f5b342"
            fontSize={size < 130 ? 10 : 12}
            fontFamily="Orbitron, IBM Plex Mono"
            fontWeight={700}
            textAnchor="middle"
            dominantBaseline="middle"
            style={{ filter: "drop-shadow(0 0 3px rgba(245,179,66,0.6))" }}
          >
            {innerLabel}
          </text>
        </g>
      )}
      {innerSubLabel && (
        <text
          x={cx}
          y={cy + r * 0.55}
          fill="#5a6168"
          fontSize={6.5}
          fontFamily="IBM Plex Mono"
          textAnchor="middle"
          letterSpacing="1"
        >
          {innerSubLabel}
        </text>
      )}
      <g
        style={{ transition: "transform 0.18s ease-out" }}
        transform={`rotate(${valAng} ${cx} ${cy})`}
      >
        <polygon
          points={`${cx - 2},${cy + r * 0.08} ${cx + 2},${cy + r * 0.08} ${cx + 1},${cy - r + 14} ${cx - 1},${cy - r + 14}`}
          fill={needleColor}
          style={{ filter: "drop-shadow(0 1px 2px rgba(0,0,0,0.8))" }}
        />
      </g>
      {centerCap && (
        <>
          <circle cx={cx} cy={cy} r={6} fill="#1a1c1f" stroke="#000" strokeWidth={1} />
          <circle cx={cx} cy={cy} r={3} fill="#3a3f45" />
        </>
      )}
      <ellipse
        cx={cx - r * 0.25}
        cy={cy - r * 0.5}
        rx={r * 0.5}
        ry={r * 0.18}
        fill="white"
        opacity={0.04}
      />
    </svg>
  );
}
