import { useEffect, useRef } from 'react';

// Lightweight, zero-overhead canvas overlay that blooms subtle amber gold-dust motes on every tap.
// Sleeps completely (0 rAF calls) whenever no particles are active.
export default function TouchGoldDust() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || typeof window === 'undefined') return undefined;

    const prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return undefined;

    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const particles = [];
    const rings = [];
    const COLORS = [
      'rgba(255, 242, 198, ',
      'rgba(240, 216, 150, ',
      'rgba(244, 185, 77, ',
      'rgba(217, 150, 40, ',
    ];

    let rafId = 0;
    let lastTime = 0;

    const spawnBurst = (x, y) => {
      const count = window.innerWidth < 768 ? 11 : 14;
      for (let i = 0; i < count; i += 1) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.55;
        const speed = 28 + Math.random() * 68;
        particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - (16 + Math.random() * 24),
          size: 1.5 + Math.random() * 2.8,
          life: 0,
          maxLife: 0.58 + Math.random() * 0.42,
          color: COLORS[i % COLORS.length],
          twinkle: Math.random() * Math.PI * 2,
        });
      }

      rings.push({
        x,
        y,
        life: 0,
        maxLife: 0.48,
        startR: 6,
        endR: 38,
      });

      if (!rafId) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };

    const tick = (now) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      // Expanding hairline gold ring
      for (let i = rings.length - 1; i >= 0; i -= 1) {
        const r = rings[i];
        r.life += dt;
        if (r.life >= r.maxLife) {
          rings.splice(i, 1);
          continue;
        }
        const p = r.life / r.maxLife;
        const eased = 1 - (1 - p) * (1 - p);
        const radius = r.startR + (r.endR - r.startR) * eased;
        const alpha = (1 - p) * 0.42;
        ctx.beginPath();
        ctx.arc(r.x, r.y, radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(240, 216, 150, ${alpha.toFixed(3)})`;
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      // Floating amber motes with soft glow
      for (let i = particles.length - 1; i >= 0; i -= 1) {
        const pt = particles[i];
        pt.life += dt;
        if (pt.life >= pt.maxLife) {
          particles.splice(i, 1);
          continue;
        }
        const p = pt.life / pt.maxLife;
        pt.vx *= 0.94;
        pt.vy = pt.vy * 0.94 - 12 * dt;
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;

        const twinkle = 0.78 + 0.22 * Math.sin(pt.twinkle + pt.life * 18);
        const alpha = Math.pow(1 - p, 1.45) * 0.9 * twinkle;
        const r = pt.size * (1 - p * 0.35);

        const grad = ctx.createRadialGradient(pt.x, pt.y, 0, pt.x, pt.y, r * 3.1);
        grad.addColorStop(0, `${pt.color}${alpha.toFixed(3)})`);
        grad.addColorStop(0.42, `${pt.color}${(alpha * 0.45).toFixed(3)})`);
        grad.addColorStop(1, `${pt.color}0)`);

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, r * 3.1, 0, Math.PI * 2);
        ctx.fill();
      }

      if (particles.length > 0 || rings.length > 0) {
        rafId = requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
        rafId = 0;
      }
    };

    const onPointerDown = (e) => {
      if (e.clientX == null || e.clientY == null) return;
      spawnBurst(e.clientX, e.clientY);
    };

    window.addEventListener('resize', resize);
    window.addEventListener('pointerdown', onPointerDown, { passive: true });

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointerdown', onPointerDown);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-40 h-full w-full"
    />
  );
}
