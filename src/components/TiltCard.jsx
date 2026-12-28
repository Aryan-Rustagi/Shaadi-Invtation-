import { useEffect, useRef, useState } from 'react';
import { motion, useInView, useMotionTemplate, useMotionValue, useSpring } from 'framer-motion';
import { useGyroscope } from '../hooks/useGyroscope';

const MAX_TILT = 2.5;
const MAX_GYRO_TILT = 3.2;

export default function TiltCard({ children, className = '' }) {
  const outerRef = useRef(null);
  const ref = useRef(null);
  const [hovered, setHovered] = useState(false);
  const hasEntered = useInView(outerRef, { once: true, amount: 0.28 });
  const gyro = useGyroscope();
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const glareX = useMotionValue(50);
  const glareY = useMotionValue(50);

  const rotateX = useSpring(rawX, { stiffness: 220, damping: 24, mass: 0.6 });
  const rotateY = useSpring(rawY, { stiffness: 220, damping: 24, mass: 0.6 });
  const sheen = useMotionTemplate`radial-gradient(circle at ${glareX}% ${glareY}%, rgba(255, 244, 214, 0.28), rgba(201, 163, 78, 0.08) 38%, transparent 68%)`;

  const isReducedMotion = () =>
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const canHover = () =>
    typeof window !== 'undefined' &&
    window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
    !isReducedMotion();

  // Subtle phone gyroscope tilt + moving gold foil sheen on touch devices
  useEffect(() => {
    if (canHover() || isReducedMotion() || !gyro.active) return;
    rawY.set(gyro.x * MAX_GYRO_TILT);
    rawX.set(-gyro.y * MAX_GYRO_TILT);
    glareX.set(50 + gyro.x * 38);
    glareY.set(50 + gyro.y * 38);
  }, [gyro.active, gyro.x, gyro.y, rawX, rawY, glareX, glareY]);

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
    if (canHover()) setHovered(true);
  };

  const handleLeave = () => {
    setHovered(false);
    rawX.set(0);
    rawY.set(0);
    glareX.set(50);
    glareY.set(50);
  };

  const showSheen = hovered || (!canHover() && gyro.active && !isReducedMotion());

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

        {/* Continuous interactive glare sheen on hover / gyro tilt */}
        <motion.div
          aria-hidden="true"
          style={{ background: sheen }}
          animate={{ opacity: showSheen ? (hovered ? 1 : 0.72) : 0 }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
          className="pointer-events-none absolute inset-0 z-20 rounded-[14px]"
        />
      </motion.div>
    </div>
  );
}
