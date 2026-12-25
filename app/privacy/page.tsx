import type { Metadata } from "next";
import Link from "next/link";
import { Nav, Footer } from "@/components/p/chrome";
import { Ready } from "@/components/p/ready";
import { site } from "@/content/site";

export const metadata: Metadata = { title: "Privacy, by Alro", description: "What this site collects, why, and how to have it deleted.", alternates: { canonical: "/privacy" } };

const measured = Boolean(process.env.NEXT_PUBLIC_CLARITY_ID);

export default function Privacy() {
  return (
    <>
      <Ready />
      <Nav home={false} />
      <main className="case legal">
        <Link href="/" className="case-back">← Home</Link>
        <h1 className="case-h">Privacy</h1>
        <div className="legal-body">
          <p>Alro is a digital studio in {site.city}. This page says what we collect when you visit, and what we do with it. Last updated 25 December 2026.</p>
          <h2>When you write to us</h2>
          <p>We get your email address and whatever you choose to tell us. We use it to reply, to record a teardown if you asked for one, and to prepare a proposal if we go further. We don&rsquo;t sell it, and we don&rsquo;t add you to a mailing list.</p>
          <h2>When you book a call</h2>
          <p>Bookings go through Cal.com. They receive your name, your email and the time you picked, and pass them to us. Their own privacy policy covers their side.</p>
          <h2>When you just look around</h2>
          <p>We count page views with Vercel Web Analytics, which uses no cookies.{measured ? <> We also use Microsoft Clarity to see how the page is used: how far people scroll, what they click, and heatmaps of both. We run it without cookies. Microsoft receives this data and processes it under its own privacy statement.</> : null}</p>
          <p>If your browser asks not to be tracked, neither of them runs.</p>
          <h2>How long we keep it</h2>
          <p>We keep emails and bookings for as long as we&rsquo;re talking or working together, and delete them when you ask.</p>
          <h2>Seeing or deleting your data</h2>
          <p>Write to <a href={`mailto:${site.email}?subject=My%20data`}>{site.email}</a> and we&rsquo;ll send you what we have, correct it, or delete it.</p>
        </div>
      </main>
      <Footer />
    </>
  );
}
