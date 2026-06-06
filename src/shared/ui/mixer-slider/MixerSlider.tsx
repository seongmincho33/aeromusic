import { useEffect, useRef, useState } from "react";
import "./mixer-slider.css";

type Props = {
  value: number;
  onChange?: (next: number) => void;
  label?: string;
  height?: number;
};

const HANDLE = 22;
const PAD = 4;

export function MixerSlider({ value, onChange, label, height = 90 }: Props) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [dragging, setDragging] = useState(false);

  const updateFromY = (clientY: number) => {
    const el = trackRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const inner = rect.height - 2 * PAD - HANDLE;
    let y = clientY - rect.top - PAD - HANDLE / 2;
    y = Math.max(0, Math.min(inner, y));
    const v = 1 - y / inner;
    onChange?.(v);
  };

  const onDown = (e: React.MouseEvent) => {
    setDragging(true);
    updateFromY(e.clientY);
    e.preventDefault();
  };

  useEffect(() => {
    if (!dragging) return;
    const onMove = (e: MouseEvent) => updateFromY(e.clientY);
    const onUp = () => setDragging(false);
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dragging]);

  const handleTop = PAD + (1 - value) * (height - 2 * PAD - HANDLE);

  return (
    <div className="av-fader-wrap">
      <div
        ref={trackRef}
        onMouseDown={onDown}
        className="av-fader-track"
        style={{ height }}
      >
        {[0, 0.25, 0.5, 0.75, 1].map((t) => (
          <div
            key={t}
            className="av-fader-tick"
            style={{ top: PAD + t * (height - 2 * PAD) }}
          />
        ))}
        <div className="av-fader-handle" style={{ top: handleTop, height: HANDLE }}>
          <div className="av-fader-line" />
        </div>
      </div>
      {label && <div className="stencil" style={{ fontSize: 8 }}>{label}</div>}
    </div>
  );
}
