import Image from "next/image";
import Link from "next/link";
import { site, cards, listCards, featured, cardOwner } from "@/content/site";
import { Stage } from "@/components/p/stage";
import { Rotor } from "@/components/p/rotor";
import { ScrollVars } from "@/components/p/scroll";
import { Loader } from "@/components/p/loader";
import { Lake } from "@/components/e/lake";
import { Horizon, NightNav, CopyEmail, BuiltGate, ArcCaption } from "@/components/n/night";
import { Think } from "@/components/n/think";
import { Stars } from "@/components/n/stars";
import { SoundToggle } from "@/components/p/loader";
import { Wordmark } from "@/components/p/marks";
import { SmoothScroll } from "@/components/smooth-scroll";
import { ScrollRuler } from "@/components/p/ruler";
import { Reveals, Roll } from "@/components/p/reveal";

const services = [
  "Marketing websites", "Landing pages & launches", "Brand identity systems", "Product UX & design",
  "Web applications", "Mobile applications", "E-commerce platforms", "SaaS dashboards",
  "Custom motion & animation", "3D & interactive experiences", "Design systems", "AI-driven interfaces",
];

const stages = [
  { h: "Listen", p: "We learn the business, the people it serves and what sets it apart. Most of the work is deciding what to say." },
  { h: "Shape", p: "Structure, words and a visual direction, shown early as a real page you can scroll, not a mood board." },
  { h: "Build", p: "Design and development side by side, so the motion and the detail survive all the way to the live site." },
  { h: "Launch", p: "We ship, watch how people use it and keep refining. The site keeps working long after we hand it over." },
];

export default function Home() {
  return (
    <>
      <Loader />
      <SmoothScroll />
      <ScrollVars />
      <Reveals />
      <Stars />
      <Stage cards={cards} lists={listCards} ground="#000000" />
      <NightNav />
      <ScrollRuler />

      <main>
        {/* the first room, at night: the leaves in dust over a black lake, five scenes, then a ring of light */}
        <section id="top" className="intro" data-f="enter" data-p aria-labelledby="h-intro">
          <div className="pin" data-scene="0">
            <Lake />
            <header className="enav">
              <a href="#top" className="enav-mark" aria-label="Alro"><Wordmark /></a>
              <nav aria-label="Intro" className="enav-links">
                <a href="#what">About</a>
                <a href="#work">Work</a>
                <a href="#contact">Contact</a>
              </nav>
              <div className="enav-end">
                <SoundToggle />
                <a className="enav-talk" href={`mailto:${site.email}`}>Let&rsquo;s talk <span aria-hidden="true">↪</span></a>
              </div>
            </header>

            <div className="sc sc-0" data-scene-of="0">
              <p className="sc-mono">Digital experiences for what&rsquo;s next.</p>
              <h1 id="h-intro" className="sc-h">Make something<br />worth stopping for.</h1>
              <p className="sc-p">We design and build websites and digital products that capture attention, spark curiosity and give ambitious ideas a presence of their own.</p>
              <p className="sc-scroll sc-mono">Scroll down to discover</p>
            </div>

            <div className="sc sc-1" data-scene-of="1">
              <span className="sc-badge">Approach</span>
              <h2 className="sc-h">We make <i aria-hidden="true">↗</i><br />more than<br />digital things.</h2>
              <p className="sc-p">We bring strategy, design and technology together to create experiences that mean something, work beautifully and leave something behind.</p>
            </div>

            <div className="sc sc-2" data-scene-of="2">
              <span className="sc-badge">Vibes</span>
              <h2 className="sc-h">Technology <i aria-hidden="true">↗</i><br />with a pulse.</h2>
              <p className="sc-p">The internet doesn&rsquo;t have to feel mechanical. We bring movement, interaction and a little unexpectedness into the experience, making every detail feel considered, not programmed.</p>
            </div>

            <div className="sc sc-3" data-scene-of="3">
              <span className="sc-badge">Design</span>
              <h2 className="sc-h">Distinctive <i aria-hidden="true">↗</i><br />by design.</h2>
              <p className="sc-p">Nothing is there by accident. Every interaction, transition and visual decision has a purpose. Beautiful is good. Beautiful with intention is better.</p>
            </div>

            <div className="sc sc-4" data-scene-of="4">
              <span className="sc-badge">People</span>
              <h2 className="sc-h">Made <i aria-hidden="true">↗</i><br />with people<br />in mind.</h2>
              <p className="sc-p">Behind every screen is someone experiencing it. We care about what they see, what they feel and what they remember long after they&rsquo;ve left.</p>
            </div>

          </div>
        </section>

        {/* what we do: the mark lies down and becomes the horizon; one thing we make stands on it at a time */}
        <section id="what" className="hz" data-f="enter" data-p aria-labelledby="h-what">
          <div className="pin hz-pin">
            <div className="hz-line" aria-hidden="true" />
            {/* the way out: the horizon tears open into the white of the next room */}
            <div className="hz-slit" aria-hidden="true" />
            <div className="hz-in">
              <div className="hz-top">
                <h2 id="h-what" className="hz-h">From the first thought<br />to the final pixel.</h2>
                <p className="hz-p">We partner with ambitious teams to shape ideas into digital experiences. From distinctive websites and launch experiences to fully fledged digital products, we take things from concept to creation.</p>
              </div>
              <Horizon items={services} />
              <div className="hz-fade hz-fade-l" aria-hidden="true" />
              <div className="hz-fade hz-fade-r" aria-hidden="true" />
              <div className="hz-end">
                <p>First, we find what makes you different. Then we make the world see it.</p>
                <a className="n-link" href="#approach">How we think <span aria-hidden="true">↗</span></a>
              </div>
            </div>
          </div>
        </section>

        {/* a white room, a slide to confirm, and the night sweeping in behind it */}
        <section id="built" className="built" data-f="enter" data-day data-stroke="on" aria-labelledby="h-built">
          <div className="built-in" data-reveal-group>
            <h2 id="h-built" className="built-h" data-reveal="heading">What we&rsquo;ve built so far</h2>
            <BuiltGate />
          </div>
        </section>

        {/* the cards, on the night: a ring through a lens */}
        <section id="cards" className="hero" data-f="hero" data-p aria-labelledby="h-cards">
          <h2 id="h-cards" className="hero-h">
            <span className="hero-l">Designed already</span>
            <span className="hero-r">Now make it <Rotor word="move" every={170} /></span>
          </h2>
          <div className="hero-notes">
            <p>Alro turns a good idea into a site that moves, without sending it through a template.</p>
            <p>Bring the idea. We&rsquo;ll take it from there.</p>
          </div>
        </section>

        {/* they gather into a drum and turn */}
        <section className="drum" data-f="drum" data-p aria-hidden="true">
          <div className="pin" />
        </section>

        {/* and fly out into a wall */}
        <section className="start" data-f="wall" data-p aria-labelledby="h-start">
          <div className="pin">
            <div className="start-copy" data-reveal-group>
              <h2 id="h-start" className="h2" data-reveal="heading">Start with<br />the good part</h2>
              <div className="start-notes">
                <p data-reveal="text">Four sites we designed and built, each made for the people who use it.</p>
                <p data-reveal="text">Pick one. Feel how it moves. Skip the blank page.</p>
              </div>
              <div data-reveal="block"><a className="btn btn-dark" href="#work"><Roll>See the work</Roll> <span aria-hidden="true">→</span></a></div>
            </div>
          </div>
        </section>

        {/* then they pour down into a vortex */}
        <section className="spiral" data-f="spiral" data-p aria-hidden="true">
          <div className="pin">
            <p className="spiral-pill">Every screen we&rsquo;ve made</p>
          </div>
        </section>

        {/* and unroll onto a curved wall: the work, one project at a time */}
        <section id="work" className="arcw" data-f="arc" data-p aria-labelledby="h-work">
          <div className="pin">
            <div className="arcw-top">
              <h2 id="h-work" className="arcw-h">A little of what we&rsquo;ve been up to.</h2>
              <p className="arcw-sub">A collection of ideas brought to life, problems turned into possibilities and things we&rsquo;re pretty happy to have made.</p>
            </div>
            <ArcCaption owners={cardOwner} projects={featured.map((slug) => { const p = site.projects.find((x) => x.slug === slug)!; return { slug: p.slug, name: p.name, kind: p.kind, href: p.href }; })} />
          </div>
        </section>

        {/* how we think: one constellation, four branches, the camera travelling down it */}
        <section id="approach" className="tk hx" data-f="hide" data-p data-day aria-labelledby="h-approach">
          <h2 id="h-approach" className="visually-hidden">How we think</h2>
          <div className="pin tk-pin">
            <Think stages={stages} />
            <p className="tk-lead">First, we find what makes you different. Then we make the world see it.</p>
          </div>
        </section>

        {/* talk */}
        <section id="contact" className="n-ct n-wrap" data-f="hide" aria-labelledby="h-contact" data-reveal-group>
          <h2 id="h-contact" className="n-ct-h" data-reveal="heading">Have something in mind?</h2>
          <p className="n-ct-h2" data-reveal="heading">Let&rsquo;s make it happen.</p>
          <div className="n-ct-row">
            <a id="n-mail" className="n-mail" href={`mailto:${site.email}?subject=A%20project%20for%20Alro`}>{site.email}</a>
            <CopyEmail email={site.email} />
          </div>
          <p className="n-ct-note">An independent digital studio in {site.city}. We reply within a working day.</p>
        </section>
      </main>

      <footer className="n-foot n-wrap">
        <div className="n-foot-row">
          <span>&copy; {new Date().getFullYear()} Alro. {site.city}.</span>
          <nav aria-label="Footer">
            <a href="#work">Work</a>
            <a href="#approach">Approach</a>
            <a href="#contact">Contact</a>
            <a href="#top">Back to the top</a>
          </nav>
        </div>
        <Wordmark className="n-foot-mark" />
      </footer>
    </>
  );
}
