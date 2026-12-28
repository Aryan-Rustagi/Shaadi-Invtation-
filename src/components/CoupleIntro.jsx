import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { WEDDING } from '../data/wedding';
import { useGyroscope } from '../hooks/useGyroscope';
import MaskReveal from './MaskReveal';

gsap.registerPlugin(ScrollTrigger);

function getTimeLeft(targetMs) {
  const diff = targetMs - Date.now();
  if (diff <= 0) return { done: true, days: '00', hours: '00', mins: '00', secs: '00' };
  const pad = (n) => (n < 10 ? `0${n}` : String(n));
  return {
    done: false,
    days: String(Math.floor(diff / 86400000)),
    hours: pad(Math.floor((diff % 86400000) / 3600000)),
    mins: pad(Math.floor((diff % 3600000) / 60000)),
    secs: pad(Math.floor((diff % 60000) / 1000)),
  };
}

function CountdownTile({ value, label }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-gold-light/40 bg-gradient-to-b from-maroon-royal/75 to-maroon-midnight/85 px-2 py-2.5 shadow-[0_10px_24px_rgba(0,0,0,0.4)] backdrop-blur-sm">
      <div className="relative h-7 overflow-hidden sm:h-8">
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={value}
            initial={{ y: -10, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 10, opacity: 0 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="block font-serif text-2xl font-bold leading-none text-gold-pale sm:text-[1.75rem]"
          >
            {value}
          </motion.span>
        </AnimatePresence>
      </div>
      <span className="mt-1 font-body text-[9.5px] font-semibold tracking-[1.8px] uppercase text-ivory/80">
        {label}
      </span>
    </div>
  );
}

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.09, delayChildren: 0.1 } },
};

const rise = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.75, ease: [0.16, 1, 0.3, 1] } },
};

export default function CoupleIntro() {
  const sectionRef = useRef(null);
  const gyro = useGyroscope();
  const targetMs = new Date(WEDDING.event.countdownTargetISO).getTime();
  const [time, setTime] = useState(() => getTimeLeft(targetMs));

  useEffect(() => {
    const id = setInterval(() => setTime(getTimeLeft(targetMs)), 1000);
    return () => clearInterval(id);
  }, [targetMs]);

  useEffect(() => {
    const prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !sectionRef.current) return undefined;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.intro-portrait-scrub',
        { y: -22, scale: 1.07 },
        {
          y: 26,
          scale: 1.0,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 1.15,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  // Gentle gyroscope depth exclusively on the portrait image (keeps fade overlay & text locked)
  const imgGyroX = gyro.active ? (-gyro.x * 12).toFixed(2) : 0;
  const imgGyroY = gyro.active ? (-gyro.y * 9).toFixed(2) : 0;

  return (
    <section
      id="intro"
      ref={sectionRef}
      className="relative z-10 flex min-h-[100dvh] w-full flex-col items-center justify-end overflow-hidden bg-maroon-deep text-center md:justify-center"
    >
      {/* Couple watercolor image with gentle scroll + gyroscope parallax and velvety dark fade */}
      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        <div
          style={{
            transform: `translate3d(${imgGyroX}px, ${imgGyroY}px, 0) scale(1.04)`,
            transition: 'transform 240ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
          className="absolute inset-0 will-change-transform"
        >
          <img
            src={WEDDING.media.introImage}
            alt={`${WEDDING.couple.bride} and ${WEDDING.couple.groom}`}
            className="intro-portrait-scrub absolute inset-y-0 left-0 h-full w-full object-cover object-top will-change-transform md:w-1/2"
          />
        </div>
        <div
          className="absolute inset-0 md:hidden"
          style={{
            background:
              'linear-gradient(0deg, #22050A 0%, #22050A 36%, rgba(34,5,10,0.92) 48%, rgba(34,5,10,0.58) 60%, rgba(34,5,10,0.16) 72%, rgba(34,5,10,0) 84%)',
          }}
        />
        <div
          className="absolute inset-0 hidden md:block"
          style={{
            background:
              'linear-gradient(90deg, rgba(34,5,10,0) 0%, rgba(34,5,10,0) 18%, rgba(34,5,10,0.22) 28%, rgba(34,5,10,0.6) 38%, rgba(34,5,10,0.92) 46%, #22050A 51%, #22050A 100%)',
          }}
        />
      </div>

      {/* Text layer strictly above image & completely clear of petals */}
      <motion.div
        variants={stagger}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, amount: 0.25 }}
        className="relative z-20 flex w-full flex-col items-center justify-end px-6 pb-16 pt-12 text-center md:ml-auto md:min-h-[100dvh] md:w-1/2 md:justify-center md:py-16"
      >
        <motion.p
          variants={rise}
          className="max-w-sm font-body text-[11px] font-semibold tracking-[2.6px] uppercase text-gold-light/90 drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)] sm:text-xs"
        >
          {WEDDING.hosts.blessingsLine}
        </motion.p>

        <motion.p
          variants={rise}
          className="mt-2 max-w-md font-serif text-[19px] italic font-medium leading-snug text-ivory/95 drop-shadow-[0_2px_12px_rgba(0,0,0,0.85)] sm:text-[22px]"
        >
          {WEDDING.hosts.introLine}
        </motion.p>

        <motion.h1
          variants={rise}
          className="mt-5 font-display text-xs font-semibold tracking-[5px] uppercase text-gold-light drop-shadow-[0_2px_12px_rgba(0,0,0,0.85)] sm:text-sm"
        >
          {WEDDING.event.eyebrow}
        </motion.h1>

        <MaskReveal delay={0.14} duration={1.0}>
          <p className="gold-foil-text mt-2 font-serif text-[clamp(3.2rem,14vw,5.4rem)] italic font-bold leading-[1.03] tracking-[0.02em] drop-shadow-[0_6px_22px_rgba(0,0,0,0.75)]">
            {WEDDING.couple.bride}{' '}
            <span className="mx-1.5 font-display text-[0.42em] not-italic text-marigold-light align-middle">
              &amp;
            </span>{' '}
            {WEDDING.couple.groom}
          </p>
        </MaskReveal>

        <motion.div
          initial={{ scaleX: 0, opacity: 0 }}
          whileInView={{ scaleX: 1, opacity: 1 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.9, delay: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="gold-rule my-5 origin-center sm:my-6"
        />

        <motion.p
          variants={rise}
          className="font-display text-sm font-semibold tracking-[2.8px] uppercase text-ivory drop-shadow-[0_2px_12px_rgba(0,0,0,0.85)] sm:text-base"
        >
          {WEDDING.event.dateDisplay}
        </motion.p>
        <motion.p
          variants={rise}
          className="mt-1 font-display text-xs font-semibold tracking-[4px] uppercase text-gold-light/90"
        >
          {WEDDING.event.city}
        </motion.p>

        <motion.div
          variants={rise}
          className="mt-6 grid w-full max-w-[308px] grid-cols-4 gap-2.5 sm:max-w-[332px] sm:gap-3"
          aria-label="Countdown to Barat Arrival"
        >
          {time.done ? (
            <div className="col-span-4 rounded-xl border border-gold-light/45 bg-maroon-royal/80 px-4 py-3 font-display text-sm font-semibold tracking-[2px] uppercase text-gold-pale">
              Today Is The Celebration
            </div>
          ) : (
            <>
              <CountdownTile value={time.days} label="Days" />
              <CountdownTile value={time.hours} label="Hours" />
              <CountdownTile value={time.mins} label="Mins" />
              <CountdownTile value={time.secs} label="Secs" />
            </>
          )}
        </motion.div>

        <motion.p
          variants={rise}
          className="mt-6 font-display text-xs font-semibold tracking-[4px] uppercase text-gold-light drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)] sm:text-sm"
        >
          {WEDDING.hosts.note}
        </motion.p>
      </motion.div>
    </section>
  );
}
