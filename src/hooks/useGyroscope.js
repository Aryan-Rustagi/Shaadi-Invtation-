import { useEffect, useState } from 'react';

// Shared lightweight gyroscope + tilt store (normalized x/y in [-1, 1])
const listeners = new Set();
const state = {
  x: 0,
  y: 0,
  active: false,
  permissionRequested: false,
  listening: false,
  baseBeta: null,
};

function clamp(v, min = -1, max = 1) {
  return Math.max(min, Math.min(max, v));
}

function notify() {
  listeners.forEach((fn) => fn(state));
}

function handleOrientation(e) {
  if (e.gamma == null || e.beta == null) return;
  if (state.baseBeta == null) state.baseBeta = e.beta;

  // gamma: left/right tilt (-90..90), beta: front/back tilt around holding angle
  const nx = clamp(e.gamma / 28);
  const ny = clamp((e.beta - state.baseBeta) / 28);

  state.x = nx;
  state.y = ny;
  state.active = true;
  notify();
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

export function useGyroscope() {
  const [tilt, setTilt] = useState({ x: state.x, y: state.y, active: state.active });

  useEffect(() => {
    startListening();
    const cb = (next) => {
      setTilt({ x: next.x, y: next.y, active: next.active });
    };
    listeners.add(cb);
    return () => {
      listeners.delete(cb);
    };
  }, []);

  return tilt;
}
