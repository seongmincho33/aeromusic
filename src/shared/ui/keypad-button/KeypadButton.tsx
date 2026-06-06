import "../push-btn/push-btn.css";
import "./keypad-button.css";

type Props = {
  label: string;
  accent?: boolean;
  onClick?: () => void;
};

export function KeypadButton({ label, accent, onClick }: Props) {
  return (
    <button
      type="button"
      className={`av-pushbtn av-keypad ${accent ? "accent" : ""}`}
      onClick={onClick}
    >
      {label}
    </button>
  );
}
