import { useEffect, useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MapPin, Navigation } from 'lucide-react';
import { WEDDING } from '../data/wedding';
import { useGyroTransform } from '../hooks/useGyroscope';
import { hapticTap } from '../utils/haptics';
import MaskReveal from './MaskReveal';

gsap.registerPlugin(ScrollTrigger);

export default function Venue() {
  const sectionRef = useRef(null);
  const bellsGyroRef = useRef(null);
  const mapWrapRef = useRef(null);
  const panelRef = useRef(null);
  const panelEntered = useInView(panelRef, { once: true, amount: 0.25 });
  const [mapActive, setMapActive] = useState(false);
  useGyroTransform(bellsGyroRef, { x: -8, y: -5 });

  // Relock map scroll-guard whenever guest taps outside so scrolling stays effortless on phones
  useEffect(() => {
    if (!mapActive) return undefined;
    const onOutside = (e) => {
      if (mapWrapRef.current && !mapWrapRef.current.contains(e.target)) {
        setMapActive(false);
      }
    };
    document.addEventListener('pointerdown', onOutside, { passive: true });
    return () => document.removeEventListener('pointerdown', onOutside);
  }, [mapActive]);
  const encodedQuery = encodeURIComponent(WEDDING.venue.mapQuery);
  const embedSrc = `https://maps.google.com/maps?q=${encodedQuery}&t=&z=15&ie=UTF8&iwloc=&output=embed`;
  const directionsHref = `https://maps.google.com/?q=${encodedQuery}`;
  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  useEffect(() => {
    const prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !sectionRef.current) return undefined;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.venue-mandala-scrub',
        { scale: 0.92, y: 22, opacity: 0.12 },
        {
          scale: 1.08,
          y: -30,
          opacity: 0.22,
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
        '.venue-bell-parallax',
        { y: -6 },
        {
          y: 18,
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
      id="venue"
      ref={sectionRef}
      className="relative z-10 flex w-full flex-col items-center justify-center overflow-hidden px-4 py-24 text-center sm:px-6 md:py-32"
    >
      {/* Fine-art antique brass temple bells framing upper corners */}
      <div
        ref={bellsGyroRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-10 flex justify-between px-3 will-change-transform sm:px-8 md:px-14"
      >
        <div className="venue-bell-parallax">
          <img
            src={WEDDING.media.bell}
            alt=""
            className="bell-sway h-auto w-[46px] drop-shadow-[0_12px_22px_rgba(0,0,0,0.58)] sm:w-[68px] md:w-[86px]"
          />
        </div>
        <div className="venue-bell-parallax">
          <img
            src={WEDDING.media.bell}
            alt=""
            className="bell-sway-alt h-auto w-[46px] -scale-x-100 drop-shadow-[0_12px_22px_rgba(0,0,0,0.58)] sm:w-[68px] md:w-[86px]"
          />
        </div>
      </div>

      <img
        src={WEDDING.media.mandala}
        alt=""
        aria-hidden="true"
        className="mandala-spin venue-mandala-scrub pointer-events-none absolute left-1/2 top-1/2 z-0 w-[480px] max-w-[92vw] opacity-[0.14] brightness-125 md:w-[700px]"
      />

      <div className="relative z-10 mx-auto flex w-full max-w-3xl flex-col items-center">
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.65 }}
          className="font-display text-xs font-semibold tracking-[4.5px] uppercase text-gold-light drop-shadow-[0_2px_10px_rgba(0,0,0,0.5)] sm:text-sm"
        >
          The Venue
        </motion.p>

        <MaskReveal delay={0.08}>
          <h2 className="gold-foil-text mt-1.5 font-display text-[clamp(1.9rem,6vw,2.9rem)] font-bold tracking-[0.06em] drop-shadow-[0_4px_16px_rgba(0,0,0,0.45)]">
            Where We Gather
          </h2>
        </MaskReveal>

        <div className="gold-rule my-4" />

        <p className="mb-8 max-w-md font-serif text-lg italic font-medium leading-relaxed text-ivory/95 drop-shadow-[0_2px_12px_rgba(0,0,0,0.55)] sm:text-xl">
          All festivities will be hosted under one roof — we look forward to welcoming you with open hearts.
        </p>

        {/* ZERO transform/scale applied to the iframe container so Chrome always paints full tiles cleanly */}
        <div className="royal-aura w-full max-w-2xl">
          <div className="overflow-hidden rounded-[14px] border border-gold/55 bg-ivory-pure shadow-[0_28px_70px_rgba(0,0,0,0.5)]">
            <div ref={mapWrapRef} className="relative h-[300px] w-full bg-ivory-warm sm:h-[360px]">
              <iframe
                title="Vivaan Banquet (Royal Hall) Map"
                src={embedSrc}
                className={`absolute inset-0 block h-full w-full border-0 ${
                  mapActive ? 'pointer-events-auto' : 'pointer-events-none'
                }`}
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
              {!mapActive && (
                <button
                  type="button"
                  onClick={() => {
                    hapticTap(10);
                    setMapActive(true);
                  }}
                  aria-label="Tap to explore interactive map"
                  className="absolute inset-0 z-10 flex items-end justify-center bg-transparent p-3 focus:outline-none"
                >
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-gold-light/60 bg-maroon-deep/85 px-4 py-1.5 font-body text-xs font-semibold tracking-wide text-gold-pale shadow-[0_6px_18px_rgba(0,0,0,0.45)] backdrop-blur-md">
                    <MapPin className="h-3.5 w-3.5 text-marigold-light" strokeWidth={2} />
                    <span>Tap to explore map</span>
                  </span>
                </button>
              )}
            </div>

            {/* Matching double-hairline antique-gold inner frame, corner finials & one-time foil sweep */}
            <div
              ref={panelRef}
              className="relative flex flex-col items-center gap-3 overflow-hidden bg-gradient-to-b from-ivory-pure to-ivory px-7 py-8 text-center sm:px-10"
            >
              {panelEntered && !prefersReduced && (
                <motion.div
                  aria-hidden="true"
                  initial={{ x: '-130%', opacity: 0 }}
                  animate={{ x: '130%', opacity: [0, 0.9, 0.9, 0] }}
                  transition={{ duration: 1.45, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
                  className="foil-sweep-bar z-20"
                />
              )}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-[9px] rounded-[8px] border border-gold/45"
              />
              <span className="card-corner tl" />
              <span className="card-corner tr" />
              <span className="card-corner bl" />
              <span className="card-corner br" />

              <div className="relative z-10 inline-flex items-center gap-1.5 text-maroon">
                <MapPin className="h-4 w-4 text-gold-burnished" strokeWidth={2} />
                <p className="font-display text-lg font-bold tracking-wide text-maroon-deep sm:text-2xl">
                  {WEDDING.venue.name}
                </p>
              </div>
              <p className="relative z-10 max-w-sm font-body text-base font-medium leading-relaxed text-ink/90">
                {WEDDING.venue.address}
              </p>
              <p className="relative z-10 font-serif text-base italic font-semibold text-maroon">
                {WEDDING.venue.parkingNote}
              </p>

              <a
                href={directionsHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => hapticTap(12)}
                className="relative z-10 mt-2 inline-flex items-center gap-2 rounded-full border border-gold-light/55 bg-maroon-royal px-7 py-3 font-display text-xs font-semibold tracking-[2px] uppercase text-ivory shadow-[0_10px_24px_rgba(34,5,10,0.28)] transition-transform duration-200 hover:-translate-y-0.5 hover:bg-maroon-deep sm:text-sm"
              >
                <Navigation className="h-4 w-4 text-gold-light" strokeWidth={2} />
                <span>Get Directions</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
