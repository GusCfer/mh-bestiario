const SOUND_PREF_KEY = 'mh_bestiario_sound_v1';
let audioCtx = null;

export function loadSoundEnabled() {
  try {
    const val = localStorage.getItem(SOUND_PREF_KEY);
    return val === null ? true : val === 'true';
  } catch {
    return true;
  }
}

export function saveSoundEnabled(enabled) {
  try {
    localStorage.setItem(SOUND_PREF_KEY, String(Boolean(enabled)));
  } catch {
    // ignore storage errors
  }
}

/**
 * Synthesizes a subtle, organic parchment page-turn rustle via Web Audio API.
 * Zero external audio assets required.
 */
export function playPageTurnSound(direction = 'next') {
  try {
    const AudioContextClass =
      window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;

    if (!audioCtx) {
      audioCtx = new AudioContextClass();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }

    const duration = 0.22;
    const sampleRate = audioCtx.sampleRate;
    const bufferSize = Math.floor(sampleRate * duration);
    const buffer = audioCtx.createBuffer(1, bufferSize, sampleRate);
    const data = buffer.getChannelData(0);

    // Filtered pink-ish noise burst with gentle curve mimicking dry paper turning
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.95 * b2 + white * 0.048;
      const t = i / bufferSize;
      // Swell in quickly, flutter slightly, fade cleanly
      const env = Math.sin(Math.PI * Math.pow(t, 0.72)) * (0.75 + 0.25 * Math.sin(t * 28));
      data[i] = (b0 + b1 + b2 + white * 0.14) * env * 0.38;
    }

    const source = audioCtx.createBufferSource();
    source.buffer = buffer;

    const filter = audioCtx.createBiquadFilter();
    filter.type = 'bandpass';
    const now = audioCtx.currentTime;
    filter.frequency.setValueAtTime(direction === 'prev' ? 1450 : 1200, now);
    filter.frequency.exponentialRampToValueAtTime(
      direction === 'prev' ? 950 : 1850,
      now + duration
    );
    filter.Q.value = 1.1;

    const gain = audioCtx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.22, now + 0.045);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(audioCtx.destination);

    source.start(now);
    source.stop(now + duration + 0.02);
  } catch {
    // Audio playback safely ignored if blocked by browser policy
  }
}
