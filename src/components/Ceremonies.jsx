import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CalendarPlus, Crown, MapPin, MoonStar, Utensils } from 'lucide-react';
import { WEDDING, buildGoogleCalendarUrl } from '../data/wedding';
import { hapticTap } from '../utils/haptics';
import MaskReveal from './MaskReveal';
import TiltCard from './TiltCard';

gsap.registerPlugin(ScrollTrigger);

const EVENT_ICONS = {
  'Barat Arrival': Crown,
  Dinner: Utensils,
  Vidai: MoonStar,
};

// Pinpoint silver-gold starfield reserved exclusively for the twilight Vidai card
const VIDAI_STARS = [
  { top: '12%', left: '10%', size: 2.2, dur: '3.6s', delay: '0s', minOp: 0.25, maxOp: 0.95 },
  { top: '18%', left: '84%', size: 2.8, dur: '4.4s', delay: '0.8s', minOp: 0.2, maxOp: 0.98 },
  { top: '11%', left: '66%', size: 1.8, dur: '3.9s', delay: '1.7s', minOp: 0.2, maxOp: 0.85 },
  { top: '24%', left: '22%', size: 1.6, dur: '5.1s', delay: '2.3s', minOp: 0.18, maxOp: 0.78 },
  { top: '34%', left: '91%', size: 2, dur: '4.2s', delay: '1.2s', minOp: 0.22, maxOp: 0.9 },
  { top: '42%', left: '7%', size: 2.5, dur: '4.8s', delay: '0.5s', minOp: 0.2, maxOp: 0.92 },
  { top: '62%', left: '88%', size: 1.8, dur: '3.7s', delay: '2.8s', minOp: 0.24, maxOp: 0.88 },
  { top: '76%', left: '14%', size: 2.4, dur: '4.6s', delay: '1.5s', minOp: 0.22, maxOp: 0.94 },
  { top: '84%', left: '78%', size: 2.1, dur: '5.2s', delay: '0.3s', minOp: 0.18, maxOp: 0.9 },
  { top: '86%', left: '34%', size: 1.5, dur: '4.1s', delay: '2.1s', minOp: 0.16, maxOp: 0.76 },
  { top: '16%', left: '42%', size: 1.6, dur: '5.4s', delay: '3.1s', minOp: 0.18, maxOp: 0.82 },
  { top: '68%', left: '68%', size: 1.5, dur: '3.8s', delay: '1.9s', minOp: 0.2, maxOp: 0.8 },
  { top: '52%', left: '93%', size: 1.4, dur: '4.5s', delay: '0.9s', minOp: 0.18, maxOp: 0.75 },
  { top: '82%', left: '58%', size: 2.2, dur: '4.9s', delay: '2.6s', minOp: 0.22, maxOp: 0.9 },
  { top: '28%', left: '74%', size: 1.4, dur: '3.5s', delay: '1.1s', minOp: 0.16, maxOp: 0.72 },
  { top: '56%', left: '12%', size: 1.5, dur: '4.7s', delay: '3.4s', minOp: 0.18, maxOp: 0.8 },
];

export default function Ceremonies() {
  const sectionRef = useRef(null);

  useEffect(() => {
    const prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !sectionRef.current) return undefined;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.ceremony-mandala-scrub',
        { scale: 0.94, y: 28, opacity: 0.16 },
        {
          scale: 1.1,
          y: -36,
          opacity: 0.26,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 1.2,
          },
        }
      );

      gsap.fromTo(
        '.ceremony-toran-parallax',
        { y: 0 },
        {
          y: -12,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 1.1,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="ceremonies"
      ref={sectionRef}
      className="relative z-10 flex w-full flex-col items-center justify-center overflow-hidden px-4 pb-16 pt-24 text-center sm:px-6 md:py-28"
    >
      {/* Fine-art painted marigold & rose toran framing top edge with generous clearance */}
      <img
        src={WEDDING.media.toran}
        alt=""
        aria-hidden="true"
        className="toran-sway ceremony-toran-parallax pointer-events-none absolute left-1/2 top-0 z-10 h-auto max-h-[88px] w-[min(100%,1180px)] object-contain object-top opacity-90 drop-shadow-[0_8px_18px_rgba(0,0,0,0.45)] sm:max-h-[108px]"
      />

      {/* Glowing gold filigree mandala watermark with scroll-linked depth */}
      <img
        src={WEDDING.media.mandala}
        alt=""
        aria-hidden="true"
        className="mandala-spin ceremony-mandala-scrub pointer-events-none absolute left-1/2 top-1/2 z-0 w-[560px] max-w-[105vw] opacity-[0.22] brightness-125 md:w-[780px]"
      />

      <div className="relative z-10 mx-auto flex w-full max-w-5xl flex-col items-center">
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.65 }}
          className="font-display text-xs font-semibold tracking-[4.5px] uppercase text-gold-light drop-shadow-[0_2px_10px_rgba(0,0,0,0.5)] sm:text-sm"
        >
          Programme of Events
        </motion.p>

        <MaskReveal delay={0.08}>
          <h2 className="gold-foil-text mt-1.5 font-display text-[clamp(2.1rem,7.2vw,3.3rem)] font-bold tracking-[0.06em] drop-shadow-[0_4px_16px_rgba(0,0,0,0.45)]">
            The Celebrations
          </h2>
        </MaskReveal>

        <div className="gold-rule my-4" />

        <p className="mb-7 max-w-md font-serif text-lg italic font-semibold text-ivory/95 drop-shadow-[0_2px_10px_rgba(0,0,0,0.55)] sm:text-xl">
          {WEDDING.event.dateDisplay}
        </p>

        {/* All 3 events together — tactile desktop tilt + icon medallions */}
        <div className="relative grid w-full grid-cols-1 gap-5 md:grid-cols-3 md:gap-6">
          {/* Vertical gold thread connecting icon medallions on mobile */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-10 left-[41px] top-10 w-[1.5px] bg-gradient-to-b from-gold/25 via-gold-light/70 to-gold/25 md:hidden"
          />

          {WEDDING.ceremonies.map((ev, idx) => {
            const calUrl = buildGoogleCalendarUrl(ev);
            const Icon = EVENT_ICONS[ev.title] || Crown;
            const isVidai = ev.title === 'Vidai';
            return (
              <motion.div
                key={ev.title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 0.7,
                  delay: idx * 0.1,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="h-full"
              >
                <TiltCard className="h-full">
                  <article
                    className={`${
                      isVidai ? 'vidai-card' : 'ivory-card'
                    } relative flex h-full items-center justify-between gap-4 px-5 py-6 text-left md:flex-col md:items-center md:px-7 md:py-9 md:text-center`}
                  >
                    <span className="card-corner tl" />
                    <span className="card-corner tr" />
                    <span className="card-corner bl" />
                    <span className="card-corner br" />

                    {/* Delicate starlit sky exclusively inside the Vidai card */}
                    {isVidai &&
                      VIDAI_STARS.map((s, sIdx) => (
                        <span
                          key={sIdx}
                          aria-hidden="true"
                          className="vidai-star"
                          style={{
                            top: s.top,
                            left: s.left,
                            width: `${s.size}px`,
                            height: `${s.size}px`,
                            '--dur': s.dur,
                            '--delay': s.delay,
                            '--min-op': s.minOp,
                            '--max-op': s.maxOp,
                          }}
                        />
                      ))}

                    {/* Regal icon medallion */}
                    <div
                      className={`relative z-10 flex h-12 w-12 shrink-0 items-center justify-center rounded-full border shadow-[0_8px_18px_rgba(0,0,0,0.42)] md:mb-3 md:h-14 md:w-14 ${
                        isVidai
                          ? 'border-gold-pale/70 bg-gradient-to-b from-[#2b1025] to-[#120612] text-gold-pale shadow-[0_0_20px_rgba(240,216,150,0.22)]'
                          : 'border-gold-light/85 bg-gradient-to-b from-maroon-royal to-maroon-deep text-gold-pale'
                      }`}
                    >
                      <Icon className="h-5 w-5 md:h-6 md:w-6" strokeWidth={1.75} />
                    </div>

                    {/* Event copy */}
                    <div className="relative z-10 min-w-0 flex-1">
                      <h3
                        className={`font-display text-xl font-bold leading-tight sm:text-[1.35rem] ${
                          isVidai ? 'gold-foil-text' : 'text-maroon-deep'
                        }`}
                      >
                        {ev.title}
                      </h3>
                      <p
                        className={`mt-0.5 font-body text-[11px] font-bold tracking-[2.2px] uppercase sm:text-xs ${
                          isVidai ? 'text-gold-light/90' : 'text-gold-dark'
                        }`}
                      >
                        {ev.subtitle}
                      </p>
                      <p
                        className={`mt-2 font-serif text-xl italic font-bold leading-snug sm:text-2xl ${
                          isVidai ? 'text-ivory' : 'text-maroon'
                        }`}
                      >
                        {ev.timeDisplay}
                      </p>
                    </div>

                    {/* Optional Google Calendar Save button (hidden for Vidai) */}
                    {calUrl ? (
                      <a
                        href={calUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => hapticTap(12)}
                        className="relative z-10 inline-flex shrink-0 items-center gap-1.5 rounded-full border border-gold-light/45 bg-maroon-royal px-3.5 py-2 font-body text-xs font-semibold tracking-wide text-ivory shadow transition-transform duration-200 hover:-translate-y-0.5 hover:bg-maroon-deep md:mt-4 md:px-5 md:py-2.5"
                      >
                        <CalendarPlus className="h-3.5 w-3.5 shrink-0 text-gold-light" strokeWidth={2} />
                        <span>Save</span>
                      </a>
                    ) : (
                      <span className="hidden md:block md:h-3" aria-hidden="true" />
                    )}
                  </article>
                </TiltCard>
              </motion.div>
            );
          })}
        </div>

        {/* Shared venue pill */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.65, delay: 0.22 }}
          className="mt-7 inline-flex max-w-full items-center gap-2 rounded-full border border-gold-light/45 bg-maroon-midnight/60 px-5 py-2.5 font-body text-xs font-medium tracking-wide text-gold-pale shadow-[0_8px_24px_rgba(0,0,0,0.35)] backdrop-blur-md sm:text-sm"
        >
          <MapPin className="h-4 w-4 shrink-0 text-marigold-light" strokeWidth={2} />
          <span>
            {WEDDING.venue.name}, {WEDDING.venue.address}
          </span>
        </motion.div>

        {/* Graceful centered note balancing the bottom space */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.75, delay: 0.3 }}
          className="mt-7 flex max-w-md flex-col items-center px-3 text-center"
        >
          <div className="gold-rule mb-5 opacity-80" />
          <p className="font-serif text-[18px] italic font-medium leading-relaxed text-ivory/90 drop-shadow-[0_2px_10px_rgba(0,0,0,0.5)] sm:text-[20px]">
            Join us for an evening of timeless traditions, music, warmth, and shared laughter as {WEDDING.couple.bride} &amp; {WEDDING.couple.groom} begin their journey together.
          </p>
        </motion.div>
      </div>
    </section>
  );
}
