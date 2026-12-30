// Small procedural Foley effects share one noise buffer. Keep the ambience
// quieter under speech panels and suspend the whole graph off the page.
export function soundscape() {
  let audio: AudioContext | undefined;
  let enabled = false,
    hidden = document.hidden,
    sceneName = "welcome";
  let noise: AudioBuffer, ambience: GainNode, river: GainNode, master: GainNode;
  let waterLevel = 0;
  function sync() {
    if (!audio) return;
    const paused = sceneName === "pause" || sceneName === "reset";
    if (!enabled || hidden || paused) void audio.suspend();
    else {
      void audio.resume();
      ambience.gain.setTargetAtTime(sceneName === "walk" ? 1 : 0.38, audio.currentTime, 0.24);
    }
  }
  function toggle() {
    if (typeof AudioContext === "undefined") return false;
    if (!audio) {
      const ctx = (audio = new AudioContext());
      master = ctx.createGain();
      master.gain.value = 0.85;
      master.connect(ctx.destination);
      ambience = ctx.createGain();
      ambience.connect(master);
      noise = ctx.createBuffer(1, ctx.sampleRate * 5, ctx.sampleRate);
      const samples = noise.getChannelData(0);
      for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
      function bed(frequency: number, level: number) {
        const source = ctx.createBufferSource(),
          filter = ctx.createBiquadFilter(),
          volume = ctx.createGain();
        source.buffer = noise;
        source.loop = true;
        filter.type = "lowpass";
        filter.frequency.value = frequency;
        volume.gain.value = level;
        source.connect(filter).connect(volume).connect(ambience);
        source.start(0, Math.random() * 3);
        return volume;
      }
      const breeze = bed(510, 0.054);
      const swell = ctx.createOscillator(),
        depth = ctx.createGain();
      swell.frequency.value = 0.087;
      depth.gain.value = 0.024;
      swell.connect(depth).connect(breeze.gain);
      swell.start();
      river = bed(2800, 0);
    }
    enabled = !enabled;
    sync();
    return enabled;
  }
  function brush(hz: number, length: number, volume: number, delay = 0, attack = 0.004) {
    if (!audio || !enabled) return;
    const source = audio.createBufferSource(),
      filter = audio.createBiquadFilter(),
      level = audio.createGain();
    const start = audio.currentTime + delay;
    source.buffer = noise;
    filter.type = "bandpass";
    filter.frequency.value = hz;
    filter.Q.value = 0.67;
    level.gain.setValueAtTime(0, start);
    level.gain.linearRampToValueAtTime(volume, start + attack);
    level.gain.exponentialRampToValueAtTime(0.00001, start + length);
    source.connect(filter).connect(level).connect(master);
    source.start(start, Math.random() * 2);
    source.stop(start + length);
  }
  function tone(frequency: number, duration: number, delay = 0, volume = 0.06) {
    if (!audio || !enabled) return;
    const osc = audio.createOscillator(),
      gain = audio.createGain();
    const time = audio.currentTime + delay;
    osc.frequency.value = frequency;
    osc.frequency.exponentialRampToValueAtTime(frequency * 0.86, time + duration);
    gain.gain.setValueAtTime(0, time);
    gain.gain.linearRampToValueAtTime(volume, time + 0.003);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);
    osc.connect(gain).connect(master);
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
      osc.connect(gain).connect(master);
      osc.start(start);
      osc.stop(start + duration);
    };
    if (index === 0 || index === 3) {
      const f = index === 0 ? 1820 : 2730;
      whistle(f, f * 1.4, 0, 0.165);
      whistle(f * 1.41, f * 0.8, 0.11, 0.21);
      whistle(f * 1.1, f * 1.4, 0.38, 0.15);
    } else if (index === 5) whistle(1850, 2680, 0, 0.47);
    else if (index === 6) whistle(1240, 2920, 0, 0.56);
    else if (index === 7) {
      for (const delay of [0, 0.15, 0.31]) whistle(1040, 720, delay, 0.15);
    } else if (index === 8) whistle(1480, 1170, 0, 0.12);
    else if (index === 9) whistle(760, 290, 0, 0.18);
    else if (index === 2) whistle(620, 245, 0, 0.29);
    else {
      tone(350, 0.14);
      tone(225, 0.085, 0.05);
    }
  }
  return {
    toggle,
    call,
    scene(name: string) {
      sceneName = name;
      sync();
      if (name === "book" || name === "board") brush(1700, 0.32, 0.07, 0, 0.05);
    },
    hidden(value: boolean) {
      hidden = value;
      sync();
    },
    river(distance: number) {
      if (!audio || !enabled) return;
      const next = 0.062 * Math.max(0, 1 - distance / 7);
      if (Math.abs(next - waterLevel) < 0.001) return;
      waterLevel = next;
      river.gain.setTargetAtTime(next, audio.currentTime, 0.25);
    },
    gust() {
      brush(610, 2.1, 0.2, 2.3, 0.48);
      brush(3100, 0.49, 0.11, 2.95, 0.06);
    },
    paper() {
      brush(2600, 0.27, 0.11);
      brush(1400, 0.18, 0.08, 0.09);
    },
    reply() {
      tone(440, 0.1, 0, 0.038);
      tone(995, 0.055, 0, 0.022);
      brush(2800, 0.045, 0.065);
    },
    miss() {
      tone(185, 0.23);
      brush(400, 0.24, 0.1);
    },
    reward() {
      brush(2900, 0.32, 0.032, 0, 0.06);
      for (const f of [880, 1764, 2420]) tone(f, 0.67, 0.07, 0.032);
    },
    festival() {
      for (let i = 0; i < 6; i++) {
        const delay = 0.65 * i;
        brush(320, 0.85, 0.32, delay);
        tone(94, 0.56, delay, 0.1);
        for (let j = 0; j < 10; j++) brush(3400, 0.14, 0.05, delay + 0.1 + Math.random() * 0.58);
      }
    },
    crackle() {
      brush(1150 + Math.random() * 2500, 0.09, 0.052);
      brush(570, 0.33, 0.045, 0.028);
    },
    shutter() {
      brush(2800, 0.07, 0.2);
      tone(198, 0.08);
      brush(970, 0.09, 0.21, 0.1);
    },
    step(wood: boolean) {
      const variation = Math.random();
      if (wood) {
        tone(146 + variation * 23, 0.12, 0, 0.055);
        tone(373, 0.07, 0, 0.023);
      } else brush(1350 + variation * 360, 0.17, 0.044, 0.026, 0.021);
      brush(245 + variation * 92, 0.15, 0.14);
    },
    dispose: () => void audio?.close(),
  };
}
