import { useCallback, useEffect, useRef, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { WEDDING } from './data/wedding';
import { requestGyroPermission } from './hooks/useGyroscope';
import { hapticSeal } from './utils/haptics';
import RoyalBackdrop from './components/RoyalBackdrop';
import TouchGoldDust from './components/TouchGoldDust';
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
import FolioPage from './components/FolioPage';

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
  const [autoScrollActive, setAutoScrollActive] = useState(false);

  const primaryAudioRef = useRef(null);
  const secondaryAudioRef = useRef(null);
  const activeTrackRef = useRef('hero');
  const fadeTimerRef = useRef(null);
  const lenisRef = useRef(null);
  const timersRef = useRef([]);
  const autoScrollStartTimerRef = useRef(null);
  const autoScrollPosRef = useRef(0);
  const autoScrollRafRef = useRef(0);
  const autoScrollRunningRef = useRef(false);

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

  const secondaryUnlockedRef = useRef(false);

  // Request edge-to-edge fullscreen where supported (Android Chrome, Edge, Samsung Internet, desktop).
  // Browsers require a user gesture, and iOS Safari does not expose Fullscreen API on non-video elements.
  const requestMobileFullscreen = useCallback(() => {
    try {
      const el = document.documentElement;
      if (document.fullscreenElement || document.webkitFullscreenElement) return;
      if (el.requestFullscreen) {
        el.requestFullscreen({ navigationUI: 'hide' }).catch(() => {});
      } else if (el.webkitRequestFullscreen) {
        el.webkitRequestFullscreen();
      }
    } catch {
      // Silently ignore where fullscreen is unavailable
    }
  }, []);

  // Unlock secondary track during a user gesture so iOS Safari allows later crossfade playback.
  const unlockSecondaryAudio = useCallback(() => {
    const sec = secondaryAudioRef.current;
    if (!sec || secondaryUnlockedRef.current) return;
    secondaryUnlockedRef.current = true;
    const prevVol = sec.volume;
    sec.volume = 0;
    const p = sec.play();
    if (p && typeof p.then === 'function') {
      p.then(() => {
        if (activeTrackRef.current !== 'secondary') {
          sec.pause();
          sec.currentTime = 0;
        }
        sec.volume = prevVol;
      }).catch(() => {
        secondaryUnlockedRef.current = false;
        sec.volume = prevVol;
      });
    }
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
      if (fadeTimerRef.current) {
        clearInterval(fadeTimerRef.current);
        fadeTimerRef.current = null;
      }

      if (musicMuted) {
        if (outEl) {
          outEl.pause();
          outEl.volume = 0;
        }
        inEl.volume = TARGET_VOL;
        return;
      }

      const startInVol = inEl.paused ? 0 : inEl.volume;
      const startOutVol = outEl && !outEl.paused ? outEl.volume : 0;
      if (inEl.paused) {
        inEl.volume = 0;
        inEl.play().catch(() => {});
      }

      const steps = 28;
      let i = 0;
      fadeTimerRef.current = setInterval(() => {
        i += 1;
        const t = i / steps;
        inEl.volume = Math.min(TARGET_VOL, startInVol + (TARGET_VOL - startInVol) * t);
        if (outEl && !outEl.paused) {
          outEl.volume = Math.max(0, startOutVol * (1 - t));
        }
        if (i >= steps) {
          clearInterval(fadeTimerRef.current);
          fadeTimerRef.current = null;
          if (outEl) {
            outEl.pause();
            outEl.volume = 0;
          }
        }
      }, CROSSFADE_MS / steps);
    },
    [musicMuted]
  );

  // Try autoplay immediately (succeeds when browser permits it), and otherwise unlock
  // both tracks on the guest's very first interaction anywhere on the page.
  useEffect(() => {
    if (!musicMuted) startMusic();

    const events = ['pointerdown', 'touchstart', 'touchend', 'click', 'keydown'];
    const onFirstGesture = () => {
      requestGyroPermission();
      if (!musicMuted) {
        if (!musicStarted) startMusic();
        unlockSecondaryAudio();
      }
      events.forEach((evt) => document.removeEventListener(evt, onFirstGesture));
    };
    events.forEach((evt) =>
      document.addEventListener(evt, onFirstGesture, { passive: true })
    );
    return () => {
      events.forEach((evt) => document.removeEventListener(evt, onFirstGesture));
    };
  }, [musicStarted, musicMuted, startMusic, unlockSecondaryAudio]);

  // Clear crossfade interval on unmount
  useEffect(() => {
    return () => {
      if (fadeTimerRef.current) clearInterval(fadeTimerRef.current);
    };
  }, []);

  const handleToggleAudio = useCallback(() => {
    const activeEl =
      activeTrackRef.current === 'secondary' ? secondaryAudioRef.current : primaryAudioRef.current;
    const otherEl =
      activeTrackRef.current === 'secondary' ? primaryAudioRef.current : secondaryAudioRef.current;

    if (!musicStarted) {
      setMusicMuted(false);
      if (primaryAudioRef.current) primaryAudioRef.current.muted = false;
      if (secondaryAudioRef.current) secondaryAudioRef.current.muted = false;
      if (activeEl) {
        activeEl.volume = TARGET_VOL;
        activeEl
          .play()
          .then(() => setMusicStarted(true))
          .catch(() => {});
      }
      return;
    }

    setMusicMuted((prev) => {
      const next = !prev;
      if (primaryAudioRef.current) primaryAudioRef.current.muted = next;
      if (secondaryAudioRef.current) secondaryAudioRef.current.muted = next;
      if (!next && activeEl) {
        if (otherEl) otherEl.pause();
        activeEl.volume = TARGET_VOL;
        if (activeEl.paused) {
          activeEl.play().catch(() => {});
        }
      }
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

    // Recalculate all ScrollTrigger positions once overflow unlocks & web fonts settle
    const refreshRaf = requestAnimationFrame(() => ScrollTrigger.refresh());
    const refreshTimeout = setTimeout(() => ScrollTrigger.refresh(), 500);
    const onFontsReady = () => ScrollTrigger.refresh();
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(onFontsReady);
    }

    return () => {
      cancelAnimationFrame(refreshRaf);
      clearTimeout(refreshTimeout);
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

  const handleHeroInteract = useCallback(() => {
    requestGyroPermission();
    requestMobileFullscreen();
    if (!musicMuted) {
      if (!musicStarted) startMusic();
      unlockSecondaryAudio();
    }
  }, [musicMuted, musicStarted, requestMobileFullscreen, startMusic, unlockSecondaryAudio]);

  // Smooth automatic scroll engine — begins gliding gently after the invitation opens
  // and stops instantaneously (0ms ref cancel) the moment anyone clicks, taps, touches, wheels, or presses a scroll key.
  const stopAutoScroll = useCallback(() => {
    autoScrollRunningRef.current = false;
    if (autoScrollRafRef.current) {
      cancelAnimationFrame(autoScrollRafRef.current);
      autoScrollRafRef.current = 0;
    }
    if (autoScrollStartTimerRef.current) {
      clearTimeout(autoScrollStartTimerRef.current);
      autoScrollStartTimerRef.current = null;
    }
    setAutoScrollActive(false);
  }, []);

  useEffect(() => {
    if (!inviteOpen) return undefined;
    const prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return undefined;

    // Gentle 2.2s pause on Saakshi & Ved before auto-gliding
    autoScrollStartTimerRef.current = setTimeout(() => {
      autoScrollStartTimerRef.current = null;
      autoScrollPosRef.current = window.scrollY;
      setAutoScrollActive(true);
    }, 2200);

    return () => {
      if (autoScrollStartTimerRef.current) {
        clearTimeout(autoScrollStartTimerRef.current);
        autoScrollStartTimerRef.current = null;
      }
    };
  }, [inviteOpen]);

  // Cancel pending auto-start or active auto-scroll immediately on any click/touch/scroll
  useEffect(() => {
    if (!inviteOpen) return undefined;
    const scrollKeys = new Set([
      'ArrowDown',
      'ArrowUp',
      'PageDown',
      'PageUp',
      'Home',
      'End',
      ' ',
    ]);

    const isAudioToggle = (target) =>
      target instanceof Element && Boolean(target.closest('[data-audio-toggle="true"]'));

    const onUserInteract = (e) => {
      if (e && isAudioToggle(e.target)) return;
      stopAutoScroll();
    };
    const onKeyDown = (e) => {
      if (scrollKeys.has(e.key)) stopAutoScroll();
    };

    window.addEventListener('touchstart', onUserInteract, { passive: true, capture: true });
    window.addEventListener('pointerdown', onUserInteract, { passive: true, capture: true });
    window.addEventListener('mousedown', onUserInteract, { passive: true, capture: true });
    window.addEventListener('click', onUserInteract, { passive: true, capture: true });
    window.addEventListener('wheel', onUserInteract, { passive: true });
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('touchstart', onUserInteract, { capture: true });
      window.removeEventListener('pointerdown', onUserInteract, { capture: true });
      window.removeEventListener('mousedown', onUserInteract, { capture: true });
      window.removeEventListener('click', onUserInteract, { capture: true });
      window.removeEventListener('wheel', onUserInteract);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [inviteOpen, stopAutoScroll]);

  useEffect(() => {
    if (!autoScrollActive || !inviteOpen) return undefined;
    const prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setAutoScrollActive(false);
      return undefined;
    }

    autoScrollRunningRef.current = true;
    let lastTime = performance.now();
    // Calm cinematic glide speed in px/second (frame-rate independent for 60/120Hz phones)
    const speedPxPerSec = 32;
    autoScrollPosRef.current = window.scrollY;

    const step = (now) => {
      if (!autoScrollRunningRef.current) return;
      const dt = Math.min((now - lastTime) / 1000, 0.064);
      lastTime = now;

      const maxScroll = Math.max(
        0,
        document.documentElement.scrollHeight - window.innerHeight
      );
      if (autoScrollPosRef.current >= maxScroll - 1.5) {
        autoScrollRunningRef.current = false;
        autoScrollRafRef.current = 0;
        setAutoScrollActive(false);
        return;
      }

      autoScrollPosRef.current = Math.min(
        maxScroll,
        autoScrollPosRef.current + speedPxPerSec * dt
      );

      if (lenisRef.current) {
        lenisRef.current.scrollTo(autoScrollPosRef.current, {
          immediate: true,
          force: true,
        });
      } else {
        window.scrollTo(0, autoScrollPosRef.current);
      }

      autoScrollRafRef.current = requestAnimationFrame(step);
    };

    autoScrollRafRef.current = requestAnimationFrame(step);
    return () => {
      autoScrollRunningRef.current = false;
      if (autoScrollRafRef.current) {
        cancelAnimationFrame(autoScrollRafRef.current);
        autoScrollRafRef.current = 0;
      }
    };
  }, [autoScrollActive, inviteOpen]);

  // Open Invitation → haptic seal + fullscreen (where supported) + gyro permission + audio unlock + royal curtain reveal → CoupleIntro
  const handleOpenInvitation = useCallback(() => {
    hapticSeal();
    requestGyroPermission();
    requestMobileFullscreen();
    if (!musicMuted) {
      if (!musicStarted) startMusic();
      unlockSecondaryAudio();
    }
    setCurtainActive(true);
    const t1 = setTimeout(() => {
      // Unlock overflow BEFORE scrollIntoView so iOS Safari & Android Chrome never ignore it
      document.documentElement.style.overflow = '';
      document.body.style.overflow = '';
      setInviteOpen(true);
      crossfadeTo('secondary');
      const introEl = document.getElementById('intro');
      if (introEl) introEl.scrollIntoView({ behavior: 'auto', block: 'start' });
      requestAnimationFrame(() => {
        if (introEl && window.scrollY < introEl.offsetTop - 40) {
          introEl.scrollIntoView({ behavior: 'auto', block: 'start' });
        }
        ScrollTrigger.refresh();
      });
      const t2 = setTimeout(() => setCurtainActive(false), 120);
      timersRef.current.push(t2);
    }, 1350);
    timersRef.current.push(t1);
  }, [crossfadeTo, musicMuted, musicStarted, requestMobileFullscreen, startMusic, unlockSecondaryAudio]);

  const showPetals =
    inviteOpen && (activeSection === 'family' || activeSection === 'ceremonies' || activeSection === 'venue' || activeSection === 'footer');

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen w-full overflow-x-hidden bg-maroon-deep text-ivory">
        {/* Continuous GPU-accelerated Three.js GLSL royal velvet backdrop */}
        <RoyalBackdrop activeSection={activeSection} showPetals={showPetals} />

        {/* Subtle amber gold-dust burst wherever a guest taps */}
        <TouchGoldDust />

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
          <OpeningHero onOpen={handleOpenInvitation} onInteract={handleHeroInteract} />
          <FolioPage isFirst>
            <CoupleIntro />
          </FolioPage>
          <FolioPage>
            <FamilyInvitation />
          </FolioPage>
          <FolioPage>
            <Ceremonies />
          </FolioPage>
          <FolioPage flat>
            <Venue />
          </FolioPage>
          <FolioPage isLast>
            <Footer />
          </FolioPage>
        </main>
      </div>
    </MotionConfig>
  );
}
