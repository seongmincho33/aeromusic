import type { CSSProperties, ReactNode } from "react";
import "./annunc.css";

export type AnnuncColor = "red" | "amber" | "green" | "blue" | "white";

type Props = {
  children: ReactNode;
  on?: boolean;
  color?: AnnuncColor;
  onClick?: () => void;
  wide?: boolean;
  style?: CSSProperties;
};

export function Annunc({ children, on, color = "amber", onClick, wide, style }: Props) {
  return (
    <button
      type="button"
      className={`av-annunc ${on ? "on " + color : ""}`}
      onClick={onClick}
      style={{ width: wide ? 90 : 64, ...style }}
    >
      {children}
    </button>
  );
}
