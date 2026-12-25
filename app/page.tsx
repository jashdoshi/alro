import Image from "next/image";
import Link from "next/link";
import { site } from "@/content/site";
import { ScrollVars } from "@/components/p/scroll";
import { Loader } from "@/components/p/loader";
import { Lake } from "@/components/e/lake";
import { Horizon, NightNav, MumbaiClock, TeardownForm } from "@/components/n/night";
import { Stars } from "@/components/n/stars";
import { SoundToggle } from "@/components/p/loader";
import { Wordmark } from "@/components/p/marks";
import { SmoothScroll } from "@/components/smooth-scroll";
import { Reveals } from "@/components/p/reveal";

/* "Clear the cloud", creative direction v1 (25 Dec 2026). One sky, one mountain; the cloud is the
   character; the page acts out what it says. */

const moves = ["Stop.", "Stay.", "Convert.", "Compound."];
const moveNotes = [
  "The first three seconds decide everything. Art direction, type and motion made for your brand, so people actually stop.",
  "A site should feel like walking into your brand, not reading a brochure.",
  "Beautiful is the start. Every page is written around what growth means for you: calls, sales or signups.",
  "We come back at 30, 60 and 90 days and improve what's actually working.",
];

/** Selected work: one project to a screen, each with the problem and one thing to notice. */
const work = [
  { slug: "coachivaa", line: "Coaching software is hard to explain, so the site shows it working.", notice: "The product runs before you read a word.", concept: false },
  { slug: "araaha", line: "Fine jewellery online usually looks like a catalogue. This one gives each piece a room.", notice: null, concept: false },
  { slug: "dheer", line: "An interior design student who needed to be remembered by studios.", notice: "The size of his name.", concept: false },
  { slug: "peakform", line: "A coaching programme built around a founder's calendar, led by the people in it.", notice: null, concept: true },
];

const weeks = [
  { h: "Listen.", w: "Week 1", p: "We learn the business, the people it serves and what sets it apart." },
  { h: "Shape.", w: "Weeks 1 to 2", p: "Structure, words and a visual direction, shown early as a real page you can scroll, not a mood board." },
  { h: "Build.", w: "Weeks 2 to 4", p: "Design and development side by side, so the detail survives all the way to the live site." },
  { h: "Launch.", w: "Week 5", p: "We ship, watch how people use it and keep refining." },
];

export default function Home() {
  return (
    <>
      <Loader />
      <SmoothScroll />
      <ScrollVars />
      <Reveals />
      <Stars />
      <NightNav />

      <main>
        {/* 0 to 2: the mountain in the morning, the cloud rolling in, and the invitation to clear it */}
        <section id="top" className="intro" data-p aria-labelledby="h-intro">
          <div className="pin" data-scene="0">
            <Lake />
            <header className="enav">
              <a href="#top" className="enav-mark" aria-label="Alro"><Wordmark /></a>
              <nav aria-label="Intro" className="enav-links">
                <a href="#work">Work</a>
                <a href="#how">How it works</a>
                <a href="#contact">Contact</a>
              </nav>
              <div className="enav-end">
                <SoundToggle />
                <a className="enav-talk" href="#contact">Get a free teardown</a>
              </div>
            </header>

            <div className="sc sc-0" data-scene-of="0">
              <h1 id="h-intro" className="sc-h">Make something worth stopping for.</h1>
              <p className="sc-p">We&rsquo;re a small studio in Mumbai. We design and build websites people remember, then stay to see if they work.</p>
              <div className="sc-acts">
                <a className="sc-btn" href="#contact">Get a free teardown</a>
                <a className="sc-link" href="#work">See the work</a>
              </div>
              <MumbaiClock className="sc-clock" />
            </div>

            <div className="sc sc-1" data-scene-of="1">
              <h2 className="sc-h">Most websites look the same now.</h2>
              <p className="sc-p">Same templates. Same hero. Same three cards.</p>
            </div>

            <div className="sc sc-2" data-scene-of="2">
              <h2 className="sc-h"><em>Yours might be in here somewhere.</em></h2>
            </div>

            <div className="sc sc-3" data-scene-of="3">
              <h2 className="sc-h">Go on. Clear it.</h2>
              <p className="sc-p">We start with your brand, not a layout. Then we build something only you could have.</p>
            </div>
          </div>
        </section>

        {/* 3: four moves, standing on the horizon one at a time */}
        <section id="what" className="hz" data-p aria-labelledby="h-what">
          <div className="pin hz-pin">
            <div className="hz-line" aria-hidden="true" />
            <div className="hz-slit" aria-hidden="true" />
            <div className="hz-in">
              <div className="hz-top">
                <h2 id="h-what" className="hz-h">Stop. Stay.<br />Convert. Compound.</h2>
              </div>
              <Horizon items={moves} notes={moveNotes} />
              <div className="hz-fade hz-fade-l" aria-hidden="true" />
              <div className="hz-fade hz-fade-r" aria-hidden="true" />
              <div className="hz-end">
                <span />
                <a className="n-link" href="#how">How it works <span aria-hidden="true">↗</span></a>
              </div>
            </div>
          </div>
        </section>

        {/* 4: selected work, one project to a screen */}
        <section id="work" className="wk" data-day aria-labelledby="h-work">
          <h2 id="h-work" className="wk-h">Selected work</h2>
          {work.map((w) => {
            const p = site.projects.find((x) => x.slug === w.slug)!;
            return (
              <article key={w.slug} className="wk-p">
                <Link href={`/work/${p.slug}`} className="wk-media" aria-label={`${p.name}, the project`}>
                  <Image src={p.shots[0]} alt={p.alt} width={1280} height={800} sizes="(min-width: 900px) 62vw, 92vw" />
                </Link>
                <div className="wk-t" data-reveal-group>
                  {w.concept ? <p className="wk-tag">Concept</p> : null}
                  <h3 className="wk-name" data-reveal="heading">{p.name}</h3>
                  <p className="wk-line">{w.line}</p>
                  {w.notice ? <p className="wk-notice">Notice: {w.notice}</p> : null}
                  <Link className="wk-go" href={`/work/${p.slug}`}>See the project</Link>
                </div>
              </article>
            );
          })}
        </section>

        {/* 5: the difference, still, after everything moved */}
        <section className="df" data-day aria-labelledby="h-df">
          <h2 id="h-df" className="df-h">Beautiful isn&rsquo;t the finish line.</h2>
          <p className="df-p">Most studios hand over a good-looking site and move on. We stay long enough to see what it does.</p>
        </section>

        {/* 7: how it works, with the weeks */}
        <section id="how" className="hw" data-day aria-labelledby="h-how">
          <h2 id="h-how" className="hw-h">Four to five weeks, start to finish.</h2>
          <ol className="hw-list">
            {weeks.map((w) => (
              <li key={w.h} className="hw-row">
                <h3>{w.h}</h3>
                <span className="hw-w">{w.w}</span>
                <p>{w.p}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* 8: fit, and who you would be working with */}
        <section className="ft" data-day aria-labelledby="h-fit">
          <div className="ft-cols">
            <div>
              <h2 id="h-fit" className="ft-h">We&rsquo;re probably a fit if</h2>
              <ul className="ft-list">
                <li>you treat your brand like your brainchild</li>
                <li>you&rsquo;ve got a launch or a relaunch coming up</li>
                <li>you care how it feels as much as what it does</li>
              </ul>
            </div>
            <div>
              <h2 className="ft-h">And probably not if</h2>
              <ul className="ft-list ft-dim">
                <li>you need it cheap and by Friday</li>
                <li>you just need a page to exist</li>
              </ul>
            </div>
          </div>
          <p className="ft-two"><strong>Two of us. No account managers.</strong> The people on your call are the people building your site.</p>
        </section>

        {/* 9: the close, last light then night; the only place the stars come out */}
        <section id="contact" className="cl" aria-labelledby="h-contact">
          <h2 id="h-contact" className="cl-h">Got something worth launching?</h2>
          <p className="cl-p">Send us your site or your idea. We&rsquo;ll record a short teardown and send it back. No strings.</p>
          <TeardownForm email={site.email} />
          <p className="cl-or">Or write to <a href={`mailto:${site.email}`}>{site.email}</a></p>
        </section>
      </main>

      {/* 10: the footer */}
      <footer className="n-foot n-wrap">
        <div className="n-foot-row">
          <span>&copy; {new Date().getFullYear()} Alro. <MumbaiClock /></span>
          <nav aria-label="Footer">
            <a href="#work">Work</a>
            <a href="#how">How it works</a>
            <a href="#contact">Contact</a>
            <a href="#top">Back to the top</a>
          </nav>
        </div>
        <Wordmark className="n-foot-mark" />
        <p className="n-foot-sign">Every pixel crafted for attention at scale that leads to conversion.</p>
      </footer>
    </>
  );
}
