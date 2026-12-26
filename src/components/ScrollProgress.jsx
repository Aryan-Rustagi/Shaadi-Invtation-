import { motion, useScroll, useSpring } from 'framer-motion';

export default function ScrollProgress({ visible }) {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  });

  if (!visible) return null;

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
      className="pointer-events-none fixed left-0 right-0 top-0 z-[85] h-[2px] origin-left bg-gradient-to-r from-gold-dark via-gold-pale to-marigold-light shadow-[0_0_8px_rgba(240,216,150,0.65)]"
    />
  );
}
