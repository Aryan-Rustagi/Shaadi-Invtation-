import { AnimatePresence, motion } from 'framer-motion';
import { WEDDING } from '../data/wedding';

export default function Preloader({ visible, progress }) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="preloader"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] } }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[radial-gradient(ellipse_at_center,_#5C1220_0%,_#22050A_100%)] px-6 text-center"
        >
          <motion.img
            src={WEDDING.media.mandala}
            alt=""
            aria-hidden="true"
            initial={{ opacity: 0, scale: 0.9, rotate: -12 }}
            animate={{ opacity: 0.22, scale: 1, rotate: 0 }}
            transition={{ duration: 1.1, ease: 'easeOut' }}
            className="pointer-events-none absolute w-72 sm:w-96 brightness-125"
          />

          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
            className="relative z-10 font-display text-[11px] tracking-[4.5px] uppercase text-gold-light/85"
          >
            With Divine Blessings
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: 14, letterSpacing: '0.2em' }}
            animate={{ opacity: 1, y: 0, letterSpacing: '0.06em' }}
            transition={{ duration: 0.85, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="gold-foil-text relative z-10 mt-3 font-serif text-4xl italic font-semibold sm:text-5xl"
          >
            {WEDDING.couple.bride} &amp; {WEDDING.couple.groom}
          </motion.h1>

          <div className="gold-rule relative z-10 my-5" />

          <div className="relative z-10 h-[2px] w-48 overflow-hidden rounded-full bg-gold-light/20">
            <motion.div
              className="h-full bg-gradient-to-r from-gold to-gold-pale"
              initial={{ width: '0%' }}
              animate={{ width: `${Math.min(100, progress)}%` }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
            />
          </div>
          <p className="relative z-10 mt-3 font-body text-[11px] tracking-[2.5px] uppercase text-gold-light/75">
            {Math.min(100, Math.round(progress))}%
          </p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
