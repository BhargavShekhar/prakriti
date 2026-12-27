// All effects are synthesized locally. Browsers require a gesture to start audio.
export function soundscape() {
  let audio: AudioContext | undefined;
  let enabled = false;
  function toggle() {
    if (typeof AudioContext === "undefined") return false;
    if (!audio) {
      audio = new AudioContext();
      const source = audio.createBufferSource();
      const samples = audio.createBuffer(1, audio.sampleRate * 3, audio.sampleRate);
      const data = samples.getChannelData(0);
      let wind = 0;
      for (let i = 0; i < data.length; i++) {
        wind = wind * 0.93 + (Math.random() - 0.5) * 0.13;
        data[i] = wind;
      }
      const noise = audio.createGain();
      noise.gain.value = 0.065;
      source.buffer = samples;
      source.loop = true;
      source.connect(noise).connect(audio.destination);
      source.start();
    }
    enabled = !enabled;
    if (enabled) void audio.resume();
    else void audio.suspend();
    return enabled;
  }
  function tone(frequency: number, duration: number, delay = 0, volume = 0.06) {
    if (!audio || !enabled) return;
    const osc = audio.createOscillator(),
      gain = audio.createGain();
    const time = audio.currentTime + delay;
    osc.frequency.value = frequency;
    gain.gain.setValueAtTime(volume, time);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);
    osc.connect(gain).connect(audio.destination);
    osc.start(time);
    osc.stop(time + duration);
  }
  // Short, pitched whistles are sound cues, not recordings of a particular species.
  function call(index: number) {
    if (!audio || !enabled) return;
    const ctx = audio;
    const whistle = (freq: number, to: number, delay: number, duration: number) => {
      const osc = ctx.createOscillator(),
        gain = ctx.createGain();
      const start = ctx.currentTime + delay;
      osc.frequency.setValueAtTime(freq, start);
      osc.frequency.exponentialRampToValueAtTime(to, start + duration);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.038, start + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
      osc.connect(gain).connect(ctx.destination);
      osc.start(start);
      osc.stop(start + duration);
    };
    if (index === 0 || index === 3) {
      const f = index === 0 ? 1820 : 2730;
      whistle(f, f * 1.4, 0, 0.165);
      whistle(f * 1.41, f * 0.8, 0.11, 0.21);
      whistle(f * 1.1, f * 1.4, 0.38, 0.15);
    } else if (index === 5) whistle(1850, 2680, 0, 0.47);
    else if (index === 2) whistle(620, 245, 0, 0.29);
    else {
      tone(350, 0.14);
      tone(225, 0.085, 0.05);
    }
  }
  return {
    toggle,
    call,
    reply: () => tone(430, 0.09, 0, 0.035),
    crackle: () => tone(170 + Math.random() * 240, 0.045, 0, 0.036),
    shutter: () => {
      tone(198, 0.08);
      tone(120, 0.06, 0.09);
    },
    step: () => tone(78 + Math.random() * 20, 0.12, 0, 0.042),
    dispose: () => void audio?.close(),
  };
}
