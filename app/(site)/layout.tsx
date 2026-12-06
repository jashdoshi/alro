import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Geist_Mono } from "next/font/google";
import Link from "next/link";
import { Analytics } from "@vercel/analytics/next";
import { site } from "@/content/site";
import { web } from "@/content/web";
import { SiteHeader } from "@/components/site/header";
import "./site.css";

const generalSans = localFont({
  src: "../fonts/GeneralSans-Variable.woff2",
  variable: "--font-general",
  preload: true,
  weight: "200 700",
  display: "swap",
});
const mono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"], weight: ["400", "500"], display: "swap" });

const description = "A web studio in Mumbai. We build websites that make good businesses look as good as they are: strategy, design and development from the two people you actually talk to.";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://alro.one"),
  title: { default: "alro — Websites for businesses that are better than their website", template: "%s — alro" },
  description,
  openGraph: { siteName: "alro", type: "website", locale: "en_IN", description },
  twitter: { card: "summary_large_image", description },
};

export const viewport: Viewport = { themeColor: "#f1f0ec", colorScheme: "light" };

/* before first paint: the motion layer (skipped for reduced motion) */
const prePaint = `try{if(!matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.classList.add('motion')}catch(e){}`;

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${generalSans.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: prePaint }} />
      </head>
      <body className="site">
        <a href="#content" className="s-skip">
          Skip to content
        </a>
        <SiteHeader nav={web.nav} cta={web.cta} />
        <div id="content">{children}</div>
        <footer className="s-foot">
          <a className="s-foot-mail" href={`mailto:${site.email}`}>
            {site.email}
          </a>
          <nav aria-label="Footer" className="s-foot-nav">
            {web.nav.map((l) => (
              <Link key={l.href} href={l.href} transitionTypes={["page"]}>
                {l.label}
              </Link>
            ))}
            <Link href="/privacy">Privacy</Link>
            <Link href="/terms">Terms</Link>
          </nav>
          <p className="s-mono s-dim">
            {web.city}, India · © {new Date().getFullYear()} alro
          </p>
        </footer>
        <Analytics />
      </body>
    </html>
  );
}
