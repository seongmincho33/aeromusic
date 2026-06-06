/**
 * Singleton audio engine. The HTMLAudioElement and WebAudio graph live here.
 * Features (volume-control, playback-control, etc.) call methods on this engine
 * instead of touching the DOM directly. The engine reports state changes back
 * via the playback store.
 */
import { usePlaybackStore } from "@entities/playback";

class AudioEngine {
  private audio: HTMLAudioElement | null = null;
  private ctx: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private source: MediaElementAudioSourceNode | null = null;
  private gain: GainNode | null = null;

  attach(el: HTMLAudioElement) {
    if (this.audio === el) return;
    this.audio = el;
    el.addEventListener("play", () => usePlaybackStore.getState().setPlaying(true));
    el.addEventListener("pause", () => usePlaybackStore.getState().setPlaying(false));
    el.addEventListener("loadedmetadata", () =>
      usePlaybackStore.getState().setDuration(el.duration || 0),
    );
  }

  ensureGraph() {
    if (this.ctx || !this.audio) return;
    try {
      const Ctx: typeof AudioContext =
        window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new Ctx();
      const src = ctx.createMediaElementSource(this.audio);
      const gain = ctx.createGain();
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      // Once a MediaElementSource is created, audio.volume is bypassed in some
      // engines (notably WebKit/Tauri WKWebView). Route volume through GainNode.
      gain.gain.value = this.audio.muted ? 0 : this.audio.volume;
      src.connect(gain);
      gain.connect(analyser);
      analyser.connect(ctx.destination);
      this.ctx = ctx;
      this.analyser = analyser;
      this.source = src;
      this.gain = gain;
    } catch (err) {
      console.warn("AudioContext setup failed", err);
    }
  }

  load(url: string) {
    if (!this.audio) return;
    this.audio.src = url;
    this.audio.load();
  }

  async play() {
    if (!this.audio) return;
    this.ensureGraph();
    if (this.ctx?.state === "suspended") {
      try {
        await this.ctx.resume();
      } catch {
        // ignore
      }
    }
    try {
      await this.audio.play();
    } catch (err) {
      console.warn("play failed", err);
    }
  }

  pause() {
    this.audio?.pause();
  }

  stop() {
    if (!this.audio) return;
    this.audio.pause();
    this.audio.currentTime = 0;
  }

  setVolume(v: number) {
    const clamped = Math.max(0, Math.min(1, v));
    if (this.audio) this.audio.volume = clamped;
    if (this.gain && !(this.audio?.muted)) {
      this.gain.gain.value = clamped;
    }
  }

  setMuted(m: boolean) {
    if (this.audio) this.audio.muted = m;
    if (this.gain && this.audio) {
      this.gain.gain.value = m ? 0 : this.audio.volume;
    }
  }

  seek(p: number) {
    if (this.audio && this.audio.duration) {
      this.audio.currentTime = p * this.audio.duration;
    }
  }

  get currentTime() {
    return this.audio?.currentTime ?? 0;
  }

  get duration() {
    return this.audio?.duration ?? 0;
  }

  get isPaused() {
    return this.audio?.paused ?? true;
  }

  get hasSource() {
    return !!this.audio?.src;
  }

  get analyserNode() {
    return this.analyser;
  }

  get sampleRate() {
    return this.ctx?.sampleRate ?? 0;
  }

  get outputLatency() {
    const ctx = this.ctx as (AudioContext & { outputLatency?: number }) | null;
    return ctx?.outputLatency ?? ctx?.baseLatency ?? 0;
  }

  get ctxState(): AudioContextState | "none" {
    return this.ctx?.state ?? "none";
  }

  get fftSize() {
    return this.analyser?.fftSize ?? 0;
  }

  get channelCount() {
    return this.source?.channelCount ?? 0;
  }

  get currentSrc() {
    return this.audio?.src ?? "";
  }
}

export const audioEngine = new AudioEngine();
