import { useRef, useState } from 'react';
import { motion, useMotionTemplate, useMotionValue, useSpring } from 'framer-motion';

const MAX_TILT = 2.5;

export default function TiltCard({ children, className = '' }) {
  const ref = useRef(null);
  const [hovered, setHovered] = useState(false);
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const glareX = useMotionValue(50);
  const glareY = useMotionValue(50);

  const rotateX = useSpring(rawX, { stiffness: 220, damping: 24, mass: 0.6 });
  const rotateY = useSpring(rawY, { stiffness: 220, damping: 24, mass: 0.6 });
  const sheen = useMotionTemplate`radial-gradient(circle at ${glareX}% ${glareY}%, rgba(255, 244, 214, 0.28), rgba(201, 163, 78, 0.08) 38%, transparent 68%)`;

  const canHover = () =>
    typeof window !== 'undefined' &&
    window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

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

  return (
    <div style={{ perspective: '1100px' }} className={className}>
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
        <motion.div
          aria-hidden="true"
          style={{ background: sheen }}
          animate={{ opacity: hovered ? 1 : 0 }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
          className="pointer-events-none absolute inset-0 z-20 rounded-[14px]"
        />
      </motion.div>
    </div>
  );
}
