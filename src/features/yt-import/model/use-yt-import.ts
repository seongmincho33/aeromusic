import { useCallback, useEffect } from "react";
import { invoke } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";
import { useCopilotStore } from "@entities/copilot-session";
import { useLibrary } from "@entities/library";

type YtEvent = {
  kind: "log" | "done" | "error";
  url: string;
  message: string;
  percent: number | null;
  file: string | null;
};

export function useYtImportListeners() {
  const { rescan } = useLibrary();

  useEffect(() => {
    let unlisten: (() => void) | null = null;
    let active = true;

    listen<YtEvent>("yt:progress", (e) => {
      const ev = e.payload;
      const store = useCopilotStore.getState();

      if (ev.kind === "done") {
        store.setDownload({
          url: ev.url,
          percent: 100,
          message: ev.message,
          file: ev.file,
          status: "done",
        });
        store.appendEntry({
          role: "yt-dlp",
          text: ev.file ? `↓ saved: ${ev.file.split("/").pop()}` : "↓ done",
        });
        rescan();
        return;
      }

      if (ev.kind === "error") {
        store.setDownload({
          url: ev.url,
          percent: 0,
          message: ev.message,
          file: null,
          status: "error",
        });
        store.appendEntry({ role: "yt-dlp", text: `✕ ${ev.message}` });
        return;
      }

      const cur = store.download;
      const percent = ev.percent ?? cur?.percent ?? 0;
      store.setDownload({
        url: ev.url,
        percent,
        message: ev.message,
        file: ev.file ?? cur?.file ?? null,
        status: "running",
      });
    }).then((un) => {
      if (active) unlisten = un;
      else un();
    });

    return () => {
      active = false;
      unlisten?.();
    };
  }, [rescan]);
}

export function useYtImport() {
  const downloadFromUrl = useCallback(
    async (url: string, playlist?: string | null) => {
      const store = useCopilotStore.getState();
      store.appendEntry({ role: "user", text: url });
      store.setDownload({
        url,
        percent: 0,
        message: "starting...",
        file: null,
        status: "running",
      });
      store.setBusy(true);
      try {
        await invoke<string>("download_youtube", {
          url,
          playlist: playlist ?? null,
        });
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        store.appendEntry({ role: "yt-dlp", text: `✕ ${msg}` });
        store.setDownload({
          url,
          percent: 0,
          message: msg,
          file: null,
          status: "error",
        });
      } finally {
        store.setBusy(false);
      }
    },
    [],
  );

  return { downloadFromUrl };
}
