"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { HeroPins } from "@/components/hero-pins";
import { HeroOpenCursor } from "@/components/hero-open-cursor";
import { HeroLocationPanel } from "@/components/hero-location-panel";
import { useTheme } from "@/components/theme-provider";
import { site } from "@/lib/site";
import {
  anchorFor,
  camTowardPoint,
  type HeroLocation,
} from "@/lib/hero-locations";
import {
  HERO,
  prefersReducedMotion,
  waitForPageReady,
} from "@/lib/hero-motion";
import {
  PLATE_NATIVE,
  PLATE_OBJECT_POSITION,
  computeCoverRect,
  type CoverRect,
} from "@/lib/plate-overlay";
import { cn } from "@/lib/cn";

gsap.registerPlugin(ScrollTrigger);

type HomeHeroProps = {
  demo?: boolean;
  className?: string;
  replayKey?: number;
};

/**
 * Shared plate frame — markers + day/night images share this box.
 * Near 1:1 viewport cover (no artificial 106% upscale that softens the plate).
 */
const PLATE_FRAME = "absolute inset-0 h-full w-full max-w-none";

/**
 * Crisp cover — balanced object-position so the cityscape reads in full
 * while Sagar + Whisky stay in frame (no stretch, no extra CSS scale).
 */
const PLATE_IMG =
  "hero-plate-img pointer-events-none absolute inset-0 h-full w-full object-cover object-[42%_70%]";

/** Local repo masters — Sagar + Whisky are baked into the plates. */
const PLATE_DAY = "/assets/hero/day-master.jpg";
const PLATE_NIGHT = "/assets/hero/night-master.jpg";

const PLATE_ASSETS = [PLATE_DAY, PLATE_NIGHT] as const;

/**
 * James-system hero: dual day/night Indian plates, fixed cinematic camera,
 * marker hover/click zoom + left panel. No cursor-following parallax.
 */
export function HomeHero({
  demo = false,
  className,
  replayKey = 0,
}: HomeHeroProps) {
  const { resolved } = useTheme();
  const isNight = resolved === "dark";
  const rootRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const camRef = useRef<HTMLDivElement>(null);
  const bgLayerRef = useRef<HTMLDivElement>(null);
  const typeRef = useRef<HTMLDivElement>(null);
  const cueRef = useRef<HTMLParagraphElement>(null);
  const scrollTriggerRef = useRef<ScrollTrigger | null>(null);
  const camTweenRef = useRef<gsap.core.Tween | null>(null);
  const scrollProgressRef = useRef(0);
  const focusedRef = useRef(false);
  const hoveredRef = useRef(false);
  const hoveredLocRef = useRef<HeroLocation | null>(null);

  const [focused, setFocused] = useState<HeroLocation | null>(null);
  const [hovered, setHovered] = useState<HeroLocation | null>(null);
  const [platesReady, setPlatesReady] = useState(false);
  const [coverRect, setCoverRect] = useState<CoverRect | null>(null);
  const plateFrameRef = useRef<HTMLDivElement>(null);

  const themeKey = isNight ? "night" : "day";

  const camForLocation = useCallback(
    (location: HeroLocation, mode: "hover" | "focus") => {
      const point = anchorFor(location, themeKey);
      const scale = mode === "focus" ? 1.26 : 1.16;
      return camTowardPoint(point.x, point.y, scale);
    },
    [themeKey],
  );

  /** Preload day+night plates so theme crossfade never waits on network. */
  useEffect(() => {
    let cancelled = false;
    void Promise.all(
      PLATE_ASSETS.map(
        (src) =>
          new Promise<void>((resolve) => {
            const img = new window.Image();
            img.decoding = "async";
            img.onload = () => resolve();
            img.onerror = () => resolve();
            img.src = src;
          }),
      ),
    ).then(() => {
      if (cancelled) return;
      setPlatesReady(true);
      document.documentElement.dataset.heroPlatesReady = "1";
    });
    return () => {
      cancelled = true;
    };
  }, []);

  /** Keep marker overlay locked to the object-cover crop of the native plate. */
  useEffect(() => {
    const frame = plateFrameRef.current;
    if (!frame) return;

    const update = () => {
      const { width, height } = frame.getBoundingClientRect();
      setCoverRect(
        computeCoverRect(
          width,
          height,
          PLATE_NATIVE.width,
          PLATE_NATIVE.height,
          PLATE_OBJECT_POSITION.x,
          PLATE_OBJECT_POSITION.y,
        ),
      );
    };

    update();
    const ro = new ResizeObserver(update);
    ro.observe(frame);
    window.addEventListener("orientationchange", update);
    return () => {
      ro.disconnect();
      window.removeEventListener("orientationchange", update);
    };
  }, []);

  const tweenCam = useCallback(
    (
      target: { scale: number; x: number; y: number },
      duration: number,
    ) => {
      const cam = camRef.current;
      if (!cam) return;
      camTweenRef.current?.kill();
      const reduced = prefersReducedMotion();
      if (reduced || duration <= 0) {
        gsap.set(cam, {
          scale: target.scale,
          xPercent: target.x,
          yPercent: target.y,
          force3D: true,
        });
        return;
      }
      camTweenRef.current = gsap.to(cam, {
        scale: target.scale,
        xPercent: target.x,
        yPercent: target.y,
        duration,
        ease: "power3.inOut",
        force3D: true,
      });
    },
    [],
  );

  const scrollCamTarget = useCallback((p: number) => {
    return {
      scale: 1 + (HERO.flyScale - 1) * p,
      x: HERO.flyX * p,
      y: HERO.flyY * p,
    };
  }, []);

  const applyCamFromScroll = useCallback(
    (p: number) => {
      const cam = camRef.current;
      const typeEl = typeRef.current;
      const cueEl = cueRef.current;
      const root = rootRef.current;
      if (!cam || !typeEl || focusedRef.current || hoveredRef.current) return;
      const pins = Array.from(
        root?.querySelectorAll<HTMLElement>("[data-hero-pin]") ?? [],
      );
      const t = scrollCamTarget(p);
      gsap.set(cam, {
        scale: t.scale,
        xPercent: t.x,
        yPercent: t.y,
        force3D: true,
      });
      gsap.set(typeEl, { opacity: Math.max(0, 1 - p * 1.45), y: -48 * p });
      // Opacity only — never set x/y/transform on pins (breaks plate anchors)
      gsap.set(pins, { opacity: Math.max(0, 1 - p * 1.6) });
      if (cueEl) gsap.set(cueEl, { opacity: Math.max(0, 1 - p * 2.2) });
      root?.classList.toggle("is-flying", p > 0.06 && p < 0.94);
    },
    [scrollCamTarget],
  );

  const restoreOverviewCam = useCallback(
    (duration = 0.75) => {
      const p = scrollProgressRef.current;
      tweenCam(scrollCamTarget(p), duration);
      const typeEl = typeRef.current;
      const cueEl = cueRef.current;
      const root = rootRef.current;
      const pins = Array.from(
        root?.querySelectorAll<HTMLElement>("[data-hero-pin]") ?? [],
      );
      const reduced = prefersReducedMotion();
      gsap.to(typeEl, {
        opacity: Math.max(0, 1 - p * 1.45),
        y: -48 * p,
        duration: reduced ? 0 : 0.35,
      });
      gsap.to(pins, { opacity: Math.max(0, 1 - p * 1.6), duration: reduced ? 0 : 0.35 });
      if (cueEl) {
        gsap.to(cueEl, {
          opacity: Math.max(0, 1 - p * 2.2),
          duration: reduced ? 0 : 0.35,
        });
      }
    },
    [scrollCamTarget, tweenCam],
  );

  const closeFocus = useCallback(() => {
    focusedRef.current = false;
    setFocused(null);
    document.documentElement.classList.remove("hero-modal-open");
    // If still hovering a pin, keep that hover zoom; else restore overview
    const still = hoveredLocRef.current;
    if (hoveredRef.current && still) {
      tweenCam(camForLocation(still, "hover"), 0.55);
    } else {
      restoreOverviewCam(0.85);
    }
  }, [camForLocation, restoreOverviewCam, tweenCam]);

  const openFocus = useCallback(
    (location: HeroLocation) => {
      const typeEl = typeRef.current;
      const cueEl = cueRef.current;
      if (!typeEl) return;

      focusedRef.current = true;
      setFocused(location);
      document.documentElement.classList.add("hero-modal-open");

      const reduced = prefersReducedMotion();
      gsap.to(typeEl, { opacity: 0, y: -24, duration: reduced ? 0 : 0.35 });
      if (cueEl) gsap.to(cueEl, { opacity: 0, duration: reduced ? 0 : 0.25 });

      tweenCam(camForLocation(location, "focus"), reduced ? 0 : 0.9);
    },
    [camForLocation, tweenCam],
  );

  const handleHover = useCallback(
    (location: HeroLocation | null) => {
      setHovered(location);
      hoveredRef.current = !!location;
      hoveredLocRef.current = location;

      // Click-locked modal owns the camera — hover must not reset it
      if (focusedRef.current) return;

      const reduced = prefersReducedMotion();
      const typeEl = typeRef.current;
      const cueEl = cueRef.current;

      if (!location) {
        restoreOverviewCam(reduced ? 0 : 0.7);
        return;
      }

      tweenCam(camForLocation(location, "hover"), reduced ? 0 : 0.65);
      if (typeEl) {
        gsap.to(typeEl, {
          opacity: 0.35,
          duration: reduced ? 0 : 0.3,
        });
      }
      if (cueEl) {
        gsap.to(cueEl, { opacity: 0.25, duration: reduced ? 0 : 0.25 });
      }
    },
    [camForLocation, restoreOverviewCam, tweenCam],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && focusedRef.current) closeFocus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [closeFocus]);

  useEffect(() => {
    const root = rootRef.current;
    const stage = stageRef.current;
    const cam = camRef.current;
    const typeEl = typeRef.current;
    const cueEl = cueRef.current;
    if (!root || !stage || !cam || !typeEl) return;

    const lines = Array.from(
      typeEl.querySelectorAll<HTMLElement>("[data-hero-line]"),
    );
    const accent = typeEl.querySelector<SVGPathElement>("[data-hero-accent]");
    const pins = Array.from(
      root.querySelectorAll<HTMLElement>("[data-hero-pin]"),
    );

    let cancelled = false;
    let enterTl: gsap.core.Timeline | null = null;
    const reduced = prefersReducedMotion();

    const setReady = () => {
      gsap.set(lines, { y: 0, opacity: 1 });
      if (accent) {
        const len = accent.getTotalLength?.() ?? 120;
        gsap.set(accent, { strokeDasharray: len, strokeDashoffset: 0 });
      }
      gsap.set(pins, { opacity: 1 });
      if (cueEl) gsap.set(cueEl, { opacity: 1, y: 0 });
      root.dataset.heroState = "ready";
    };

    const runEnter = () => {
      if (cancelled) return;
      if (reduced) {
        setReady();
        return;
      }

      root.dataset.heroState = "animating";
      gsap.set(lines, { y: 40, opacity: 0 });
      if (accent) {
        const len = accent.getTotalLength?.() ?? 120;
        gsap.set(accent, {
          strokeDasharray: len,
          strokeDashoffset: len,
          opacity: 1,
        });
      }
      gsap.set(pins, { opacity: 0 });
      if (cueEl) gsap.set(cueEl, { opacity: 0, y: 10 });

      enterTl = gsap.timeline({
        defaults: { ease: "power3.out" },
        onComplete: () => {
          if (!cancelled) root.dataset.heroState = "ready";
        },
      });

      enterTl.to(lines, {
        y: 0,
        opacity: 1,
        duration: HERO.lineReveal,
        stagger: HERO.lineStagger,
      });

      if (accent) {
        enterTl.to(
          accent,
          { strokeDashoffset: 0, duration: HERO.accentPaint, ease: "power2.out" },
          0.55,
        );
      }

      enterTl.to(
        pins,
        {
          opacity: 1,
          duration: HERO.pinReveal,
          stagger: HERO.pinStagger,
        },
        0.4,
      );

      if (cueEl) {
        enterTl.to(
          cueEl,
          { opacity: 1, y: 0, duration: HERO.metaReveal },
          0.95,
        );
      }
    };

    const setupFlyIn = () => {
      if (demo || reduced || cancelled) return;

      scrollTriggerRef.current = ScrollTrigger.create({
        trigger: root,
        start: "top top",
        end: "bottom bottom",
        scrub: 0.75,
        onUpdate: (self) => {
          scrollProgressRef.current = self.progress;
          if (!focusedRef.current && !hoveredRef.current) {
            applyCamFromScroll(self.progress);
          }
        },
      });
    };

    const start = async () => {
      try {
        if (!demo) await waitForPageReady();
        if (cancelled) return;
        runEnter();
        setupFlyIn();
      } catch (err) {
        console.error("[HomeHero]", err);
        if (!cancelled) setReady();
      }
    };

    void start();

    return () => {
      cancelled = true;
      enterTl?.kill();
      scrollTriggerRef.current?.kill();
      camTweenRef.current?.kill();
    };
  }, [demo, replayKey, applyCamFromScroll]);

  const cursorHot = !!hovered && !focused;

  return (
    <section
      ref={rootRef}
      id="top"
      data-home-hero
      data-hero-state="enter"
      data-hero-theme={isNight ? "night" : "day"}
      data-hero-focused={focused ? "1" : "0"}
      data-hero-plates-ready={platesReady ? "1" : "0"}
      aria-label="Introduction"
      className={cn(
        "hero-stage relative isolate",
        demo ? "h-full min-h-[480px] overflow-hidden" : "h-[240vh]",
        className,
      )}
    >
      <HeroOpenCursor active={cursorHot} />

      <div
        ref={stageRef}
        className={cn(
          "relative overflow-hidden bg-[#0b1220]",
          demo ? "h-full min-h-[480px]" : "sticky top-0 h-svh w-full",
        )}
      >
        <div
          ref={camRef}
          className="absolute inset-0 z-10 origin-[50%_58%] will-change-transform"
          data-hero-cam
        >
          {/* Plate frame: BG images + markers share one coordinate box (stationary) */}
          <div ref={bgLayerRef} className="absolute inset-0" data-hero-bg-layer>
            <div
              ref={plateFrameRef}
              className={PLATE_FRAME}
              data-hero-plate-frame
            >
              {/* Day stays fully opaque underneath — night fades on top (no layout/src swap). */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={PLATE_DAY}
                alt=""
                width={PLATE_NATIVE.width}
                height={PLATE_NATIVE.height}
                decoding="async"
                fetchPriority="high"
                className={cn(PLATE_IMG, "opacity-100")}
                draggable={false}
                data-hero-plate="day"
              />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={PLATE_NIGHT}
                alt=""
                width={PLATE_NATIVE.width}
                height={PLATE_NATIVE.height}
                decoding="async"
                fetchPriority="high"
                className={cn(
                  PLATE_IMG,
                  "hero-plate-fade z-[1]",
                  isNight ? "opacity-100" : "opacity-0",
                )}
                draggable={false}
                data-hero-plate="night"
              />

              {/* Markers share the rendered cover rect of the native plate */}
              <div
                className="pointer-events-none absolute z-40"
                data-hero-marker-overlay
                style={
                  coverRect
                    ? {
                        left: coverRect.left,
                        top: coverRect.top,
                        width: coverRect.width,
                        height: coverRect.height,
                      }
                    : { inset: 0 }
                }
              >
                <div className="pointer-events-auto absolute inset-0">
                  <HeroPins
                    theme={themeKey}
                    activeId={focused?.id ?? null}
                    hoveredId={hovered?.id ?? null}
                    onSelect={openFocus}
                    onHover={handleHover}
                  />
                </div>
              </div>
            </div>
          </div>

          <div
            aria-hidden
            className="hero-birds pointer-events-none absolute inset-0 z-20 opacity-70"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 z-20 bg-gradient-to-r from-black/45 via-black/12 to-transparent"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 z-20 bg-gradient-to-t from-black/40 via-transparent to-black/15"
          />
        </div>

        <div
          ref={typeRef}
          className={cn(
            "pointer-events-none relative z-30 flex h-full max-w-[44rem] flex-col justify-start px-5 pt-[max(5rem,11vh)] text-white tablet:px-10 tablet:pt-[max(5.5rem,12vh)]",
            demo && "pt-12",
          )}
        >
          <p
            data-hero-line
            className="mb-4 text-[15px] font-medium tracking-[-0.01em] text-white/92"
          >
            hey, I&apos;m {site.shortName}
          </p>
          <h1 className="font-display text-[clamp(2.75rem,6.6vw,3.75rem)] font-black leading-[1.04] tracking-[-0.045em] drop-shadow-[0_4px_28px_rgb(0_0_0_/0.45)]">
            <span data-hero-line className="block">
              Designing products
            </span>
            <span data-hero-line className="relative mt-0.5 inline-block">
              people{" "}
              <span
                className="hero-strike relative inline-block px-[0.14em]"
                data-hero-strike
              >
                trust
                <span
                  aria-hidden
                  className="hero-strike-sun pointer-events-none absolute inset-[0.08em_-0.04em_0.02em_-0.06em] -z-10"
                />
                <svg
                  className="pointer-events-none absolute -left-[6%] top-[36%] h-[40%] w-[112%] overflow-visible"
                  viewBox="0 0 220 30"
                  preserveAspectRatio="none"
                  aria-hidden
                >
                  <path
                    data-hero-accent
                    d="M4 18C40 8 80 22 118 12s70 8 98-4"
                    fill="none"
                    stroke="var(--hero-strike)"
                    strokeWidth="5"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
              .
            </span>
          </h1>
          <p
            data-hero-line
            className="mt-6 max-w-md text-[17px] font-medium leading-snug tracking-[-0.02em] text-white/85"
          >
            Lead product designer. Founder of Plux Studio.
          </p>
          <p className="sr-only">
            {site.name} — Lead product designer and founder of Plux Studio.
            Explore landmarks: Plux Studio, Jio, PayU, Infosys. Companion dog
            Whisky appears in the scene.
          </p>
        </div>

        <p
          ref={cueRef}
          className={cn(
            "absolute left-1/2 z-30 flex -translate-x-1/2 items-center gap-2 rounded-full border border-white/20 bg-black/35 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-white/88 backdrop-blur-md",
            demo ? "bottom-4" : "bottom-[5.75rem] tablet:bottom-[6.25rem]",
            focused && "opacity-0",
          )}
        >
          <span
            aria-hidden
            className="inline-flex h-3.5 w-2.5 items-start justify-center rounded-full border border-white/70 p-[2px]"
          >
            <span className="hero-scroll-dot h-1 w-1 rounded-full bg-white/90" />
          </span>
          scroll to fly in
        </p>

        <HeroLocationPanel
          location={focused}
          open={!!focused}
          onClose={closeFocus}
        />
      </div>
    </section>
  );
}
