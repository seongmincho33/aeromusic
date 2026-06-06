type Props = {
  data: number[];
  elapsed: string;
};

export function MfdSpectrum({ data, elapsed }: Props) {
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: "radial-gradient(ellipse at center, #001f0e 0%, #000403 100%)",
        display: "flex",
        alignItems: "flex-end",
        justifyContent: "space-around",
        padding: "40px 16px 30px",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage:
            "linear-gradient(rgba(109,255,166,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(109,255,166,0.08) 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }}
      />
      {data.map((v, i) => (
        <div
          key={i}
          style={{
            width: 6,
            height: `${5 + v * 85}%`,
            background: "linear-gradient(0deg, #6dffa6 0%, #ffba5c 70%, #e63946 100%)",
            boxShadow: "0 0 6px rgba(109,255,166,0.6)",
            borderRadius: 1,
            transition: "height 0.08s",
          }}
        />
      ))}
      <div
        style={{
          position: "absolute",
          top: 8,
          left: 12,
          color: "#6dffa6",
          fontSize: 10,
          fontFamily: "IBM Plex Mono",
          textShadow: "0 0 4px #6dffa6",
          letterSpacing: "0.2em",
        }}
      >
        FFT · 32 BAND · {elapsed}
      </div>
      <div
        style={{
          position: "absolute",
          top: 8,
          right: 12,
          color: "#ffba5c",
          fontSize: 10,
          fontFamily: "IBM Plex Mono",
          textShadow: "0 0 4px #ffba5c",
          letterSpacing: "0.2em",
        }}
      >
        ▲ PEAK HOLD
      </div>
      <div
        style={{
          position: "absolute",
          bottom: 6,
          left: 0,
          right: 0,
          textAlign: "center",
          color: "rgba(109,255,166,0.6)",
          fontSize: 9,
          fontFamily: "IBM Plex Mono",
          letterSpacing: "0.2em",
        }}
      >
        20Hz · 60Hz · 200Hz · 1kHz · 4kHz · 12kHz · 20kHz
      </div>
    </div>
  );
}
