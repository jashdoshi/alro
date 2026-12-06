/**
 * Everything the founders can edit without touching a component.
 * Nothing here is invented: a capability, source or trust claim only renders
 * when `confirmed` is true, and anything not supplied yet is empty or false.
 */

export type DataClaim = "local" | "own-account" | "hybrid";
type Confirmable = { confirmed: boolean };

export type Project = {
  slug: string;
  name: string;
  type: string;
  summary: string;
  /** Reserved for the unlisted websites subdomain. Nothing unpublished renders on alro.one. */
  published: boolean;
  images: { src: string; alt: string; width: number; height: number }[];
  external?: { label: string; href: string };
  note?: string;
};

export const site = {
  name: "alro",
  product: "Alro Brain",
  email: "hello@alro.one",
  city: "Mumbai",
  timeZone: "Asia/Kolkata",

  /** Where the data lives. Drives every data-handling sentence on the site. */
  dataClaim: "own-account" as DataClaim,

  /** Hero headline options. The first is live; the rest are here to swap in. */
  headlines: ["Your team already knows the answer. They just can’t find it.", "Ask anything. Get the source.", "The answer exists. Somewhere.", "Same questions. Every week. Not anymore."],

  /** The walkthrough video (Loom). Hidden when empty. */
  vslUrl: process.env.NEXT_PUBLIC_VSL_URL ?? "",

  /** Cal.com or Calendly link. Hidden when empty. */
  bookingUrl: process.env.NEXT_PUBLIC_BOOKING_URL ?? "https://cal.com/alro-studio",
  /** Where the /audit form posts. Empty falls back to a prefilled email. */
  auditFormEndpoint: process.env.AUDIT_FORM_ENDPOINT ?? "",
  /** Where the /v5 teardown and project forms post (JSON). Empty falls back to email and Cal.com notes. */
  leadFormEndpoint: process.env.LEAD_FORM_ENDPOINT ?? "",

  pricing: { published: false, pilot: "", ongoing: "" },

  /** Only confirmed sources render. Matches ~/alro/brain/src/connectors, plus WhatsApp exports. */
  sources: [
    { name: "Slack", confirmed: true },
    { name: "Microsoft Teams", confirmed: true },
    { name: "Discord", confirmed: true },
    { name: "WhatsApp", confirmed: true },
    { name: "Gmail", confirmed: true },
    { name: "Outlook", confirmed: true },
    { name: "Zoom", confirmed: true },
    { name: "Google Meet", confirmed: true },
    { name: "Fathom", confirmed: true },
    { name: "Fireflies", confirmed: true },
    { name: "Google Drive", confirmed: true },
    { name: "OneDrive", confirmed: true },
    { name: "Notion", confirmed: true },
    { name: "Confluence", confirmed: true },
    { name: "Jira", confirmed: true },
    { name: "Linear", confirmed: true },
    { name: "Asana", confirmed: true },
    { name: "ClickUp", confirmed: true },
    { name: "GitHub", confirmed: true },
    { name: "HubSpot", confirmed: true },
    { name: "Salesforce", confirmed: true },
    { name: "Pipedrive", confirmed: true },
    { name: "Zoho", confirmed: true },
    { name: "Zendesk", confirmed: true },
    { name: "Intercom", confirmed: true },
    { name: "Freshdesk", confirmed: true },
    { name: "Stripe", confirmed: true },
    { name: "QuickBooks", confirmed: true },
    { name: "Xero", confirmed: true },
    { name: "Shopify", confirmed: true },
    { name: "Razorpay", confirmed: true },
  ] as ({ name: string } & Confirmable)[],

  /** Rows of the spec table on the home page. */
  trust: [
    { title: "Runs on your premises", line: "Installed on your own systems, not ours.", confirmed: false },
    { title: "It respects who can see what", line: "If someone can’t open it today, Brain won’t show it to them.", confirmed: true },
    { title: "Every answer shows its source", line: "Each answer points to the original message, call or file, so you can check it.", confirmed: true },
    { title: "It drafts. You decide.", line: "Nothing goes out without a human yes.", confirmed: true },
    { title: "Built-in protection against manipulated messages", line: "A message that tries to give Brain orders is flagged to you, never obeyed.", confirmed: true },
    { title: "A full activity log", line: "Who asked what, and what was approved.", confirmed: false },
    { title: "You choose the AI provider, or run fully local", line: "You decide what processes your text.", confirmed: false },
    { title: "Delete a conversation and what was taken from it goes too", line: "Remove a chat and the facts and notes drawn from it are removed with it.", confirmed: false },
  ] as ({ title: string; line: string } & Confirmable)[],

  /** Sections of /security. `confirmed` controls whether the section shows. */
  securityPage: [
    { title: "Where Brain runs", body: "claim", confirmed: true },
    { title: "Who sees what", body: "People only see what they could see in the original app. Removing someone’s access there removes it in Brain.", confirmed: true },
    { title: "Approvals", body: "Nothing reaches a customer without a person approving it first.", confirmed: true },
    { title: "Messages that try to give instructions", body: "Text in a message that tries to instruct Brain is flagged to you and ignored.", confirmed: true },
    { title: "Activity log", body: "A record of who asked what, which sources were used and what was approved.", confirmed: false },
    { title: "Deleting data", body: "Delete a conversation and what was taken from it goes too.", confirmed: false },
  ] as ({ title: string; body: string } & Confirmable)[],

  /** Honest list of what isn’t done yet. Shown on /security. */
  stillWorking: [
    { item: "Formal security audit: planned", confirmed: true },
  ] as { item: string; confirmed: boolean }[],

  faq: [
    { q: "How is it different from ChatGPT or Notion AI?", a: "Those know the internet, or one tool. Brain knows your company across every channel, runs on your own servers and shows its source every time.", published: true },
    { q: "Does my data go to you?", a: "No. Brain runs on your own systems. Your data stays between you and the AI provider you choose. We never hold a copy.", published: true },
    { q: "What if it gets something wrong?", a: "Every answer links to the message, call or file it came from. One tap and you can check it yourself.", published: true },
    { q: "How much does it cost?", a: "It depends on team size and how many tools we connect. You get one clear price within 48 hours of the discovery call. No surprises after.", published: true },
    { q: "How much of my team’s time does setup take?", a: "About 20 minutes on the discovery call, then normal questions during tuning. We do the rest.", published: true },
    { q: "Does my team need to change how they work?", a: "No. If they can send a message, they can use Brain.", published: true },
    { q: "Which apps does it work with?", a: "sources", published: true },
    { q: "Is it a chatbot?", a: "No. A chatbot answers. Brain also writes your Monday brief, turns answers into to-dos and logs every question asked.", published: true },
    { q: "What happens after the audit if I don’t buy?", a: "You keep the map of where your knowledge leaks. No follow-up spam.", published: true },
    { q: "Do you work with businesses outside India?", a: "", published: false },
  ] as { q: string; a: string; published: boolean }[],

  /** Held back in production until the founders review it. Never publish a draft. */
  foundersLetter: {
    status: "draft" as "draft" | "published",
    body: [
      "Every team we spoke to had the same problem. The answer existed, in a call, a thread or a file, and finding it cost hours every week.",
      "Alro Brain connects to what you already use and answers from it, with the source attached. Nothing to migrate, nothing new to learn.",
      "We’re two people in Mumbai, so you talk to the people building your system, not an account manager.",
    ],
    signed: "Sumedh Kudav and Jash Doshi",
    /** A proper shared photo of both founders. When set it replaces the two environmental crops. */
    groupPhoto: null as { src: string; alt: string; width: number; height: number } | null,
  },

  founders: [
    { name: "Sumedh Kudav", role: "Design and development", image: { src: "/images/sumedh-kudav.jpg", alt: "Portrait of Sumedh Kudav", width: 1012, height: 1800 } },
    { name: "Jash Doshi", role: "AI and systems", image: { src: "/images/jash-doshi.jpg", alt: "Portrait of Jash Doshi", width: 1350, height: 1800 } },
  ],

  /** Reserved for the unlisted websites subdomain. Not rendered on alro.one. */
  projects: [
    { slug: "promptly-app", name: "Promptly", type: "Product website", summary: "A dark, motion-led product website.", published: false, images: [{ src: "/images/promptly-hero.png", alt: "Promptly home page", width: 2560, height: 1440 }], external: { label: "Visit Promptly", href: "https://www.trypromptlyapp.com" } },
    { slug: "founder-one-portfolio", name: "Sumedh Kudav", type: "Portfolio website", summary: "Design and frontend work made before alro.", published: false, images: [{ src: "/images/sumedh-hero.jpg", alt: "Portfolio home page", width: 1280, height: 720 }], external: { label: "Visit", href: "https://sumedhs-portfolio.vercel.app/" } },
    { slug: "founder-two-portfolio", name: "Jash Doshi", type: "Portfolio website", summary: "Systems and engineering work made before alro.", published: false, images: [{ src: "/images/jashdoshi-hero.jpg", alt: "Portfolio home page", width: 1280, height: 720 }], external: { label: "Visit", href: "https://jashdoshi.in" } },
  ] as Project[],
};

export const isProd = process.env.NODE_ENV === "production";

export const cta = { primary: "Find my knowledge leaks", nav: "Find my knowledge leaks", secondary: "See it answer" };

export const tagline = "Your company, remembered.";

export const nav = [
  { href: "/#product", label: "Product" },
  { href: "/#how-it-works", label: "How it works" },
  { href: "/security", label: "Security" },
  { href: "/#faq", label: "FAQ" },
];

export const confirmed = <T extends { confirmed: boolean }>(rows: T[]) => rows.filter((r) => r.confirmed);

/** The one data-handling sentence. Never hard-code a stronger claim anywhere else. */
export function dataClaimText() {
  switch (site.dataClaim) {
    case "local":
      return "Runs on a machine in your office. Your data never leaves your premises.";
    case "hybrid":
      return "Installed on your systems. Most processing happens on your premises, and none of your data comes to us.";
    default:
      return "Installed on your systems. Your data stays with you and the AI provider you choose, never with us.";
  }
}

export function getProject(slug: string) {
  return site.projects.find((p) => p.slug === slug && p.published);
}
