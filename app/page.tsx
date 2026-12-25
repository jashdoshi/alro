import { SkyPage } from "@/components/sky/sky";
import { SmoothScroll } from "@/components/smooth-scroll";

/** The whole home page is one place: a sky drawn in code. The words are in components/sky/sky.tsx. */
export default function Home() {
  return (
    <>
      <SmoothScroll />
      <SkyPage />
    </>
  );
}
