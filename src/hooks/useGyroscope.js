import { useEffect } from 'react';

// Zero-re-render, low-pass smoothed gyroscope store (normalized x/y in [-1, 1]).
// Components subscribe imperatively and update DOM transforms or MotionValues directly,
// keeping mobile frame pacing locked at 60/120 fps with zero React reconciliation overhead.
const subscribers = new Set();
const target = { x: 0, y: 0 };
const state = {
  x: 0,
  y: 0,
  active: false,
  permissionRequested: false,
  listening: false,
  baseBeta: null,
};

let rafId = 0;

function clamp(v, min = -1, max = 1) {
  return Math.max(min, Math.min(max, v));
}

function notify() {
  subscribers.forEach((fn) => fn(state));
}

function step() {
  const dx = target.x - state.x;
  const dy = target.y - state.y;
  state.x += dx * 0.14;
  state.y += dy * 0.14;
  notify();

  if (Math.abs(dx) > 0.0012 || Math.abs(dy) > 0.0012) {
    rafId = requestAnimationFrame(step);
  } else {
    state.x = target.x;
    state.y = target.y;
    notify();
    rafId = 0;
  }
}

function scheduleStep() {
  if (!rafId && typeof requestAnimationFrame === 'function') {
    rafId = requestAnimationFrame(step);
  }
}

function handleOrientation(e) {
  if (e.gamma == null || e.beta == null) return;
  if (state.baseBeta == null) {
    state.baseBeta = e.beta;
  } else {
    // Gently re-center neutral holding angle when the guest shifts posture
    state.baseBeta += (e.beta - state.baseBeta) * 0.012;
  }

  target.x = clamp(e.gamma / 28);
  target.y = clamp((e.beta - state.baseBeta) / 28);
  state.active = true;
  scheduleStep();
}

function startListening() {
  if (state.listening || typeof window === 'undefined') return;
  const reduced =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced || !('DeviceOrientationEvent' in window)) return;

  // iOS 13+ requires an explicit permission prompt inside a user gesture
  if (typeof window.DeviceOrientationEvent.requestPermission === 'function') {
    return;
  }

  state.listening = true;
  window.addEventListener('deviceorientation', handleOrientation, { passive: true });
}

export function requestGyroPermission() {
  if (typeof window === 'undefined' || state.permissionRequested) return;
  const reduced =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced || !('DeviceOrientationEvent' in window)) return;

  if (typeof window.DeviceOrientationEvent.requestPermission === 'function') {
    state.permissionRequested = true;
    window.DeviceOrientationEvent.requestPermission()
      .then((result) => {
        if (result === 'granted' && !state.listening) {
          state.listening = true;
          window.addEventListener('deviceorientation', handleOrientation, { passive: true });
        }
      })
      .catch(() => {
        state.permissionRequested = false;
      });
  } else {
    startListening();
  }
}

export function getGyroState() {
  return state;
}

export function subscribeGyro(cb) {
  startListening();
  subscribers.add(cb);
  if (state.active) cb(state);
  return () => {
    subscribers.delete(cb);
  };
}

// Writes translate3d directly to a DOM element ref on smoothed tilt updates (0 React re-renders)
export function useGyroTransform(ref, { x = 0, y = 0, scale = 1 } = {}) {
  useEffect(() => {
    const scaleSuffix = scale !== 1 ? ` scale(${scale})` : '';
    return subscribeGyro((g) => {
      if (!ref.current || !g.active) return;
      ref.current.style.transform = `translate3d(${(g.x * x).toFixed(2)}px, ${(g.y * y).toFixed(2)}px, 0)${scaleSuffix}`;
    });
  }, [ref, x, y, scale]);
}
