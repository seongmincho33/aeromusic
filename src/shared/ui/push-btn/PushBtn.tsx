import type { ReactNode } from "react";
import "./push-btn.css";

export type PushBtnColor = "red" | "amber" | "green" | "blue";

type Props = {
  children?: ReactNode;
  color?: PushBtnColor;
  lit?: boolean;
  onClick?: () => void;
  size?: number;
  label?: string;
  glyph?: ReactNode;
  title?: string;
};

export function PushBtn({
  children,
  color = "amber",
  lit,
  onClick,
  size = 38,
  label,
  glyph,
  title,
}: Props) {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
      <button
        type="button"
        title={title}
        className={`av-pushbtn ${lit ? "lit-" + color : ""}`}
        style={{ width: size, height: size, fontSize: size * 0.4 }}
        onClick={onClick}
      >
        {glyph ?? children}
      </button>
      {label && <div className="stencil" style={{ fontSize: 7 }}>{label}</div>}
    </div>
  );
}
