"use client";

import { CompanyMarker } from "@/components/company-marker";
import { HERO_LOCATIONS, type HeroLocation } from "@/lib/hero-locations";
import { cn } from "@/lib/cn";

type HeroPinsProps = {
  className?: string;
  /** Locked selection (click / modal) */
  activeId?: string | null;
  /** Transient hover (does not open modal) */
  hoveredId?: string | null;
  onSelect?: (location: HeroLocation) => void;
  onHover?: (location: HeroLocation | null) => void;
};

/**
 * Markers live in the plate frame — left/top % are plate image coordinates.
 * Button is a 16×16 hit target whose center is the heartbeat anchor (x, y).
 * Chip stacks above; GSAP may animate opacity on the button, never x/y/transform.
 */
export function HeroPins({
  className,
  activeId = null,
  hoveredId = null,
  onSelect,
  onHover,
}: HeroPinsProps) {
  const emphasisId = activeId ?? hoveredId;

  return (
    <div className={cn("absolute inset-0", className)} data-hero-pins>
      {HERO_LOCATIONS.map((location) => {
        const locked = activeId === location.id;
        const hovered = hoveredId === location.id;
        const active = locked || hovered;
        const dimmed = !!emphasisId && emphasisId !== location.id;

        return (
          <button
            key={location.id}
            type="button"
            data-hero-pin
            data-hero-pin-id={location.id}
            data-depth={location.depth}
            style={{
              left: `${location.x}%`,
              top: `${location.y}%`,
              // Margin centers the 16px hit target on the plate point (no transform)
              marginLeft: "-8px",
              marginTop: "-8px",
            }}
            className={cn(
              "absolute h-4 w-4 appearance-none border-0 bg-transparent p-0 text-left touch-manipulation",
              activeId ? "cursor-pointer" : "cursor-none",
            )}
            aria-label={`Open ${location.label}`}
            aria-pressed={locked}
            onPointerEnter={() => onHover?.(location)}
            onPointerLeave={() => onHover?.(null)}
            onFocus={() => onHover?.(location)}
            onBlur={() => onHover?.(null)}
            onClick={() => onSelect?.(location)}
          >
            <span
              className="pointer-events-none absolute left-1/2 top-1/2 flex w-max flex-col items-center"
              style={{
                // Heartbeat is h-2.5 (10px); place its center on the hit-target center
                transform: "translate(-50%, calc(-100% + 5px))",
              }}
            >
              <span className="pointer-events-auto">
                <CompanyMarker
                  location={location}
                  active={active}
                  dimmed={dimmed}
                />
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
