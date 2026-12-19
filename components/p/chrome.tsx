import Link from "next/link";
import { site } from "@/content/site";
import { AppIcon, Wordmark } from "@/components/p/marks";
import { Roll } from "@/components/p/reveal";
import { SoundToggle } from "@/components/p/loader";

/** White bar: mark left, links centre, the one action right. Slides away on the way down. */
export function Nav({ home = true }: { home?: boolean }) {
  const at = (id: string) => (home ? `#${id}` : `/#${id}`);
  return (
    <header className="nav">
      <Link href="/" className="nav-brand" aria-label="Alro, home">
        <AppIcon className="nav-icon" />
        <Wordmark className="nav-word" />
      </Link>
      <nav aria-label="Main" className="nav-links">
        <a href={at("work")}><Roll>Work</Roll></a>
        <a href={at("process")}><Roll>Process</Roll></a>
        <a href={at("services")}><Roll>Services</Roll></a>
        <a href={at("plans")}><Roll>Plans</Roll></a>
        <a href={at("contact")}><Roll>Contact</Roll></a>
      </nav>
      <div className="nav-end">
        <SoundToggle />
        <a href={`mailto:${site.email}`} className="nav-mail"><Roll>Email us</Roll></a>
        <a href={`mailto:${site.email}?subject=A%20project%20for%20Alro`} className="btn btn-dark btn-sm">
          <Roll>Start a project</Roll> <span aria-hidden="true">→</span>
        </a>
      </div>
    </header>
  );
}

/** Black footer, the mark set huge, then one more scroll opens a new project. */
export function Footer() {
  return (
    <>
      <footer className="foot" data-f="hide" data-reveal-group>
        <div className="foot-top">
          <div>
            <p className="foot-tag" data-reveal="heading">Unexpected,<br />by design</p>
            <a className="foot-mail" href={`mailto:${site.email}`}>{site.email}</a>
          </div>
          <div className="foot-cols">
            <div>
              <p>Studio</p>
              <Link href="/#work">Work</Link>
              <Link href="/#process">Process</Link>
              <Link href="/#services">Services</Link>
              <Link href="/#plans">Plans</Link>
              <Link href="/#contact">Contact</Link>
            </div>
            <div>
              <p>Founders</p>
              {site.founders.map((f) => (
                <a key={f.name} href={f.href} target="_blank" rel="noreferrer">{f.name} ↗</a>
              ))}
            </div>
            <div>
              <p>Where</p>
              <span>{site.city}</span>
              <span>Working worldwide</span>
            </div>
          </div>
        </div>
        <div className="foot-mark">
          <AppIcon className="foot-icon" />
          <Wordmark className="foot-word" />
        </div>
        <div className="foot-row">
          <span>© 2026 Alro</span>
          <span>Keep scrolling (it only gets better) ↓</span>
          <span>{site.city}</span>
        </div>
      </footer>
      <section className="open" data-f="hide" data-p="pass" aria-label="Start a project">
        <div className="open-win">
          <p className="open-k">New project</p>
          <a className="open-mail" href={`mailto:${site.email}?subject=A%20project%20for%20Alro`}>{site.email}</a>
          <p className="open-sub">Tell us what the business does, who it is for and where you want it to go.</p>
        </div>
        <span className="open-pill">Opening a new project</span>
      </section>
    </>
  );
}
