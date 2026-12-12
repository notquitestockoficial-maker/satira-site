import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowUpRight, Disc3, Instagram } from 'lucide-react';
import { BANDS, type BandId, type BandProfile } from '../data/bands';
import { BandWordmark } from './BandWordmark';

interface CinematicHeroProps {
  activeBand: BandProfile;
  onSelectAndGo: (id: BandId) => void;
  onBookClick: () => void;
}

const AERIAL_IMG = '/src/assets/images/litoral_aereo_praia_1797034330220.jpg';
const BACK_IMG = '/src/assets/images/litoral_banda_costa_fundo_1797034667937.jpg';
const MID_IMG = '/src/assets/images/litoral_meio_costa_1797034330139.jpg';

const INTRO_DURATION = 4200;

export function CinematicHero({ activeBand, onSelectAndGo, onBookClick }: CinematicHeroProps) {
  const heroRef = useRef<HTMLElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const wordMeasureRef = useRef<HTMLSpanElement>(null);

  const openingBoxRef = useRef<HTMLDivElement>(null);
  const aerialZoomRef = useRef<HTMLDivElement>(null);

  const backLayerRef = useRef<HTMLDivElement>(null);
  const topShadeRef = useRef<HTMLDivElement>(null);
  const midLayerRef = useRef<HTMLDivElement>(null);
  const headlineBlockRef = useRef<HTMLDivElement>(null);
  const satiraLogoRef = useRef<HTMLImageElement>(null);
  const aztralLogoRef = useRef<HTMLImageElement>(null);
  const letterRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const frontLayerRef = useRef<HTMLDivElement>(null);
  const rainCanvasRef = useRef<HTMLCanvasElement>(null);

  const [hoveredBandId, setHoveredBandId] = useState<BandId | null>(null);
  const [introDone, setIntroDone] = useState(false);
  const [scrolledPastHero, setScrolledPastHero] = useState(false);

  const [layoutMetrics, setLayoutMetrics] = useState({
    stageW: 1600,
    stageH: 900,
    u: 1,
    wordFontSize: 260,
    baselineTopPx: 387,
    satiraWidthPx: 480,
    aztralWidthPx: 480,
    isCompactMobile: false,
    isShortLandscape: false,
  });

  const displayBand = hoveredBandId
    ? BANDS.find((b) => b.id === hoveredBandId) ?? activeBand
    : activeBand;
  const displayLetters = Array.from(displayBand.stylizedName);

  // Measure viewport and compute exact 16:9 stage + headline geometry
  useLayoutEffect(() => {
    const computeLayout = () => {
      const vw = window.innerWidth;
      const vh = Math.max(window.innerHeight, 520);
      const stageW = Math.max(vw, (vh * 16) / 9);
      const stageH = (stageW * 9) / 16;
      const u = Math.min(vw / 1440, vh / 900);
      const isPortrait = vh > 1.2 * vw;
      const isCompactMobile = vw < 820;
      const isShortLandscape = vh <= 500;

      const navBottomPx = isShortLandscape ? 46 : isCompactMobile ? 116 : 100 * u;
      const baselineRatio = isPortrait ? 0.34 : 0.42;
      const baselineTopPx = stageH * baselineRatio;

      // Measure width of current band name at 100px
      let widthPerEm = 3.0;
      if (wordMeasureRef.current) {
        const w = wordMeasureRef.current.getBoundingClientRect().width;
        if (w > 0) widthPerEm = w / 100;
      }

      const maxByStage = (stageW * 0.56) / widthPerEm;
      const maxByViewport = (vw * 0.88) / widthPerEm;
      const stageTopOffset = (vh - stageH) / 2;
      const baselineInViewport = stageTopOffset + baselineTopPx;
      const availableVertical = Math.max(120, baselineInViewport - (navBottomPx + vh * 0.035));
      const maxByHeight = availableVertical / 0.88;

      const wordFontSize = Math.max(60, Math.min(maxByStage, maxByViewport, maxByHeight, 295));
      const satiraWidthPx = Math.round(Math.min(stageW * 0.27, vw * 0.72, availableVertical * 1.32, 410));
      const aztralWidthPx = Math.round(Math.min(stageW * 0.36, vw * 0.78, 510));

      setLayoutMetrics({
        stageW,
        stageH,
        u,
        wordFontSize,
        baselineTopPx,
        satiraWidthPx,
        aztralWidthPx,
        isCompactMobile,
        isShortLandscape,
      });
    };

    computeLayout();
    window.addEventListener('resize', computeLayout);
    return () => window.removeEventListener('resize', computeLayout);
  }, [displayBand.id, displayBand.stylizedName]);

  // Track scroll for sticky glass nav background polish below hero
  useEffect(() => {
    const onScroll = () => {
      setScrolledPastHero(window.scrollY > window.innerHeight * 0.72);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Direct Litoral Norte bay opening timeline (4.2s)
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      if (openingBoxRef.current) openingBoxRef.current.style.display = 'none';
      if (navRef.current) navRef.current.style.opacity = '1';
      if (satiraLogoRef.current) satiraLogoRef.current.style.opacity = '1';
      if (aztralLogoRef.current) aztralLogoRef.current.style.opacity = '1';
      if (frontLayerRef.current) frontLayerRef.current.style.transform = 'translateY(0%)';
      letterRefs.current.forEach((el) => {
        if (el) el.style.opacity = '1';
      });
      setIntroDone(true);
      return;
    }

    let cancelled = false;
    let rafId = 0;
    let startTimeout = 0;
    const animations: Animation[] = [];
    const letterAnims: Animation[] = [];

    const preload = (src: string) =>
      new Promise<void>((resolve) => {
        const img = new Image();
        img.onload = () => resolve();
        img.onerror = () => resolve();
        img.src = src;
      });

    const startTimeline = () => {
      if (cancelled) return;

      const makeAnim = (
        el: HTMLElement | null,
        keyframes: Keyframe[],
      ) => {
        if (!el) return;
        const anim = el.animate(keyframes, { duration: INTRO_DURATION, fill: 'both' });
        anim.pause();
        animations.push(anim);
      };

      const t = (sec: number) => (sec * 1000) / INTRO_DURATION;

      // Aerial Litoral Norte bay pull-back directly from load (0s -> 1.65s) + fade out (1.2s -> 1.85s)
      makeAnim(aerialZoomRef.current, [
        { offset: 0, transform: 'scale(1.14) translateY(-2%)', easing: 'cubic-bezier(0.22, 0.61, 0.36, 1)' },
        { offset: t(1.65), transform: 'scale(1) translateY(0%)' },
        { offset: 1, transform: 'scale(1) translateY(0%)' },
      ]);

      makeAnim(openingBoxRef.current, [
        { offset: 0, opacity: 1 },
        { offset: t(1.2), opacity: 1, easing: 'cubic-bezier(0.45, 0, 0.55, 1)' },
        { offset: t(1.85), opacity: 0 },
        { offset: 1, opacity: 0 },
      ]);

      // Nav fade in
      makeAnim(navRef.current, [
        { offset: 0, opacity: 0, transform: 'translateY(-6px)' },
        { offset: t(1.1), opacity: 0, transform: 'translateY(-6px)', easing: 'ease-out' },
        { offset: t(1.55), opacity: 1, transform: 'translateY(0px)' },
        { offset: 1, opacity: 1, transform: 'translateY(0px)' },
      ]);

      // Top shade smooth blend
      makeAnim(topShadeRef.current, [
        { offset: 0, opacity: 0 },
        { offset: t(1.4), opacity: 0, easing: 'ease-in-out' },
        { offset: t(2.2), opacity: 1 },
        { offset: 1, opacity: 1 },
      ]);

      // Sátira & Aztral emblem reveal during intro
      [satiraLogoRef.current, aztralLogoRef.current].forEach((el) => {
        if (!el) return;
        const anim = el.animate(
          [
            { offset: 0, opacity: 0, transform: 'translateY(0.14em)' },
            { offset: t(1.15), opacity: 0, transform: 'translateY(0.14em)', easing: 'cubic-bezier(0.2, 0.65, 0.3, 1)' },
            { offset: t(2.15), opacity: 1, transform: 'translateY(0)' },
            { offset: 1, opacity: 1, transform: 'translateY(0)' },
          ],
          { duration: INTRO_DURATION, fill: 'both' },
        );
        anim.pause();
        animations.push(anim);
        letterAnims.push(anim);
      });

      // Letter-by-letter band word reveal (for text-based bands)
      Array.from(activeBand.stylizedName).forEach((_, idx) => {
        const el = letterRefs.current[idx] ?? null;
        if (!el) return;
        const startS = 1.15 + idx * 0.05;
        const endS = startS + 0.65;
        const anim = el.animate(
          [
            { offset: 0, opacity: 0, transform: 'translateY(0.14em)' },
            { offset: t(startS), opacity: 0, transform: 'translateY(0.14em)', easing: 'cubic-bezier(0.2, 0.65, 0.3, 1)' },
            { offset: t(endS), opacity: 1, transform: 'translateY(0)' },
            { offset: 1, opacity: 1, transform: 'translateY(0)' },
          ],
          { duration: INTRO_DURATION, fill: 'both' },
        );
        anim.pause();
        animations.push(anim);
        letterAnims.push(anim);
      });

      // Back, Mid, Headline parallax drift
      makeAnim(backLayerRef.current, [
        { offset: 0, transform: 'translateY(0%)' },
        { offset: t(1.5), transform: 'translateY(0%)', easing: 'cubic-bezier(0.45, 0, 0.35, 1)' },
        { offset: t(2.8), transform: 'translateY(-1.5%)' },
        { offset: 1, transform: 'translateY(-1.5%)' },
      ]);

      makeAnim(midLayerRef.current, [
        { offset: 0, transform: 'translateY(0%)' },
        { offset: t(1.5), transform: 'translateY(0%)', easing: 'cubic-bezier(0.45, 0, 0.35, 1)' },
        { offset: t(2.5), transform: 'translateY(-3.5%)' },
        { offset: t(2.7), transform: 'translateY(-3.5%)', easing: 'cubic-bezier(0.45, 0, 0.55, 1)' },
        { offset: t(3.9), transform: 'translateY(0%)' },
        { offset: 1, transform: 'translateY(0%)' },
      ]);

      makeAnim(headlineBlockRef.current, [
        { offset: 0, transform: 'translateY(6%)' },
        { offset: t(1.5), transform: 'translateY(6%)', easing: 'cubic-bezier(0.3, 0, 0.4, 1)' },
        { offset: t(2.9), transform: 'translateY(0%)' },
        { offset: 1, transform: 'translateY(0%)' },
      ]);

      // Front terrace (3 bands) rises from below frame (66% -> -2% -> 0%)
      makeAnim(frontLayerRef.current, [
        { offset: 0, transform: 'translateY(66%)' },
        { offset: t(1.65), transform: 'translateY(66%)', easing: 'cubic-bezier(0.2, 0.5, 0.2, 1)' },
        { offset: t(3.4), transform: 'translateY(-2%)', easing: 'cubic-bezier(0.45, 0, 0.55, 1)' },
        { offset: t(4.15), transform: 'translateY(0%)' },
        { offset: 1, transform: 'translateY(0%)' },
      ]);

      const clockStart = performance.now();
      const tick = (now: number) => {
        if (cancelled) return;
        const elapsed = Math.min(now - clockStart, INTRO_DURATION);
        for (const anim of animations) {
          anim.currentTime = elapsed;
        }
        if (elapsed >= 1900 && openingBoxRef.current) {
          openingBoxRef.current.style.display = 'none';
        }
        if (elapsed < INTRO_DURATION) {
          rafId = requestAnimationFrame(tick);
        } else {
          letterAnims.forEach((a) => a.cancel());
          setIntroDone(true);
        }
      };

      rafId = requestAnimationFrame(tick);
    };

    const readyPromise = Promise.all([
      preload(AERIAL_IMG),
      preload(BACK_IMG),
      preload(MID_IMG),
      preload('/src/assets/images/satira_logo_clean.png'),
      preload('/src/assets/images/aztral_logo_clean.png'),
      ...BANDS.map((b) => preload(b.stageImage)),
    ]);

    const failsafeTimer = window.setTimeout(() => {
      startTimeline();
    }, 5000);

    readyPromise.then(() => {
      window.clearTimeout(failsafeTimer);
      startTimeout = window.setTimeout(startTimeline, 120);
    });

    return () => {
      cancelled = true;
      window.clearTimeout(failsafeTimer);
      window.clearTimeout(startTimeout);
      cancelAnimationFrame(rafId);
      animations.forEach((a) => a.cancel());
    };
  }, []);

  // Subtle live coastal mist / sea-breeze light rain shimmer canvas on Back layer
  useEffect(() => {
    const canvas = rainCanvasRef.current;
    if (!canvas) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    const resize = () => {
      canvas.width = canvas.clientWidth || 1280;
      canvas.height = canvas.clientHeight || 720;
    };
    resize();
    window.addEventListener('resize', resize);

    const drops = Array.from({ length: 65 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      len: 14 + Math.random() * 24,
      speed: 3.5 + Math.random() * 4.5,
      alpha: 0.05 + Math.random() * 0.09,
    }));

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.lineWidth = 1;
      for (const d of drops) {
        ctx.strokeStyle = `rgba(215, 225, 255, ${d.alpha})`;
        ctx.beginPath();
        ctx.moveTo(d.x, d.y);
        ctx.lineTo(d.x - 1.5, d.y + d.len);
        ctx.stroke();
        d.y += d.speed;
        d.x -= 0.4;
        if (d.y > canvas.height) {
          d.y = -d.len;
          d.x = Math.random() * canvas.width;
        }
      }
      rafId = requestAnimationFrame(render);
    };
    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  const hoveredBand = hoveredBandId ? BANDS.find((b) => b.id === hoveredBandId) ?? null : null;
  const stageTop = `calc(50% - ${layoutMetrics.stageH / 2}px)`;
  const stageLeft = `calc(50% - ${layoutMetrics.stageW / 2}px)`;

  return (
    <section
      ref={heroRef}
      id="topo"
      aria-label="Apresentação Sátira, Aztral e Sintonize no Litoral Norte de São Paulo"
      className="relative isolate h-[100svh] min-h-[540px] w-full overflow-hidden bg-[#09090f]"
    >
      {/* Hidden offscreen span to measure exact width of current band name at 100px */}
      <span
        ref={wordMeasureRef}
        aria-hidden="true"
        className={`pointer-events-none fixed -top-[9999px] left-0 leading-none ${
          displayBand.id === 'sintonize'
            ? 'font-band-grafia'
            : 'font-extrabold tracking-[0.06em] uppercase'
        }`}
        style={{
          fontFamily: displayBand.id === 'sintonize' ? 'var(--font-grafia)' : 'var(--font-display)',
          fontSize: '100px',
        }}
      >
        {displayBand.stylizedName}
      </span>

      {/* Pinned Glass Nav */}
      <header
        ref={navRef}
        className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
          scrolledPastHero ? 'bg-[#09090b]/85 backdrop-blur-md border-b border-[#3a2e36]' : ''
        }`}
      >
        <div
          className="mx-auto flex max-w-[1440px] flex-col gap-3 px-4 pt-4 pb-3 md:flex-row md:items-center md:justify-between md:px-10 md:py-5 lg:px-16"
        >
          <div className="flex items-center justify-between">
            <a
              href="#topo"
              aria-label={displayBand.name}
              className="whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f2a24c]/70 rounded-sm transition-all duration-200 py-1"
            >
              <BandWordmark bandId={displayBand.id} size="nav" />
            </a>

            <button
              type="button"
              onClick={onBookClick}
              className="md:hidden h-9 px-4 rounded-full bg-[#f2a24c] text-[#17100a] text-xs font-semibold hover:bg-[#ffcd83] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Contratar
            </button>
          </div>

          <nav
            aria-label="Navegação principal"
            className="flex items-center justify-between md:justify-center gap-1 rounded-full bg-[#151318]/75 p-1.5 backdrop-blur-md ring-1 ring-inset ring-[#3a2e36] overflow-x-auto"
          >
            <a
              href="#topo"
              className="px-3 py-1.5 rounded-full bg-[#f7efe5] text-[#17100a] text-xs font-semibold whitespace-nowrap shrink-0"
            >
              Início
            </a>
            {BANDS.map((band) => {
              const isCurrent = band.id === activeBand.id;
              return (
                <button
                  key={band.id}
                  type="button"
                  onClick={() => onSelectAndGo(band.id)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer ${
                    isCurrent
                      ? 'bg-[#f2a24c]/22 text-[#ffcd83]'
                      : 'text-[#f7efe5]/85 hover:bg-white/10 hover:text-[#f7efe5]'
                  }`}
                >
                  {band.name}
                </button>
              );
            })}
            <a
              href="#ao-vivo"
              className="px-3 py-1.5 rounded-full text-xs font-medium text-[#f7efe5]/85 hover:bg-white/10 hover:text-[#f7efe5] transition-colors duration-200 whitespace-nowrap shrink-0"
            >
              Ao vivo
            </a>
            <a
              href="#agenda"
              className="px-3 py-1.5 rounded-full text-xs font-medium text-[#f7efe5]/85 hover:bg-white/10 hover:text-[#f7efe5] transition-colors duration-200 whitespace-nowrap shrink-0"
            >
              Agenda
            </a>
            <a
              href="#vestuario"
              className="px-3 py-1.5 rounded-full text-xs font-medium text-[#f7efe5]/85 hover:bg-white/10 hover:text-[#f7efe5] transition-colors duration-200 whitespace-nowrap shrink-0"
            >
              Vestuário
            </a>
            <a
              href="#clube"
              className="px-3 py-1.5 rounded-full text-xs font-medium text-[#f7efe5]/85 hover:bg-white/10 hover:text-[#f7efe5] transition-colors duration-200 whitespace-nowrap shrink-0"
            >
              Clube
            </a>
          </nav>

          <div className="hidden md:flex items-center gap-5 shrink-0">
            <span className="text-xs font-medium text-[#f7efe5]/85 whitespace-nowrap">Litoral Norte · SP</span>
            <button
              type="button"
              onClick={onBookClick}
              className="h-10 px-6 rounded-full bg-[#f2a24c] text-[#17100a] text-sm font-semibold hover:bg-[#ffcd83] hover:-translate-y-px transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Contratar
            </button>
          </div>
        </div>
      </header>

      {/* 16:9 Stage Container */}
      <div
        className="absolute overflow-hidden"
        style={{
          width: `${layoutMetrics.stageW}px`,
          height: `${layoutMetrics.stageH}px`,
          top: stageTop,
          left: stageLeft,
        }}
      >
        {/* 1. Back Layer: Serra do Mar & Litoral Norte sky + subtle coastal motion */}
        <div
          ref={backLayerRef}
          className="absolute inset-0 will-change-transform"
          style={{ transformOrigin: '50% 40%' }}
        >
          <img
            src={BACK_IMG}
            alt="A sua banda tocando ao vivo na praia do Litoral Norte de São Paulo com a Serra do Mar ao fundo"
            className="h-full w-full object-cover animate-coastal-drift"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[42%] bg-gradient-to-t from-amber-300/10 via-sky-200/5 to-transparent animate-sea-shimmer"
          />
          <canvas
            ref={rainCanvasRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full"
          />
          <div
            ref={topShadeRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-[45%] bg-gradient-to-b from-[#0d0828]/60 to-transparent"
          />
        </div>

        {/* Hover Sobretela Spotlight Backdrop (dims background behind giant band name & cards) */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 z-[5] transition-all duration-300 ${
            hoveredBand
              ? 'bg-zinc-950/60 backdrop-blur-[4px] opacity-100'
              : 'bg-zinc-950/0 backdrop-blur-0 opacity-0'
          }`}
        />

        {/* 2. Headline Block (between Back and Mid layers) */}
        <div
          ref={headlineBlockRef}
          className="pointer-events-none absolute inset-0 z-10 will-change-transform"
        >
          <div className="relative mx-auto h-full w-screen">
            {displayBand.id === 'satira' ? (
              <h1
                key="satira"
                aria-label="Sátira"
                className="absolute left-1/2 -translate-x-1/2 select-none"
                style={{
                  top: `${layoutMetrics.baselineTopPx - layoutMetrics.satiraWidthPx * (707 / 1232)}px`,
                }}
              >
                <img
                  ref={satiraLogoRef}
                  src="/src/assets/images/satira_logo_clean.png"
                  alt="Sátira"
                  referrerPolicy="no-referrer"
                  className="block h-auto aspect-[1232/707] will-change-transform drop-shadow-[0_14px_34px_rgba(0,0,0,0.68)]"
                  style={{
                    width: `${layoutMetrics.satiraWidthPx}px`,
                    opacity: introDone ? 1 : 0,
                  }}
                />
              </h1>
            ) : displayBand.id === 'aztral' ? (
              <h1
                key="aztral"
                aria-label="Aztral"
                className="absolute left-1/2 -translate-x-1/2 select-none"
                style={{
                  top: `${layoutMetrics.baselineTopPx - layoutMetrics.aztralWidthPx * (607 / 1223)}px`,
                }}
              >
                <img
                  ref={aztralLogoRef}
                  src="/src/assets/images/aztral_logo_clean.png"
                  alt="AZTRAL"
                  referrerPolicy="no-referrer"
                  className="block h-auto aspect-[1223/607] will-change-transform drop-shadow-[0_14px_34px_rgba(0,0,0,0.68)]"
                  style={{
                    width: `${layoutMetrics.aztralWidthPx}px`,
                    opacity: introDone ? 1 : 0,
                  }}
                />
              </h1>
            ) : (
              <h1
                key="sintonize"
                aria-label="Sintonize"
                className="absolute left-1/2 -translate-x-1/2 -rotate-[2.5deg] font-band-grafia leading-none whitespace-nowrap select-none transition-all duration-200"
                style={{
                  top: `${layoutMetrics.baselineTopPx - layoutMetrics.wordFontSize * 0.78}px`,
                  fontSize: `${layoutMetrics.wordFontSize}px`,
                }}
              >
                <span className="relative inline-block">
                  {displayLetters.map((char, idx) => (
                    <span
                      key={`sintonize-${char}-${idx}`}
                      ref={(el) => {
                        letterRefs.current[idx] = el;
                      }}
                      className="relative inline-block will-change-transform"
                      style={{ opacity: introDone ? 1 : 0 }}
                    >
                      <span
                        aria-hidden="true"
                        className="text-white"
                        style={{
                          WebkitTextStroke: `${Math.max(8, Math.round(layoutMetrics.wordFontSize * 0.085))}px #ffffff`,
                          filter: 'drop-shadow(0 12px 28px rgba(0, 0, 0, 0.55))',
                        }}
                      >
                        {char}
                      </span>
                      <span className="absolute inset-0 text-zinc-950">{char}</span>
                    </span>
                  ))}
                </span>

                <svg
                  viewBox="0 0 360 24"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                  className="block w-full overflow-visible"
                  style={{
                    height: `${Math.max(10, layoutMetrics.wordFontSize * 0.095)}px`,
                    marginTop: `${Math.max(4, layoutMetrics.wordFontSize * 0.03)}px`,
                  }}
                >
                  <path
                    d="M8 17 C 110 7, 250 4, 352 7 L 332 17 C 235 14.5, 112 17.5, 18 22 Z"
                    fill="#09090b"
                    stroke="#ffffff"
                    strokeWidth="7"
                    strokeLinejoin="round"
                    style={{ paintOrder: 'stroke fill' }}
                  />
                </svg>
              </h1>
            )}
          </div>
        </div>

        {/* 3. Mid Layer: Coastal headlands & palm silhouettes overlapping word feet */}
        <div
          ref={midLayerRef}
          className="pointer-events-none absolute inset-0 z-20 will-change-transform"
          style={{ transformOrigin: '50% 45%' }}
        >
          <img
            src={MID_IMG}
            alt=""
            aria-hidden="true"
            className="mid-coast-mask h-full w-full object-cover opacity-35"
          />
        </div>
      </div>

      {/* 4. Front Layer (replaces man on terrace): Coastal Glass Balcony + The 3 Interactive Bands */}
      <div
        ref={frontLayerRef}
        className="absolute inset-x-0 bottom-0 z-40 will-change-transform"
        style={{ transformOrigin: '50% 100%' }}
      >
        {/* Subtle Glass Railing Deck & Wet Stone Terrace Reflection inspired by Harborlux */}
        <div className="relative mx-auto max-w-[1320px] px-4 pb-5 pt-6 sm:px-8 sm:pb-7">
          {/* Top metal handrail & glass panel behind cards */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-4 top-2 bottom-0 rounded-t-xl border-t border-white/25 bg-gradient-to-b from-indigo-100/[0.08] via-slate-300/[0.04] to-zinc-950/90 backdrop-blur-[2px] sm:inset-x-8"
          />

          <div
            className="relative z-10 grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4"
            onMouseLeave={() => setHoveredBandId(null)}
          >
            {BANDS.map((band) => {
              const isHovered = hoveredBandId === band.id;
              const isDimmed = hoveredBandId !== null && !isHovered;

              return (
                <div
                  key={band.id}
                  onMouseEnter={() => setHoveredBandId(band.id)}
                  className={`group relative flex flex-col justify-between overflow-hidden rounded-xl border transition-all duration-300 ${
                    isHovered
                      ? `${band.accentBorder} bg-zinc-950/95 -translate-y-3 scale-[1.03] shadow-2xl shadow-black/80 ring-1 ring-white/20`
                      : isDimmed
                      ? 'border-white/10 bg-zinc-950/50 opacity-45 scale-[0.98]'
                      : 'border-white/15 bg-zinc-950/75 backdrop-blur-md hover:border-white/30'
                  }`}
                >
                  {/* Visual backdrop thumbnail (intensifies in sobretela on hover) */}
                  <div className="relative h-36 sm:h-44 w-full overflow-hidden border-b border-white/10 bg-zinc-900">
                    <img
                      src={band.stageImage}
                      alt={band.imageAlt}
                      referrerPolicy="no-referrer"
                      className={`h-full w-full object-cover ${
                        band.imagePosition ?? 'object-center'
                      } transition-transform duration-500 ${
                        isHovered ? 'scale-105 brightness-110' : 'brightness-90'
                      }`}
                    />
                  </div>

                  {/* Card body & action */}
                  <div className="flex flex-1 flex-col justify-between gap-3 p-3.5 sm:p-4">
                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-2 pb-1">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className={`font-mono-tabular text-xs font-semibold ${band.accentText}`}>
                            {band.index}
                          </span>
                          <h2 className="min-w-0">
                            <BandWordmark bandId={band.id} size="card" />
                          </h2>
                        </div>
                        <span className="text-[11px] font-medium text-zinc-400 whitespace-nowrap shrink-0">
                          {band.handle}
                        </span>
                      </div>
                      <p className={`text-xs font-semibold ${band.accentText}`}>{band.genreLine}</p>
                      <p className="text-xs text-zinc-300">{band.formationLabel}</p>
                      {isHovered && (
                        <p className="pt-1 text-xs leading-relaxed text-zinc-300 hidden sm:block">
                          {band.bestFor}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => onSelectAndGo(band.id)}
                        className={`flex-1 inline-flex items-center justify-center gap-1.5 rounded-md px-3 py-2 text-xs font-semibold transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 ${
                          isHovered
                            ? `${band.accentBg} ${band.accentBgHover}`
                            : 'bg-white/10 text-white hover:bg-white/20'
                        }`}
                      >
                        <Disc3 className="h-3.5 w-3.5" aria-hidden="true" />
                        Ir para {band.name}
                      </button>

                      <a
                        href={band.instagramUrl}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`Abrir Instagram de ${band.name}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-white/15 bg-zinc-900/80 text-zinc-300 hover:text-white hover:border-white/30 transition-colors shrink-0"
                      >
                        <Instagram className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* 5. Opening Layer (z-index 6): Aerial Litoral Norte drone view pulling back into parallax */}
      <div
        ref={openingBoxRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[45] overflow-hidden bg-[#09090f]"
      >
        <div ref={aerialZoomRef} className="h-full w-full will-change-transform">
          <img
            src={AERIAL_IMG}
            alt=""
            className="h-full w-full object-cover"
          />
        </div>
      </div>

      {/* Hidden quick link hint on bottom edge */}
      <a
        href="#vertentes"
        aria-label="Rolar para detalhes das vertentes"
        className="sr-only"
      >
        Ver detalhes das vertentes <ArrowUpRight className="h-3 w-3" />
      </a>
    </section>
  );
}
