import type { Metadata } from "next";
import { LegalPage, LegalPlaceholder } from "@/components/legal-page";

export const metadata: Metadata = {
  title: "Terms",
  description: "How alro works with clients: a written proposal first, and you own what we make.",
  alternates: { canonical: "/terms" },
  robots: { index: false },
};

export default function TermsPage() {
  return (
    <LegalPage
      label="Terms"
      title="Terms, in plain language."
      lead="How a project with alro works. The full terms are being finalized."
      updated="[date]"
      sections={[
        {
          id: "proposal",
          title: "Every project starts in writing",
          body: <p>After a first conversation you get a written proposal: deliverables, timeline and price. Nothing starts before you have agreed to it.</p>,
        },
        {
          id: "ownership",
          title: "You own what we make",
          body: <p>Design files, source code and documentation are handed over at the end. Accounts are opened in your name where we can.</p>,
        },
        {
          id: "full",
          title: "Full terms",
          body: <LegalPlaceholder>Founders to supply the full terms of service, ideally reviewed by a lawyer, before launch.</LegalPlaceholder>,
        },
      ]}
    />
  );
}
