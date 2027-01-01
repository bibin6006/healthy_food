import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import ImageSequenceCanvas from './ImageSequenceCanvas';
import { useImageSequence } from '../hooks/useImageSequence';
import { useData } from '../context/DataContext';
import EditableText from './EditableText';
import {
  FINAL_FRAME_URL,
  HERO_FRAME_URL,
  TOTAL_FRAMES,
} from '../config/frameSequence';

function HeroOverlayContent() {
  const { siteContent, editMode, updateContentField } = useData();
  const home = siteContent.home || {};

  return (
    <div className="bg-card/75 sm:bg-card/60 backdrop-blur-md border border-card/80 rounded-card px-4 py-4 sm:px-9 sm:py-6 max-w-4xl mx-auto text-center shadow-card">
      <h1 className="font-display font-bold text-ink text-xl sm:text-[clamp(2.25rem,3.8vw,3.25rem)] leading-[1.08] tracking-tight mx-auto">
        <EditableText
          label="Hero Main Headline"
          value={home.heroTitle}
          onSave={(val) => updateContentField('home', 'heroTitle', val)}
        />
      </h1>
      <p className="text-ink-2 text-xs sm:text-base mt-2 max-w-xl mx-auto leading-relaxed">
        <EditableText
          label="Hero Subtitle"
          value={home.heroSubtitle}
          multiline
          onSave={(val) => updateContentField('home', 'heroSubtitle', val)}
        />
      </p>

      <div className="mt-3.5 sm:mt-5 flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center justify-center gap-2 sm:gap-4">
        <Link
          to="/custom-plan"
          onClick={(e) => {
            if (editMode) e.preventDefault();
          }}
          className="btn-ink text-xs sm:text-sm !min-h-[44px] w-full sm:w-auto"
        >
          <EditableText
            label="Hero Primary Button"
            value={home.heroPrimaryCta}
            onSave={(val) => updateContentField('home', 'heroPrimaryCta', val)}
          />
        </Link>
        <Link
          to="/plans"
          onClick={(e) => {
            if (editMode) e.preventDefault();
          }}
          className="btn-card text-xs sm:text-sm !min-h-[44px] w-full sm:w-auto"
        >
          <EditableText
            label="Hero Secondary Button"
            value={home.heroSecondaryCta}
            onSave={(val) => updateContentField('home', 'heroSecondaryCta', val)}
          />
        </Link>
        <Link
          to="/menu"
          onClick={(e) => {
            if (editMode) e.preventDefault();
          }}
          className="text-xs sm:text-sm font-semibold text-ink underline hover:text-primary transition-colors px-2 py-1.5 min-h-[40px] inline-flex items-center justify-center"
        >
          <EditableText
            label="Hero Third Link"
            value={home.heroTertiaryCta}
            onSave={(val) => updateContentField('home', 'heroTertiaryCta', val)}
          />
        </Link>
      </div>
    </div>
  );
}

/**
 * Scroll-driven meal box hero using pure CSS `position: sticky` + lerped 60fps rAF scrubbing
 * and interactive scroll-synced chapters (`01`..`05`) so mobile & laptop users immediately see
 * and feel the scroll assembly rather than an empty video frame.
 */
export default function ScrollAnimationSection() {
  const { editMode } = useData();
  const trackRef = useRef(null);
  const canvasWrapRef = useRef(null);
  const canvasApiRef = useRef(null);
  const overlayRef = useRef(null);
  const progressBarRef = useRef(null);
  const scrollHintRef = useRef(null);
  const targetFrameRef = useRef(0);
  const frameIndexRef = useRef(0);

  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const disableScrollScrub = reducedMotion || editMode;

  const { getBestFrame, firstFrameReady } = useImageSequence({
    totalFrames: TOTAL_FRAMES,
    concurrency: 6,
    enabled: !disableScrollScrub,
  });

  useEffect(() => {
    if (disableScrollScrub || !firstFrameReady) return;
    canvasApiRef.current?.render(Math.round(frameIndexRef.current), true);
  }, [firstFrameReady, disableScrollScrub]);

  useEffect(() => {
    if (disableScrollScrub || !trackRef.current) return undefined;

    let rafId = null;

    const applyVisualProgress = (p) => {
      const bar = progressBarRef.current;
      if (bar) {
        bar.style.transform = `scaleX(${p.toFixed(4)})`;
      }

      const hint = scrollHintRef.current;
      if (hint) {
        const hintFade = Math.max(0, Math.min(1, 1 - p / 0.08));
        hint.style.opacity = hintFade.toFixed(3);
        hint.style.pointerEvents = hintFade > 0.1 ? 'auto' : 'none';
      }

      const el = overlayRef.current;
      if (el) {
        const fade = Math.max(0, Math.min(1, 1 - p / 0.14));
        el.style.opacity = fade.toFixed(3);
        el.style.transform = `translate3d(0, ${((1 - fade) * -24).toFixed(1)}px, 0)`;
        el.style.pointerEvents = fade > 0.15 ? 'auto' : 'none';
      }

      const wrap = canvasWrapRef.current;
      if (wrap) {
        const outroRaw = Math.max(0, Math.min(1, (p - 0.80) / 0.20));
        const outro = outroRaw * outroRaw * (3 - 2 * outroRaw);
        const insetY = outro * 9;
        const insetX = outro * 12;
        const radius = outro * 28;
        const scale = 1 - outro * 0.07;
        const ty = -outro * 16;
        const fade = outro < 0.45 ? 1 : Math.max(0, 1 - (outro - 0.45) / 0.55);

        wrap.style.clipPath =
          outro > 0.002
            ? `inset(${insetY.toFixed(2)}% ${insetX.toFixed(2)}% ${insetY.toFixed(2)}% ${insetX.toFixed(2)}% round ${radius.toFixed(1)}px)`
            : 'none';
        wrap.style.transform = `translate3d(0, ${ty.toFixed(1)}px, 0) scale(${scale.toFixed(4)})`;
        wrap.style.opacity = fade.toFixed(3);
      }
    };

    const tick = () => {
      rafId = null;
      const track = trackRef.current;
      if (!track) return;

      const rect = track.getBoundingClientRect();
      const totalScrollable = Math.max(1, track.offsetHeight - window.innerHeight);
      const p = Math.max(0, Math.min(1, -rect.top / totalScrollable));

      const frameProgress = Math.max(0, Math.min(1, p / 0.80));
      const target = frameProgress * (TOTAL_FRAMES - 1);
      targetFrameRef.current = target;

      // Silky 60fps frame interpolation for smooth mobile touch & mouse wheel scrubbing
      const diff = target - frameIndexRef.current;
      if (Math.abs(diff) < 0.15) {
        frameIndexRef.current = target;
      } else {
        frameIndexRef.current += diff * 0.32;
      }

      const rounded = Math.min(
        TOTAL_FRAMES - 1,
        Math.max(0, Math.round(frameIndexRef.current))
      );
      canvasApiRef.current?.render(rounded);
      applyVisualProgress(p);

      if (Math.abs(targetFrameRef.current - frameIndexRef.current) >= 0.15) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const scheduleTick = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    tick();
    window.addEventListener('scroll', scheduleTick, { passive: true });
    window.addEventListener('resize', scheduleTick, { passive: true });

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', scheduleTick);
      window.removeEventListener('resize', scheduleTick);
    };
  }, [disableScrollScrub]);

  const handleScrollExplore = () => {
    const target = Math.min(window.innerHeight * 0.9, 760);
    window.scrollTo({ top: target, behavior: 'smooth' });
  };

  if (disableScrollScrub) {
    return (
      <section
        data-font-section="hero"
        id="assembly"
        className="relative w-full min-h-[78svh] bg-cyclorama overflow-hidden flex items-center justify-center pt-20 pb-12"
      >
        <img
          src={editMode ? HERO_FRAME_URL : FINAL_FRAME_URL}
          alt="Completed FitFuel Nutrition meal box"
          width="1600"
          height="900"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-10 py-10 w-full">
          <HeroOverlayContent />
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] h-20 bg-gradient-to-t from-paper to-transparent"
        />
      </section>
    );
  }

  return (
    <section
      data-font-section="hero"
      ref={trackRef}
      id="assembly"
      aria-label="FitFuel Nutrition hero and scroll-driven meal box assembly"
      className="relative w-full h-[260svh] md:h-[340svh] bg-paper"
    >
      <div className="sticky top-0 w-full h-[100svh] overflow-hidden bg-paper select-none">
        {/* Scroll progress hairline */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-16 left-0 right-0 z-20 h-[2.5px] bg-rule/30"
        >
          <div
            ref={progressBarRef}
            className="h-full w-full bg-primary origin-left"
            style={{ transform: 'scaleX(0)' }}
          />
        </div>

        {/* Seamless full-viewport animated canvas */}
        <div
          ref={canvasWrapRef}
          className="relative w-full h-full origin-center will-change-transform"
        >
          <img
            src={HERO_FRAME_URL}
            alt=""
            aria-hidden="true"
            width="1600"
            height="900"
            className="pointer-events-none absolute inset-0 w-full h-full object-cover object-center"
          />
          <div className="relative z-[1] w-full h-full">
            <ImageSequenceCanvas
              ref={canvasApiRef}
              getBestFrame={getBestFrame}
              frameIndexRef={frameIndexRef}
              ariaLabel="Scroll-driven studio sequence assembling the FitFuel Nutrition meal box"
            />
          </div>
        </div>

        {/* Initial Hero Card (fades smoothly out on scroll) */}
        <div
          ref={overlayRef}
          className="absolute inset-x-0 top-0 z-10 max-w-7xl mx-auto px-3.5 sm:px-8 pt-20 sm:pt-24 will-change-transform"
        >
          <HeroOverlayContent />
        </div>

        {/* Initial Scroll Cue Pill */}
        <div
          ref={scrollHintRef}
          className="absolute bottom-5 left-1/2 -translate-x-1/2 z-10 transition-opacity"
        >
          <button
            type="button"
            onClick={handleScrollExplore}
            className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[42px] rounded-pill bg-card/90 backdrop-blur-md border border-rule shadow-card text-xs font-semibold text-ink hover:border-primary hover:text-primary active:scale-95 transition-all cursor-pointer whitespace-nowrap"
          >
            <span>Scroll to assemble box</span>
            <svg
              viewBox="0 0 24 24"
              className="w-3.5 h-3.5 animate-bounce"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M12 5v14M5 12l7 7 7-7" />
            </svg>
          </button>
        </div>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] h-16 bg-gradient-to-t from-paper to-transparent"
        />
      </div>
    </section>
  );
}
