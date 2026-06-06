import { useEffect, useRef, useState } from "react";
import "./knob.css";

type Props = {
  size?: number;
  value: number;
  onChange?: (next: number) => void;
  label?: string;
  indicator?: boolean;
};

export function Knob({ size = 50, value, onChange, label, indicator = true }: Props) {
  const [dragging, setDragging] = useState(false);
  const startRef = useRef<{ y: number; v: number } | null>(null);

  const onDown = (e: React.MouseEvent) => {
    setDragging(true);
    startRef.current = { y: e.clientY, v: value };
    e.preventDefault();
  };

  useEffect(() => {
    if (!dragging) return;
    const onMove = (e: MouseEvent) => {
      if (!startRef.current) return;
      const dy = startRef.current.y - e.clientY;
      const next = Math.max(0, Math.min(1, startRef.current.v + dy * 0.005));
      onChange?.(next);
    };
    const onUp = () => setDragging(false);
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };
  }, [dragging, onChange]);

  const ang = -135 + 270 * value;

  return (
    <div className="av-knob-wrap">
      <div onMouseDown={onDown} className="av-knob" style={{ width: size, height: size }}>
        <div className="av-knob-knurl" />
        <div
          className="av-knob-cap"
          style={{
            transform: `rotate(${ang}deg)`,
            transition: dragging ? "none" : "transform 0.1s",
          }}
        >
          {indicator && <div className="av-knob-mark" />}
        </div>
      </div>
      {label && <div className="stencil" style={{ fontSize: 8 }}>{label}</div>}
    </div>
  );
}
