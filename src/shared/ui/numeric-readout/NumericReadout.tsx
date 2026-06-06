import "./numeric-readout.css";

type Props = {
  label: string;
  value: string | number;
};

export function NumericReadout({ label, value }: Props) {
  return (
    <div className="av-readout">
      <span className="stencil av-readout-label">{label}</span>
      <span className="digit-7seg av-readout-val">{value}</span>
    </div>
  );
}
