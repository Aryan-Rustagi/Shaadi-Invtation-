import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Phone } from 'lucide-react';
import { WEDDING, formatPhone } from '../data/wedding';
import { useGyroscope } from '../hooks/useGyroscope';
import { hapticTap } from '../utils/haptics';
import MaskReveal from './MaskReveal';
import TiltCard from './TiltCard';

gsap.registerPlugin(ScrollTrigger);

export default function FamilyInvitation() {
  const sectionRef = useRef(null);
  const gyro = useGyroscope();

  useEffect(() => {
    const prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !sectionRef.current) return undefined;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.family-mandala-scrub',
        { scale: 0.92, y: 24, opacity: 0.14 },
        {
          scale: 1.1,
          y: -36,
          opacity: 0.24,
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
        '.family-elephants-parallax',
        { y: -12 },
        {
          y: 16,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 1.1,
          },
        }
      );

      gsap.fromTo(
        '.family-toran-parallax',
        { y: 0 },
        {
          y: -14,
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

  const toranGyroX = gyro.active ? (-gyro.x * 10).toFixed(2) : 0;
  const toranGyroY = gyro.active ? (-gyro.y * 5).toFixed(2) : 0;
  const mandalaGyroX = gyro.active ? (gyro.x * 18).toFixed(2) : 0;
  const mandalaGyroY = gyro.active ? (gyro.y * 12).toFixed(2) : 0;
  const elephantGyroX = gyro.active ? (gyro.x * 11).toFixed(2) : 0;
  const elephantGyroY = gyro.active ? (gyro.y * 6).toFixed(2) : 0;

  return (
    <section
      id="family"
      ref={sectionRef}
      className="relative z-10 flex min-h-screen w-full flex-col items-center justify-center overflow-hidden px-4 pb-24 pt-28 text-center sm:px-6 md:pt-36"
    >
      {/* Painted fine-art marigold & rose toran garland (outer layer owns gyro parallax) */}
      <div
        aria-hidden="true"
        style={{
          transform: `translate3d(${toranGyroX}px, ${toranGyroY}px, 0)`,
          transition: 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
        className="pointer-events-none absolute inset-x-0 top-0 z-10 will-change-transform"
      >
        <img
          src={WEDDING.media.toran}
          alt=""
          className="toran-sway family-toran-parallax pointer-events-none absolute left-1/2 top-0 h-auto max-h-[124px] w-[min(100%,1280px)] object-contain object-top drop-shadow-[0_10px_22px_rgba(0,0,0,0.45)]"
        />
      </div>

      {/* Glowing gold filigree mandala watermark (outer layer owns gyro parallax) */}
      <div
        aria-hidden="true"
        style={{
          transform: `translate3d(${mandalaGyroX}px, ${mandalaGyroY}px, 0)`,
          transition: 'transform 240ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
        className="pointer-events-none absolute inset-0 z-0 will-change-transform"
      >
        <img
          src={WEDDING.media.mandala}
          alt=""
          className="mandala-spin family-mandala-scrub pointer-events-none absolute left-1/2 top-1/2 w-[520px] max-w-[96vw] brightness-125 md:w-[760px]"
        />
      </div>

      {/* Mirrored fine-art royal elephants flanking header (outer div owns GSAP scroll parallax) */}
      <div className="family-elephants-parallax relative z-10 mb-5 w-full max-w-3xl">
        <div
          style={{
            transform: `translate3d(${elephantGyroX}px, ${elephantGyroY}px, 0)`,
            transition: 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
          className="will-change-transform"
        >
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="flex w-full items-center justify-center gap-2 sm:gap-6"
        >
          <img
            src={WEDDING.media.elephant}
            alt=""
            aria-hidden="true"
            className="elephant-float pointer-events-none h-auto w-[clamp(72px,20vw,146px)] shrink-0 drop-shadow-[0_10px_24px_rgba(0,0,0,0.6)]"
          />

          <div className="flex min-w-0 flex-col items-center">
            <span className="font-display text-[10px] font-semibold tracking-[3.6px] uppercase text-gold-light drop-shadow-[0_2px_10px_rgba(0,0,0,0.5)] sm:text-xs">
              {WEDDING.family.eyebrow}
            </span>
            <MaskReveal delay={0.08}>
              <h2 className="gold-foil-text mt-1 whitespace-nowrap font-display text-[clamp(1.2rem,4.6vw,2.5rem)] font-bold leading-tight drop-shadow-[0_4px_16px_rgba(0,0,0,0.5)]">
                {WEDDING.family.heading}
              </h2>
            </MaskReveal>
          </div>

          <img
            src={WEDDING.media.elephant}
            alt=""
            aria-hidden="true"
            className="elephant-float pointer-events-none h-auto w-[clamp(72px,20vw,146px)] shrink-0 -scale-x-100 drop-shadow-[0_10px_24px_rgba(0,0,0,0.6)]"
          />
        </motion.div>
        </div>
      </div>

      <div className="gold-rule relative z-10 mb-7" />

      {/* Crisp high-contrast ivory cotton hosts card with tactile desktop tilt */}
      <motion.div
        initial={{ opacity: 0, y: 26 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
        className="royal-aura relative z-10 w-full max-w-2xl"
      >
        <TiltCard>
          <div className="ivory-card w-full px-6 py-9 text-center sm:px-10 sm:py-12">
          <span className="card-corner tl" />
          <span className="card-corner tr" />
          <span className="card-corner bl" />
          <span className="card-corner br" />

          <div className="relative z-10 flex flex-col items-center">
            <p className="font-serif text-[clamp(1.65rem,5.8vw,2.35rem)] font-bold leading-tight text-maroon-deep">
              {WEDDING.family.grandmother}
            </p>
            <p className="mt-1 font-serif text-[17px] italic font-semibold text-maroon sm:text-xl">
              {WEDDING.family.grandfatherNote}
            </p>

            <p className="my-3.5 font-display text-[11px] font-bold tracking-[3.6px] uppercase text-gold-dark">
              along with
            </p>

            <p className="font-serif text-[clamp(1.35rem,4.7vw,1.85rem)] font-bold leading-snug text-maroon-deep">
              {WEDDING.family.brideParents}
            </p>

            <p className="mt-4 max-w-md font-serif text-[18px] italic font-medium leading-relaxed text-[#4a1c22] sm:text-[20px]">
              {WEDDING.family.inviteText}
            </p>

            {/* Hero union lockup */}
            <div className="my-3 flex flex-wrap items-baseline justify-center gap-x-3 gap-y-1">
              <span className="font-serif text-[clamp(2.5rem,10vw,3.7rem)] italic font-bold leading-none text-maroon-deep">
                {WEDDING.couple.bride}
              </span>
              <span className="font-display text-xs font-bold tracking-[3.2px] uppercase text-gold-dark sm:text-sm">
                with
              </span>
              <span className="font-serif text-[clamp(2.5rem,10vw,3.7rem)] italic font-bold leading-none text-maroon-deep">
                {WEDDING.couple.groom}
              </span>
            </div>

            <p className="mt-1 font-serif text-[clamp(1.15rem,4.1vw,1.5rem)] font-bold leading-snug text-maroon-deep">
              <span className="mr-1.5 italic font-semibold text-maroon">
                {WEDDING.family.groomParentsPrefix}
              </span>
              {WEDDING.family.groomParents}
            </p>

            <div className="gold-rule-dark my-6" />

            <p className="font-serif text-lg italic font-semibold text-maroon sm:text-xl">
              {WEDDING.family.compliments}
            </p>

            {/* R.S.V.P. clickable call pills */}
            <div className="mt-5 w-full border-t border-gold/40 pt-5">
              <p className="mb-3 font-display text-[11px] font-bold tracking-[3.5px] uppercase text-maroon">
                {WEDDING.rsvp.heading}
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3">
                {WEDDING.rsvp.phones.map((raw) => {
                  const { tel, label } = formatPhone(raw);
                  return (
                    <a
                      key={raw}
                      href={tel}
                      onClick={() => hapticTap(12)}
                      className="inline-flex items-center gap-2 rounded-full border border-gold/55 bg-maroon-royal px-5 py-2.5 font-body text-sm font-semibold tracking-wide text-ivory shadow-[0_8px_20px_rgba(34,5,10,0.22)] transition-transform duration-200 hover:-translate-y-0.5 hover:bg-maroon-deep"
                    >
                      <Phone className="h-3.5 w-3.5 shrink-0 text-gold-light" strokeWidth={2.1} />
                      <span>{label}</span>
                    </a>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
        </TiltCard>
      </motion.div>
    </section>
  );
}
