import type { CSSProperties, ReactNode } from "react";
import { Screws } from "../screw/Screws";
import "./panel.css";

type PanelProps = {
  children?: ReactNode;
  screws?: boolean;
  style?: CSSProperties;
  className?: string;
};

export function Panel({ children, screws = true, style, className }: PanelProps) {
  return (
    <div className={`av-panel ${className ?? ""}`} style={style}>
      {screws && <Screws />}
      {children}
    </div>
  );
}

export function SubPanel({ children, style, className }: Omit<PanelProps, "screws">) {
  return (
    <div className={`av-subpanel ${className ?? ""}`} style={style}>
      {children}
    </div>
  );
}
