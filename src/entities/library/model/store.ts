import { create } from "zustand";

export type ToolStatus = {
  yt_dlp: string | null;
  ffmpeg: string | null;
  claude: string | null;
};

type LibraryStore = {
  musicDir: string | null;
  tools: ToolStatus;
  setMusicDir: (p: string | null) => void;
  setTools: (t: ToolStatus) => void;
  toolsReady: () => boolean;
};

export const useLibraryStore = create<LibraryStore>((set, get) => ({
  musicDir: null,
  tools: { yt_dlp: null, ffmpeg: null, claude: null },
  setMusicDir: (p) => set({ musicDir: p }),
  setTools: (t) => set({ tools: t }),
  toolsReady: () => {
    const { yt_dlp, ffmpeg, claude } = get().tools;
    return Boolean(yt_dlp && ffmpeg && claude);
  },
}));
