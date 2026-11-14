/** Site destinations (sitemap from the website skeleton). */
export const routes = {
  home: "/",
  work: "/work",
  services: "/#services",
  about: "/about",
  websites: "/websites",
  companyBrain: "/company-brain",
  contact: "/contact",
  privacy: "/privacy",
};

export const email = "hello@alro.one";

/**
 * "Book a call" destination. Set NEXT_PUBLIC_BOOKING_URL to the Cal.com or
 * Calendly link once it exists; until then it falls back to the contact page.
 */
export const bookCall = process.env.NEXT_PUBLIC_BOOKING_URL || "/contact?topic=not-sure";
export const bookIsExternal = bookCall.startsWith("http");

/** Company Brain founding-pilot places still open. Keep this number true. */
export const foundingPlaces = 3;
