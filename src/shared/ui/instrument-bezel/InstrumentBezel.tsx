import type { ReactNode } from "react";
import { Panel } from "../panel/Panel";
import "./instrument-bezel.css";

type Props = {
  size?: number;
  padding?: number;
  label?: string;
  sublabel?: string;
  tag?: string;
  screws?: boolean;
  children: ReactNode;
};

export function InstrumentBezel({
  size = 150,
  padding = 12,
  label,
  sublabel,
  tag,
  screws = true,
  children,
}: Props) {
  return (
    <Panel
      screws={screws}
      style={{ width: size + padding * 2, padding, position: "relative" }}
    >
      <div className="av-bezel-outer" style={{ width: size, height: size }}>
        <div className="av-bezel-inner">{children}</div>
      </div>
      {label && (
        <div className="stencil" style={{ textAlign: "center", marginTop: 6 }}>
          {label}
        </div>
      )}
      {sublabel && (
        <div className="stencil" style={{ textAlign: "center", fontSize: 8, opacity: 0.6 }}>
          {sublabel}
        </div>
      )}
      {tag && (
        <div
          className="stencil"
          style={{ position: "absolute", top: 4, right: 18, fontSize: 8, color: "#5a6168" }}
        >
          {tag}
        </div>
      )}
    </Panel>
  );
}

type SquareProps = {
  width: number;
  height: number;
  label?: string;
  sublabel?: string;
  tag?: string;
  padding?: number;
  children?: ReactNode;
};

export function SquareBezel({
  width,
  height,
  label,
  sublabel,
  tag,
  padding = 8,
  children,
}: SquareProps) {
  return (
    <Panel style={{ width: width + 20, padding: 10, position: "relative" }}>
      <div className="av-bezel-square" style={{ width, height, padding }}>
        {children}
      </div>
      {label && (
        <div className="stencil" style={{ textAlign: "center", marginTop: 6 }}>
          {label}
        </div>
      )}
      {sublabel && (
        <div className="stencil" style={{ textAlign: "center", fontSize: 8, opacity: 0.6 }}>
          {sublabel}
        </div>
      )}
      {tag && (
        <div
          className="stencil"
          style={{ position: "absolute", top: 4, right: 18, fontSize: 8, color: "#5a6168" }}
        >
          {tag}
        </div>
      )}
    </Panel>
  );
}
