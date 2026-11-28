import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { ProjectCard } from "@/components/ui";
import { getAllCaseStudies } from "@/lib/case-studies";
import { cn } from "@/lib/cn";

/** Priority showcase — verified case studies only (no fabricated metrics). */
const FEATURED_SLUGS = [
  "jio-ai-chat",
  "payu-partners",
  "jio-consent",
  "mbuk-rotf",
  "payu-super-app",
] as const;

export function FeaturedWorkSection({ className }: { className?: string }) {
  const all = getAllCaseStudies();
  const featured = FEATURED_SLUGS.map((slug) =>
    all.find((s) => s.slug === slug),
  ).filter(Boolean);

  return (
    <section
      id="work"
      data-section="work"
      className={cn(
        "relative z-10 border-t border-border-default bg-background px-5 py-20 tablet:px-8 tablet:py-28",
        className,
      )}
    >
      <div className="mx-auto w-full max-w-[var(--container-max)]">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="type-label text-text-secondary">Selected work</p>
            <h2 className="type-display mt-3 max-w-2xl text-text-primary">
              Things I shipped
            </h2>
            <p className="type-body-lg mt-5 max-w-xl text-text-secondary">
              Editorial case studies from consumer platforms and partner
              systems — pinned on the hero map, detailed here.
            </p>
          </div>
          <Link
            href="/work"
            className="inline-flex items-center gap-2 type-small font-semibold text-text-primary transition-colors hover:text-accent"
          >
            See all work
            <ArrowUpRight size={16} strokeWidth={1.75} />
          </Link>
        </div>

        <div className="mt-14 grid gap-8 md:grid-cols-2">
          {featured.map((study, i) =>
            study ? (
              <ProjectCard
                key={study.slug}
                study={study}
                index={i + 1}
                size={i === 0 ? "wide" : "large"}
                className={i === 0 ? "md:col-span-2" : undefined}
              />
            ) : null,
          )}
        </div>
      </div>
    </section>
  );
}
