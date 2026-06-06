import { useEffect, useRef, useState } from "react";
import { audioEngine } from "@entities/audio-engine";
import { usePlaybackStore } from "@entities/playback";
import { useTrackStore } from "@entities/track";
import { usePlaybackControl } from "@features/playback-control";
import { useLoadTracks } from "@features/load-tracks";
import { MfdShell, type MfdLabels, type MfdActiveMap, type MfdDisabledMap, type MfdSide } from "@shared/ui/mfd-shell";
import { ListScreen } from "./pages/ListScreen";
import { SysScreen } from "./pages/SysScreen";

type Page = "list" | "sys" | "nav" | "lib" | "meta";

const PAGE_ORDER: Page[] = ["list", "sys", "nav", "lib", "meta"];
const PAGE_TITLES: Record<Page, string> = {
  list: "MFD · TRK MANIFEST",
  sys: "MFD · SYS DATA",
  nav: "MFD · NAV ROUTE",
  lib: "MFD · LIBRARY",
  meta: "MFD · METADATA",
};

const TOP_LABELS = ["LIST", "SYS", "NAV", "LIB", "META"];
const TOP_DISABLED = [false, false, true, true, true];
const LEFT_LABELS = ["LOAD", "EJECT", "MUTE", "VOL-", "VOL+"];

const RIGHT_LABELS: Record<Page, string[]> = {
  list: ["▲ UP", "▼ DN", "PLAY", "Q+", "DEL"],
  sys: ["REFRESH", "DEVICE", "RATE", "BUFFER", "DIAG"],
  nav: ["", "", "", "", ""],
  lib: ["", "", "", "", ""],
  meta: ["", "", "", "", ""],
};

const BOTTOM_LABELS: Record<Page, string[]> = {
  list: ["SORT", "FILTER", "SHUF", "REP", "CLR"],
  sys: ["FREEZE", "LOG", "EXPORT", "CFG", "ABOUT"],
  nav: ["", "", "", "", ""],
  lib: ["", "", "", "", ""],
  meta: ["", "", "", "", ""],
};

const STUB_RIGHT: Record<Page, boolean[]> = {
  list: [false, false, false, true, true],
  sys: [false, true, true, true, true],
  nav: [true, true, true, true, true],
  lib: [true, true, true, true, true],
  meta: [true, true, true, true, true],
};

const STUB_BOTTOM: Record<Page, boolean[]> = {
  list: [true, true, false, false, false],
  sys: [true, true, true, true, true],
  nav: [true, true, true, true, true],
  lib: [true, true, true, true, true],
  meta: [true, true, true, true, true],
};

const CLR_ARM_MS = 3000;

export function MfdSys() {
  const [page, setPage] = useState<Page>("list");
  const [cursor, setCursor] = useState(0);
  const [, bump] = useState(0);
  const [clrArmed, setClrArmed] = useState(false);
  const clrTimerRef = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (clrTimerRef.current !== null) window.clearTimeout(clrTimerRef.current);
    },
    [],
  );

  const volume = usePlaybackStore((s) => s.volume);
  const muted = usePlaybackStore((s) => s.muted);
  const shuffle = usePlaybackStore((s) => s.shuffle);
  const repeat = usePlaybackStore((s) => s.repeat);
  const setVolume = usePlaybackStore((s) => s.setVolume);
  const setMuted = usePlaybackStore((s) => s.setMuted);
  const setShuffle = usePlaybackStore((s) => s.setShuffle);
  const setRepeat = usePlaybackStore((s) => s.setRepeat);
  const setTrackIdx = usePlaybackStore((s) => s.setTrackIdx);
  const tracks = useTrackStore((s) => s.tracks);
  const clearTracks = useTrackStore((s) => s.clearTracks);

  const { loadTrack } = usePlaybackControl();
  const { onImport } = useLoadTracks();

  const bottomLabels =
    page === "list"
      ? ["SORT", "FILTER", "SHUF", "REP", clrArmed ? "CLR?" : "CLR"]
      : BOTTOM_LABELS[page];

  const labels: MfdLabels = {
    top: TOP_LABELS,
    left: LEFT_LABELS,
    right: RIGHT_LABELS[page],
    bottom: bottomLabels,
  };

  const active: MfdActiveMap = {
    top: TOP_LABELS.map((_, i) => PAGE_ORDER[i] === page),
    left: [false, false, muted, false, false],
    right: [false, false, false, false, false],
    bottom:
      page === "list"
        ? [false, false, shuffle, repeat, clrArmed]
        : [false, false, false, false, false],
  };

  const disabled: MfdDisabledMap = {
    top: TOP_DISABLED,
    right: STUB_RIGHT[page],
    bottom: STUB_BOTTOM[page],
  };

  const handlePress = (side: MfdSide, idx: number, _label: string) => {
    if (side === "top") {
      const next = PAGE_ORDER[idx];
      if (!next || TOP_DISABLED[idx]) return;
      setPage(next);
      return;
    }

    if (side === "left") {
      switch (idx) {
        case 0:
          onImport();
          return;
        case 1:
          audioEngine.stop();
          setTrackIdx(-1);
          return;
        case 2:
          setMuted(!muted);
          return;
        case 3:
          setVolume(Math.max(0, +(volume - 0.05).toFixed(2)));
          return;
        case 4:
          setVolume(Math.min(1, +(volume + 0.05).toFixed(2)));
          return;
      }
      return;
    }

    if (side === "right") {
      if (page === "list") {
        switch (idx) {
          case 0:
            setCursor((c) => Math.max(0, c - 1));
            return;
          case 1:
            setCursor((c) => Math.min(Math.max(0, tracks.length - 1), c + 1));
            return;
          case 2:
            if (!tracks.length) return;
            loadTrack(cursor);
            setTimeout(() => audioEngine.play(), 80);
            return;
        }
      } else if (page === "sys") {
        if (idx === 0) {
          bump((n) => n + 1);
          return;
        }
      }
      return;
    }

    if (side === "bottom") {
      if (page === "list") {
        switch (idx) {
          case 2:
            setShuffle(!shuffle);
            return;
          case 3:
            setRepeat(!repeat);
            return;
          case 4:
            if (clrArmed) {
              audioEngine.stop();
              clearTracks();
              setTrackIdx(-1);
              setCursor(0);
              setClrArmed(false);
              if (clrTimerRef.current !== null) {
                window.clearTimeout(clrTimerRef.current);
                clrTimerRef.current = null;
              }
            } else {
              setClrArmed(true);
              if (clrTimerRef.current !== null) window.clearTimeout(clrTimerRef.current);
              clrTimerRef.current = window.setTimeout(() => {
                setClrArmed(false);
                clrTimerRef.current = null;
              }, CLR_ARM_MS);
            }
            return;
        }
      }
    }
  };

  const safeCursor = Math.min(cursor, Math.max(0, tracks.length - 1));

  return (
    <MfdShell
      labels={labels}
      active={active}
      disabled={disabled}
      onPress={handlePress}
      title={PAGE_TITLES[page]}
    >
      {page === "list" && <ListScreen cursor={safeCursor} onCursorChange={setCursor} />}
      {page === "sys" && <SysScreen />}
      {page !== "list" && page !== "sys" && <NoSignal page={page} />}
    </MfdShell>
  );
}

function NoSignal({ page }: { page: Page }) {
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexDirection: "column",
        gap: 6,
        fontFamily: "IBM Plex Mono",
        fontSize: 10,
        color: "rgba(255,186,92,0.7)",
        textShadow: "0 0 4px rgba(255,186,92,0.5)",
        letterSpacing: "0.18em",
      }}
    >
      <span>— {page.toUpperCase()} OFFLINE —</span>
      <span style={{ fontSize: 8, opacity: 0.7 }}>STANDBY · CHANNEL UNAVAIL</span>
    </div>
  );
}
