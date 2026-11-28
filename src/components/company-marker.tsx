"use client";

import type { HeroLocation } from "@/lib/hero-locations";
import { cn } from "@/lib/cn";

type CompanyMarkerProps = {
  location: HeroLocation;
  active?: boolean;
  dimmed?: boolean;
  /** Nudge chip only — stem + heartbeat stay on the building anchor */
  chipOffsetX?: number;
  className?: string;
};

/**
 * Compact chip + stem + heartbeat.
 * Anchor = center of the red dot (bottom). Stem height is constant so the
 * chip never jumps on hover.
 */
export function CompanyMarker({
  location,
  active = false,
  dimmed = false,
  chipOffsetX = 0,
  className,
}: CompanyMarkerProps) {
  const isPlux = location.id === "plux";

  return (
    <span
      className={cn(
        "company-marker flex flex-col items-center",
        className,
      )}
      data-company-marker
      data-active={active ? "1" : "0"}
      data-dimmed={dimmed ? "1" : "0"}
    >
      <span
        className="flex flex-col items-center"
        style={
          chipOffsetX
            ? { transform: `translateX(${chipOffsetX}px)` }
            : undefined
        }
      >
      <span
        className={cn(
          "inline-flex items-center gap-1.5 rounded-full border bg-black/50 py-1 pl-1 pr-1.5 shadow-[0_10px_28px_rgb(0_0_0_/0.35)] backdrop-blur-md transition-[background-color,border-color,box-shadow,opacity] duration-300 ease-[cubic-bezier(.22,1,.36,1)]",
          isPlux ? "max-w-none" : "max-w-[13.5rem]",
          active
            ? "border-white/65 bg-black/75 opacity-100 shadow-[0_14px_36px_rgb(0_0_0_/0.48)]"
            : "border-white/22",
          dimmed ? "opacity-35" : "opacity-100",
        )}
      >
        <span className="relative inline-flex h-7 w-7 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white ring-1 ring-black/5">
          {location.logoSrc ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={location.logoSrc}
              alt=""
              className="h-[17px] w-[17px] object-contain"
              draggable={false}
            />
          ) : (
            <span className="text-[9px] font-bold text-[#13233A]">
              {location.initial ?? location.label.slice(0, 1)}
            </span>
          )}
        </span>
        <span
          className={cn(
            "text-[11px] font-semibold leading-none tracking-[-0.01em] text-white",
            isPlux ? "whitespace-nowrap" : "min-w-0 truncate",
          )}
        >
          {location.label}
        </span>
        <span className="shrink-0 rounded-full bg-white/12 px-1.5 py-0.5 text-[9px] font-medium leading-none text-white/82">
          {location.years}
        </span>
      </span>

      {/* Fixed stem — never changes height (prevents chip jump) */}
      <span
        className={cn(
          "mt-0.5 h-6 w-px bg-white/75 transition-opacity duration-300",
          dimmed ? "opacity-30" : "opacity-100",
        )}
        aria-hidden
      />
      </span>

      {/* Heartbeat: dot + rings share the same center (building anchor) */}
      <span
        className="company-marker-heartbeat relative block h-2.5 w-2.5 shrink-0"
        aria-hidden
      >
        <span className="absolute left-1/2 top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#e11d2e] shadow-[0_0_8px_rgb(225_29_46_/0.75)]" />
        <span className="company-marker-ring absolute left-1/2 top-1/2 h-2.5 w-2.5 rounded-full border border-[#e11d2e]/80" />
        <span className="company-marker-ring company-marker-ring--late absolute left-1/2 top-1/2 h-2.5 w-2.5 rounded-full border border-[#e11d2e]/55" />
      </span>
    </span>
  );
}
