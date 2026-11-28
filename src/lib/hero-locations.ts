/**
 * Hero landmark locations — verified from sagarkumar.work / LinkedIn / content.ts.
 *
 * Anchors are % of the NATIVE plate image (1024×576), NOT the viewport.
 * Day and night masters have different geometry (edge corr ≈ 0.17) → dual maps.
 * Pin tip (heartbeat center) sits at the chosen image point after cover mapping.
 */

export type HeroMetric = {
  value: string;
  label: string;
};

export type ImagePoint = { x: number; y: number };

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
  /** Image-space anchors (% of native plate) */
  day: ImagePoint;
  night: ImagePoint;
  depth: 1 | 2 | 3;
  accent?: boolean;
  /**
   * Optional horizontal chip nudge in px (image overlay space) so chips clear
   * intro copy without moving the heartbeat anchor.
   */
  chipOffsetX?: number;
  /** Camera focus for click (stronger) — uses day anchor as optical target */
  focus: { scale: number; x: number; y: number };
  /** Milder camera focus for hover */
  hoverFocus: { scale: number; x: number; y: number };
  metrics?: HeroMetric[];
  gallery?: string[];
  kind: "employment" | "studio" | "client" | "self" | "education";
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
  const k = 1.2;
  return {
    scale,
    x: (originX - x) * (scale - 1) * k,
    y: (originY - y) * (scale - 1) * k * 0.9,
  };
}

export function anchorFor(
  location: HeroLocation,
  theme: "day" | "night",
): ImagePoint {
  return theme === "night" ? location.night : location.day;
}

/**
 * Building map (image % of 1024×576 masters):
 *
 * Day — palace dome; left glass campus; mid campus tower; right glass HQ;
 *       lower-right complex; ledge beside Sagar.
 * Night — same roles, separately surveyed (geometry does not match day).
 */
export const HERO_LOCATIONS: HeroLocation[] = [
  {
    id: "mit",
    label: "MIT Pune",
    years: "Education",
    role: "Where it all began",
    headline: "A foundation for everything that followed",
    summary:
      "MIT Pune — the academic start of the journey into how things work, and how people use them.",
    logoSrc: "",
    logoAlt: "MIT Pune",
    // Palace lower terrace — keeps chip clear of the left headline
    day: { x: 20.0, y: 48.0 },
    night: { x: 18.0, y: 50.0 },
    depth: 2,
    focus: camTowardPoint(20, 46, 1.24),
    hoverFocus: camTowardPoint(20, 46, 1.14),
    kind: "education",
    initial: "MIT",
  },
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
    // Lower-right architectural complex — clear of left intro copy
    day: { x: 78.5, y: 63.5 },
    night: { x: 76.0, y: 68.0 },
    depth: 2,
    accent: true,
    focus: camTowardPoint(78.5, 60, 1.26),
    hoverFocus: camTowardPoint(78.5, 60, 1.16),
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
    // Day: bright mid campus glass facade · Night: lit tower in campus cluster
    day: { x: 54.5, y: 24.0 },
    night: { x: 42.0, y: 25.5 },
    depth: 3,
    focus: camTowardPoint(54.5, 24, 1.28),
    hoverFocus: camTowardPoint(54.5, 24, 1.18),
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
    // Day/Night: distinct right glass HQ roof (not lake / not trees)
    day: { x: 63.0, y: 26.5 },
    night: { x: 61.5, y: 29.0 },
    depth: 2,
    focus: camTowardPoint(63, 26.5, 1.28),
    hoverFocus: camTowardPoint(63, 26.5, 1.18),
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
    // Day: left glass campus facade — NOT lake/trees
    // Night: upper warm-lit campus block — NOT lake
    day: { x: 45.0, y: 27.0 },
    night: { x: 37.5, y: 28.0 },
    depth: 2,
    focus: camTowardPoint(45, 27, 1.26),
    hoverFocus: camTowardPoint(45, 27, 1.16),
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
    day: { x: 16.0, y: 74.0 },
    night: { x: 14.0, y: 72.0 },
    depth: 1,
    focus: camTowardPoint(16, 70, 1.22),
    hoverFocus: camTowardPoint(16, 70, 1.12),
    kind: "self",
    initial: "SK",
  },
];

/** Back-compat alias used by older imports */
export type HeroPin = HeroLocation;
export const HERO_PINS = HERO_LOCATIONS;
