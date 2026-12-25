import type { Metadata } from "next";
import { Film } from "@/components/film/film";
import { SmoothScroll } from "@/components/smooth-scroll";

export const metadata: Metadata = { title: "Alro, the film cut", robots: { index: false, follow: false } };

/** The home page cut as a film, to look at beside the real one. */
export default function Page() {
  return (
    <>
      <SmoothScroll />
      <Film />
    </>
  );
}
