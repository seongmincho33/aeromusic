import { useEffect, useState } from "react";

export function Titlestrip() {
  const [now, setNow] = useState(() => formatUtc());
  useEffect(() => {
    const id = window.setInterval(() => setNow(formatUtc()), 1000);
    return () => window.clearInterval(id);
  }, []);
  return (
    <div className="titlestrip" style={{ marginBottom: 6 }}>
      <span>◢ AVIONIX MUSIC SYS · MODEL MX-1900 · FLT MGMT v3.4 ◣</span>
      <span style={{ color: "#6dffa6", textShadow: "0 0 4px #6dffa6" }}>
        ● SYSTEM NOMINAL · {now}Z
      </span>
      <span>FUEL 87% · ALT 35,000 FT · MACH 0.84</span>
    </div>
  );
}

function formatUtc(): string {
  return new Date().toUTCString().slice(17, 25);
}
