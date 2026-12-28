import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { MailOpen } from 'lucide-react';
import { WEDDING } from '../data/wedding';
import { useGyroscope } from '../hooks/useGyroscope';

// Warm diya bokeh embers biased to outer edges so Ganesh Ji stays unobstructed
const HERO_EMBERS = [
  { left: '6%', bottom: '18%', size: 8, dur: '8.4s', delay: '0s', drift: '14px', op: 0.7 },
  { left: '13%', bottom: '32%', size: 5, dur: '10.2s', delay: '1.8s', drift: '-10px', op: 0.58 },
  { left: '9%', bottom: '56%', size: 6, dur: '9.5s', delay: '3.2s', drift: '12px', op: 0.52 },
  { left: '18%', bottom: '12%', size: 10, dur: '11.4s', delay: '0.6s', drift: '-16px', op: 0.45 },
  { left: '24%', bottom: '70%', size: 4, dur: '8.8s', delay: '4.1s', drift: '9px', op: 0.48 },
  { left: '78%', bottom: '68%', size: 5, dur: '9.8s', delay: '2.4s', drift: '-12px', op: 0.5 },
  { left: '84%', bottom: '14%', size: 9, dur: '10.6s', delay: '1.1s', drift: '15px', op: 0.48 },
  { left: '88%', bottom: '44%', size: 6, dur: '8.9s', delay: '3.6s', drift: '-14px', op: 0.62 },
  { left: '93%', bottom: '26%', size: 7, dur: '11.1s', delay: '0.3s', drift: '-11px', op: 0.68 },
  { left: '74%', bottom: '22%', size: 4, dur: '7.9s', delay: '2.9s', drift: '10px', op: 0.55 },
];

// Razor-thin architectural antique-gold corner filigree (no cartoon SVGs)
function CornerFiligree({ position }) {
  const rotate = {
    tl: '',
    tr: 'scaleX(-1)',
    bl: 'scaleY(-1)',
    br: 'scale(-1, -1)',
  }[position];

  const posClass = {
    tl: 'left-3 top-3 sm:left-5 sm:top-5',
    tr: 'right-3 top-3 sm:right-5 sm:top-5',
    bl: 'bottom-3 left-3 sm:bottom-5 sm:left-5',
    br: 'bottom-3 right-3 sm:bottom-5 sm:right-5',
  }[position];

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 48 48"
      fill="none"
      style={{ transform: rotate }}
      className={`pointer-events-none absolute z-10 h-9 w-9 text-gold-light/70 sm:h-12 sm:w-12 ${posClass}`}
    >
      <path d="M1 47V10C1 5.03 5.03 1 10 1H47" stroke="currentColor" strokeWidth="1" />
      <path d="M6 40V11C6 8.24 8.24 6 11 6H40" stroke="currentColor" strokeWidth="0.6" strokeOpacity="0.65" />
      <rect
        x="8.5"
        y="8.5"
        width="5"
        height="5"
        transform="rotate(45 11 11)"
        fill="currentColor"
        fillOpacity="0.9"
      />
    </svg>
  );
}

export default function OpeningHero({ onOpen, onInteract }) {
  const videoRef = useRef(null);
  const prevDesktopRef = useRef(null);
  const gyro = useGyroscope();
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 768 : false
  );

  useEffect(() => {
    const onResize = () => {
      setIsDesktop(window.innerWidth >= 768);
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const mp4Src = isDesktop
    ? WEDDING.media.heroVideoDesktopMp4
    : WEDDING.media.heroVideoMobileMp4;
  const webmSrc = isDesktop
    ? WEDDING.media.heroVideoDesktop
    : WEDDING.media.heroVideoMobile;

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

    if (prevDesktopRef.current !== null && prevDesktopRef.current !== isDesktop) {
      v.load();
    }
    prevDesktopRef.current = isDesktop;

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

    const onVisibility = () => {
      if (!document.hidden && !disposed) attemptPlay();
    };

    v.addEventListener('loadeddata', attemptPlay);
    v.addEventListener('canplay', attemptPlay);
    document.addEventListener('visibilitychange', onVisibility);
    attemptPlay();

    return () => {
      disposed = true;
      v.removeEventListener('loadeddata', attemptPlay);
      v.removeEventListener('canplay', attemptPlay);
      document.removeEventListener('visibilitychange', onVisibility);
      document.removeEventListener('pointerdown', resumeOnGesture);
      document.removeEventListener('touchstart', resumeOnGesture);
    };
  }, [isDesktop]);

  // Subtle gyroscope depth offsets (zero impact on desktop when gyro.active is false)
  const videoX = gyro.active ? (-gyro.x * 16).toFixed(2) : 0;
  const videoY = gyro.active ? (-gyro.y * 12).toFixed(2) : 0;
  const topX = gyro.active ? (gyro.x * 6).toFixed(2) : 0;
  const topY = gyro.active ? (gyro.y * 4).toFixed(2) : 0;
  const dockX = gyro.active ? (gyro.x * 9).toFixed(2) : 0;
  const dockY = gyro.active ? (gyro.y * 5).toFixed(2) : 0;

  return (
    <section
      id="hero"
      onClick={() => {
        if (onInteract) onInteract();
      }}
      className="relative z-10 flex h-[100dvh] min-h-[100svh] w-full flex-col items-center justify-between overflow-hidden bg-maroon-deep px-5 py-7 text-center"
    >
      {/* Overscaled video container so gyroscope tilt never reveals dark edges */}
      <div
        aria-hidden="true"
        style={{
          transform: `translate3d(${videoX}px, ${videoY}px, 0) scale(1.06)`,
          transition: 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
        className="pointer-events-none absolute inset-0 h-full w-full will-change-transform"
      >
        <video
          ref={videoRef}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          disablePictureInPicture
          className="h-full w-full object-cover"
        >
          <source src={mp4Src} type="video/mp4" />
          <source src={webmSrc} type="video/webm" />
        </video>
      </div>

      {/* Soft cinematic vignette keeping Ganesha completely bright and unobstructed in the center */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(22,3,6,0.62) 0%, rgba(22,3,6,0.08) 20%, rgba(22,3,6,0.04) 55%, rgba(22,3,6,0.58) 76%, rgba(18,3,6,0.92) 100%)',
        }}
      />

      {/* Architectural antique-gold corner filigree framing the opening canvas */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 pt-[env(safe-area-inset-top,0px)] pb-[env(safe-area-inset-bottom,0px)]"
      >
        <CornerFiligree position="tl" />
        <CornerFiligree position="tr" />
        <CornerFiligree position="bl" />
        <CornerFiligree position="br" />
      </div>

      {/* Floating warm diya bokeh embers along outer margins */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
        {HERO_EMBERS.map((e, idx) => (
          <span
            key={idx}
            className="diya-ember"
            style={{
              left: e.left,
              bottom: e.bottom,
              width: `${e.size}px`,
              height: `${e.size}px`,
              '--dur': e.dur,
              '--delay': e.delay,
              '--drift': e.drift,
              '--op': e.op,
            }}
          />
        ))}
      </div>

      {/* Top minimal blessing pill */}
      <div
        style={{
          transform: `translate3d(${topX}px, ${topY}px, 0)`,
          transition: 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
        className="relative z-10 mt-[env(safe-area-inset-top,0px)] will-change-transform"
      >
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          className="inline-flex max-w-[calc(100vw-116px)] items-center gap-2.5 rounded-full border border-gold-light/45 bg-maroon-deep/65 px-5 py-2 backdrop-blur-md shadow-[0_8px_24px_rgba(0,0,0,0.4)]"
        >
          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-marigold-light shadow-[0_0_8px_rgba(244,185,77,0.9)]" />
          <span className="truncate font-display text-xs tracking-[2.8px] uppercase text-gold-pale sm:text-sm">
            With Divine Blessings
          </span>
          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-marigold-light shadow-[0_0_8px_rgba(244,185,77,0.9)]" />
        </motion.div>
      </div>

      {/* Bottom centered royal dock */}
      <div
        style={{
          transform: `translate3d(${dockX}px, ${dockY}px, 0)`,
          transition: 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
        className="relative z-10 mb-2 w-full max-w-md pb-[env(safe-area-inset-bottom,0px)] will-change-transform"
      >
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
          className="flex w-full flex-col items-center gap-3"
        >
          <div className="gold-rule opacity-85" />

          <p className="font-display text-[11px] font-semibold tracking-[3.5px] uppercase text-gold-light drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)] sm:text-xs">
            {WEDDING.couple.bride} &amp; {WEDDING.couple.groom} &nbsp;·&nbsp; {WEDDING.event.dateShort}
          </p>

          <p className="max-w-sm font-serif text-[18px] italic leading-snug text-ivory/95 drop-shadow-[0_2px_14px_rgba(0,0,0,0.95)] sm:text-[20px]">
            Two hearts, two families, one timeless bond — begun beneath divine grace.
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
      </div>
    </section>
  );
}
