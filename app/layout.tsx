import type { Metadata, Viewport } from "next";
import { Stack_Sans_Headline, Stack_Sans_Text, Stack_Sans_Notch, IBM_Plex_Mono } from "next/font/google";
import "lenis/dist/lenis.css";
import "./globals.css";

// Stack Sans: Text for reading, Headline for display, Notch for the accented word
const text = Stack_Sans_Text({ subsets: ["latin"], variable: "--f", display: "swap" });
const headline = Stack_Sans_Headline({ subsets: ["latin"], variable: "--f-serif", display: "swap" });
const notch = Stack_Sans_Notch({ subsets: ["latin"], variable: "--f-notch", display: "swap" });
const mono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--f-mono", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL("https://alro.one"),
  title: "Alro, an independent digital studio in Mumbai",
  description: "Alro designs and builds distinctive websites and digital experiences for businesses with something worth saying.",
  openGraph: {
    title: "Alro",
    description: "An independent digital studio in Mumbai, designing and building websites for businesses with something worth saying.",
    url: "https://alro.one",
  },
};

export const viewport: Viewport = { themeColor: "#f5f5f7", colorScheme: "light" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${text.variable} ${headline.variable} ${notch.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
