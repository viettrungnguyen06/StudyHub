/* ==========================================================
   StudyHub — Floating Study Timer (Pomodoro / Countdown / Stopwatch)
   ========================================================== */

window.StudyHubTimer = (function () {
  const PRESETS = {
    focus: { label: "🍅 Học tập", minutes: 25 },
    short: { label: "☕ Nghỉ ngắn", minutes: 5 },
    long: { label: "🌿 Nghỉ dài", minutes: 15 },
    stopwatch: { label: "⏱️ Bấm giờ", minutes: 0 }
  };

  let mode = "focus"; // "focus" | "short" | "long" | "stopwatch"
  let remainingSeconds = 25 * 60;
  let elapsedSeconds = 0;
  let customMinutes = 25;
  let intervalId = null;
  let isRunning = false;
  let onTickCallback = null;
  let onFinishCallback = null;

  function formatTime(totalSec) {
    const safe = Math.max(0, Math.floor(totalSec));
    const hrs = Math.floor(safe / 3600);
    const mins = Math.floor((safe % 3600) / 60);
    const secs = safe % 60;
    const pad = (n) => String(n).padStart(2, "0");
    return hrs > 0 ? `${pad(hrs)}:${pad(mins)}:${pad(secs)}` : `${pad(mins)}:${pad(secs)}`;
  }

  function playGentleChime() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      const ctx = new AudioCtx();
      const notes = [523.25, 659.25, 783.99]; // C5, E5, G5 pleasant triad
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.value = freq;
        const start = ctx.currentTime + idx * 0.16;
        gain.gain.setValueAtTime(0.001, start);
        gain.gain.exponentialRampToValueAtTime(0.18, start + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.65);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.7);
      });
    } catch (e) {}
  }

  function getDisplaySeconds() {
    return mode === "stopwatch" ? elapsedSeconds : remainingSeconds;
  }

  function emitTick() {
    if (onTickCallback) {
      onTickCallback({
        mode,
        isRunning,
        formatted: formatTime(getDisplaySeconds()),
        seconds: getDisplaySeconds()
      });
    }
  }

  function pause() {
    isRunning = false;
    if (intervalId) {
      clearInterval(intervalId);
      intervalId = null;
    }
    emitTick();
  }

  function start() {
    if (isRunning) return;
    if (mode !== "stopwatch" && remainingSeconds <= 0) {
      reset();
    }
    isRunning = true;
    emitTick();
    intervalId = setInterval(() => {
      if (mode === "stopwatch") {
        elapsedSeconds += 1;
        emitTick();
      } else {
        remainingSeconds -= 1;
        emitTick();
        if (remainingSeconds <= 0) {
          pause();
          playGentleChime();
          if (onFinishCallback) onFinishCallback(mode);
        }
      }
    }, 1000);
  }

  function toggle() {
    if (isRunning) pause();
    else start();
  }

  function reset() {
    pause();
    if (mode === "stopwatch") {
      elapsedSeconds = 0;
    } else {
      const mins = mode === "focus" ? customMinutes : PRESETS[mode].minutes;
      remainingSeconds = mins * 60;
    }
    emitTick();
  }

  function setMode(newMode) {
    if (!PRESETS[newMode]) return;
    pause();
    mode = newMode;
    if (mode === "stopwatch") {
      elapsedSeconds = 0;
    } else {
      const mins = mode === "focus" ? customMinutes : PRESETS[mode].minutes;
      remainingSeconds = mins * 60;
    }
    emitTick();
  }

  function setCustomMinutes(mins) {
    const valid = Math.max(1, Math.min(180, parseInt(mins, 10) || 25));
    customMinutes = valid;
    if (mode === "focus") {
      pause();
      remainingSeconds = customMinutes * 60;
      emitTick();
    }
  }

  function subscribe(onTick, onFinish) {
    onTickCallback = onTick;
    onFinishCallback = onFinish;
    emitTick();
  }

  return {
    PRESETS,
    subscribe,
    start,
    pause,
    toggle,
    reset,
    setMode,
    setCustomMinutes,
    getMode: () => mode,
    isRunning: () => isRunning,
    getCustomMinutes: () => customMinutes
  };
})();
