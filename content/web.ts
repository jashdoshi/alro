/**
 * Every word on the websites site (alro.one). Edit copy here, not in components.
 * Kept short on purpose: the pictures tell the story.
 * The demo businesses (clinic, café, CA firm) are invented; everything under `work` is real.
 */

export type Demo = {
  id: string;
  chip: string;
  url: string;
  before: { name: string; title: string; nav: string[]; body: string; boxes: string[]; footer: string };
  after: { name: string; nav: string[]; kicker: string; title: string; body: string; cta: string; second: string; proof: string[]; card: [string, string]; theme: { bg: string; ink: string; accent: string; soft: string } };
};

export type Work = {
  slug: string;
  name: string;
  kind: string;
  year: string;
  line: string;
  /** a short result, only where the client is happy for us to say it */
  outcome?: string;
  href?: string;
  frames: number;
  color: string;
};

export const frame = (slug: string, i = 0) => `/images/work/${slug}-${i}.jpg`;
/** the invented businesses, photographed as they are and as they could be */
export const demoShot = (id: string, side: "before" | "after") => `/images/work/ba-${id}-${side}.jpg`;

export const web = {
  city: "Mumbai",
  tz: "Asia/Kolkata",

  nav: [
    { href: "/work", label: "Work" },
    { href: "/services", label: "Services" },
    { href: "/contact", label: "Contact" },
  ],
  cta: { href: "/contact", label: "Start a project" },

  // the crumpled-to-flat story on the home page; each line shows between two points of scroll progress
  story: {
    beats: [
      { text: "Somewhere in here is a great business.", from: 0, to: 0.14 },
      { text: "We open it up.", from: 0.18, to: 0.36 },
      { text: "Smooth it out.", from: 0.42, to: 0.6 },
      { text: "And show it as it really is.", from: 0.64, to: 0.8 },
    ],
    h1: "Websites for businesses that are better than their website.",
    pick: "Try another business",
    fan: [
      ["promptly", 0],
      ["dheer", 1],
      ["glace", 0],
      ["sumedh", 0],
    ] as [string, number][],
  },

  // the work drifting past under the story
  reel: [
    { slug: "dheer", name: "Dheer Chheda", kind: "Interior designer", f: 0 },
    { slug: "promptly", name: "Promptly", kind: "AI product", f: 0 },
    { slug: "glace", name: "Glacé", kind: "Concept launch", f: 2 },
    { slug: "sumedh", name: "Sumedh Kudav", kind: "Illustrated portfolio", f: 0 },
    { slug: "jash", name: "Jash Doshi", kind: "Engineer", f: 0 },
  ],

  compare: {
    kicker: "Slide across",
    title: "Same business. Different website.",
    before: "What they have",
    after: "What they deserve",
    caption: "The business didn’t change. Only how it’s shown.",
    cta: "Fix mine",
    tryOn: "Try it on",
    label: "Move the line between the old site and the new one",
  },

  demos: [
    {
      id: "clinic",
      chip: "Dental clinic",
      url: "drmehtadental.in",
      before: {
        name: "Dr. Mehta's Dental Clinic",
        title: "WELCOME TO OUR WEBSITE !!",
        nav: ["Home", "About Us", "Services", "Gallery", "Contact Us"],
        body: "We are providing all type of dental treatment at reasonable rates. Our clinic is equipped with latest machines. Please call for appointment. Timings 10am to 1pm and 5pm to 9pm (Sunday closed).",
        boxes: ["Root Canal", "Teeth Cleaning", "Braces", "Implants"],
        footer: "You are visitor no. 004213  |  Best viewed in 1024x768",
      },
      after: {
        name: "Mehta Dental",
        nav: ["Treatments", "Doctors", "Visit"],
        kicker: "Andheri West · Open till 9pm",
        title: "Dental care that doesn’t hurt, or keep you waiting.",
        body: "Root canals, braces and implants by Dr. Anjali Mehta and team. Most visits start on time.",
        cta: "Book a visit",
        second: "See treatments",
        proof: ["4.9 on Google", "2,000+ patients", "Since 2009"],
        card: ["Next free slot", "Today, 6:30 pm"],
        theme: { bg: "#eef4f1", ink: "#0f2a24", accent: "#1f7a63", soft: "#d6e6df" },
      },
    },
    {
      id: "cafe",
      chip: "Café",
      url: "brewandco.in",
      before: {
        name: "Brew & Co. Cafe",
        title: "Welcome to Brew & Co. Cafe",
        nav: ["Home", "Menu", "Gallery", "Franchise", "Contact"],
        body: "Brew & Co is a cafe serving best coffee and food in the area. We have wide variety of items. Ambience is very good. Visit us with family and friends. Home delivery available.",
        boxes: ["Coffee", "Shakes", "Sandwich", "Pasta"],
        footer: "Copyright 2016 Brew & Co. All Rights Reserved.  |  Designed by WebSolutions",
      },
      after: {
        name: "Brew & Co.",
        nav: ["Menu", "Story", "Find us"],
        kicker: "Bandra West · 8am to 11pm",
        title: "Small-batch coffee, two minutes from the station.",
        body: "Beans roasted in Chikmagalur every week. Breakfast till noon, and a table for your laptop.",
        cta: "See the menu",
        second: "Get directions",
        proof: ["Roasted weekly", "Pour-over bar", "Dogs welcome"],
        card: ["Today’s pour-over", "Ethiopia Guji"],
        theme: { bg: "#f3ece2", ink: "#2a1b10", accent: "#a0522d", soft: "#e6d8c6" },
      },
    },
    {
      id: "ca",
      chip: "CA firm",
      url: "shahassociates.co.in",
      before: {
        name: "Shah & Associates",
        title: "Shah & Associates, Chartered Accountants",
        nav: ["Home", "Profile", "Services", "Partners", "Downloads", "Contact"],
        body: "We are a firm of Chartered Accountants established in 1998. We provide services in the field of Audit, Taxation, GST, Company Law, Accounting and Consultancy to clients across various industries.",
        boxes: ["Audit", "Income Tax", "GST", "ROC Filing"],
        footer: "Last updated on 12/03/2017  |  Disclaimer as per ICAI guidelines",
      },
      after: {
        name: "Shah & Associates",
        nav: ["Services", "Team", "Contact"],
        kicker: "Chartered accountants · Fort, Mumbai",
        title: "Your taxes and books, done before you have to ask.",
        body: "GST, audits and filings for growing businesses. One partner who knows your numbers by name.",
        cta: "Book a 15-minute call",
        second: "What we handle",
        proof: ["Since 1998", "300+ businesses", "Partner-led"],
        card: ["GST return due in 6 days", "Yours is filed"],
        theme: { bg: "#eef0f5", ink: "#111a33", accent: "#2b3f8c", soft: "#d9deeb" },
      },
    },
  ] as Demo[],

  work: {
    kicker: "Selected work",
    title: "Real businesses, shown properly.",
    items: [
      {
        slug: "dheer",
        name: "Dheer Chheda",
        kind: "Interior designer",
        year: "2026",
        line: "A portfolio that opens like a film: one line of light, then the work, room by room.",
        outcome: "Stood apart from an entire graduating class, and won over the faculty reviewing it.",
        frames: 3,
        color: "#b08a5a",
      },
      {
        slug: "promptly",
        name: "Promptly",
        kind: "AI product",
        year: "2026",
        line: "A dark, motion-led product site that explains a new kind of tool in one scroll.",
        href: "https://www.trypromptlyapp.com",
        frames: 3,
        color: "#7c5cff",
      },
      {
        slug: "glace",
        name: "Glacé",
        kind: "Concept launch",
        year: "2026",
        line: "We launched an ice cube like a flagship phone. It melts while you read.",
        href: "/v3",
        frames: 3,
        color: "#4a9fd8",
      },
      {
        slug: "sumedh",
        name: "Sumedh Kudav",
        kind: "Illustrated portfolio",
        year: "2025",
        line: "A painted walk along Marine Drive, where every section is a scene.",
        href: "https://sumedhs-portfolio.vercel.app/",
        frames: 3,
        color: "#3d8fb3",
      },
      {
        slug: "jash",
        name: "Jash Doshi",
        kind: "Engineer’s portfolio",
        year: "2025",
        line: "Bold type, a timeline that reads like a changelog, and nothing extra.",
        href: "https://jashdoshi.in",
        frames: 3,
        color: "#c0392b",
      },
    ] as Work[],
  },

  services: {
    kicker: "What we do",
    title: "Three ways to work with us.",
    items: [
      {
        slug: "new",
        name: "A new website",
        line: "For businesses that have outgrown word of mouth, or a site a cousin made in 2016.",
        includes: ["Positioning and copy", "Design that belongs to you", "Hand-built, fast on any phone", "Set up to be found on Google", "One clear way to enquire or book"],
        time: "Usually 3 to 6 weeks",
      },
      {
        slug: "redesign",
        name: "A redesign",
        line: "You have a site. It just doesn’t look like the business you’ve become.",
        includes: ["A teardown of what you have now", "Keep what works, rebuild the rest", "Your search rankings kept safe in the move", "Copy rewritten in your customers’ words", "Launch without downtime"],
        time: "Usually 3 to 5 weeks",
      },
      {
        slug: "care",
        name: "Care after launch",
        line: "A website is never finished. We stay on, fix what visitors stumble on and keep it quick.",
        includes: ["Monthly look at what visitors actually do", "Fixes and small changes, done", "Speed and uptime watched", "New pages when you need them", "One person to message"],
        time: "Month to month",
      },
    ],
  },

  process: {
    kicker: "How it runs",
    steps: [
      { n: "01", name: "Call", body: "Twenty minutes. You tell us what the business does well. We tell you where the site hides it." },
      { n: "02", name: "Plan", body: "A written plan and one clear price. No surprises after." },
      { n: "03", name: "Build", body: "You see real pages early and often, not a mood board and a long silence." },
      { n: "04", name: "Launch", body: "Live, fast and indexed. We stay on to fix what the first real visitors show us." },
    ],
  },

  teardown: {
    kicker: "Free, no call needed",
    title: "Send us your website. We’ll send back a teardown.",
    body: "A short screen recording of what your site gets right, what it hides, and the three changes we’d make first. Yours to keep, whether you hire us or not.",
    fields: { url: "Your website", contact: "Email or WhatsApp number" },
    cta: "Get my teardown",
    done: "Got it. Your teardown lands within two working days.",
  },

  faq: [
    { q: "How much does a website cost?", a: "It depends on how many pages and what they need to do. After a 20-minute call you get a written plan with one clear price, before you commit to anything." },
    { q: "Will all this motion slow my site down or hurt my Google ranking?", a: "No. Every word is real HTML that loads first, and motion only starts once the page is usable. Speed and search are part of the brief." },
    { q: "Can I edit the site myself after launch?", a: "Yes. Copy and images live in one place you can change without touching the design." },
    { q: "Do you work with businesses outside India?", a: "Yes. Most of our clients are in India, and we work with teams abroad over calls and shared documents." },
    { q: "What if I already have a site?", a: "Then we start with a teardown of it. Keep what works, rebuild the rest, and protect the search rankings you’ve already earned." },
  ],

  close: { line: "Your turn.", cta: "Start a project" },

  qualifier: {
    title: "Tell us about your business.",
    sub: "Five quick questions, then pick a time that suits you. About a minute.",
    steps: [
      { id: "business", q: "What kind of business is it?", type: "chips", options: ["Clinic or healthcare", "Restaurant or café", "Professional services", "Studio or creative", "Shop or brand", "Startup or product", "Something else"] },
      { id: "site", q: "Do you have a website right now?", type: "chips", options: ["Yes, and it undersells us", "Yes, but it’s outdated", "No, starting fresh"], extra: { id: "url", placeholder: "Its address, if you have one" } },
      { id: "goal", q: "What should the new site do for you?", type: "multi", options: ["More enquiries or bookings", "Look as good as we are", "Get found on Google", "Explain what we do", "Sell online"] },
      { id: "when", q: "When would you like it live?", type: "chips", options: ["This month", "In 1 to 3 months", "Just exploring"] },
      { id: "you", q: "Who should we expect on the call?", type: "contact" },
    ],
    done: "Thanks. Pick a time and your answers come with you.",
    book: "Pick a time",
  },
};
