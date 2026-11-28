"use client";

import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { cn } from "@/lib/cn";

/**
 * Paper journey vignette — visual language from the scrapbook reference,
 * content is Sagar's verified story only.
 * Employment path: MIT Pune → Infosys → PayU → Jio.
 * Plux Studio is NOT an employer stop here.
 */

type NoteId = "edu" | "xp" | "career";

type NoteModel = {
  id: NoteId;
  tone: "yellow" | "pink" | "blue";
  rotate: number;
  x: number;
  y: number;
};

const INITIAL_NOTES: NoteModel[] = [
  { id: "edu", tone: "yellow", rotate: -3.5, x: 18, y: 8 },
  { id: "xp", tone: "pink", rotate: 2.8, x: 42, y: 132 },
  { id: "career", tone: "blue", rotate: -2.2, x: 8, y: 268 },
];

const CAREER_LOGOS = [
  { name: "Infosys", src: "/assets/logos/infosys.svg" },
  { name: "PayU", src: "/assets/logos/payu.svg" },
  { name: "Jio", src: "/assets/logos/jio.svg" },
] as const;

function HandHighlight({
  children,
  tone,
}: {
  children: React.ReactNode;
  tone: "amber" | "coral" | "mint";
}) {
  return (
    <span className={cn("journey-hl", `journey-hl--${tone}`)}>
      <span className="journey-hl__mark" aria-hidden />
      <span className="relative z-[1]">{children}</span>
    </span>
  );
}

function TornEdge({ edge }: { edge: "top" | "bottom" }) {
  const flip = edge === "bottom";
  return (
    <svg
      className={cn(
        "pointer-events-none absolute left-0 z-[2] h-11 w-full text-[color:var(--journey-paper)] tablet:h-14",
        flip ? "bottom-0 translate-y-[99%]" : "top-0 -translate-y-[99%]",
      )}
      viewBox="0 0 1440 56"
      preserveAspectRatio="none"
      aria-hidden
    >
      <path
        fill="currentColor"
        d={
          flip
            ? "M0 0c42 16 96 40 170 38 86-2 128-36 214-34 80 2 118 30 198 32 92 2 140-30 226-28 74 2 110 26 184 24 68-2 98-22 152-20 56 2 80 16 128 16s74-10 122-14c34-3 52-4 70-8V0H0z"
            : "M0 56c42-16 96-40 170-38 86 2 128 36 214 34 80-2 118-30 198-32 92-2 140 30 226 28 74-2 110-26 184-24 68 2 98 22 152 20 56-2 80-16 128-16s74 10 122 14c34 3 52 4 70 8V56H0z"
        }
      />
    </svg>
  );
}

function NoteBody({ id }: { id: NoteId }) {
  if (id === "edu") {
    return (
      <>
        <p className="journey-note__kicker">Where it all began</p>
        <h3 className="journey-note__title">MIT Pune</h3>
        <p className="journey-note__body">
          A foundation for everything that followed.
        </p>
      </>
    );
  }
  if (id === "xp") {
    return (
      <>
        <p className="journey-note__kicker">Experience</p>
        <h3 className="journey-note__title">10+ years in product design</h3>
        <p className="journey-note__body">
          From early digital experiences to complex products used at scale.
        </p>
      </>
    );
  }
  return (
    <>
      <p className="journey-note__kicker">I&apos;ve been part of</p>
      <ul className="mt-3 flex flex-wrap items-center gap-3">
        {CAREER_LOGOS.map((logo) => (
          <li key={logo.name} className="flex items-center gap-1.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={logo.src}
              alt=""
              width={26}
              height={26}
              className="h-6 w-6 object-contain"
              draggable={false}
            />
            <span className="text-[14px] font-semibold tracking-tight text-[#1f2a37]">
              {logo.name}
            </span>
          </li>
        ))}
      </ul>
      <p className="journey-note__footer">Infosys · PayU · Jio</p>
    </>
  );
}

export function JourneySection({ className }: { className?: string }) {
  const rootRef = useRef<HTMLElement>(null);
  const boardRef = useRef<HTMLDivElement>(null);
  const [notes, setNotes] = useState(INITIAL_NOTES);
  const [dragging, setDragging] = useState<NoteId | null>(null);
  const [zStack, setZStack] = useState<NoteId[]>(["edu", "xp", "career"]);
  const dragRef = useRef<{
    id: NoteId;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
  } | null>(null);
  const reactId = useId();

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      root.dataset.inview = "1";
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          root.dataset.inview = "1";
          io.disconnect();
        }
      },
      { threshold: 0.18, rootMargin: "0px 0px -6% 0px" },
    );
    io.observe(root);
    return () => io.disconnect();
  }, []);

  const bringFront = useCallback((id: NoteId) => {
    setZStack((prev) => [...prev.filter((n) => n !== id), id]);
  }, []);

  const onPointerDown = useCallback(
    (id: NoteId, e: ReactPointerEvent<HTMLElement>) => {
      if (e.button !== 0) return;
      const note = notes.find((n) => n.id === id);
      if (!note) return;
      e.currentTarget.setPointerCapture(e.pointerId);
      dragRef.current = {
        id,
        startX: e.clientX,
        startY: e.clientY,
        origX: note.x,
        origY: note.y,
      };
      setDragging(id);
      bringFront(id);
    },
    [bringFront, notes],
  );

  const onPointerMove = useCallback((e: ReactPointerEvent<HTMLElement>) => {
    const drag = dragRef.current;
    const board = boardRef.current;
    if (!drag || !board) return;
    const rect = board.getBoundingClientRect();
    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;
    const noteW = 220;
    const noteH = 150;
    const nextX = Math.min(
      Math.max(0, drag.origX + dx),
      Math.max(0, rect.width - noteW),
    );
    const nextY = Math.min(
      Math.max(0, drag.origY + dy),
      Math.max(0, rect.height - noteH),
    );
    setNotes((prev) =>
      prev.map((n) => (n.id === drag.id ? { ...n, x: nextX, y: nextY } : n)),
    );
  }, []);

  const endDrag = useCallback((e: ReactPointerEvent<HTMLElement>) => {
    if (dragRef.current) {
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        /* already released */
      }
    }
    dragRef.current = null;
    setDragging(null);
  }, []);

  return (
    <section
      ref={rootRef}
      id="journey"
      data-section="journey"
      data-inview="0"
      className={cn("journey-section relative z-10", className)}
      aria-labelledby={`${reactId}-label`}
    >
      <TornEdge edge="top" />

      <div className="journey-paper relative overflow-hidden px-5 py-16 tablet:px-8 tablet:py-24">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.28] mix-blend-multiply"
          style={{
            backgroundImage:
              "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.5'/%3E%3C/svg%3E\")",
          }}
        />
        <span
          aria-hidden
          className="journey-dot absolute right-[12%] top-[9%] hidden h-2.5 w-2.5 rounded-full bg-[#1a2740] tablet:block"
        />

        <div className="relative mx-auto grid w-full max-w-[var(--container-max)] gap-12 tablet:grid-cols-[minmax(0,1.15fr)_minmax(17rem,0.9fr)] tablet:items-start tablet:gap-10 desktop:gap-16">
          <div className="journey-copy min-w-0">
            <p id={`${reactId}-label`} className="journey-label">
              The journey so far
            </p>
            <h2 className="journey-headline mt-5 text-balance">
              I started with a curiosity for{" "}
              <HandHighlight tone="amber">how things work</HandHighlight>.
              <br className="hidden tablet:block" /> Then I became curious about{" "}
              <HandHighlight tone="coral">how people use them</HandHighlight>.
              <br className="hidden tablet:block" /> Somewhere along the way, I
              found product design — and I&apos;ve been turning complex problems
              into{" "}
              <HandHighlight tone="mint">simpler experiences</HandHighlight>{" "}
              ever since.
            </h2>
          </div>

          <div className="relative">
            <p className="journey-drag-hint mb-3 tablet:absolute tablet:-left-2 tablet:top-2 tablet:mb-0 tablet:-translate-x-full">
              <span>these notes move :)</span>
              <svg
                className="journey-drag-hint__arrow"
                width="46"
                height="28"
                viewBox="0 0 46 28"
                aria-hidden
              >
                <path
                  d="M4 18c10-2 22-10 34-14"
                  fill="none"
                  stroke="#dc1618"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
                <path
                  d="M30 2l10 2-4 9"
                  fill="none"
                  stroke="#dc1618"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </p>

            <div
              ref={boardRef}
              className="journey-board relative mx-auto h-[28rem] w-full max-w-sm touch-none tablet:mx-0 tablet:max-w-none"
              aria-label="Draggable sticky notes"
            >
              {notes.map((note) => {
                const z = 10 + zStack.indexOf(note.id);
                const isDragging = dragging === note.id;
                return (
                  <article
                    key={note.id}
                    role="group"
                    aria-roledescription="draggable sticky note"
                    aria-grabbed={isDragging}
                    tabIndex={0}
                    data-note={note.id}
                    data-dragging={isDragging ? "1" : "0"}
                    className={cn(
                      "journey-note",
                      `journey-note--${note.tone}`,
                      isDragging && "journey-note--dragging",
                    )}
                    style={{
                      left: note.x,
                      top: note.y,
                      zIndex: z,
                      transform: `rotate(${note.rotate}deg)`,
                    }}
                    onPointerDown={(e) => onPointerDown(note.id, e)}
                    onPointerMove={onPointerMove}
                    onPointerUp={endDrag}
                    onPointerCancel={endDrag}
                  >
                    <NoteBody id={note.id} />
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <TornEdge edge="bottom" />
    </section>
  );
}
