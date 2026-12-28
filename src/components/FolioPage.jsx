import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion';

// 3D Letterpress Folio Scroll Depth:
// Gives each section the physical weight of a thick cotton page turning inside a velvet album.
// - Enters smoothly into focus, locks 100% flat & crisp through the reading zone,
//   and subtly recedes (scale 0.958, soft velvet dim) as the next chapter arrives.
// - `flat` mode skips all CSS transforms so embedded Google Maps iframes always render full tiles.
export default function FolioPage({
  children,
  isFirst = false,
  isLast = false,
  flat = false,
  className = '',
}) {
  const outerRef = useRef(null);
  const reduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: outerRef,
    offset: ['start end', 'end start'],
  });

  // Gentle spring keeps wheel ticks & phone thumb drags silky across 60/120 Hz screens
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 32,
    restDelta: 0.0005,
  });

  const scaleInput = [0, 0.24, 0.76, 1];
  const scaleOutput = [
    isFirst ? 1 : 0.962,
    1,
    1,
    isLast ? 1 : 0.955,
  ];
  const yOutput = [
    isFirst ? 0 : 28,
    0,
    0,
    isLast ? 0 : -24,
  ];
  const rotateOutput = [
    isFirst ? 0 : 1.6,
    0,
    0,
    isLast ? 0 : -1.4,
  ];
  const dimOutput = [
    isFirst ? 0 : 0.32,
    0,
    0,
    isLast ? 0 : 0.36,
  ];

  const scale = useTransform(smoothProgress, scaleInput, scaleOutput);
  const y = useTransform(smoothProgress, scaleInput, yOutput);
  const rotateX = useTransform(smoothProgress, scaleInput, rotateOutput);
  const dimOpacity = useTransform(smoothProgress, scaleInput, dimOutput);

  if (reduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <div ref={outerRef} className={`relative w-full ${className}`}>
      {flat ? (
        // Zero transform/scale around Google Maps iframe so Chrome paints full tiles cleanly
        <div className="relative w-full">{children}</div>
      ) : (
        <motion.div
          style={{
            scale,
            y,
            rotateX,
            transformPerspective: 1600,
            transformOrigin: 'center center',
            willChange: 'transform',
          }}
          className="relative w-full"
        >
          {children}
        </motion.div>
      )}

      {/* Soft velvet page-shadow veil strictly during enter/exit transitions (0 opacity when reading) */}
      <motion.div
        aria-hidden="true"
        style={{ opacity: dimOpacity }}
        className="pointer-events-none absolute inset-0 z-30 bg-[radial-gradient(ellipse_at_50%_50%,rgba(22,3,6,0.35)_0%,rgba(16,2,5,0.88)_100%)]"
      />
    </div>
  );
}
