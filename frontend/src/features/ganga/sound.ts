import { useEffect, useRef, useState } from "react";
import river from "./river.mp3";

// One locally bundled recording. The opening loop is crossfaded at 10.8s.
const clips = {
  splash: [3.94, .56, 1, .96], snip: [13.68, .34, .85, 1],
  switch: [13.68, .22, .44, 1.48], miss: [16, .35, .45, .55],
  bell: [15.98, .52, .92, 1], paddle: [3.94, .55, .35, .68],
};
export type Cue = keyof typeof clips;
export type Play = (cue?: Cue) => void;

export function useRiverSound() {
  const [muted, setMuted] = useState(false);
  const [failed, setFailed] = useState(false);
  const engine = useRef<{ ctx: AudioContext; audio: Promise<AudioBuffer> } | null>(null);
  useEffect(() => {
    const visibility = () => {
      const context = engine.current?.ctx;
      if (document.hidden) void context?.suspend();
      else if (!muted) void context?.resume();
    };
    document.addEventListener("visibilitychange", visibility);
    return () => document.removeEventListener("visibilitychange", visibility);
  }, [muted]);
  useEffect(() => () => {
    void engine.current?.ctx.close();
    engine.current = null;
  }, []);

  async function start(cue?: Cue) {
    try {
      if (!engine.current) {
        const ctx = new AudioContext();
        const audio = fetch(river).then(r => r.arrayBuffer()).then(data => ctx.decodeAudioData(data))
          .then(buffer => {
            const source = ctx.createBufferSource();
            source.buffer = buffer;
            source.loop = true;
            source.loopEnd = 10.8;
            const gain = ctx.createGain();
            gain.gain.value = .34;
            source.connect(gain).connect(ctx.destination);
            source.start();
            return buffer;
          });
        engine.current = { ctx, audio };
      }
      const { ctx, audio } = engine.current;
      if (ctx.state === "suspended") void ctx.resume();
      const buffer = await audio;
      if (!cue || ctx.state !== "running") return;
      const [offset, duration, volume, rate] = clips[cue];
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.playbackRate.value = rate;
      const gain = ctx.createGain();
      const time = ctx.currentTime;
      gain.gain.setValueAtTime(0, time);
      gain.gain.linearRampToValueAtTime(volume, time + .014);
      gain.gain.setValueAtTime(volume, time + duration / rate * .69);
      gain.gain.linearRampToValueAtTime(0, time + duration / rate);
      source.connect(gain).connect(ctx.destination);
      source.start(time, offset, duration);
    } catch {
      setFailed(true);
      void engine.current?.ctx.close();
      engine.current = null;
    }
  }
  const play: Play = cue => { if (!muted && !failed) void start(cue); };
  function toggle() {
    if (muted || failed) {
      setFailed(false);
      setMuted(false);
      void start("bell");
    } else {
      setMuted(true);
      void engine.current?.ctx.suspend();
    }
  }
  return { muted, failed, play, toggle };
}
