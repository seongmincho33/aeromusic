import "./toggle-switch.css";

type Props = {
  value: boolean;
  onChange?: (next: boolean) => void;
  label?: string;
  sublabelUp?: string;
  sublabelDown?: string;
};

export function ToggleSwitch({
  value,
  onChange,
  label,
  sublabelUp = "ON",
  sublabelDown = "OFF",
}: Props) {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 2 }}>
      <div className="stencil" style={{ fontSize: 7, color: "#7a8088" }}>{sublabelUp}</div>
      <div
        className={`av-toggle ${value ? "up" : "down"}`}
        onClick={() => onChange?.(!value)}
        role="switch"
        aria-checked={value}
      >
        <div className="tip" />
      </div>
      <div className="stencil" style={{ fontSize: 7, color: "#7a8088" }}>{sublabelDown}</div>
      {label && (
        <div className="stencil" style={{ fontSize: 8, marginTop: 2 }}>{label}</div>
      )}
    </div>
  );
}
