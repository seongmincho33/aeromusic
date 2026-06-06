import { useState } from "react";
import {
  MfdShell,
  type MfdActiveMap,
  type MfdDisabledMap,
  type MfdLabels,
  type MfdSide,
} from "@shared/ui/mfd-shell";
import { audioEngine } from "@entities/audio-engine";
import { useWingmanStore, type WingmanMode } from "@entities/ai-wingman";
import { useReconScan } from "@features/ai-wingman";
import { usePlaybackControl } from "@features/playback-control";
import { ReconScreen } from "./pages/ReconScreen";
import { IntelScreen } from "./pages/IntelScreen";
import { StubScreen } from "./pages/StubScreen";

type Page = "recon" | "queue" | "intel" | "dbrf";

const PAGE_ORDER: Page[] = ["recon", "queue", "intel", "dbrf"];
const TOP_LABELS = ["RECON", "QUEUE", "INTEL", "DBRF", "OFF"];
const PAGE_TITLES: Record<Page, string> = {
  recon: "WINGMAN · TGT RECON",
  queue: "WINGMAN · NEXT-UP",
  intel: "WINGMAN · LIB INTEL",
  dbrf: "WINGMAN · DEBRIEF",
};

const LEFT_LABELS: Record<Page, string[]> = {
  recon: ["SCAN", "LOCK", "Q+", "▲", "▼"],
  queue: ["LOCK", "SKIP", "▲", "▼", "CLR"],
  intel: ["RESCAN", "FIX-LRC", "FIX-CVR", "EXP", ""],
  dbrf: ["ENGAGE", "DISMISS", "EXP", "", ""],
};
const RIGHT_LABELS: Record<Page, string[]> = {
  recon: ["PLAY", "WHY?", "SAVE", "WIDE", "NRRW"],
  queue: ["PLAY", "INFO", "", "", ""],
  intel: ["INFO", "EXPORT", "", "", ""],
  dbrf: ["NEW", "SAVE", "", "", ""],
};
const BOTTOM_LABELS: Record<Page, string[]> = {
  recon: ["MODE", "BPM", "KEY", "MOOD", "RESET"],
  queue: ["XF-", "XF+", "AUTO", "", ""],
  intel: ["FILTER", "", "", "", ""],
  dbrf: ["TIME-", "TIME+", "", "", ""],
};

/** Indices that are stubs in v1 — visible but click does nothing. */
const STUB_LEFT: Record<Page, boolean[]> = {
  recon: [false, false, true, false, false],
  queue: [true, true, true, true, true],
  intel: [false, true, true, true, true],
  dbrf: [true, true, true, true, true],
};
const STUB_RIGHT: Record<Page, boolean[]> = {
  recon: [false, false, true, true, true], // PLAY + WHY? are wired; SAVE/WIDE/NRRW remain stubs
  queue: [true, true, true, true, true],
  intel: [true, true, true, true, true],
  dbrf: [true, true, true, true, true],
};
const STUB_BOTTOM: Record<Page, boolean[]> = {
  recon: [false, true, true, true, false],
  queue: [true, true, true, true, true],
  intel: [true, true, true, true, true],
  dbrf: [true, true, true, true, true],
};

const MODE_ORDER: WingmanMode[] = ["similar", "mood", "genre", "wild"];

export function MfdWingman() {
  const off = useWingmanStore((s) => s.off);
  const setOff = useWingmanStore((s) => s.setOff);
  const targets = useWingmanStore((s) => s.targets);
  const selectedIdx = useWingmanStore((s) => s.selectedIdx);
  const setSelectedIdx = useWingmanStore((s) => s.setSelectedIdx);
  const lockedIdx = useWingmanStore((s) => s.lockedIdx);
  const toggleLock = useWingmanStore((s) => s.toggleLock);
  const mode = useWingmanStore((s) => s.mode);
  const setMode = useWingmanStore((s) => s.setMode);
  const setScanning = useWingmanStore((s) => s.setScanning);
  const whyOpen = useWingmanStore((s) => s.whyOpen);
  const setWhyOpen = useWingmanStore((s) => s.setWhyOpen);

  const { scan } = useReconScan();
  const { loadTrack } = usePlaybackControl();

  const [page, setPage] = useState<Page>("recon");

  const labels: MfdLabels = {
    top: TOP_LABELS,
    left: LEFT_LABELS[page],
    right: RIGHT_LABELS[page],
    bottom: BOTTOM_LABELS[page],
  };

  const selected = targets[selectedIdx];
  const playable = page === "recon" && selected != null && selected.trackIdx !== null;

  const active: MfdActiveMap = {
    top: [
      page === "recon",
      page === "queue",
      page === "intel",
      page === "dbrf",
      off,
    ],
    left:
      page === "recon"
        ? [false, lockedIdx === selectedIdx, false, false, false]
        : [false, false, false, false, false],
    right:
      page === "recon"
        ? [false, whyOpen, false, false, false]
        : [false, false, false, false, false],
    bottom: [false, false, false, false, false],
  };

  // Dynamic disable layered on top of static stubs: PLAY only when target maps to library.
  const dynRight = [...STUB_RIGHT[page]];
  if (page === "recon" && !playable) dynRight[0] = true;

  const disabled: MfdDisabledMap = {
    left: STUB_LEFT[page],
    right: dynRight,
    bottom: STUB_BOTTOM[page],
  };

  const handlePress = (side: MfdSide, idx: number, _label: string) => {
    if (side === "top") {
      if (idx === 4) {
        setOff(!off);
        return;
      }
      const next = PAGE_ORDER[idx];
      if (next) setPage(next);
      return;
    }

    if (off) return;

    if (side === "left" && page === "recon") {
      switch (idx) {
        case 0:
          void scan(true);
          return;
        case 1:
          if (targets.length) toggleLock(selectedIdx);
          return;
        case 3:
          setSelectedIdx(Math.max(0, selectedIdx - 1));
          return;
        case 4:
          setSelectedIdx(Math.min(Math.max(0, targets.length - 1), selectedIdx + 1));
          return;
      }
      return;
    }

    if (side === "left" && page === "intel" && idx === 0) {
      // Touch scanning to give visible feedback; IntelScreen recomputes from tracks store.
      setScanning(true);
      window.setTimeout(() => setScanning(false), 200);
      return;
    }

    if (side === "right" && page === "recon") {
      switch (idx) {
        case 0:
          if (playable && selected.trackIdx !== null) {
            loadTrack(selected.trackIdx);
            window.setTimeout(() => audioEngine.play(), 80);
          }
          return;
        case 1:
          setWhyOpen(!whyOpen);
          return;
      }
      return;
    }

    if (side === "bottom" && page === "recon" && idx === 0) {
      const cur = MODE_ORDER.indexOf(mode);
      setMode(MODE_ORDER[(cur + 1) % MODE_ORDER.length]);
      return;
    }
  };

  return (
    <MfdShell
      labels={labels}
      active={active}
      disabled={disabled}
      onPress={handlePress}
      title={off ? "WINGMAN · STANDBY" : PAGE_TITLES[page]}
    >
      {page === "recon" && <ReconScreen />}
      {page === "queue" && <StubScreen title="QUEUE" hint="AUTO-DJ PIPELINE TBA" />}
      {page === "intel" && <IntelScreen />}
      {page === "dbrf" && <StubScreen title="DEBRIEF" hint="PATTERN ANALYZER TBA" />}
    </MfdShell>
  );
}
