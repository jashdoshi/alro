import type { Metadata } from "next";
import { ClearTheCloud } from "@/components/n/cloud";
import { SmoothScroll } from "@/components/smooth-scroll";

export const metadata: Metadata = { title: "Clear the cloud, prototype", robots: { index: false, follow: false } };

/** The cloud moment on its own, to be tried on a phone before it goes into the home page. */
export default function CloudLab() {
  return (
    <>
      <SmoothScroll />
      <main className="lab">
        <section className="lab-cloud">
          <div className="lab-pin">
            <ClearTheCloud
              scene="/deck/araaha-1.jpg"
              title="Araaha"
              line="Fine jewellery online usually looks like a catalogue. This one gives each piece a room."
            />
          </div>
        </section>
        <section className="lab-after">
          <p>Prototype. Stroke the cloud, or just keep scrolling, and it opens in the shape of the A.</p>
        </section>
      </main>
    </>
  );
}
