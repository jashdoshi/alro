"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { routes } from "@/lib/routes";
import { BookCall } from "./book-call";
import { Arrow } from "./flow/bits";

/**
 * Phones only: a "Book a call" bar that appears once the hero is out of view
 * and steps aside when the footer CTA or the teardown form is on screen. Not shown on /contact.
 */
export function StickyCta() {
  const pathname = usePathname();
  const [past, setPast] = useState(false);
  const [covered, setCovered] = useState(false);

  useEffect(() => {
    const onScroll = () => setPast(window.scrollY > window.innerHeight * 0.9);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    // step aside for the footer CTA and the teardown form, which have their own buttons
    const seen = new Set<Element>();
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => (e.isIntersecting ? seen.add(e.target) : seen.delete(e.target)));
      setCovered(seen.size > 0);
    });
    ["contact", "teardown"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });
    return () => {
      window.removeEventListener("scroll", onScroll);
      io.disconnect();
    };
  }, [pathname]);

  if (pathname === routes.contact) return null;
  const show = past && !covered;

  return (
    <div
      className={`fixed inset-x-4 bottom-4 z-[90] transition-[transform,opacity] duration-500 md:hidden ${show ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-[140%] opacity-0"}`}
      style={{ transitionTimingFunction: "var(--quint)" }}
      inert={!show}
    >
      <BookCall from="sticky" className="btn liquid w-full !justify-between shadow-[0_20px_40px_-20px_rgb(0_0_0/0.5)]">
        <span>Book a 20-min call</span>
        <Arrow />
      </BookCall>
    </div>
  );
}
