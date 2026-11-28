"use client";

import { useState } from "react";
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
 * Company markers over the plate — chip + heartbeat + soft building highlight.
 */
export function HeroPins({
  className,
  activeId = null,
  onSelect,
  onHoverChange,
}: HeroPinsProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  return (
    <div className={cn("absolute inset-0 z-40", className)}>
      {HERO_LOCATIONS.map((location) => {
        const active = activeId === location.id;
        const hovered = hoveredId === location.id;
        const showHighlight =
          !!location.highlight && (active || hovered) && location.kind !== "self";

        return (
          <div key={location.id} className="contents">
            {location.highlight ? (
              <span
                aria-hidden
                data-hero-building-highlight={location.id}
                className={cn(
                  "pointer-events-none absolute rounded-[1.1rem] border-2 transition-[opacity,box-shadow,border-color] duration-300 ease-out",
                  showHighlight
                    ? "border-[#ff8a3d]/90 opacity-100 shadow-[0_0_0_1px_rgb(255_120_40_/0.35),0_0_28px_rgb(255_90_40_/0.45)]"
                    : "border-transparent opacity-0",
                )}
                style={{
                  left: `${location.highlight.x}%`,
                  top: `${location.highlight.y}%`,
                  width: `${location.highlight.w}%`,
                  height: `${location.highlight.h}%`,
                }}
              />
            ) : null}

            <button
              type="button"
              data-hero-pin
              data-hero-pin-id={location.id}
              data-depth={location.depth}
              style={{
                left: `${location.x}%`,
                top: `${location.y}%`,
              }}
              className="absolute -translate-x-1/2 -translate-y-full cursor-none appearance-none border-0 bg-transparent p-0 text-left touch-manipulation"
              aria-label={`Open ${location.label}`}
              aria-pressed={active}
              onPointerEnter={() => {
                setHoveredId(location.id);
                onHoverChange?.(true);
              }}
              onPointerLeave={() => {
                setHoveredId((id) => (id === location.id ? null : id));
                onHoverChange?.(false);
              }}
              onFocus={() => {
                setHoveredId(location.id);
                onHoverChange?.(true);
              }}
              onBlur={() => {
                setHoveredId((id) => (id === location.id ? null : id));
                onHoverChange?.(false);
              }}
              onClick={() => onSelect?.(location)}
            >
              <CompanyMarker location={location} active={active || hovered} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
