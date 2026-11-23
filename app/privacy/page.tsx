import type { Metadata } from "next";
import { LegalPage, LegalPlaceholder } from "@/components/legal-page";
import { site } from "@/content/site";

export const metadata: Metadata = {
  title: "Privacy",
  description: "What this website collects, why, where it goes, and how to ask us to see, correct or delete it.",
  alternates: { canonical: "/privacy" },
};

const Email = () => (
  <a href={`mailto:${site.email}`} className="tlink-inline">
    {site.email}
  </a>
);

export default function PrivacyPage() {
  return (
    <LegalPage
      label="Privacy"
      title="Privacy, in plain language."
      lead="What this website collects, why we use it, where it goes, and how to ask us to change or delete it."
      updated="[date]"
      sections={[
        {
          id: "who",
          title: "Who we are",
          body: (
            <>
              <p>
                This website is operated by [legal entity name], [registered address] (“alro”, “we”). For anything privacy-related, write to <Email />.
              </p>
              <LegalPlaceholder>Founders to supply the legal entity name and address.</LegalPlaceholder>
            </>
          ),
        },
        {
          id: "collect",
          title: "What we collect",
          body: (
            <>
              <p>When you use the audit request form, we receive only what you choose to give us:</p>
              <ul>
                <li>your name, business name, city and country, and phone number;</li>
                <li>your team size, where your client conversations happen, your preferred call language and time;</li>
                <li>optionally, your email address.</li>
              </ul>
            </>
          ),
        },
        {
          id: "analytics",
          title: "Analytics and storage",
          body: (
            <>
              <p>We use Vercel Web Analytics to count page views. It uses no cookies and doesn’t identify you. Your form answers are never sent to it.</p>
              <p>
                This site sets no cookies of its own. It keeps one small flag in your browser’s session storage so the opening animation plays once per visit. It holds no personal information and is not sent to us.
              </p>
            </>
          ),
        },
        {
          id: "why",
          title: "Why we use it",
          body: <p>Only to reply to your enquiry and, if we go on to work together, to prepare a proposal. We don’t sell your information and we don’t add you to a mailing list.</p>,
        },
        {
          id: "where",
          title: "Where it goes and how long we keep it",
          body: (
            <>
              <p>Form submissions reach our inbox through Resend (resend.com), an email delivery service. Bookings are handled by Cal.com. We keep enquiries for [period].</p>
              <LegalPlaceholder>Founders to confirm the retention period.</LegalPlaceholder>
            </>
          ),
        },
        {
          id: "choices",
          title: "Your choices",
          body: (
            <p>
              You can ask to see, correct or delete the information we hold about you at any time. Write to <Email />.
            </p>
          ),
        },
      ]}
    />
  );
}
