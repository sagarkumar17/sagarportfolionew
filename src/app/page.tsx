import { FeaturedWorkSection } from "@/components/featured-work-section";
import { HomeHero } from "@/components/home-hero";
import { JourneySection } from "@/components/journey-section";
import { Button } from "@/components/ui";
import { site } from "@/lib/site";

/**
 * Home — design-system driven hero + Journey + Work handoff.
 * About / Contact live as dedicated routes (dock).
 */
export default function HomePage() {
  return (
    <div data-page="home" data-scroll-mode="vertical">
      <HomeHero />
      <JourneySection />
      <FeaturedWorkSection />

      <section
        id="connect"
        className="relative z-10 border-t border-border-default bg-surface-primary px-5 py-20 tablet:px-8 tablet:py-28"
      >
        <div className="mx-auto flex w-full max-w-[var(--container-max)] flex-col gap-8 tablet:flex-row tablet:items-end tablet:justify-between">
          <div>
            <p className="type-label text-text-secondary">Next</p>
            <h2 className="type-display mt-3 max-w-xl text-text-primary">
              Let&apos;s build something clear
            </h2>
            <p className="type-body-lg mt-5 max-w-lg text-text-secondary">
              Open to product collaborations and studio partnerships through
              Plux.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button href="/contact" variant="dark">
              Get in touch
            </Button>
            <Button href={site.pluxUrl} variant="outline" external>
              Plux Studio
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
