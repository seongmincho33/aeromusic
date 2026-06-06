type Props = {
  title: string;
  hint?: string;
};

/** Placeholder for QUEUE / DBRF until those pipelines are wired. */
export function StubScreen({ title, hint = "PIPELINE NOT WIRED" }: Props) {
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 6,
        fontFamily: "IBM Plex Mono",
        fontSize: 10,
        color: "rgba(255,186,92,0.75)",
        textShadow: "0 0 4px rgba(255,186,92,0.5)",
        letterSpacing: "0.18em",
      }}
    >
      <div style={{ fontWeight: 700 }}>— {title} OFFLINE —</div>
      <div style={{ fontSize: 8, opacity: 0.7 }}>{hint}</div>
    </div>
  );
}
