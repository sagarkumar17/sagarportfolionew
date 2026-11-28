/**
 * Hero landmark locations — verified from sagarkumar.work / LinkedIn / content.ts.
 * Coordinates are percent of the plate frame (same box as the day/night images).
 * Pin tip (heartbeat center) sits at (x, y).
 */

export type HeroMetric = {
  value: string;
  label: string;
};

export type HeroLocation = {
  id: string;
  label: string;
  /** Year or year range shown on marker — verified only */
  years: string;
  role: string;
  headline: string;
  summary: string;
  logoSrc: string;
  logoAlt: string;
  href?: string;
  /** Percent of plate frame — heartbeat anchor */
  x: number;
  y: number;
  depth: 1 | 2 | 3;
  accent?: boolean;
  /** Camera focus for click (stronger) */
  focus: { scale: number; x: number; y: number };
  /** Milder camera focus for hover */
  hoverFocus: { scale: number; x: number; y: number };
  metrics?: HeroMetric[];
  gallery?: string[];
  kind: "employment" | "studio" | "client" | "self";
  initial?: string;
};

/**
 * Compute cam x/y percent so a plate point stays optically stable while scaling.
 * Origin matches CSS transform-origin on the cam layer (50% 58%).
 */
export function camTowardPoint(
  x: number,
  y: number,
  scale: number,
  originX = 50,
  originY = 58,
): { scale: number; x: number; y: number } {
  // Translate so the building stays framed while the cam scales.
  const k = 1.2;
  return {
    scale,
    x: (originX - x) * (scale - 1) * k,
    y: (originY - y) * (scale - 1) * k * 0.9,
  };
}

export const HERO_LOCATIONS: HeroLocation[] = [
  {
    id: "plux",
    label: "Plux Studio",
    years: "2020 — Present",
    role: "Founder · Design Director",
    headline: "Boutique product design studio",
    summary:
      "Running Plux with a small team on product design, brand identity, and UX strategy — from zero-to-one products to design-system foundations for startups and mid-size companies.",
    logoSrc: "/assets/logos/plux.png",
    logoAlt: "Plux Studio",
    href: "https://pluxstudio.in/",
    // Palace / heritage mass on the left
    x: 18,
    y: 42,
    depth: 2,
    accent: true,
    focus: camTowardPoint(18, 38, 1.26),
    hoverFocus: camTowardPoint(18, 38, 1.16),
    kind: "studio",
    gallery: ["/assets/about/plux-home.png"],
  },
  {
    id: "jio",
    label: "Jio",
    years: "2023 — 2026",
    role: "Lead Product Designer",
    headline: "AI chat & advertising systems at national scale",
    summary:
      "Designed and scaled AI-powered conversational support across Jio/RIL platforms, plus a centralized advertising-component repository for multi-domain businesses.",
    logoSrc: "/assets/logos/jio.svg",
    logoAlt: "Jio",
    href: "/work/jio-ai-chat",
    // Center glass campus (new day/night masters)
    x: 48,
    y: 38,
    depth: 3,
    focus: camTowardPoint(48, 34, 1.28),
    hoverFocus: camTowardPoint(48, 34, 1.18),
    kind: "employment",
    metrics: [
      { value: "2.6 → 4.2", label: "CSAT" },
      { value: "55–60%", label: "Fewer support calls" },
      { value: "+80%", label: "Advertiser CX" },
    ],
    gallery: [
      "/assets/work/covers/jio-ai-chat.svg",
      "/assets/work/covers/jio-consent.svg",
    ],
  },
  {
    id: "payu",
    label: "PayU",
    years: "2021 — 2023",
    role: "Senior Product Designer",
    headline: "Payments platforms merchants actually keep using",
    summary:
      "Led UX for high-transaction merchant platforms — partner ecosystems, onboarding, and money-management flows for enterprise and SMB merchants.",
    logoSrc: "/assets/logos/payu.png",
    logoAlt: "PayU",
    href: "/work/payu-super-app",
    // Adjacent glass tower (right of Jio)
    x: 56,
    y: 40,
    depth: 2,
    focus: camTowardPoint(56, 36, 1.28),
    hoverFocus: camTowardPoint(56, 36, 1.18),
    kind: "employment",
    metrics: [{ value: "+25%", label: "Merchant retention" }],
    gallery: [
      "/assets/work/covers/payu-super-app.svg",
      "/assets/work/covers/payu-partners.svg",
    ],
  },
  {
    id: "infosys",
    label: "Infosys",
    years: "2019 — 2021",
    role: "Senior Lead Experience Designer",
    headline: "Client digital experiences with measurable lifts",
    summary:
      "Transformed client goals into digital experiences; led 150+ design pre-sales / RFPs and studio revenue management while lifting engagement and satisfaction.",
    logoSrc: "/assets/logos/infosys.svg",
    logoAlt: "Infosys",
    href: "/work",
    // Mid-right glass / campus mass (not Charminar tip)
    x: 64,
    y: 44,
    depth: 2,
    focus: camTowardPoint(64, 40, 1.26),
    hoverFocus: camTowardPoint(64, 40, 1.16),
    kind: "employment",
    metrics: [
      { value: "+30%", label: "Engagement" },
      { value: "+40%", label: "Client satisfaction" },
      { value: "150+", label: "Design RFPs led" },
    ],
  },
  {
    id: "me",
    label: "Me",
    years: "Hyderabad",
    role: "Lead product designer",
    headline: "hey, I'm Sagar — with Whisky",
    summary:
      "Independent product designer and founder of Plux Studio. Based in Hyderabad. Exploring select collaborations after Jio Platforms (Jan 2023 — Jul 2026).",
    logoSrc: "",
    logoAlt: "Sagar Kumar",
    href: "/about",
    // Sagar + Whisky on the ledge (baked into masters)
    x: 14,
    y: 78,
    depth: 1,
    focus: camTowardPoint(14, 74, 1.22),
    hoverFocus: camTowardPoint(14, 74, 1.12),
    kind: "self",
    initial: "SK",
  },
];

/** Back-compat alias used by older imports */
export type HeroPin = HeroLocation;
export const HERO_PINS = HERO_LOCATIONS;
