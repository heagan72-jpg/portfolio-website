const KEY = 'porto_muted';
let muted = localStorage.getItem(KEY) === '1';
let ctx = null;
const files = {};

export const isMuted = () => muted;
export function setMuted(value) {
  muted = value;
  localStorage.setItem(KEY, value ? '1' : '0');
  if (value) Object.values(files).forEach((audio) => audio.pause());
}

// name: 'f1_radio' or 'f1_engine'. Loaded on first use so visitors who never tap don't download it.
export function playFile(name) {
  if (muted) return;
  files[name] ||= new Audio(`/assets/${name}.mp3`);
  files[name].volume = 0.5;
  files[name].currentTime = 0;
  files[name].play().catch(() => {}); // blocked until the visitor interacts, which is fine
}

export function beep(...notes) {
  if (muted) return;
  try {
    ctx ||= new AudioContext();
    ctx.resume();
    notes.forEach((frequency, i) => {
      const start = ctx.currentTime + i * 0.07;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.frequency.value = frequency;
      gain.gain.setValueAtTime(0.05, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.12);
      osc.connect(gain).connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.13);
    });
  } catch {
    // No audio support: stay silent
  }
}
