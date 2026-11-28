import confetti from 'canvas-confetti';

export function celebrateSoft(): void {
  if (typeof window === 'undefined') return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  confetti({
    particleCount: 38,
    spread: 62,
    startVelocity: 26,
    gravity: 0.85,
    scalar: 0.85,
    ticks: 140,
    origin: { y: 0.72 },
    colors: ['#F47292', '#F9B4CB', '#FFF0F5', '#52CC86'],
    disableForReducedMotion: true,
  });
}

export function celebrateHabit(): void {
  if (typeof window === 'undefined') return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  confetti({
    particleCount: 18,
    spread: 48,
    startVelocity: 18,
    gravity: 0.9,
    scalar: 0.7,
    ticks: 90,
    origin: { y: 0.78 },
    colors: ['#52CC86', '#F47292', '#FACC15'],
    disableForReducedMotion: true,
  });
}

export function celebrateRankUp(): void {
  if (typeof window === 'undefined') return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const colors = ['#FACC15', '#E0628A', '#38BDF8', '#52CC86'];
  confetti({
    particleCount: 55,
    angle: 60,
    spread: 55,
    origin: { x: 0.15, y: 0.65 },
    colors,
    disableForReducedMotion: true,
  });
  confetti({
    particleCount: 55,
    angle: 120,
    spread: 55,
    origin: { x: 0.85, y: 0.65 },
    colors,
    disableForReducedMotion: true,
  });
}
