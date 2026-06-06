import { Titlestrip } from "@widgets/titlestrip";
import { AnnunciatorPanel } from "@widgets/annunciator-panel";
import { MetersPanel } from "@widgets/meters-panel";
import { EqPanel } from "@widgets/eq-panel";
import { Mfd } from "@widgets/mfd";
import { MfdSys } from "@widgets/mfd-sys";
import { MfdWingman } from "@widgets/mfd-wingman";
import { TransportPanel } from "@widgets/transport-panel";
import { SystemSwitches } from "@widgets/system-switches";
import { InstrumentsRight } from "@widgets/instruments-right";
import { FlightDataRecorder } from "@widgets/flight-data-recorder";

export function CockpitPage() {
  return (
    <div
      style={{
        width: "100%",
        height: "100vh",
        background: "radial-gradient(ellipse at center, #1a1c1f 0%, #07090b 100%)",
        padding: 8,
        overflow: "auto",
      }}
    >
      <Titlestrip />
      <div style={{ display: "grid", gridTemplateColumns: "380px 1fr 380px", gap: 8 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <AnnunciatorPanel />
          <MfdWingman />
          <MetersPanel />
          <EqPanel />
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 8, alignItems: "stretch", minWidth: 0 }}>
          <Mfd />
          <TransportPanel />
          <SystemSwitches />
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <MfdSys />
          <InstrumentsRight />
          <FlightDataRecorder />
        </div>
      </div>
    </div>
  );
}
