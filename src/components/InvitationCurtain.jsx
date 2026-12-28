import { AnimatePresence, motion } from 'framer-motion';
import { WEDDING } from '../data/wedding';
import MonogramSeal from './MonogramSeal';

export default function InvitationCurtain({ active }) {
  return (
    <AnimatePresence>
      {active && (
        <motion.div
          key="curtain"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[90] flex items-center justify-center bg-maroon-midnight/75 p-5 backdrop-blur-md"
        >
          <motion.div
            initial={{ opacity: 0, y: 28, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 1.05, y: -12 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="ivory-card relative flex min-h-[70vh] w-full max-w-[420px] flex-col items-center justify-center overflow-hidden px-8 py-14 text-center"
          >
            <span className="card-corner tl" />
            <span className="card-corner tr" />
            <span className="card-corner bl" />
            <span className="card-corner br" />

            <img
              src={WEDDING.media.mandala}
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-1/2 w-[340px] max-w-[92%] -translate-x-1/2 -translate-y-1/2 opacity-[0.14]"
            />

            <motion.div
              initial={{ opacity: 0, scale: 1.32, rotate: -6 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              transition={{ delay: 0.08, duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 mb-5 drop-shadow-[0_10px_24px_rgba(34,5,10,0.38)]"
            >
              <MonogramSeal size={84} variant="light" />
            </motion.div>

            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.5 }}
              className="relative z-10 font-display text-[11px] font-semibold tracking-[4px] uppercase text-gold-dark"
            >
              A Sacred Celebration
            </motion.p>

            <motion.h2
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25, duration: 0.55 }}
              className="relative z-10 mt-3 font-display text-2xl font-bold tracking-[0.12em] uppercase text-maroon sm:text-3xl"
            >
              The Wedding Of
            </motion.h2>

            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ delay: 0.35, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
              className="gold-rule-dark relative z-10 my-6 origin-center"
            />

            <motion.p
              initial={{ opacity: 0, letterSpacing: '0.16em' }}
              animate={{ opacity: 1, letterSpacing: '0.02em' }}
              transition={{ delay: 0.4, duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 font-serif text-4xl italic font-bold text-maroon-deep sm:text-5xl"
            >
              {WEDDING.couple.bride}{' '}
              <span className="mx-1 font-display text-xl not-italic text-gold-burnished">&amp;</span>{' '}
              {WEDDING.couple.groom}
            </motion.p>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.58, duration: 0.5 }}
              className="relative z-10 mt-6 font-display text-xs font-semibold tracking-[2.6px] uppercase text-maroon"
            >
              {WEDDING.event.dateDisplay}
            </motion.p>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.65, duration: 0.5 }}
              className="relative z-10 mt-1 font-display text-[11px] tracking-[4px] uppercase text-gold-dark"
            >
              {WEDDING.event.city}
            </motion.p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
