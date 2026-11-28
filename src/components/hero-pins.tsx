"use client";

import { CompanyMarker } from "@/components/company-marker";
import { HERO_LOCATIONS, type HeroLocation } from "@/lib/hero-locations";
import { cn } from "@/lib/cn";

type HeroPinsProps = {
  className?: string;
  activeId?: string | null;
  onSelect?: (location: HeroLocation) => void;
  onHoverChange?: (hovering: boolean) => void;
};

/**
 * Company markers over the plate — chip + heartbeat, Open cursor hotspot.
 */
export function HeroPins({
  className,
  activeId = null,
  onSelect,
  onHoverChange,
}: HeroPinsProps) {
  return (
    <div className={cn("absolute inset-0 z-40", className)}>
      {HERO_LOCATIONS.filter((l) => l.kind !== "self" || true).map(
        (location) => {
          const style = {
            left: `${location.x}%`,
            top: `${location.y}%`,
          } as React.CSSProperties;
          const active = activeId === location.id;

          return (
            <button
              key={location.id}
              type="button"
              data-hero-pin
              data-hero-pin-id={location.id}
              data-depth={location.depth}
              style={style}
              className="absolute -translate-x-1/2 -translate-y-full cursor-none appearance-none border-0 bg-transparent p-0 text-left touch-manipulation"
              aria-label={`Open ${location.label}`}
              aria-pressed={active}
              onPointerEnter={() => onHoverChange?.(true)}
              onPointerLeave={() => onHoverChange?.(false)}
              onFocus={() => onHoverChange?.(true)}
              onBlur={() => onHoverChange?.(false)}
              onClick={() => onSelect?.(location)}
            >
              <CompanyMarker location={location} active={active} />
            </button>
          );
        },
      )}
    </div>
  );
}
