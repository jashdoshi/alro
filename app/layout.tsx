import type { Metadata, Viewport } from "next";
import { Stack_Sans_Headline, Stack_Sans_Text, Stack_Sans_Notch, IBM_Plex_Mono } from "next/font/google";
import "lenis/dist/lenis.css";
import "./globals.css";
import { Measure } from "@/components/measure";
import { BASE } from "@/content/site";

// Stack Sans: Text for reading, Headline for display, Notch for the accented word
const text = Stack_Sans_Text({ subsets: ["latin"], variable: "--f", display: "swap" });
const headline = Stack_Sans_Headline({ subsets: ["latin"], variable: "--f-serif", display: "swap" });
const notch = Stack_Sans_Notch({ subsets: ["latin"], variable: "--f-notch", display: "swap" });
const mono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--f-mono", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(BASE),
  title: "Alro, websites worth stopping for",
  description: "We design and build websites for founders with a launch coming up, then come back on day 30, 60 and 90 to see what they do.",
  openGraph: {
    title: "Make something worth stopping for.",
    description: "Alro designs and builds websites for founders with a launch coming up.",
    url: "/", siteName: "Alro", type: "website",
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#f5f5f7", colorScheme: "light" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${text.variable} ${headline.variable} ${notch.variable} ${mono.variable}`}>
      <body>
        {children}
        <Measure clarity={process.env.NEXT_PUBLIC_CLARITY_ID} vercel={Boolean(process.env.VERCEL)} />
      </body>
    </html>
  );
}
