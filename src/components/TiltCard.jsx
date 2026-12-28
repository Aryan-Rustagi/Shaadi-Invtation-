import { useEffect, useRef } from 'react';
import { motion, useInView, useMotionTemplate, useMotionValue, useSpring } from 'framer-motion';
import { subscribeGyro } from '../hooks/useGyroscope';

const MAX_TILT = 2.5;
const MAX_GYRO_TILT = 3.2;

export default function TiltCard({ children, className = '' }) {
  const outerRef = useRef(null);
  const ref = useRef(null);
  const hasEntered = useInView(outerRef, { once: true, amount: 0.28 });
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const glareX = useMotionValue(50);
  const glareY = useMotionValue(50);
  const sheenOpacity = useMotionValue(0);

  const rotateX = useSpring(rawX, { stiffness: 200, damping: 26, mass: 0.65 });
  const rotateY = useSpring(rawY, { stiffness: 200, damping: 26, mass: 0.65 });
  const smoothSheenOpacity = useSpring(sheenOpacity, { stiffness: 160, damping: 24 });
  const sheen = useMotionTemplate`radial-gradient(circle at ${glareX}% ${glareY}%, rgba(255, 244, 214, 0.28), rgba(201, 163, 78, 0.08) 38%, transparent 68%)`;

  const isReducedMotion = () =>
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const canHover = () =>
    typeof window !== 'undefined' &&
    window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
    !isReducedMotion();

  // Zero-re-render phone gyroscope tilt + moving gold foil sheen on touch devices
  useEffect(() => {
    if (canHover() || isReducedMotion()) return undefined;
    return subscribeGyro((g) => {
      if (!g.active) return;
      rawY.set(g.x * MAX_GYRO_TILT);
      rawX.set(-g.y * MAX_GYRO_TILT);
      glareX.set(50 + g.x * 38);
      glareY.set(50 + g.y * 38);
      sheenOpacity.set(0.72);
    });
  }, [rawX, rawY, glareX, glareY, sheenOpacity]);

  const handleMove = (e) => {
    if (!canHover() || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    rawY.set((px - 0.5) * 2 * MAX_TILT);
    rawX.set((0.5 - py) * 2 * MAX_TILT);
    glareX.set(px * 100);
    glareY.set(py * 100);
  };

  const handleEnter = () => {
    if (canHover()) sheenOpacity.set(1);
  };

  const handleLeave = () => {
    sheenOpacity.set(0);
    rawX.set(0);
    rawY.set(0);
    glareX.set(50);
    glareY.set(50);
  };

  return (
    <div ref={outerRef} style={{ perspective: '1100px' }} className={className}>
      <motion.div
        ref={ref}
        onPointerMove={handleMove}
        onPointerEnter={handleEnter}
        onPointerLeave={handleLeave}
        style={{
          rotateX,
          rotateY,
          transformStyle: 'preserve-3d',
        }}
        className="relative h-full w-full will-change-transform"
      >
        {children}

        {/* One-time diagonal gold-foil candlelight sweep on first scroll into view */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 overflow-hidden rounded-[14px]"
        >
          {hasEntered && !isReducedMotion() && (
            <motion.div
              initial={{ x: '-130%', opacity: 0 }}
              animate={{ x: '130%', opacity: [0, 0.95, 0.95, 0] }}
              transition={{ duration: 1.45, delay: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="foil-sweep-bar"
            />
          )}
        </div>

        {/* Continuous interactive glare sheen on hover / gyro tilt (0 React re-renders) */}
        <motion.div
          aria-hidden="true"
          style={{ background: sheen, opacity: smoothSheenOpacity }}
          className="pointer-events-none absolute inset-0 z-20 rounded-[14px]"
        />
      </motion.div>
    </div>
  );
}
