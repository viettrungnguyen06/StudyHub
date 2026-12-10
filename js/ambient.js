/* ==========================================================
   StudyHub — Web Audio Ambient Sound Mixer (100% Ad-Free & Offline)
   ========================================================== */

window.StudyHubAmbient = (function () {
  const SOUNDS = [
    { id: "rain", emoji: "🌧️", name: "Mưa rơi", desc: "Tiếng mưa đều nhẹ dịu" },
    { id: "brown", emoji: "🌊", name: "Sóng nâu", desc: "Âm trầm giúp tập trung sâu" },
    { id: "fire", emoji: "🔥", name: "Lửa trại", desc: "Ấm áp, tí tách nhẹ nhàng" },
    { id: "wind", emoji: "🍃", name: "Suối & Gió", desc: "Gió thoảng qua rừng cây" }
  ];

  let audioCtx = null;
  const activeNodes = {}; // { [id]: { gain, stop() } }
  const volumes = { rain: 0.45, brown: 0.4, fire: 0.45, wind: 0.35 };

  function ensureContext() {
    if (!audioCtx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      audioCtx = new AudioCtx();
    }
    if (audioCtx.state === "suspended") {
      audioCtx.resume();
    }
    return audioCtx;
  }

  function createNoiseBuffer(ctx, type) {
    const sampleRate = ctx.sampleRate;
    const length = sampleRate * 3; // 3-second seamless loop
    const buffer = ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);

    if (type === "brown") {
      let lastOut = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        lastOut = (lastOut + 0.02 * white) / 1.02;
        data[i] = lastOut * 3.2;
      }
    } else if (type === "pink") {
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.06;
        b6 = white * 0.115926;
      }
    } else {
      for (let i = 0; i < length; i++) {
        data[i] = (Math.random() * 2 - 1) * 0.35;
      }
    }
    return buffer;
  }

  function startSound(id) {
    if (activeNodes[id]) return;
    const ctx = ensureContext();
    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.001, ctx.currentTime);
    masterGain.gain.exponentialRampToValueAtTime(
      Math.max(0.01, volumes[id] || 0.4),
      ctx.currentTime + 0.35
    );
    masterGain.connect(ctx.destination);

    const sourcesToStop = [];
    let crackleTimer = null;

    if (id === "rain") {
      const src = ctx.createBufferSource();
      src.buffer = createNoiseBuffer(ctx, "pink");
      src.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.value = 1100;
      filter.Q.value = 0.45;

      src.connect(filter);
      filter.connect(masterGain);
      src.start();
      sourcesToStop.push(src);
    } else if (id === "brown") {
      const src = ctx.createBufferSource();
      src.buffer = createNoiseBuffer(ctx, "brown");
      src.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 340;

      src.connect(filter);
      filter.connect(masterGain);
      src.start();
      sourcesToStop.push(src);
    } else if (id === "fire") {
      // Warm low rumble
      const src = ctx.createBufferSource();
      src.buffer = createNoiseBuffer(ctx, "brown");
      src.loop = true;

      const lowpass = ctx.createBiquadFilter();
      lowpass.type = "lowpass";
      lowpass.frequency.value = 260;

      src.connect(lowpass);
      lowpass.connect(masterGain);
      src.start();
      sourcesToStop.push(src);

      // Gentle occasional crackle pops
      crackleTimer = setInterval(() => {
        if (!activeNodes.fire || Math.random() > 0.55) return;
        const popLen = Math.floor(ctx.sampleRate * 0.018);
        const popBuf = ctx.createBuffer(1, popLen, ctx.sampleRate);
        const d = popBuf.getChannelData(0);
        for (let i = 0; i < popLen; i++) {
          d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (popLen * 0.28));
        }
        const popSrc = ctx.createBufferSource();
        popSrc.buffer = popBuf;
        const hp = ctx.createBiquadFilter();
        hp.type = "highpass";
        hp.frequency.value = 1800;
        const popGain = ctx.createGain();
        popGain.gain.value = 0.25 + Math.random() * 0.25;
        popSrc.connect(hp);
        hp.connect(popGain);
        popGain.connect(masterGain);
        popSrc.start();
      }, 240);
    } else if (id === "wind") {
      const src = ctx.createBufferSource();
      src.buffer = createNoiseBuffer(ctx, "pink");
      src.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.value = 520;
      filter.Q.value = 1.4;

      // Slow LFO modulating wind sweep
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.frequency.value = 0.14;
      lfoGain.gain.value = 240;
      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);

      src.connect(filter);
      filter.connect(masterGain);
      src.start();
      lfo.start();
      sourcesToStop.push(src, lfo);
    }

    activeNodes[id] = {
      gain: masterGain,
      stop() {
        if (crackleTimer) clearInterval(crackleTimer);
        try {
          masterGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.08);
        } catch (e) {}
        setTimeout(() => {
          sourcesToStop.forEach((s) => {
            try { s.stop(); } catch (e) {}
          });
          try { masterGain.disconnect(); } catch (e) {}
        }, 250);
      }
    };
  }

  function stopSound(id) {
    if (!activeNodes[id]) return;
    activeNodes[id].stop();
    delete activeNodes[id];
  }

  function toggle(id) {
    if (activeNodes[id]) {
      stopSound(id);
      return false;
    }
    startSound(id);
    return true;
  }

  function setVolume(id, value) {
    const v = Math.max(0.01, Math.min(1, Number(value) || 0.4));
    volumes[id] = v;
    if (activeNodes[id] && audioCtx) {
      activeNodes[id].gain.gain.setTargetAtTime(v, audioCtx.currentTime, 0.05);
    }
  }

  function stopAll() {
    Object.keys(activeNodes).forEach((id) => stopSound(id));
  }

  return {
    SOUNDS,
    isPlaying: (id) => Boolean(activeNodes[id]),
    getVolume: (id) => volumes[id] || 0.4,
    getActiveCount: () => Object.keys(activeNodes).length,
    toggle,
    setVolume,
    stopAll
  };
})();
