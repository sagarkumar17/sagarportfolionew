"use client";

import type { HeroLocation } from "@/lib/hero-locations";
import { cn } from "@/lib/cn";

type CompanyMarkerProps = {
  location: HeroLocation;
  active?: boolean;
  className?: string;
};

/**
 * Compact James-system company chip: logo · name · year + heartbeat pin.
 */
export function CompanyMarker({
  location,
  active = false,
  className,
}: CompanyMarkerProps) {
  return (
    <span
      className={cn(
        "company-marker group/pin flex flex-col items-center",
        className,
      )}
      data-company-marker
      data-active={active ? "1" : "0"}
    >
      <span
        className={cn(
          "inline-flex max-w-[11.5rem] items-center gap-1.5 rounded-full border bg-black/50 py-1 pl-1 pr-1.5 shadow-[0_10px_28px_rgb(0_0_0_/0.35)] backdrop-blur-md transition-[background-color,border-color,transform,box-shadow] duration-300 ease-[cubic-bezier(.22,1,.36,1)]",
          active
            ? "border-white/55 bg-black/70 -translate-y-0.5 shadow-[0_14px_36px_rgb(0_0_0_/0.45)]"
            : "border-white/22 group-hover/pin:border-white/40 group-hover/pin:bg-black/60 group-hover/pin:-translate-y-0.5",
        )}
      >
        <span className="relative inline-flex h-6 w-6 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white">
          {location.logoSrc ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={location.logoSrc}
              alt=""
              className="h-[15px] w-[15px] object-contain"
              draggable={false}
            />
          ) : (
            <span className="text-[9px] font-bold text-[#13233A]">
              {location.initial ?? location.label.slice(0, 1)}
            </span>
          )}
        </span>
        <span className="min-w-0 truncate text-[11px] font-semibold leading-none tracking-[-0.01em] text-white">
          {location.label}
        </span>
        <span className="shrink-0 rounded-full bg-white/12 px-1.5 py-0.5 text-[9px] font-medium leading-none text-white/80">
          {location.years}
        </span>
      </span>

      <span
        className={cn(
          "w-px bg-white/50 transition-[height] duration-300",
          active ? "h-7" : "h-4 group-hover/pin:h-7",
        )}
        aria-hidden
      />

      <span className="company-marker-heartbeat relative h-2.5 w-2.5" aria-hidden>
        <span className="absolute inset-0 rounded-full bg-[#e11d2e] shadow-[0_0_8px_rgb(225_29_46_/0.75)]" />
        <span className="company-marker-ring absolute left-1/2 top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#e11d2e]/80" />
        <span className="company-marker-ring company-marker-ring--late absolute left-1/2 top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#e11d2e]/55" />
      </span>
    </span>
  );
}
