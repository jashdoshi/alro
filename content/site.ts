/**
 * Everything on the page a founder edits. The projects and people are real.
 * Project `services` and `summary` are read from the shipped sites; check them before launch.
 * Plan prices are `null` until the founders set them; the card then reads "On request".
 */

export type Project = {
  slug: string;
  name: string;
  kind: string;
  services: string[];
  summary: string;
  href: string | null;
  shots: string[];
  alt: string;
  /** card image prefix in /public/cards */
  key: string;
  /** shown beside the name: Concept, In progress */
  tag?: string;
  /** what happened since, as the client told us. Get their okay on the wording before launch. */
  result?: string;
  /** their exact words, never tidied up. `by` stays general until they say how they want to be named. */
  quote?: { text: string; by: string };
  /** one of the founders' own sites: hidden when NAMES is off */
  own?: boolean;
};

export const BASE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://alro.one";

/** One switch for the founders' names. false takes them off the home page and the footers, and removes both
 * founders' own projects from the site and the sitemap. */
export const NAMES = true;

export const site = {
  email: "hello@alro.one",
  booking: "https://cal.com/alro-studio",
  city: "Mumbai, India",

  projects: ([
    {
      slug: "peakform", key: "peak", name: "Peakform", tag: "Concept", kind: "Health coaching for founders",
      services: ["Rebrand", "Web design", "Development"],
      summary: "A rebrand and website for a coaching programme built around a founder's calendar. Dark, photographic, and led by the people in it.",
      href: null, shots: ["/deck/peak-0.jpg", "/deck/peak-1.jpg"], alt: "Peakform home page, a founder among plants beside the headline",
    },
    {
      slug: "araaha", key: "araaha", name: "Araaha", tag: "In progress", kind: "Lab-grown fine jewellery",
      services: ["Store design", "Development"],
      summary: "A store where gold and stone get the room a showcase would give them. Collections, product pages and custom orders.",
      href: null, shots: ["/deck/araaha-1.jpg", "/deck/araaha-0.jpg"], alt: "Araaha Jewels, a diamond pendant on a necklace",
    },
    {
      slug: "coachivaa", key: "coach", name: "Coachivaa", result: "Built in 10 days.",
      quote: { text: "I feel more confident about my product now.", by: "Founder, Coachivaa" }, /* review call, 21 Dec 2026 */
      kind: "Software for fitness coaches",
      services: ["Product site", "Interface design", "Development"],
      summary: "Every client on one dashboard, plans built in minutes. The site shows the product working instead of describing it.",
      href: null, shots: ["/deck/coach-0.jpg", "/deck/coach-1.jpg"], alt: "Coachivaa, the coach dashboard over a basketball court",
    },
    {
      slug: "jash", key: "jash", own: true, name: "Jash Doshi", kind: "Personal site",
      services: ["Design", "Development"],
      summary: "A personal site for an engineer who builds AI systems and lifts. Black, red and direct, written in his own voice.",
      href: "https://jashdoshi.in", shots: ["/deck/jash-0.jpg", "/deck/jash-1.jpg", "/deck/jash-2.jpg"], alt: "Jash Doshi home page, his name around a red portrait",
    },
    {
      slug: "dheer", key: "dheer", name: "Dheer Chheda", result: "He\u2019s been offered work since.", kind: "Interior design portfolio",
      services: ["Portfolio design", "Development"],
      summary: "Renders pinned up like a studio wall, above a name set large enough to remember.",
      href: null, shots: ["/deck/dheer-1.jpg", "/deck/dheer-0.jpg", "/deck/dheer-2.jpg"], alt: "Dheer Chheda portfolio, interior renders above his name",
    },
    {
      slug: "sumedh", key: "sumedh", own: true, name: "Sumedh Kudav", kind: "Painted portfolio",
      services: ["Art direction", "Design", "Development"],
      summary: "A portfolio set on a painted Marine Drive, where people walk the promenade while you read.",
      href: "https://sumedhs-portfolio.vercel.app/", shots: ["/deck/sumedh-dark.jpg", "/deck/sumedh-1.jpg", "/deck/sumedh-2.jpg"], alt: "Sumedh Kudav portfolio, a painted Marine Drive at night",
    },
  ] satisfies Project[] as Project[]).filter((p) => NAMES || !p.own),

  plans: [
    {
      tag: "Launch page", head: "Say it once", price: null as number | null,
      line: "One page that says what you do and gets people to act on it.",
      items: ["One page, designed from scratch", "Responsive on every screen", "Contact or booking built in", "Built to change as you learn"],
      cta: "Start a launch page",
    },
    {
      tag: "Website", head: "Carry the business", price: null as number | null,
      line: "Design and build, from structure to launch.",
      items: ["Strategy and structure", "Design and development", "Motion where it helps", "Fast, responsive, yours to edit"],
      cta: "Start a website",
    },
    {
      tag: "Store", head: "Sell like the brand", price: null as number | null,
      line: "Product pages, collections and checkout that feel like the brand.",
      items: ["Collections and product pages", "Checkout that matches the brand", "Custom orders where needed", "Handed over ready to run"],
      cta: "Start a store",
    },
  ],

  founders: [
    { name: "Sumedh Kudav", href: "https://sumedhs-portfolio.vercel.app/" },
    { name: "Jash Doshi", href: "https://jashdoshi.in" },
  ],
};

export const project = (slug: string) => site.projects.find((p) => p.slug === slug);

/** Every card the stage deals, cut from the projects' own screens: Coachivaa, Sumedh's portfolio at
 * night, Araaha and Dheer. */
const CUTS: Record<string, string[]> = {
  coach: ["coach-0-0", "coach-0-340", "coach-0-680", "coach-1-0", "coach-1-340", "coach-1-680"],
  sumedh: ["sumedhd-0-0", "sumedhd-1-1360", "sumedhd-2-1360", "sumedhd-0-1360", "sumedhd-5-680", "sumedhd-1-0", "sumedhd-2-0", "sumedhd-3-1360", "sumedhd-5-0"],
  araaha: ["araaha-0-0", "araaha-0-340", "araaha-0-680", "araaha-1-0", "araaha-1-340", "araaha-1-680"],
  dheer: ["dheer-0-340", "dheer-1-680", "dheer-2-340", "dheer-0-0", "dheer-1-0", "dheer-2-680", "dheer-0-680", "dheer-1-340", "dheer-2-0"],
};

/** The projects shown on the home page, in this order. */
export const featured = ["coachivaa", "sumedh", "araaha", "dheer"];

/** Interleaved so neighbouring cards come from different projects. */
export const cards: string[] = (() => {
  const lists = Object.values(CUTS);
  const out: string[] = [];
  for (let i = 0; out.length < lists.flat().length; i++) for (const l of lists) if (l[i]) out.push(l[i]);
  return out.map((c) => `/cards/${c}.jpg`);
})();

/** Whose screen each card is: the project slug, in the same order as `cards`. */
export const cardOwner: string[] = cards.map((c) => {
  const key = Object.keys(CUTS).find((k) => CUTS[k].some((x) => c === `/cards/${x}.jpg`));
  return site.projects.find((p) => p.key === key)?.slug ?? "";
});

/** For each row of the work list, the cards that belong to it. The last row is everyone. */
export const listCards: number[][] = [
  ...site.projects.map((p) => (CUTS[p.key] ?? []).map((c) => cards.indexOf(`/cards/${c}.jpg`))),
  cards.map((_, i) => i),
];
