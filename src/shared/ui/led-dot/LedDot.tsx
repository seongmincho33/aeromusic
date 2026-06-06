import "./led.css";

export type LedColor = "red" | "amber" | "green" | "blue" | "yellow";

type Props = {
  on?: boolean;
  color?: LedColor;
  label?: string;
  size?: number;
  opacity?: number;
};

export function LedDot({ on, color = "red", label, size = 9, opacity }: Props) {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 3 }}>
      <span
        className={`av-led ${on ? "on " + color : ""}`}
        style={{ width: size, height: size, opacity }}
      />
      {label && <div className="stencil" style={{ fontSize: 7 }}>{label}</div>}
    </div>
  );
}
