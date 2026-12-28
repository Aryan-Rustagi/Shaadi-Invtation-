import { AnimatePresence, motion } from 'framer-motion';
import { WEDDING } from '../data/wedding';
import MonogramSeal from './MonogramSeal';

const RING_RADIUS = 64;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

export default function Preloader({ visible, progress }) {
  const clamped = Math.max(0, Math.min(100, progress));
  const dashOffset = RING_CIRCUMFERENCE * (1 - clamped / 100);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="preloader"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] } }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[radial-gradient(ellipse_at_center,_#5C1220_0%,_#22050A_100%)] px-6 text-center"
        >
          <motion.img
            src={WEDDING.media.mandala}
            alt=""
            aria-hidden="true"
            initial={{ opacity: 0, scale: 0.9, rotate: -12 }}
            animate={{ opacity: 0.2, scale: 1, rotate: 0 }}
            transition={{ duration: 1.1, ease: 'easeOut' }}
            className="pointer-events-none absolute w-72 sm:w-96 brightness-125"
          />

          {/* Engraved S&V wax-seal crest inside precision gold progress ring */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 flex h-[148px] w-[148px] items-center justify-center"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 148 148"
              className="absolute inset-0 h-full w-full -rotate-90"
            >
              <defs>
                <linearGradient id="preloader-ring-gold" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#C9A34E" />
                  <stop offset="50%" stopColor="#FFF4CF" />
                  <stop offset="100%" stopColor="#E89A2C" />
                </linearGradient>
              </defs>
              {/* Faint background track */}
              <circle
                cx="74"
                cy="74"
                r={RING_RADIUS}
                fill="none"
                stroke="rgba(240, 216, 150, 0.16)"
                strokeWidth="1.5"
              />
              {/* Animated gold progress fill */}
              <circle
                cx="74"
                cy="74"
                r={RING_RADIUS}
                fill="none"
                stroke="url(#preloader-ring-gold)"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeDasharray={RING_CIRCUMFERENCE}
                strokeDashoffset={dashOffset}
                style={{
                  transition: 'stroke-dashoffset 220ms cubic-bezier(0.22, 1, 0.36, 1)',
                  filter: 'drop-shadow(0 0 6px rgba(240, 216, 150, 0.55))',
                }}
              />
            </svg>

            <MonogramSeal
              size={106}
              variant="dark"
              className="drop-shadow-[0_14px_30px_rgba(0,0,0,0.55)]"
            />
          </motion.div>

          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.08 }}
            className="relative z-10 mt-6 font-display text-[11px] tracking-[4.5px] uppercase text-gold-light/85"
          >
            With Divine Blessings
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: 12, letterSpacing: '0.18em' }}
            animate={{ opacity: 1, y: 0, letterSpacing: '0.06em' }}
            transition={{ duration: 0.85, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="gold-foil-text relative z-10 mt-2 font-serif text-3xl italic font-semibold sm:text-4xl"
          >
            {WEDDING.couple.bride} &amp; {WEDDING.couple.groom}
          </motion.h1>

          <p className="relative z-10 mt-4 font-body text-[11px] font-medium tracking-[3px] uppercase text-gold-light/70">
            {Math.round(clamped)}%
          </p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
