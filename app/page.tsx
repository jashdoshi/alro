import { Film } from "@/components/film/film";
import { SmoothScroll } from "@/components/smooth-scroll";

/** The home page is a film: the shots are in components/film/reel.ts, the words in film.tsx, the sky itself in components/sky. */
export default function Home() {
  return (
    <>
      <SmoothScroll film />
      <Film />
    </>
  );
}
