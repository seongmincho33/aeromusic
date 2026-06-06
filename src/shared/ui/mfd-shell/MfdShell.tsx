import type { ReactNode } from "react";

export type MfdSide = "top" | "right" | "bottom" | "left";

export type MfdLabels = Partial<Record<MfdSide, string[]>>;
export type MfdActiveMap = Partial<Record<MfdSide, boolean[]>>;
export type MfdDisabledMap = Partial<Record<MfdSide, boolean[]>>;
export type MfdAccent = "green" | "amber";

export type MfdShellProps = {
  labels: MfdLabels;
  active?: MfdActiveMap;
  disabled?: MfdDisabledMap;
  accent?: MfdAccent;
  buttonsPerSide?: Record<MfdSide, number>;
  onPress: (side: MfdSide, idx: number, label: string) => void;
  title?: string;
  children: ReactNode;
};

const DEFAULT_PER_SIDE: Record<MfdSide, number> = { top: 5, right: 5, bottom: 5, left: 5 };

export function MfdShell({
  labels,
  active,
  disabled,
  accent = "green",
  buttonsPerSide = DEFAULT_PER_SIDE,
  onPress,
  title,
  children,
}: MfdShellProps) {
  const fill = (side: MfdSide) =>
    Array.from({ length: buttonsPerSide[side] }, (_, i) => labels[side]?.[i] ?? "");
  const isLit = (side: MfdSide, i: number) => !!active?.[side]?.[i];
  const isDisabled = (side: MfdSide, i: number) => !!disabled?.[side]?.[i];

  const renderRow = (side: MfdSide) => (
    <div className={`osb-row osb-row-${side}`}>
      {fill(side).map((l, i) => (
        <Osb
          key={i}
          side={side}
          idx={i}
          label={l}
          lit={isLit(side, i)}
          disabled={isDisabled(side, i)}
          accent={accent}
          onPress={onPress}
        />
      ))}
    </div>
  );

  const renderCol = (side: MfdSide) => (
    <div className={`osb-col osb-col-${side}`}>
      {fill(side).map((l, i) => (
        <Osb
          key={i}
          side={side}
          idx={i}
          label={l}
          lit={isLit(side, i)}
          disabled={isDisabled(side, i)}
          accent={accent}
          onPress={onPress}
        />
      ))}
    </div>
  );

  return (
    <div className="mfd">
      <div className="mfd-screw mfd-screw-tl" />
      <div className="mfd-screw mfd-screw-tr" />
      <div className="mfd-screw mfd-screw-bl" />
      <div className="mfd-screw mfd-screw-br" />

      {renderRow("top")}
      {renderCol("left")}

      <div className="mfd-screen-wrap">
        <div className="mfd-screen">
          <div className="mfd-screen-inner">{children}</div>
          <div className="mfd-scanlines" />
          <div className="mfd-glow" />
        </div>
        {title && <div className="mfd-title">{title}</div>}
      </div>

      {renderCol("right")}
      {renderRow("bottom")}
    </div>
  );
}

type OsbProps = {
  side: MfdSide;
  idx: number;
  label: string;
  lit: boolean;
  disabled: boolean;
  accent: MfdAccent;
  onPress: (side: MfdSide, idx: number, label: string) => void;
};

function Osb({ side, idx, label, lit, disabled, accent, onPress }: OsbProps) {
  const cls = ["osb", `osb-${side}`];
  if (lit) cls.push("osb-lit");
  if (accent === "amber") cls.push("osb-amber");
  return (
    <button
      type="button"
      className={cls.join(" ")}
      disabled={disabled || !label}
      onClick={() => onPress(side, idx, label)}
    >
      <span className="osb-cap" />
      <span className="osb-label">{label}</span>
    </button>
  );
}
