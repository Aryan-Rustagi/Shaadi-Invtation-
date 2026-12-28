import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';

// Observe an unclipped outer wrapper so IntersectionObserver always fires cleanly
// (animating clip-path on the observed element itself can report 0 intersection).
export default function MaskReveal({ children, delay = 0, duration = 0.85, className = '' }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.1 });

  return (
    <div ref={ref} className={className}>
      <motion.div
        initial={{ clipPath: 'inset(0% 0% 100% 0%)', y: 18, opacity: 0 }}
        animate={
          inView
            ? { clipPath: 'inset(-12% -6% -22% -6%)', y: 0, opacity: 1 }
            : { clipPath: 'inset(0% 0% 100% 0%)', y: 18, opacity: 0 }
        }
        transition={{ duration, delay, ease: [0.16, 1, 0.3, 1] }}
        style={{ willChange: 'clip-path, transform, opacity' }}
      >
        {children}
      </motion.div>
    </div>
  );
}
