import Image from "next/image";
import Link from "next/link";
import { site, cards, listCards } from "@/content/site";
import { Stage } from "@/components/p/stage";
import { ScrollVars } from "@/components/p/scroll";
import { Rotor } from "@/components/p/rotor";
import { Loader } from "@/components/p/loader";
import { Distort } from "@/components/p/distort";
import { SendOut, Swatches, Plans } from "@/components/p/bits";
import { Nav, Footer } from "@/components/p/chrome";
import { Lake } from "@/components/e/lake";
import { SoundToggle } from "@/components/p/loader";
import { Wordmark } from "@/components/p/marks";
import { SmoothScroll } from "@/components/smooth-scroll";
import { ScrollRuler, AppRuler } from "@/components/p/ruler";
import { Reveals, Roll } from "@/components/p/reveal";

const steps = [
  { n: "01", h: "Understand", p: "Why the business exists, who should feel it, and what has to change when they do." },
  { n: "02", h: "Design", p: "Beauty with a job to do: type, colour, layout and the one idea the whole site hangs on." },
  { n: "03", h: "Build", p: "Motion where it means something, speed everywhere else. Built properly, on every screen." },
  { n: "04", h: "Refine", p: "We test on real phones, sweat the last details and polish until it feels inevitable." },
];

const chat = [
  { who: "you", t: "We run a coaching programme for founders. Our site reads like everyone else's." },
  { who: "alro", t: "Then let's start with what nobody else has. Who's behind the results?" },
  { who: "you", t: "Real people, real results. We just never show them." },
  { who: "alro", t: "Then they lead the page. Photographs first, claims second." },
  { who: "you", t: "Can it still book calls?" },
  { who: "alro", t: "One button, above the fold. Here's a first direction." },
];

export default function Home() {
  const p0 = site.projects[0];
  return (
    <>
      <Loader />
      <SmoothScroll />
      <ScrollVars />
      <Reveals />
      <Stage cards={cards} lists={listCards} />
      <Nav />
      <ScrollRuler />

      <main>
        {/* the first room, at night: the leaves in dust over a black lake, five scenes, then a ring of light */}
        <section className="intro" data-f="enter" data-p aria-labelledby="h-intro">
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

        {/* what we do: one sentence on the left, everything we make counting down the right */}
        <section id="what" className="what" data-f="enter" data-p data-steps="12" aria-labelledby="h-what">
          <div className="pin">
            <div className="what-l">
              <span className="what-badge">What we do</span>
              <h2 id="h-what" className="what-h">From the first thought to the final pixel.</h2>
              <p className="what-p">We partner with ambitious teams to shape ideas into digital experiences. From distinctive websites and launch experiences to fully fledged digital products, we take things from concept to creation.</p>
              <p className="what-p what-strong">First, we find what makes you different. Then we make the world see it.</p>
              <div className="what-btn">
                <a className="what-more" href="#process">How we think <span aria-hidden="true">↗</span></a>
              </div>
            </div>
            <ol className="what-list">
                <li data-i="0"><span className="svc-n">(001)</span><span className="svc-arr" aria-hidden="true">↪</span><span className="svc-t">Marketing Websites</span></li>
                <li data-i="1"><span className="svc-n">(002)</span><span className="svc-arr" aria-hidden="true">↪</span><span className="svc-t">Landing Pages &amp; Launches</span></li>
                <li data-i="2"><span className="svc-n">(003)</span><span className="svc-arr" aria-hidden="true">↪</span><span className="svc-t">Brand Identity Systems</span></li>
                <li data-i="3"><span className="svc-n">(004)</span><span className="svc-arr" aria-hidden="true">↪</span><span className="svc-t">Product UX &amp; Design</span></li>
                <li data-i="4"><span className="svc-n">(005)</span><span className="svc-arr" aria-hidden="true">↪</span><span className="svc-t">Web Applications</span></li>
                <li data-i="5"><span className="svc-n">(006)</span><span className="svc-arr" aria-hidden="true">↪</span><span className="svc-t">Mobile Applications</span></li>
                <li data-i="6"><span className="svc-n">(007)</span><span className="svc-arr" aria-hidden="true">↪</span><span className="svc-t">E-commerce Platforms</span></li>
                <li data-i="7"><span className="svc-n">(008)</span><span className="svc-arr" aria-hidden="true">↪</span><span className="svc-t">SaaS Dashboards</span></li>
                <li data-i="8"><span className="svc-n">(009)</span><span className="svc-arr" aria-hidden="true">↪</span><span className="svc-t">Custom Motion &amp; Animation</span></li>
                <li data-i="9"><span className="svc-n">(010)</span><span className="svc-arr" aria-hidden="true">↪</span><span className="svc-t">3D &amp; Interactive Experiences</span></li>
                <li data-i="10"><span className="svc-n">(011)</span><span className="svc-arr" aria-hidden="true">↪</span><span className="svc-t">Design Systems</span></li>
                <li data-i="11"><span className="svc-n">(012)</span><span className="svc-arr" aria-hidden="true">↪</span><span className="svc-t">AI-Driven Interfaces</span></li>
            </ol>
          </div>
        </section>

        <section className="some" data-f="enter" aria-labelledby="h-some" data-reveal-group>
          <h2 id="h-some" className="some-h" data-reveal="heading">A little of what<br />we&rsquo;ve been up to.</h2>
          <div className="some-row">
            <p className="some-sub" data-reveal="text">A collection of ideas brought to life, problems turned into possibilities and things we&rsquo;re pretty happy to have made.</p>
            <p className="some-sub some-dim" data-reveal="text">Different challenges. Different approaches. One thing in common: a reason to exist.</p>
          </div>
          <div data-reveal="block">
            <a className="some-cta" href={`mailto:${site.email}?subject=A%20project%20for%20Alro`}>Have something in mind? Let&rsquo;s make it happen. <span aria-hidden="true">↗</span></a>
          </div>
        </section>

        {/* the cards gather into a drum and turn */}
        <section className="drum" data-f="drum" data-p aria-hidden="true">
          <div className="pin" />
        </section>

        {/* they peel off into a wall */}
        <section className="start" data-f="wall" data-p aria-labelledby="h-start">
          <div className="pin">
            <div className="start-copy" data-reveal-group>
              <h2 id="h-start" className="h2" data-reveal="heading">Start with<br />the work</h2>
              <div className="start-notes">
                <p data-reveal="text">Six sites where design, code and a good business finally speak the same language.</p>
                <p data-reveal="text">Pick one. Feel how it moves. Then picture yours.</p>
              </div>
              <div data-reveal="block"><a className="btn btn-dark" href="#work"><Roll>See the work</Roll> <span aria-hidden="true">→</span></a></div>
            </div>
          </div>
        </section>

        {/* the list: each row gets its own formation of that project's screens */}
        <section id="work" className="list" data-f="list" data-p data-steps="7" aria-labelledby="h-work">
          <div className="pin">
            <h2 id="h-work" className="visually-hidden">Selected work</h2>
            <AppRuler target=".list-ol li" />
            <ol className="list-ol">
              {site.projects.map((p, i) => (
                <li key={p.slug} data-i={i}>
                  <Link href={`/work/${p.slug}`}>
                    <span className="arr" aria-hidden="true">→</span>
                    {p.name}
                  </Link>
                  <small>{p.kind}</small>
                </li>
              ))}
              <li data-i={6}>
                <a href="#contact">
                  <span className="arr" aria-hidden="true">→</span>Yours next
                </a>
                <small>Your business, here</small>
              </li>
            </ol>
          </div>
        </section>

        {/* the line runs through the stack */}
        <section className="marq" data-f="stack" data-p aria-label="Skip the template">
          <p className="marq-line">
            Turn the code into a <Rotor word="feeling" every={170} />
          </p>
        </section>

        {/* how it runs: one panel, four steps */}
        <section id="process" className="how" data-f="hide" data-p data-steps="4" aria-labelledby="h-how">
          <div className="pin">
            <div className="how-panel">
              <div className="ed">
                <div className="ed-bar">
                  <span className="ed-dot" />
                  <span className="ed-dot" />
                  <span className="ed-dot" />
                  <span className="ed-tabs">
                    <b>Desktop</b>
                    <span>Tablet</span>
                    <span>Phone</span>
                  </span>
                  <span className="ed-url">peakform</span>
                </div>
                <div className="ed-board">
                  <div className="ed-art">
                    <Image src={p0.shots[0]} alt="Peakform home page on the artboard" width={1280} height={800} sizes="(min-width: 900px) 40vw, 90vw" />
                    <div className="ed-wire" aria-hidden="true">
                      <i /><i /><i /><i /><i />
                    </div>
                  </div>
                </div>
                <div className="ed-strip" aria-hidden="true">
                  {site.projects.map((p) => (
                    <img decoding="async" key={p.slug} src={p.shots[0]} alt="" loading="lazy" />
                  ))}
                </div>
              </div>
            </div>
            <div className="how-steps" data-reveal-group>
              <h2 id="h-how" className="how-h">Why first. Everything else after</h2>
              <ol>
                {steps.map((s, i) => (
                  <li key={s.n} data-i={i}>
                    <span className="num">{s.n}</span>
                    <h3>{s.h}</h3>
                    <p data-reveal="text">{s.p}</p>
                    {i === 1 && <Swatches />}
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        {/* the panel grows into the lens */}
        <section className="fin" data-f="hide" data-p aria-labelledby="h-fin">
          <div className="pin">
            <div className="fin-panel">
              <div className="fin-grid">
                {site.projects.map((p) => (
                  <img decoding="async" key={p.slug} src={p.shots[0]} alt="" loading="lazy" />
                ))}
              </div>
            </div>
            <h2 id="h-fin" className="fin-h">
              <span className="f1"><span className="arr">→</span> Start from what<br />you already have</span>
              <span className="f2">then<br />make it<br />unmistakably<br /><Rotor word="yours" every={180} /></span>
            </h2>
          </div>
        </section>

        <section className="dist" data-f="hide" data-p aria-labelledby="h-dist">
          <div className="pin">
            <Distort shots={["/deck/jash-0.jpg", "/deck/peak-0.jpg", "/deck/araaha-1.jpg", "/deck/dheer-1.jpg", "/deck/sumedh-0.jpg"]} />
            <h2 id="h-dist" className="dist-h">Bend the<br />expected</h2>
          </div>
        </section>

        {/* talk to the people who build it */}
        <section className="chat" data-f="hide" data-p data-steps="7" aria-labelledby="h-chat">
          <div className="pin">
            <h2 id="h-chat" className="h2 chat-h" data-reveal="heading">
              Built by people<br />who care how<br />it <span className="arr">→</span> feels
            </h2>
            <div className="chat-notes" data-reveal-group>
              <p data-reveal="text">No account managers, no handoffs. You talk to the two people designing and building it.</p>
              <p data-reveal="text">Give us the why. We bring the rest.</p>
            </div>
            <div className="chat-card">
              <div className="chat-top">
                <span className="chat-ic" aria-hidden="true" />
                <b>alro</b>
                <span className="chat-x">×</span>
                <span>You</span>
                <em>Example conversation</em>
              </div>
              <ol className="chat-log">
                {chat.map((m, i) => (
                  <li key={i} className={`msg msg-${m.who}`} style={{ "--i": i } as React.CSSProperties}>{m.t}</li>
                ))}
              </ol>
              <div className="chat-input" aria-hidden="true">Tell us about the business… <span>↑</span></div>
            </div>
            <div className="chat-panel">
              <div className="chat-screen">
                <Image className="chat-soft" src={p0.shots[0]} alt="" aria-hidden width={1280} height={800} sizes="(min-width: 900px) 45vw, 90vw" />
                <Image className="chat-sharp" src={p0.shots[0]} alt="A first direction for a founder coaching site" width={1280} height={800} sizes="(min-width: 900px) 45vw, 90vw" />
              </div>
            </div>
          </div>
        </section>

        {/* on every device */}
        <section className="dev" data-f="hide" data-p aria-labelledby="h-dev">
          <div className="pin">
            <h2 id="h-dev" className="h2 dev-h" data-reveal="heading">
              On every<br /><span className="arr">→</span> device
            </h2>
            <div className="phone" aria-hidden="true">
              <div className="phone-body">
                <div className="phone-screen">
                  <img decoding="async" src="/mobile/jash-0.jpg" alt="" />
                  <img decoding="async" src="/mobile/jash-1.jpg" alt="" />
                  <img decoding="async" src="/mobile/sumedh-0.jpg" alt="" />
                </div>
                <span className="phone-notch" />
              </div>
            </div>
            <div className="dev-notes" data-reveal-group>
              <p data-reveal="text">Designed on a desktop. Checked on a tablet. Finished on the phone in your customer&rsquo;s hand.</p>
              <p data-reveal="text">Every site is built responsive from the first line, not squeezed down at the end.</p>
            </div>
          </div>
        </section>

        {/* build it once, ship it everywhere */}
        <section id="services" className="send" data-f="hide" aria-label="What we ship">
          <SendOut cards={cards} />
        </section>

        <section id="plans" className="price" data-f="hide" aria-labelledby="h-price" data-reveal-group>
          <h2 id="h-price" className="h2 price-h" data-reveal="heading">
            Pick where to start.<br />We&rsquo;ll scope the rest
          </h2>
          <p className="price-sub" data-reveal="block"><span>
            Every project is quoted to the business, not a template.<br />Tell us what you need and we&rsquo;ll tell you what it takes.</span>
          </p>
          <Plans plans={site.plans} email={site.email} />
        </section>

        {/* the cards come back round the last line */}
        <section id="contact" className="cta" data-f="cta" aria-labelledby="h-cta" data-reveal-group>
          <h2 id="h-cta" className="h2 cta-h" data-reveal="heading">
            Got something<br />worth saying?<br />Make it <Rotor word="felt" every={180} />
          </h2>
          <p className="cta-sub" data-reveal="text">An idea, a product, a business with a pulse. We&rsquo;d love to bring it to life.</p>
          <div className="cta-btns" data-reveal="block">
            <a className="btn btn-dark" href={`mailto:${site.email}?subject=A%20project%20for%20Alro`}><Roll>Start a project</Roll> <span aria-hidden="true">→</span></a>
            <a className="btn btn-ghost" href="#work"><Roll>See the work</Roll> <span aria-hidden="true">→</span></a>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
