import { useCallback, useEffect, useRef, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { WEDDING } from './data/wedding';
import RoyalBackdrop from './components/RoyalBackdrop';
import ScrollProgress from './components/ScrollProgress';
import Preloader from './components/Preloader';
import AudioToggle from './components/AudioToggle';
import OpeningHero from './components/OpeningHero';
import InvitationCurtain from './components/InvitationCurtain';
import CoupleIntro from './components/CoupleIntro';
import FamilyInvitation from './components/FamilyInvitation';
import Ceremonies from './components/Ceremonies';
import Venue from './components/Venue';
import Footer from './components/Footer';

gsap.registerPlugin(ScrollTrigger);

const TARGET_VOL = 0.6;
const CROSSFADE_MS = 1400;

export default function App() {
  const [loading, setLoading] = useState(true);
  const [progress, setProgress] = useState(0);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [curtainActive, setCurtainActive] = useState(false);
  const [activeSection, setActiveSection] = useState('family');
  const [musicStarted, setMusicStarted] = useState(false);
  const [musicMuted, setMusicMuted] = useState(false);

  const primaryAudioRef = useRef(null);
  const secondaryAudioRef = useRef(null);
  const activeTrackRef = useRef('hero');
  const fadeTimerRef = useRef(null);
  const lenisRef = useRef(null);
  const timersRef = useRef([]);

  // Quick, clean preloader
  useEffect(() => {
    let pct = 0;
    const interval = setInterval(() => {
      pct += Math.random() * 28 + 18;
      if (pct >= 100) {
        setProgress(100);
        clearInterval(interval);
        const t = setTimeout(() => setLoading(false), 260);
        timersRef.current.push(t);
      } else {
        setProgress(pct);
      }
    }, 150);
    const safety = setTimeout(() => {
      clearInterval(interval);
      setProgress(100);
      setLoading(false);
    }, 3200);
    return () => {
      clearInterval(interval);
      clearTimeout(safety);
      timersRef.current.forEach(clearTimeout);
    };
  }, []);

  // Audio helpers
  const startMusic = useCallback(() => {
    const el = primaryAudioRef.current;
    if (!el || musicMuted) return;
    el.volume = TARGET_VOL;
    el.play()
      .then(() => setMusicStarted(true))
      .catch(() => {});
  }, [musicMuted]);

  const crossfadeTo = useCallback(
    (track) => {
      if (activeTrackRef.current === track) return;
      activeTrackRef.current = track;
      const inEl = track === 'secondary' ? secondaryAudioRef.current : primaryAudioRef.current;
      const outEl = track === 'secondary' ? primaryAudioRef.current : secondaryAudioRef.current;
      if (!inEl) return;
      if (fadeTimerRef.current) clearInterval(fadeTimerRef.current);
      if (inEl.paused && !musicMuted) {
        inEl.play().catch(() => {});
      }
      const steps = 28;
      let i = 0;
      fadeTimerRef.current = setInterval(() => {
        i += 1;
        const t = i / steps;
        inEl.volume = Math.min(TARGET_VOL, TARGET_VOL * t);
        if (outEl) outEl.volume = Math.max(0, TARGET_VOL * (1 - t));
        if (i >= steps) {
          clearInterval(fadeTimerRef.current);
          fadeTimerRef.current = null;
          if (outEl) outEl.pause();
        }
      }, CROSSFADE_MS / steps);
    },
    [musicMuted]
  );

  // Start music cleanly on the guest's first gesture (avoids browser autoplay errors)
  useEffect(() => {
    const onFirstGesture = () => {
      if (!musicStarted && !musicMuted) startMusic();
    };
    document.addEventListener('pointerdown', onFirstGesture, { once: true, passive: true });
    document.addEventListener('keydown', onFirstGesture, { once: true });
    return () => {
      document.removeEventListener('pointerdown', onFirstGesture);
      document.removeEventListener('keydown', onFirstGesture);
    };
  }, [musicStarted, musicMuted, startMusic]);

  // Clear crossfade interval on unmount
  useEffect(() => {
    return () => {
      if (fadeTimerRef.current) clearInterval(fadeTimerRef.current);
    };
  }, []);

  const handleToggleAudio = useCallback(() => {
    if (!musicStarted) {
      setMusicMuted(false);
      const el = primaryAudioRef.current;
      if (el) {
        el.muted = false;
        el.volume = TARGET_VOL;
        el.play()
          .then(() => setMusicStarted(true))
          .catch(() => {});
      }
      return;
    }
    setMusicMuted((prev) => {
      const next = !prev;
      if (primaryAudioRef.current) primaryAudioRef.current.muted = next;
      if (secondaryAudioRef.current) secondaryAudioRef.current.muted = next;
      return next;
    });
  }, [musicStarted]);

  // Lenis smooth scroll synced cleanly with GSAP ScrollTrigger (unlocked after invitation opens)
  useEffect(() => {
    if (!inviteOpen) {
      document.documentElement.style.overflow = 'hidden';
      document.body.style.overflow = 'hidden';
      return undefined;
    }
    document.documentElement.style.overflow = '';
    document.body.style.overflow = '';

    const prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return undefined;

    const lenis = new Lenis({
      duration: 1.15,
      smoothWheel: true,
      touchMultiplier: 1.3,
    });
    lenisRef.current = lenis;
    lenis.on('scroll', ScrollTrigger.update);

    const tick = (time) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [inviteOpen]);

  // Observe active section for Three.js shader mood shift + petal visibility + audio crossfade
  useEffect(() => {
    if (!inviteOpen || !('IntersectionObserver' in window)) return undefined;
    const ids = ['hero', 'intro', 'family', 'ceremonies', 'venue', 'footer'];
    const obs = new IntersectionObserver(
      (entries) => {
        let best = null;
        entries.forEach((entry) => {
          if (entry.isIntersecting && (!best || entry.intersectionRatio > best.intersectionRatio)) {
            best = entry;
          }
        });
        if (!best) return;
        const id = best.target.id;
        setActiveSection(id);
        if (id === 'hero') crossfadeTo('hero');
        else if (id === 'intro') crossfadeTo('secondary');
      },
      { threshold: [0.2, 0.45, 0.7] }
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) obs.observe(el);
    });
    return () => obs.disconnect();
  }, [inviteOpen, crossfadeTo]);

  // Open Invitation → royal curtain reveal → smooth scroll into CoupleIntro
  const handleOpenInvitation = useCallback(() => {
    if (!musicStarted && !musicMuted) startMusic();
    setCurtainActive(true);
    const t1 = setTimeout(() => {
      setInviteOpen(true);
      crossfadeTo('secondary');
      const introEl = document.getElementById('intro');
      if (introEl) introEl.scrollIntoView({ behavior: 'auto', block: 'start' });
      const t2 = setTimeout(() => setCurtainActive(false), 120);
      timersRef.current.push(t2);
    }, 1350);
    timersRef.current.push(t1);
  }, [crossfadeTo, musicMuted, musicStarted, startMusic]);

  const showPetals =
    inviteOpen && (activeSection === 'family' || activeSection === 'ceremonies' || activeSection === 'venue' || activeSection === 'footer');

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen w-full overflow-x-hidden bg-maroon-deep text-ivory">
        {/* Continuous GPU-accelerated Three.js GLSL royal velvet backdrop */}
        <RoyalBackdrop activeSection={activeSection} showPetals={showPetals} />

        {/* Whisper-light cotton-paper grain overlay for tactile letterpress finish */}
        <div className="paper-grain" aria-hidden="true" />

        {/* 2px antique-gold scroll progress hairline */}
        <ScrollProgress visible={inviteOpen && !loading} />

        {/* Dual-track background audio */}
        <audio ref={primaryAudioRef} src={WEDDING.media.bgMusicPrimary} loop preload="auto" playsInline />
        <audio ref={secondaryAudioRef} src={WEDDING.media.bgMusicSecondary} loop preload="auto" playsInline />

        <Preloader visible={loading} progress={progress} />
        <AudioToggle
          visible={!loading}
          isPlaying={musicStarted}
          isMuted={musicMuted}
          onToggle={handleToggleAudio}
        />
        <InvitationCurtain active={curtainActive} />

        <main className="relative z-10 w-full">
          <OpeningHero onOpen={handleOpenInvitation} />
          <CoupleIntro />
          <FamilyInvitation />
          <Ceremonies />
          <Venue />
          <Footer />
        </main>
      </div>
    </MotionConfig>
  );
}
