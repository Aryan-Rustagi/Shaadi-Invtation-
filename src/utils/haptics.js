// Gentle Android haptic feedback helpers (no-op on iOS Safari / desktop / reduced motion)
function canVibrate() {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return false;
  if (typeof navigator.vibrate !== 'function') return false;
  return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function hapticTap(duration = 12) {
  if (!canVibrate()) return;
  try {
    navigator.vibrate(duration);
  } catch {
    // Ignore blocked vibration calls
  }
}

export function hapticSeal() {
  if (!canVibrate()) return;
  try {
    navigator.vibrate([14, 42, 18]);
  } catch {
    // Ignore blocked vibration calls
  }
}
