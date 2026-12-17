"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { CrosshairIcon, FieldNotesWordmark, HistoryHandIcon } from "./Icons";
import { Minimap } from "./Minimap";

const FRAME_STEP = 1240;
const LAST_FRAME_X = 8680; // 7 * 1240
const LINE_COUNT = 20;
const TRACKER_MAX_X = 160;
const CONTACT_EMAIL = "[YOUR_EMAIL_HERE]";

interface ViewportMetrics {
  baseScale: number;
  zoomedScale: number;
  maxTravel: number;
  isMobile: boolean;
}

function getViewportMetrics(): ViewportMetrics {
  if (typeof window === "undefined") {
    return { baseScale: 0.882353, zoomedScale: 0.6, maxTravel: 5208, isMobile: false };
  }
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const horizontalMargin = vw < 360 ? 20 : 30;
  const verticalMargin = vh < 520 ? 110 : 160;
  const fitScale = Math.max(
    0.22,
    Math.min(0.882353, (vw - horizontalMargin) / 1200, (vh - verticalMargin) / 720)
  );
  if (vw < 768) {
    return {
      baseScale: fitScale,
      zoomedScale: fitScale,
      maxTravel: Math.round(LAST_FRAME_X * fitScale),
      isMobile: true,
    };
  }
  const zoomedScale = Math.min(fitScale, 0.6);
  return {
    baseScale: fitScale,
    zoomedScale,
    maxTravel: Math.round(LAST_FRAME_X * zoomedScale),
    isMobile: false,
  };
}

function subscribeResize(cb: () => void) {
  window.addEventListener("resize", cb);
  return () => window.removeEventListener("resize", cb);
}

let cachedWidth = -1;
let cachedHeight = -1;
let cachedSnapshot: ViewportMetrics = {
  baseScale: 0.882353,
  zoomedScale: 0.6,
  maxTravel: 5208,
  isMobile: false,
};

function getSnapshot(): ViewportMetrics {
  if (typeof window === "undefined") return cachedSnapshot;
  if (window.innerWidth !== cachedWidth || window.innerHeight !== cachedHeight) {
    cachedWidth = window.innerWidth;
    cachedHeight = window.innerHeight;
    cachedSnapshot = getViewportMetrics();
  }
  return cachedSnapshot;
}

const serverSnapshot: ViewportMetrics = {
  baseScale: 0.882353,
  zoomedScale: 0.6,
  maxTravel: 5208,
  isMobile: false,
};

export function PortfolioGallery() {
  const { baseScale, zoomedScale, maxTravel, isMobile } = useSyncExternalStore(
    subscribeResize,
    getSnapshot,
    () => serverSnapshot
  );

  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  const framesRef = useRef<HTMLDivElement | null>(null);
  const labelRefs = useRef<(HTMLDivElement | null)[]>([]);
  const parallaxRefs = useRef<(HTMLDivElement | null)[]>([]);
  const trackerRef = useRef<HTMLDivElement | null>(null);
  const minimapLinesRef = useRef<(HTMLDivElement | null)[]>([]);

  const applyScrollVisuals = useCallback(
    (scrollY: number, reducedMotion: boolean) => {
      const progress = maxTravel > 0 ? Math.max(0, Math.min(1, scrollY / maxTravel)) : 0;

      // Zoom eases out smoothly over the first 12% of scroll travel on desktop
      const zoomProgress = reducedMotion || isMobile ? 0 : Math.min(1, progress / 0.12);
      const currentScale = baseScale + (zoomedScale - baseScale) * zoomProgress;
      const translateX = -progress * maxTravel;

      if (framesRef.current) {
        framesRef.current.style.transform =
          translateX === 0
            ? `scale(${currentScale.toFixed(6)})`
            : `translateX(${translateX.toFixed(2)}px) scale(${currentScale.toFixed(6)})`;
      }

      const labelTop = `${(-28 / currentScale).toFixed(4)}px`;
      const labelTransform = `scale(${(1 / currentScale).toFixed(5)})`;
      for (const el of labelRefs.current) {
        if (!el) continue;
        el.style.top = labelTop;
        el.style.transform = labelTransform;
      }

      // Subtle internal horizontal parallax on giant display cards (Cards 2, 3, 5)
      if (!reducedMotion) {
        const offsets = [
          Math.max(-527, -progress * 600),
          Math.max(-330, -progress * 420),
          Math.max(-1373, -progress * 1500),
        ];
        parallaxRefs.current.forEach((el, idx) => {
          if (!el) return;
          const x = progress === 0 ? 0 : offsets[idx] ?? 0;
          el.style.transform = x === 0 ? "none" : `translateX(${x.toFixed(1)}px)`;
        });
      }

      // Minimap tracker & line occlusion
      const trackerX = progress * TRACKER_MAX_X;
      if (trackerRef.current) {
        trackerRef.current.style.transform = `translateX(${trackerX.toFixed(2)}px)`;
      }
      for (let i = 0; i < LINE_COUNT; i++) {
        const line = minimapLinesRef.current[i];
        if (!line) continue;
        const lineX = i * 10;
        const covered = lineX >= trackerX - 1 && lineX <= trackerX + 30;
        line.style.opacity = covered ? "0" : "1";
      }
    },
    [baseScale, zoomedScale, maxTravel, isMobile]
  );

  useEffect(() => {
    const reducedQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let rafId = 0;

    const update = () => {
      rafId = 0;
      applyScrollVisuals(window.scrollY, reducedQuery.matches);
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(update);
      }
    };

    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY) && Math.abs(e.deltaX) > 0) {
        window.scrollBy({ top: e.deltaX, behavior: "instant" });
      }
    };

    let touchStartX = 0;
    let touchStartY = 0;
    let touchLastX = 0;
    let touchAxis: "x" | "y" | null = null;

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length !== 1) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest(".minimap")) {
        touchAxis = null;
        return;
      }
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
      touchLastX = touchStartX;
      touchAxis = null;
    };

    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length !== 1) return;
      const x = e.touches[0].clientX;
      const y = e.touches[0].clientY;
      if (touchAxis === null) {
        const dxTotal = Math.abs(x - touchStartX);
        const dyTotal = Math.abs(y - touchStartY);
        if (dxTotal < 6 && dyTotal < 6) return;
        touchAxis = dxTotal > dyTotal ? "x" : "y";
      }
      if (touchAxis === "x") {
        e.preventDefault();
        const deltaX = touchLastX - x;
        touchLastX = x;
        window.scrollBy({ top: deltaX * 1.35, behavior: "instant" });
      }
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: false });
    reducedQuery.addEventListener("change", update);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      reducedQuery.removeEventListener("change", update);
    };
  }, [applyScrollVisuals]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  const handleScrub = useCallback(
    (progress: number) => {
      window.scrollTo({ top: progress * maxTravel, behavior: "instant" });
    },
    [maxTravel]
  );

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard?.writeText(CONTACT_EMAIL);
    } catch {
      // Clipboard may be unavailable in restricted contexts; feedback still triggers cleanly.
    }
    setCopied(true);
    if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => setCopied(false), 1800);
  };

  const labelTop = `${(-28 / baseScale).toFixed(4)}px`;
  const labelScale = `scale(${(1 / baseScale).toFixed(5)})`;

  return (
    <>
      <main className="gallery-root">
        <div
          aria-hidden="true"
          className="gallery-ghost"
          style={{ height: `calc(${maxTravel}px + 100vh)` }}
        />

        <div className="gallery-center">
          <div
            ref={framesRef}
            className="gallery-frames"
            style={{ transform: `scale(${baseScale.toFixed(6)})` }}
          >
            {/* Card 1: Intro */}
            <div className="gallery-frame" style={{ left: 0 }}>
              <div className="frame-surface frame-surface-main">
                <div className="hero-circle" />
                <h1 className="hero-heading">
                  <span className="clip-line">
                    <span>Mahimur Rahman Khan</span>
                  </span>
                  <span className="clip-line clip-line-offset">
                    <span>is a Bangladeshi</span>
                  </span>
                  <span className="clip-line">
                    <span>AI engineer</span>
                  </span>
                  <span className="clip-line clip-line-offset">
                    <span>studying</span>
                  </span>
                  <span className="clip-line">
                    <span>Mathematics and</span>
                  </span>
                  <span className="clip-line clip-line-offset">
                    <span>Stanford CS329Z</span>
                  </span>
                </h1>
              </div>
            </div>

            {/* Card 2: Stanford CS329Z */}
            <Link
              aria-label="Stanford CS329Z"
              className="gallery-frame gallery-frame-fade"
              style={{ left: `${FRAME_STEP * 1}px` }}
              href="/projects"
            >
              <div
                ref={(el) => {
                  labelRefs.current[0] = el;
                }}
                className="frame-label"
                style={{ top: labelTop, transform: labelScale }}
              >
                Stanford CS329Z
              </div>
              <div className="frame-surface">
                <div
                  ref={(el) => {
                    parallaxRefs.current[0] = el;
                  }}
                  className="frame-display-wrap"
                >
                  <h3 className="frame-display-heading" aria-hidden="true">
                    329Z
                  </h3>
                  <div className="orange-circle" />
                </div>
              </div>
            </Link>

            {/* Card 3: Study */}
            <Link
              aria-label="Study"
              className="gallery-frame gallery-frame-fade"
              style={{ left: `${FRAME_STEP * 2}px` }}
              href="/craft"
            >
              <div
                ref={(el) => {
                  labelRefs.current[1] = el;
                }}
                className="frame-label"
                style={{ top: labelTop, transform: labelScale }}
              >
                Study
              </div>
              <div className="frame-surface">
                <div
                  ref={(el) => {
                    parallaxRefs.current[1] = el;
                  }}
                  className="frame-display-wrap"
                >
                  <h3 className="frame-display-heading" aria-hidden="true">
                    Study
                  </h3>
                </div>
              </div>
            </Link>

            {/* Card 4: AI Engineering from Scratch */}
            <Link
              aria-label="AI Engineering from Scratch"
              className="gallery-frame gallery-frame-fade"
              style={{ left: `${FRAME_STEP * 3}px` }}
              href="/notes"
            >
              <div
                ref={(el) => {
                  labelRefs.current[2] = el;
                }}
                className="frame-label"
                style={{ top: labelTop, transform: labelScale }}
              >
                AI Engineering from Scratch
              </div>
              <div className="frame-surface">
                <div className="frame-svg-center">
                  <HistoryHandIcon />
                </div>
              </div>
            </Link>

            {/* Card 5: Focus */}
            <Link
              aria-label="Focus"
              className="gallery-frame gallery-frame-fade"
              style={{ left: `${FRAME_STEP * 4}px` }}
              href="/projects"
            >
              <div
                ref={(el) => {
                  labelRefs.current[3] = el;
                }}
                className="frame-label"
                style={{ top: labelTop, transform: labelScale }}
              >
                Focus
              </div>
              <div className="frame-surface">
                <div
                  ref={(el) => {
                    parallaxRefs.current[2] = el;
                  }}
                  className="frame-display-wrap"
                >
                  <h3 className="frame-display-heading" aria-hidden="true">
                    Focus
                  </h3>
                </div>
              </div>
            </Link>

            {/* Card 6: Field Notes */}
            <Link
              aria-label="Field Notes"
              className="gallery-frame gallery-frame-fade"
              style={{ left: `${FRAME_STEP * 5}px` }}
              href="/notes"
            >
              <div
                ref={(el) => {
                  labelRefs.current[4] = el;
                }}
                className="frame-label"
                style={{ top: labelTop, transform: labelScale }}
              >
                Field Notes
              </div>
              <div className="frame-surface">
                <div className="frame-svg-center">
                  <FieldNotesWordmark />
                </div>
              </div>
            </Link>

            {/* Card 7: Contact */}
            <div
              className="gallery-frame gallery-frame-fade"
              style={{ left: `${FRAME_STEP * 6}px` }}
            >
              <div className="frame-surface">
                <div className="contact-grid">
                  <a
                    href="https://x.com/MAHIMURRAHMAN01"
                    data-position="top-left"
                    className="contact-link"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    X
                  </a>
                  <Link
                    href="/notes"
                    data-position="top-right"
                    className="contact-link"
                  >
                    2026
                  </Link>
                  <Link
                    href="/projects"
                    data-position="bottom-left"
                    className="contact-link"
                  >
                    Focus
                  </Link>
                  <a
                    href="https://github.com/mahimurrahman"
                    data-position="bottom-right"
                    className="contact-link"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    GitHub
                  </a>
                  <button
                    type="button"
                    aria-label="Copy email"
                    className="contact-email-btn"
                    onClick={handleCopyEmail}
                  >
                    <div className="contact-email-clip" aria-hidden="true">
                      <p
                        style={{
                          transform: copied
                            ? "translateY(-90px)"
                            : "translateY(0px)",
                        }}
                      >
                        Email
                      </p>
                      <p
                        style={{
                          transform: copied
                            ? "translateY(0px)"
                            : "translateY(90px)",
                        }}
                      >
                        Copied
                      </p>
                    </div>
                  </button>
                  <div role="region" aria-live="polite" className="sr-only-live">
                    {copied ? "Email copied to clipboard" : ""}
                  </div>
                </div>
              </div>
            </div>

            {/* Card 8: Yellow Manifesto */}
            <div
              className="gallery-frame gallery-frame-fade"
              style={{ left: `${FRAME_STEP * 7}px` }}
            >
              <div className="frame-surface frame-surface-yellow">
                <div className="manifesto-wrap">
                  <p className="manifesto-copy">
                    Learn deeply.
                    <br />
                    Think in systems.
                    <br />
                    Build with agents.
                    <br />
                    Keep it simple.
                    <br />
                    Measure what works.
                    <br />
                    Stay curious.
                    <br />
                    Ship deliberately.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <CrosshairIcon />
      </main>

      <Minimap
        onScrub={handleScrub}
        trackerRef={trackerRef}
        linesRef={minimapLinesRef}
      />
    </>
  );
}
