"use strict";

// Each cue is synthesized locally. Create the audio graph only after a user gesture.
const gameAudio = (() => {
  let enabled = true;
  let context;
  let output;
  let noise;
  const lastPlayed = new Map();

  function unlock() {
    const Audio = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!enabled || !Audio) return;
    try {
      if (!context || context.state === "closed") {
        context = new Audio();
        const limiter = context.createDynamicsCompressor();
        limiter.threshold.value = -14;
        limiter.ratio.value = 6;
        limiter.attack.value = 0.003;
        limiter.release.value = 0.12;
        limiter.connect(context.destination);
        output = context.createGain();
        output.gain.value = 0.42;
        output.connect(limiter);
        noise = context.createBuffer(1, Math.ceil(context.sampleRate * 0.6), context.sampleRate);
        const samples = noise.getChannelData(0);
        for (let i = 0; i < samples.length; i++) samples[i] = 2 * Math.random() - 1;
        lastPlayed.clear();
      }
      if (context.state !== "running") context.resume().catch(() => {});
    } catch {
      context = null;
    }
  }

  function setEnabled(value) {
    enabled = Boolean(value);
    if (!context || context.state === "closed") return;
    output.gain.setTargetAtTime(enabled ? 0.42 : 0, context.currentTime, 0.005);
  }

  function envelope(source, start, duration, volume, filter) {
    const gain = context.createGain();
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(volume, start + 0.007);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    if (filter) source.connect(filter);
    (filter || source).connect(gain);
    gain.connect(output);
    source.start(start);
    source.stop(start + duration);
  }

  function tone(start, hz, duration, volume, endHz = hz, wave = "sine") {
    const oscillator = context.createOscillator();
    oscillator.type = wave;
    oscillator.frequency.setValueAtTime(hz, start);
    oscillator.frequency.exponentialRampToValueAtTime(endHz, start + duration);
    envelope(oscillator, start, duration, volume);
  }

  function rush(start, hz, endHz, duration, volume) {
    const source = context.createBufferSource();
    source.buffer = noise;
    const filter = context.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(hz, start);
    filter.frequency.exponentialRampToValueAtTime(endHz, start + duration);
    envelope(source, start, duration, volume, filter);
  }

  function chime(start, notes, spacing, duration, volume) {
    notes.forEach((hz, i) => {
      const onset = start + i * spacing;
      tone(onset, hz, duration, volume);
      tone(onset, hz * 2.01, duration * 0.45, volume * 0.22);
    });
  }

  const cues = {
    select: t => tone(t, 660, 0.1, 0.095, 880),
    story: t => chime(t, [392, 523], 0.065, 0.28, 0.105),
    ready: t => chime(t, [659, 988, 1318], 0.06, 0.29, 0.08),
    attack(t) {
      rush(t, 3100, 540, 0.17, 0.39);
      tone(t + 0.06, 210, 0.16, 0.32, 68, "triangle");
    },
    skill(t) {
      rush(t, 600, 3900, 0.18, 0.33);
      rush(t + 0.1, 3300, 390, 0.24, 0.39);
      chime(t + 0.1, [494, 740], 0.042, 0.3, 0.105);
    },
    ultimate(t) {
      tone(t, 92, 0.52, 0.29, 370, "triangle");
      chime(t, [330, 494, 659, 988], 0.064, 0.48, 0.16);
      rush(t + 0.16, 1800, 160, 0.47, 0.46);
    },
    guard(t) {
      rush(t, 1850, 700, 0.1, 0.28);
      chime(t, [294, 441], 0.01, 0.41, 0.16);
    },
    heal: t => chime(t, [523, 659, 784, 1047], 0.078, 0.55, 0.12),
    hurt(t) {
      tone(t, 170, 0.23, 0.34, 45, "triangle");
      rush(t, 880, 160, 0.21, 0.43);
    },
    break(t) {
      rush(t, 4300, 890, 0.27, 0.45);
      chime(t, [1175, 1760, 988, 1480], 0.035, 0.34, 0.108);
    },
    blast(t) {
      tone(t, 162, 0.53, 0.4, 38);
      rush(t, 1650, 90, 0.59, 0.64);
    },
    win: t => chime(t, [294, 440, 587, 740, 880], 0.115, 0.75, 0.18),
    lose: t => chime(t, [392, 330, 294, 220], 0.175, 0.77, 0.16)
  };

  function play(name) {
    if (!enabled || context?.state !== "running" || !Object.hasOwn(cues, name)) return;
    const now = context.currentTime;
    if (now - lastPlayed.get(name) < 0.055) return;
    lastPlayed.set(name, now);
    cues[name](now);
  }

  return { unlock, setEnabled, play };
})();
