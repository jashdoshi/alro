import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Geist_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { ScrollChrome } from "@/components/ui/scroll-chrome";
import { Loader } from "@/components/ui/loader";
import "../globals.css";

const generalSans = localFont({
  src: "../fonts/GeneralSans-Variable.woff2",
  variable: "--font-general",
  preload: true,
  weight: "200 700",
  display: "swap",
});
const mono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"], weight: ["400", "500"], display: "swap" });

const description =
  "Teams of 10–50 lose about a fifth of their week hunting for information. Alro Brain gives it back: instant answers, a source for every one, installed on your servers.";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://alro.one"),
  title: { default: "alro — Your company, remembered", template: "%s · alro" },
  description,
  openGraph: { siteName: "alro", type: "website", locale: "en_US" },
  twitter: { card: "summary_large_image" },
  // Alro Brain is parked while alro.one sells websites; these pages stay reachable but out of search
  robots: { index: false },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0a" },
  ],
  colorScheme: "light dark",
};

/* Before first paint: site theme (saved choice, else the system's), motion layer and opening-animation skip. */
const prePaint = `try{var d=document.documentElement;var t=null;try{t=localStorage.getItem('alro-theme')}catch(e){}if(t!=='light'&&t!=='dark')t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';d.dataset.theme=t;var r=matchMedia('(prefers-reduced-motion: reduce)').matches;if(!r)d.classList.add('motion');var s=false;try{s=!!sessionStorage.getItem('alro-pl')}catch(e){}if(s||r)d.classList.add('pl-skip')}catch(e){}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${generalSans.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: prePaint }} />
      </head>
      <body suppressHydrationWarning id="top">
        <a href="#main" className="sr-only bg-ink text-ground focus-visible:not-sr-only focus-visible:px-4 focus-visible:py-2 focus-visible:fixed focus-visible:left-4 focus-visible:top-4 focus-visible:z-[400]">
          Skip to content
        </a>
        <Loader />
        <ScrollChrome />
        <SiteHeader />
        <main id="main">{children}</main>
        <SiteFooter />
        <Analytics />
      </body>
    </html>
  );
}
