import type { Metadata } from "next";
import localFont from "next/font/local";
import Link from "next/link";
import "./(site)/site.css";

const generalSans = localFont({ src: "./fonts/GeneralSans-Variable.woff2", variable: "--font-general", weight: "200 700", display: "swap" });

export const metadata: Metadata = { title: "Page not found — alro", robots: { index: false } };

export default function GlobalNotFound() {
  return (
    <html lang="en" className={generalSans.variable}>
      <body className="site">
        <main className="nf">
          <p className="s-mono s-dim">404</p>
          <h1 className="ph-title">This page got crumpled.</h1>
          <Link href="/" className="s-btn">
            Back to the start →
          </Link>
        </main>
      </body>
    </html>
  );
}
