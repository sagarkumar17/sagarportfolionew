import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { site } from "@/lib/site";
import { cn } from "@/lib/cn";

/**
 * Verified employment stops only (Infosys → PayU → Jio).
 * Plux Studio is presented separately — not an employment stop.
 * Education (e.g. MIT Pune) omitted until confirmed in content.
 */
const EMPLOYMENT = [
  {
    org: "Infosys",
    role: "Senior Lead Experience Designer",
    period: "Jul 2019 — Oct 2021",
    location: "Pune",
    body: "Client digital experiences with measurable engagement lifts; led 150+ design pre-sales / RFPs and studio revenue management.",
  },
  {
    org: "PayU",
    role: "Senior / Lead Product Designer",
    period: "Oct 2021 — Jan 2023",
    location: "Bengaluru",
    body: "Seamless transactional platforms for enterprise and SMB merchants — onboarding, partner ecosystems, and money-management flows.",
  },
  {
    org: "Jio Platforms",
    role: "Senior / Lead Product Designer",
    period: "Jan 2023 — Jul 2026",
    location: "Bengaluru",
    body: "Cross-functional product design across consumer platforms — conversational AI, consent, and operations tools used at national scale.",
  },
] as const;

export function JourneySection({ className }: { className?: string }) {
  return (
    <section
      id="journey"
      data-section="journey"
      className={cn(
        "relative z-10 border-t border-border-default bg-background px-5 py-20 tablet:px-8 tablet:py-28",
        className,
      )}
    >
      <div className="mx-auto w-full max-w-[var(--container-max)]">
        <p className="type-label text-text-secondary">Journey</p>
        <h2 className="type-display mt-3 max-w-3xl text-text-primary">
          How I got here
        </h2>
        <p className="type-body-lg mt-5 max-w-2xl text-text-secondary">
          Product design across platforms that millions use — then Plux as an
          independent studio.
        </p>

        <ol className="mt-14 space-y-0 border-l border-border-default pl-6 tablet:pl-8">
          {EMPLOYMENT.map((job, i) => (
            <li key={job.org} className="relative pb-12 last:pb-0">
              <span
                aria-hidden
                className="absolute -left-[1.65rem] top-1.5 h-3 w-3 rounded-full border-2 border-border-strong bg-background tablet:-left-[2.15rem]"
              />
              <p className="type-label text-accent">
                {job.period}
                <span className="text-text-secondary"> · {job.location}</span>
              </p>
              <h3 className="type-h3 mt-2 text-text-primary">{job.org}</h3>
              <p className="type-small mt-1 text-text-secondary">{job.role}</p>
              <p className="type-body mt-3 max-w-2xl text-text-secondary">
                {job.body}
              </p>
              {i === EMPLOYMENT.length - 1 ? null : null}
            </li>
          ))}
        </ol>

        {/* Plux — independent studio, not an employment stop */}
        <div className="mt-16 rounded-[var(--radius-lg)] border border-border-default bg-surface-primary p-6 tablet:p-8">
          <p className="type-label text-accent">Independent studio</p>
          <h3 className="type-h2 mt-2 text-text-primary">Plux Studio</h3>
          <p className="type-small mt-1 text-text-secondary">
            Founder · Design Director · 2020 — Present
          </p>
          <p className="type-body mt-4 max-w-2xl text-text-secondary">
            Boutique product design studio — editorial taste, systems that
            scale, and high-craft experiences for startups and mid-size
            companies. Runs alongside (not as) employment history.
          </p>
          <Link
            href={site.pluxUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 inline-flex items-center gap-2 type-small font-semibold text-text-primary transition-colors hover:text-accent"
          >
            pluxstudio.in
            <ArrowUpRight size={16} strokeWidth={1.75} />
          </Link>
        </div>
      </div>
    </section>
  );
}
