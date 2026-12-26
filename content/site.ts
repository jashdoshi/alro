/**
 * Everything on the page a founder edits. The projects and people are real.
 * The long story of each project is in content/stories.ts.
 * Plan prices are `null` until the founders set them; the card then reads "On request".
 */

export type Project = {
  slug: string;
  name: string;
  kind: string;
  services: string[];
  /** one line that makes you want to go in, for the home page */
  hook: string;
  summary: string;
  href: string | null;
  shots: string[];
  alt: string;
  /** card image prefix in /public/cards */
  key: string;
  /** shown beside the name: In progress */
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

  /* The order the work is shown in. Only things we have really made: no concepts. */
  projects: ([
    {
      slug: "coachivaa", key: "coach", name: "Coachivaa", kind: "Software for fitness coaches", result: "Built in 10 days.",
      hook: "They had two hundred quotations on the table. Ten days after picking us, they had this.",
      quote: { text: "I feel more confident about my product now.", by: "Founder, Coachivaa" }, /* review call, 21 Dec 2026 */
      services: ["Positioning", "Words", "Product site", "Launch film", "Development"],
      summary: "Coaching software that arrives like an athlete. A launch film, seventeen pages, and a product that works while you read.",
      href: null, shots: ["/deck/coach-0.jpg", "/deck/coach-1.jpg"], alt: "Coachivaa’s home page: an athlete mid leap over the words Coach, Connect, Conquer",
    },
    {
      slug: "araaha", key: "araaha", name: "Araaha", tag: "In progress", kind: "Fine jewellery, lab-grown diamonds",
      hook: "Gold pours, a stone rolls in, and by the time you stop scrolling it is around someone\u2019s neck.",
      services: ["Brand story", "Words", "Store design", "Film", "Development"],
      summary: "A jewellery store that opens like a velvet box. You watch the pendant being made before you see a single price.",
      href: null, shots: ["/deck/araaha-0.jpg", "/deck/araaha-1.jpg"], alt: "Araaha, an oval diamond and an open gold setting on cream silk",
    },
    {
      slug: "dheer", key: "dheer", name: "Dheer Chheda", kind: "Interior design portfolio", result: "He\u2019s been offered work since.",
      hook: "The lights come on before you read a word. Then you walk in.",
      services: ["Art direction", "Words", "Portfolio design", "Motion", "Development"],
      summary: "Every room begins with the light, so his portfolio does too. Then it walks you through the room.",
      href: null, shots: ["/deck/dheer-0.jpg", "/deck/dheer-1.jpg"], alt: "Dheer Chheda, a dark bar between lit columns",
    },
    {
      slug: "sumedh", key: "sumedh", own: true, name: "Sumedh Kudav", kind: "Painted portfolio",
      hook: "Marine Drive after dark, painted in code. You don\u2019t scroll it. You walk it.",
      services: ["Art direction", "Illustration", "Words", "Design", "Development"],
      summary: "Marine Drive after dark, painted in code, with a story under every lamp.",
      href: "https://sumedhs-portfolio.vercel.app/", shots: ["/deck/sumedh-0.jpg", "/deck/sumedh-1.jpg"], alt: "Sumedh Kudav, a painted Marine Drive at night with the moon over the bay",
    },
    {
      slug: "jash", key: "jash", own: true, name: "Jash Doshi", kind: "Personal site",
      hook: "One name, one red light, and no small talk.",
      services: ["Identity", "Words", "Design", "Development"],
      summary: "One name, edge to edge, around a red portrait. Then his own words, exactly as he says them.",
      href: "https://jashdoshi.in", shots: ["/deck/jash-0.jpg", "/deck/jash-1.jpg"], alt: "Jash Doshi, his name set huge around a red portrait",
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
