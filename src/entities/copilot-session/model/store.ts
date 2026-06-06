import { create } from "zustand";

export type CopilotRole = "user" | "claude" | "system" | "yt-dlp" | "info";

export type CopilotEntry = {
  id: string;
  role: CopilotRole;
  text: string;
  ts: number;
};

export type DownloadState = {
  url: string;
  percent: number;
  message: string;
  file: string | null;
  status: "running" | "done" | "error";
};

type CopilotStore = {
  entries: CopilotEntry[];
  busy: boolean;
  download: DownloadState | null;

  appendEntry: (e: Omit<CopilotEntry, "id" | "ts">) => string;
  appendText: (id: string, chunk: string) => void;
  finalizeEntry: (id: string) => void;
  clear: () => void;
  setBusy: (v: boolean) => void;
  setDownload: (d: DownloadState | null) => void;
};

let counter = 0;
const nextId = () => `${Date.now()}-${++counter}`;

export const useCopilotStore = create<CopilotStore>((set) => ({
  entries: [],
  busy: false,
  download: null,

  appendEntry: (e) => {
    const id = nextId();
    set((s) => ({
      entries: [...s.entries, { ...e, id, ts: Date.now() }],
    }));
    return id;
  },
  appendText: (id, chunk) =>
    set((s) => ({
      entries: s.entries.map((entry) =>
        entry.id === id ? { ...entry, text: entry.text + chunk } : entry,
      ),
    })),
  finalizeEntry: () => {
    /* no-op for now; reserved for trimming or marking done */
  },
  clear: () => set({ entries: [] }),
  setBusy: (v) => set({ busy: v }),
  setDownload: (d) => set({ download: d }),
}));
