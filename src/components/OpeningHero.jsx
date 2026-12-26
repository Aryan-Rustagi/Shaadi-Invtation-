import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { MailOpen } from 'lucide-react';
import { WEDDING } from '../data/wedding';

export default function OpeningHero({ onOpen, onInteract }) {
  const videoRef = useRef(null);
  const [src, setSrc] = useState(() =>
    typeof window !== 'undefined' && window.innerWidth >= 768
      ? WEDDING.media.heroVideoDesktop
      : WEDDING.media.heroVideoMobile
  );

  useEffect(() => {
    const onResize = () => {
      setSrc(
        window.innerWidth >= 768
          ? WEDDING.media.heroVideoDesktop
          : WEDDING.media.heroVideoMobile
      );
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Maximize muted autoplay reliability across iOS Safari, Android Chrome, and desktop
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return undefined;
    let disposed = false;

    v.muted = true;
    v.defaultMuted = true;
    v.playsInline = true;
    v.setAttribute('muted', '');
    v.setAttribute('playsinline', '');
    v.setAttribute('webkit-playsinline', '');

    const attemptPlay = () => {
      if (disposed) return;
      const p = v.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => {
          document.addEventListener('pointerdown', resumeOnGesture, { once: true, passive: true });
          document.addEventListener('touchstart', resumeOnGesture, { once: true, passive: true });
        });
      }
    };

    const resumeOnGesture = () => {
      if (!disposed) v.play().catch(() => {});
    };

    v.addEventListener('loadeddata', attemptPlay);
    v.addEventListener('canplay', attemptPlay);
    attemptPlay();

    return () => {
      disposed = true;
      v.removeEventListener('loadeddata', attemptPlay);
      v.removeEventListener('canplay', attemptPlay);
      document.removeEventListener('pointerdown', resumeOnGesture);
      document.removeEventListener('touchstart', resumeOnGesture);
    };
  }, [src]);

  return (
    <section
      id="hero"
      onClick={() => {
        if (onInteract) onInteract();
      }}
      className="relative z-10 flex h-[100dvh] min-h-[100svh] w-full flex-col items-center justify-between overflow-hidden bg-maroon-deep px-5 py-7 text-center"
    >
      <video
        ref={videoRef}
        src={src}
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        disablePictureInPicture
        className="pointer-events-none absolute inset-0 h-full w-full object-cover"
      />

      {/* Soft cinematic vignette keeping Ganesha completely bright and unobstructed in the center */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(22,3,6,0.62) 0%, rgba(22,3,6,0.08) 20%, rgba(22,3,6,0.04) 55%, rgba(22,3,6,0.58) 76%, rgba(18,3,6,0.92) 100%)',
        }}
      />

      {/* Top minimal blessing pill */}
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 mt-[env(safe-area-inset-top,0px)] inline-flex max-w-[calc(100vw-116px)] items-center gap-2.5 rounded-full border border-gold-light/45 bg-maroon-deep/65 px-5 py-2 backdrop-blur-md shadow-[0_8px_24px_rgba(0,0,0,0.4)]"
      >
        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-marigold-light shadow-[0_0_8px_rgba(244,185,77,0.9)]" />
        <span className="truncate font-display text-xs tracking-[2.8px] uppercase text-gold-pale sm:text-sm">
          With Divine Blessings
        </span>
        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-marigold-light shadow-[0_0_8px_rgba(244,185,77,0.9)]" />
      </motion.div>

      {/* Bottom centered royal dock */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 mb-2 flex w-full max-w-md flex-col items-center gap-3 pb-[env(safe-area-inset-bottom,0px)]"
      >
        <p className="font-display text-[11px] font-semibold tracking-[3.5px] uppercase text-gold-light drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)] sm:text-xs">
          {WEDDING.couple.bride} &amp; {WEDDING.couple.groom} &nbsp;·&nbsp; {WEDDING.event.dateShort}
        </p>

        <p className="max-w-sm font-serif text-[18px] italic leading-snug text-ivory/95 drop-shadow-[0_2px_14px_rgba(0,0,0,0.95)] sm:text-[20px]">
          May this sacred union be blessed with love, joy, and togetherness forever and always.
        </p>

        <motion.button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onOpen();
          }}
          whileHover={{ y: -2, scale: 1.02 }}
          whileTap={{ scale: 0.96 }}
          className="royal-cta-btn mt-1 inline-flex items-center gap-3 rounded-full px-8 py-3.5 font-display text-xs font-semibold tracking-[3px] uppercase text-gold-pale focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-light sm:text-[13px]"
        >
          <span className="relative z-10 flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-gold-pale via-gold to-gold-dark text-maroon-deep shadow">
            <MailOpen className="h-3.5 w-3.5" strokeWidth={2.2} />
          </span>
          <span className="relative z-10">Open Invitation</span>
        </motion.button>
      </motion.div>
    </section>
  );
}
