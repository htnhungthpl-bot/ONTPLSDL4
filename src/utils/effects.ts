// Web Audio API sound effects + Canvas Confetti burst

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  try {
    if (!audioCtx) {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      void audioCtx.resume();
    }
    return audioCtx;
  } catch {
    return null;
  }
}

function playTone(
  enabled: boolean,
  freq: number,
  dur: number,
  type: OscillatorType = 'sine',
  delay = 0,
  vol = 0.09
): void {
  if (!enabled) return;
  try {
    const c = getAudioContext();
    if (!c) return;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, c.currentTime + delay);
    g.gain.setValueAtTime(vol, c.currentTime + delay);
    g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + delay + dur);
    o.connect(g);
    g.connect(c.destination);
    o.start(c.currentTime + delay);
    o.stop(c.currentTime + delay + dur);
  } catch {
    // Ignore audio context restrictions
  }
}

export const sfxClick = (enabled: boolean) =>
  playTone(enabled, 520, 0.045, 'sine', 0, 0.05);

export const sfxCorrect = (enabled: boolean) => {
  playTone(enabled, 523.25, 0.1, 'triangle', 0);
  playTone(enabled, 659.25, 0.14, 'triangle', 0.08);
};

export const sfxWrong = (enabled: boolean) => {
  playTone(enabled, 230, 0.15, 'sawtooth', 0, 0.05);
  playTone(enabled, 185, 0.18, 'sawtooth', 0.1, 0.05);
};

export const sfxFanfare = (enabled: boolean) => {
  playTone(enabled, 523.25, 0.12, 'triangle', 0);
  playTone(enabled, 659.25, 0.12, 'triangle', 0.1);
  playTone(enabled, 783.99, 0.12, 'triangle', 0.2);
  playTone(enabled, 1046.5, 0.35, 'triangle', 0.32);
};

export function fireConfetti(canvas: HTMLCanvasElement | null): void {
  if (!canvas) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  const colors = ['#0D9488', '#F97316', '#FBBF24', '#14B8A6', '#F43F5E', '#3B82F6'];
  const parts = Array.from({ length: 130 }, () => ({
    x: Math.random() * canvas.width,
    y: -20 - Math.random() * 180,
    w: 5 + Math.random() * 6,
    h: 7 + Math.random() * 7,
    vy: 2.5 + Math.random() * 4.5,
    c: colors[Math.floor(Math.random() * colors.length)],
    ph: Math.random() * Math.PI * 2,
  }));

  let frame = 0;
  const loop = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    parts.forEach((p) => {
      ctx.fillStyle = p.c;
      ctx.fillRect(p.x, p.y, p.w, p.h);
      p.y += p.vy;
      p.x += Math.sin(frame / 14 + p.ph) * 1.5;
    });
    frame++;
    if (frame < 165) {
      window.requestAnimationFrame(loop);
    } else {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  };
  window.requestAnimationFrame(loop);
}
